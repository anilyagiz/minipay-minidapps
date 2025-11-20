import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { TASKCHAIN_ABI } from "../contracts/TaskChainABI";
import { TASKCHAIN_ADDRESS } from "../contracts/addresses";
import { UserStats } from "../types/taskchain";
import { formatCUSD, shortenAddress } from "../utils/formatting";
import "../styles/taskchain.css";

export default function UserDashboard() {
    const [userAddress, setUserAddress] = useState("");
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [referralLink, setReferralLink] = useState("");

    useEffect(() => {
        loadUserStats();
    }, []);

    async function loadUserStats() {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const address = await signer.getAddress();
            setUserAddress(address);

            const contract = new ethers.Contract(
                TASKCHAIN_ADDRESS,
                TASKCHAIN_ABI,
                provider
            );

            const userStats = await contract.userStats(address);
            setStats({
                tasksCompleted: userStats.tasksCompleted.toNumber(),
                totalEarned: userStats.totalEarned.toString(),
                referralCount: userStats.referralCount.toNumber(),
                referrer: userStats.referrer,
            });

            // Generate referral link
            const baseUrl = window.location.origin;
            setReferralLink(`${baseUrl}?ref=${address}`);

        } catch (error) {
            console.error("Error loading user stats:", error);
        } finally {
            setLoading(false);
        }
    }

    async function copyReferralLink() {
        try {
            await navigator.clipboard.writeText(referralLink);
            alert("Referral link copied to clipboard!");
        } catch (error) {
            console.error("Failed to copy:", error);
        }
    }

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="alert error">
                Failed to load user stats. Please try again.
            </div>
        );
    }

    return (
        <div className="taskchain-container">
            <h2 style={{ marginBottom: "24px" }}>My Dashboard</h2>

            <div className="alert info" style={{ marginBottom: "24px" }}>
                <strong>Wallet:</strong> {shortenAddress(userAddress)}
            </div>

            <div className="stats-grid">
                <div className="stat-card green">
                    <div className="stat-value">{formatCUSD(stats.totalEarned)}</div>
                    <div className="stat-label">Total Earned (cUSD)</div>
                </div>

                <div className="stat-card blue">
                    <div className="stat-value">{stats.tasksCompleted}</div>
                    <div className="stat-label">Tasks Completed</div>
                </div>

                <div className="stat-card orange">
                    <div className="stat-value">{stats.referralCount}</div>
                    <div className="stat-label">Referrals</div>
                </div>
            </div>

            <div className="task-card">
                <h3 style={{ marginBottom: "12px" }}>Invite Friends & Earn More!</h3>
                <p className="task-description">
                    Share your referral link and earn 5% bonus on every task your
                    referrals complete!
                </p>

                <div className="form-group">
                    <label className="form-label">Your Referral Link</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <input
                            type="text"
                            className="form-input"
                            value={referralLink}
                            readOnly
                            style={{ flex: 1 }}
                        />
                        <button className="btn-secondary" onClick={copyReferralLink}>
                            Copy
                        </button>
                    </div>
                </div>

                {stats.referrer && stats.referrer !== ethers.constants.AddressZero && (
                    <div className="alert success" style={{ marginTop: "12px" }}>
                        You were referred by: {shortenAddress(stats.referrer)}
                    </div>
                )}
            </div>

            <div className="task-card">
                <h3 style={{ marginBottom: "12px" }}>How to Maximize Your Earnings</h3>
                <ul style={{ marginLeft: "20px", lineHeight: "1.8" }}>
                    <li>Complete tasks daily to build your reputation</li>
                    <li>Share your referral link on social media</li>
                    <li>Check back regularly for new high-paying tasks</li>
                    <li>Provide quality proof to get verified faster</li>
                    <li>Join our community for exclusive task alerts</li>
                </ul>
            </div>
        </div>
    );
}
