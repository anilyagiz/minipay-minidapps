import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { TASKCHAIN_ABI } from "../contracts/TaskChainABI";
import { TASKCHAIN_ADDRESS } from "../contracts/addresses";
import { shortenAddress } from "../utils/formatting";
import "../styles/taskchain.css";

export default function ReferralHandler() {
    const [referrerAddress, setReferrerAddress] = useState<string | null>(null);
    const [isRegistered, setIsRegistered] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        checkReferralLink();
    }, []);

    async function checkReferralLink() {
        try {
            // Check if there's a referral parameter in URL
            const urlParams = new URLSearchParams(window.location.search);
            const refParam = urlParams.get("ref");

            if (!refParam) return;

            // Validate it's a valid Ethereum address
            if (!ethers.utils.isAddress(refParam)) return;

            setReferrerAddress(refParam);

            // Check if user already has a referrer
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const userAddress = await signer.getAddress();

            // Don't allow self-referral
            if (refParam.toLowerCase() === userAddress.toLowerCase()) {
                setMessage("You cannot refer yourself!");
                return;
            }

            const contract = new ethers.Contract(
                TASKCHAIN_ADDRESS,
                TASKCHAIN_ABI,
                provider
            );

            const userStats = await contract.userStats(userAddress);

            if (userStats.referrer !== ethers.constants.AddressZero) {
                setIsRegistered(true);
                setMessage("You already have a referrer registered.");
            }
        } catch (error) {
            console.error("Error checking referral:", error);
        }
    }

    async function registerReferral() {
        if (!referrerAddress || isRegistered) return;

        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) {
                throw new Error("Please connect your wallet");
            }

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();

            const contract = new ethers.Contract(
                TASKCHAIN_ADDRESS,
                TASKCHAIN_ABI,
                signer
            );

            setMessage("Registering referral...");
            const tx = await contract.recordReferral(referrerAddress);
            await tx.wait();

            setMessage("Referral registered successfully! You and your referrer will earn bonuses on your completed tasks.");
            setIsRegistered(true);

            // Remove ref parameter from URL
            const url = new URL(window.location.href);
            url.searchParams.delete("ref");
            window.history.replaceState({}, document.title, url.toString());

        } catch (error: any) {
            console.error("Error registering referral:", error);
            setMessage(`Error: ${error.message || "Failed to register referral"}`);
        } finally {
            setLoading(false);
        }
    }

    if (!referrerAddress || isRegistered) return null;

    return (
        <div className="taskchain-container" style={{ marginBottom: "24px" }}>
            <div className="task-card" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
                <h3 style={{ marginBottom: "12px", color: "white" }}>
                    🎉 You've Been Invited!
                </h3>
                <p style={{ marginBottom: "16px", opacity: 0.95 }}>
                    You were referred by <strong>{shortenAddress(referrerAddress)}</strong>
                </p>
                <p style={{ marginBottom: "16px", fontSize: "14px", opacity: 0.9 }}>
                    Register this referral to give your friend a 5% bonus on every task you complete!
                </p>

                {message && (
                    <div
                        className={`alert ${message.includes("Error") ? "error" : "success"}`}
                        style={{ marginBottom: "16px" }}
                    >
                        {message}
                    </div>
                )}

                <button
                    className="btn-primary"
                    onClick={registerReferral}
                    disabled={loading}
                    style={{ background: "white", color: "#667eea" }}
                >
                    {loading ? "Registering..." : "Accept Referral & Start Earning"}
                </button>
            </div>
        </div>
    );
}
