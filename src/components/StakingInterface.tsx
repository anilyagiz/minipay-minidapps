import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { MINISAVE_ABI, CUSD_ABI } from "../contracts/MiniSaveABI";
import { MINISAVE_ADDRESS, CUSD_ADDRESS } from "../contracts/addresses";
import { formatCUSD, parseCUSD, formatAPY, formatTimeRemaining } from "../utils/formatting";
import "../styles/minisave.css";

export default function StakingInterface() {
    const [amount, setAmount] = useState("");
    const [stakingType, setStakingType] = useState<"flexible" | "locked">("flexible");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const [flexibleAPY, setFlexibleAPY] = useState(0);
    const [lockedAPY, setLockedAPY] = useState(0);
    const [flexibleStake, setFlexibleStake] = useState("0");
    const [lockedStake, setLockedStake] = useState("0");
    const [unlockTime, setUnlockTime] = useState(0);
    const [pendingRewards, setPendingRewards] = useState({ flexible: "0", locked: "0" });

    useEffect(() => {
        loadStakingData();
        const interval = setInterval(loadStakingData, 10000); // Update every 10s
        return () => clearInterval(interval);
    }, []);

    async function loadStakingData() {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const userAddress = await signer.getAddress();

            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, provider);

            // Load APY
            const flexAPY = await contract.flexibleAPY();
            const lockAPY = await contract.lockedAPY();
            setFlexibleAPY(flexAPY.toNumber());
            setLockedAPY(lockAPY.toNumber());

            // Load user stakes
            const flexStake = await contract.flexibleStakes(userAddress);
            const lockStake = await contract.lockedStakes(userAddress);
            setFlexibleStake(flexStake.amount.toString());
            setLockedStake(lockStake.amount.toString());
            setUnlockTime(lockStake.unlockTime.toNumber());

            // Load pending rewards
            const rewards = await contract.getPendingRewards(userAddress);
            setPendingRewards({
                flexible: rewards[0].toString(),
                locked: rewards[1].toString(),
            });
        } catch (error) {
            console.error("Error loading staking data:", error);
        }
    }

    async function handleStake() {
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) throw new Error("Please connect your wallet");
            if (!amount || parseFloat(amount) <= 0) throw new Error("Enter valid amount");

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const amountWei = parseCUSD(amount);

            // Approve cUSD
            const cUSDContract = new ethers.Contract(CUSD_ADDRESS, CUSD_ABI, signer);
            setMessage("Approving cUSD...");
            const approveTx = await cUSDContract.approve(MINISAVE_ADDRESS, amountWei);
            await approveTx.wait();

            // Stake
            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, signer);
            setMessage("Staking...");

            const referrer = ethers.constants.AddressZero; // Can add referral system later
            const tx = stakingType === "flexible"
                ? await contract.stakeFlexible(amountWei, referrer)
                : await contract.stakeLocked(amountWei, referrer);

            await tx.wait();

            setMessage("Successfully staked!");
            setAmount("");
            setTimeout(() => {
                setMessage("");
                loadStakingData();
            }, 2000);

        } catch (error: any) {
            console.error("Staking error:", error);
            setMessage(`Error: ${error.message || "Staking failed"}`);
        } finally {
            setLoading(false);
        }
    }

    async function handleWithdraw(isLocked: boolean) {
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) throw new Error("Please connect your wallet");

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, signer);

            setMessage("Withdrawing...");

            if (isLocked) {
                const tx = await contract.withdrawLocked();
                await tx.wait();
            } else {
                const withdrawAmount = parseCUSD(amount || formatCUSD(flexibleStake));
                const tx = await contract.withdrawFlexible(withdrawAmount);
                await tx.wait();
            }

            setMessage("Successfully withdrawn!");
            setAmount("");
            setTimeout(() => {
                setMessage("");
                loadStakingData();
            }, 2000);

        } catch (error: any) {
            console.error("Withdraw error:", error);
            setMessage(`Error: ${error.message || "Withdraw failed"}`);
        } finally {
            setLoading(false);
        }
    }

    async function handleClaimRewards(isLocked: boolean) {
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) throw new Error("Please connect your wallet");

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, signer);

            setMessage("Claiming rewards...");
            const tx = await contract.claimRewards(isLocked);
            await tx.wait();

            setMessage("Rewards claimed!");
            setTimeout(() => {
                setMessage("");
                loadStakingData();
            }, 2000);

        } catch (error: any) {
            console.error("Claim error:", error);
            setMessage(`Error: ${error.message || "Claim failed"}`);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            {/* Current Stakes */}
            {(parseFloat(formatCUSD(flexibleStake)) > 0 || parseFloat(formatCUSD(lockedStake)) > 0) && (
                <div className="stats-grid">
                    {parseFloat(formatCUSD(flexibleStake)) > 0 && (
                        <div className="stat-box green">
                            <div className="stat-value">{formatCUSD(flexibleStake)}</div>
                            <div className="stat-label">Flexible Staked (cUSD)</div>
                            <div style={{ marginTop: "8px", fontSize: "14px" }}>
                                Rewards: {formatCUSD(pendingRewards.flexible)} cUSD
                            </div>
                        </div>
                    )}

                    {parseFloat(formatCUSD(lockedStake)) > 0 && (
                        <div className="stat-box blue">
                            <div className="stat-value">{formatCUSD(lockedStake)}</div>
                            <div className="stat-label">Locked Staked (cUSD)</div>
                            <div style={{ marginTop: "8px", fontSize: "14px" }}>
                                Unlocks in: {formatTimeRemaining(unlockTime)}
                                <br />
                                Rewards: {formatCUSD(pendingRewards.locked)} cUSD
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Staking Options */}
            <div className="card">
                <h3 className="card-title">Choose Staking Option</h3>
                <div className="staking-options">
                    <div
                        className={`staking-option ${stakingType === "flexible" ? "selected" : ""}`}
                        onClick={() => setStakingType("flexible")}
                    >
                        <div className="option-apy">{formatAPY(flexibleAPY)}</div>
                        <div className="option-title">Flexible Staking</div>
                        <ul className="option-features">
                            <li>Withdraw anytime</li>
                            <li>No lock period</li>
                            <li>Daily rewards</li>
                            <li>Lower APY</li>
                        </ul>
                    </div>

                    <div
                        className={`staking-option ${stakingType === "locked" ? "selected" : ""}`}
                        onClick={() => setStakingType("locked")}
                    >
                        <div className="option-apy">{formatAPY(lockedAPY)}</div>
                        <div className="option-title">Locked Staking</div>
                        <ul className="option-features">
                            <li>30 days lock period</li>
                            <li>Higher APY</li>
                            <li>Daily rewards</li>
                            <li>One-time stake</li>
                        </ul>
                    </div>
                </div>

                {/* Stake Form */}
                <div className="form-group">
                    <label className="form-label">Amount to Stake (cUSD)</label>
                    <input
                        type="number"
                        className="form-input"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        step="0.01"
                        min="0"
                    />
                </div>

                {message && (
                    <div className={`alert ${message.includes("Error") ? "error" : "success"}`}>
                        {message}
                    </div>
                )}

                <button
                    className="btn btn-primary"
                    onClick={handleStake}
                    disabled={loading || !amount}
                >
                    {loading ? "Processing..." : `Stake ${amount || "0"} cUSD`}
                </button>

                {/* Claim & Withdraw */}
                {(parseFloat(formatCUSD(flexibleStake)) > 0 || parseFloat(formatCUSD(lockedStake)) > 0) && (
                    <div style={{ marginTop: "16px", display: "grid", gap: "12px" }}>
                        {parseFloat(formatCUSD(flexibleStake)) > 0 && (
                            <>
                                <button
                                    className="btn btn-success"
                                    onClick={() => handleClaimRewards(false)}
                                    disabled={loading}
                                >
                                    Claim Flexible Rewards ({formatCUSD(pendingRewards.flexible)} cUSD)
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => handleWithdraw(false)}
                                    disabled={loading}
                                >
                                    Withdraw Flexible Stake
                                </button>
                            </>
                        )}

                        {parseFloat(formatCUSD(lockedStake)) > 0 && (
                            <>
                                <button
                                    className="btn btn-success"
                                    onClick={() => handleClaimRewards(true)}
                                    disabled={loading}
                                >
                                    Claim Locked Rewards ({formatCUSD(pendingRewards.locked)} cUSD)
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => handleWithdraw(true)}
                                    disabled={loading || Date.now() / 1000 < unlockTime}
                                >
                                    {Date.now() / 1000 < unlockTime
                                        ? `Unlocks in ${formatTimeRemaining(unlockTime)}`
                                        : "Withdraw Locked Stake"}
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
