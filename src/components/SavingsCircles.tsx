import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { MINISAVE_ABI, CUSD_ABI } from "../contracts/MiniSaveABI";
import { MINISAVE_ADDRESS, CUSD_ADDRESS } from "../contracts/addresses";
import { SavingsCircle } from "../types/minisave";
import { formatCUSD, parseCUSD, shortenAddress } from "../utils/formatting";
import "../styles/minisave.css";

export default function SavingsCircles() {
    const [showCreate, setShowCreate] = useState(false);
    const [circles, setCircles] = useState<SavingsCircle[]>([]);
    const [userCircles, setUserCircles] = useState<number[]>([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // Create form
    const [name, setName] = useState("");
    const [monthlyAmount, setMonthlyAmount] = useState("");
    const [maxMembers, setMaxMembers] = useState("5");

    useEffect(() => {
        loadCircles();
    }, []);

    async function loadCircles() {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const userAddress = await signer.getAddress();

            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, provider);

            const circleCount = await contract.circleCounter();
            const loadedCircles: SavingsCircle[] = [];

            for (let i = 1; i <= circleCount.toNumber(); i++) {
                try {
                    const circleData = await contract.savingsCircles(i);
                    const members = await contract.getCircleMembers(i);

                    loadedCircles.push({
                        id: circleData.id.toNumber(),
                        creator: circleData.creator,
                        name: circleData.name,
                        monthlyAmount: circleData.monthlyAmount.toString(),
                        duration: circleData.duration.toNumber(),
                        memberCount: circleData.memberCount.toNumber(),
                        maxMembers: circleData.maxMembers.toNumber(),
                        currentRound: circleData.currentRound.toNumber(),
                        isActive: circleData.isActive,
                        members: members,
                    });
                } catch (err) {
                    console.error(`Error loading circle ${i}:`, err);
                }
            }

            setCircles(loadedCircles);

            // Load user circles
            const userCircleIds = await contract.getUserCircles(userAddress);
            setUserCircles(userCircleIds.map((id: any) => id.toNumber()));

        } catch (error) {
            console.error("Error loading circles:", error);
        }
    }

    async function handleCreateCircle(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) throw new Error("Please connect your wallet");

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, signer);

            const amountWei = parseCUSD(monthlyAmount);
            const members = parseInt(maxMembers);

            setMessage("Creating circle...");
            const tx = await contract.createSavingsCircle(name, amountWei, members, members);
            await tx.wait();

            setMessage("Circle created successfully!");
            setName("");
            setMonthlyAmount("");
            setMaxMembers("5");
            setShowCreate(false);

            setTimeout(() => {
                setMessage("");
                loadCircles();
            }, 2000);

        } catch (error: any) {
            console.error("Create circle error:", error);
            setMessage(`Error: ${error.message || "Failed to create circle"}`);
        } finally {
            setLoading(false);
        }
    }

    async function handleJoinCircle(circleId: number) {
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) throw new Error("Please connect your wallet");

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, signer);

            setMessage("Joining circle...");
            const tx = await contract.joinSavingsCircle(circleId);
            await tx.wait();

            setMessage("Successfully joined circle!");
            setTimeout(() => {
                setMessage("");
                loadCircles();
            }, 2000);

        } catch (error: any) {
            console.error("Join circle error:", error);
            setMessage(`Error: ${error.message || "Failed to join circle"}`);
        } finally {
            setLoading(false);
        }
    }

    async function handleContribute(circleId: number, amount: string) {
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) throw new Error("Please connect your wallet");

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();

            // Approve cUSD
            const cUSDContract = new ethers.Contract(CUSD_ADDRESS, CUSD_ABI, signer);
            const amountWei = parseCUSD(amount);

            setMessage("Approving cUSD...");
            const approveTx = await cUSDContract.approve(MINISAVE_ADDRESS, amountWei);
            await approveTx.wait();

            // Contribute
            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, signer);
            setMessage("Contributing...");
            const tx = await contract.contributeToCircle(circleId);
            await tx.wait();

            setMessage("Contribution successful!");
            setTimeout(() => {
                setMessage("");
                loadCircles();
            }, 2000);

        } catch (error: any) {
            console.error("Contribute error:", error);
            setMessage(`Error: ${error.message || "Contribution failed"}`);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Savings Circles (Ajo/Susu)</h3>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowCreate(!showCreate)}
                        style={{ width: "auto" }}
                    >
                        {showCreate ? "Cancel" : "Create Circle"}
                    </button>
                </div>

                <p style={{ color: "#616161", marginBottom: "16px" }}>
                    Join or create savings groups. Each month, one member receives the total pot!
                </p>

                {message && (
                    <div className={`alert ${message.includes("Error") ? "error" : "success"}`}>
                        {message}
                    </div>
                )}

                {/* Create Form */}
                {showCreate && (
                    <form onSubmit={handleCreateCircle} style={{ marginTop: "20px" }}>
                        <div className="form-group">
                            <label className="form-label">Circle Name</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g., Friends Savings"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Monthly Contribution (cUSD)</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="10"
                                value={monthlyAmount}
                                onChange={(e) => setMonthlyAmount(e.target.value)}
                                step="0.01"
                                min="1"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Number of Members</label>
                            <select
                                className="form-select"
                                value={maxMembers}
                                onChange={(e) => setMaxMembers(e.target.value)}
                            >
                                {[3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                    <option key={n} value={n}>{n} members</option>
                                ))}
                            </select>
                        </div>

                        <div className="alert info">
                            <strong>Total Payout:</strong> {(parseFloat(monthlyAmount || "0") * parseInt(maxMembers)).toFixed(2)} cUSD per month
                            <br />
                            <strong>Duration:</strong> {maxMembers} months
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? "Creating..." : "Create Circle"}
                        </button>
                    </form>
                )}
            </div>

            {/* Circles List */}
            <div>
                <h3 style={{ marginBottom: "16px" }}>
                    {circles.length > 0 ? "Available Circles" : "No circles yet"}
                </h3>

                {circles.map((circle) => {
                    const isMember = userCircles.includes(circle.id);
                    const isFull = circle.memberCount >= circle.maxMembers;
                    const progress = (circle.currentRound / circle.duration) * 100;

                    return (
                        <div key={circle.id} className="circle-card">
                            <div className="circle-header">
                                <div>
                                    <div className="circle-name">{circle.name}</div>
                                    <div style={{ fontSize: "13px", color: "#757575" }}>
                                        by {shortenAddress(circle.creator)}
                                    </div>
                                </div>
                                <div
                                    className={`circle-status ${isFull ? "full" : "active"}`}
                                >
                                    {circle.isActive ? (isFull ? "Full" : "Open") : "Ended"}
                                </div>
                            </div>

                            <div className="circle-info">
                                <div>
                                    <strong>Monthly:</strong> {formatCUSD(circle.monthlyAmount)} cUSD
                                </div>
                                <div>
                                    <strong>Members:</strong> {circle.memberCount}/{circle.maxMembers}
                                </div>
                                <div>
                                    <strong>Payout:</strong> {formatCUSD((parseFloat(circle.monthlyAmount) * circle.memberCount).toString())} cUSD
                                </div>
                                <div>
                                    <strong>Round:</strong> {circle.currentRound + 1}/{circle.duration}
                                </div>
                            </div>

                            <div className="circle-progress">
                                <div
                                    className="circle-progress-bar"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>

                            {isMember ? (
                                <button
                                    className="btn btn-success"
                                    onClick={() => handleContribute(circle.id, formatCUSD(circle.monthlyAmount))}
                                    disabled={loading || !circle.isActive}
                                >
                                    Contribute This Month
                                </button>
                            ) : (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => handleJoinCircle(circle.id)}
                                    disabled={loading || isFull || !circle.isActive}
                                >
                                    {isFull ? "Circle Full" : "Join Circle"}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
