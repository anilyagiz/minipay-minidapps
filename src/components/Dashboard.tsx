import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { MINISAVE_ABI } from "../contracts/MiniSaveABI";
import { MINISAVE_ADDRESS } from "../contracts/addresses";
import { UserStats } from "../types/minisave";
import { formatCUSD, shortenAddress } from "../utils/formatting";
import "../styles/minisave.css";

export default function Dashboard() {
    const [userAddress, setUserAddress] = useState("");
    const [stats, setStats] = useState<UserStats | null>(null);
    const [totalStake, setTotalStake] = useState("0");
    const [referralLink, setReferralLink] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const address = await signer.getAddress();
            setUserAddress(address);

            const contract = new ethers.Contract(MINISAVE_ADDRESS, MINISAVE_ABI, provider);

            // Load user stats
            const userStats = await contract.userStats(address);
            setStats({
                totalStaked: userStats.totalStaked.toString(),
                totalEarned: userStats.totalEarned.toString(),
                referralEarnings: userStats.referralEarnings.toString(),
                referrer: userStats.referrer,
                referralCount: userStats.referralCount.toNumber(),
            });

            // Load total stake
            const total = await contract.getTotalStake(address);
            setTotalStake(total.toString());

            // Generate referral link
            const baseUrl = window.location.origin;
            setReferralLink(`${baseUrl}?ref=${address}`);

        } catch (error) {
            console.error("Error loading dashboard:", error);
        } finally {
            setLoading(false);
        }
    }

    async function copyReferralLink() {
        try {
            await navigator.clipboard.writeText(referralLink);
            alert("Referral link copied!");
        } catch (error) {
            console.error("Copy failed:", error);
        }
    }

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="alert error">
                Failed to load dashboard. Please try again.
            </div>
        );
    }

    return (
        <div>
            {/* Wallet Info */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">My Wallet</h3>
                    <div className="card-badge">{shortenAddress(userAddress)}</div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-box green">
                    <div className="stat-value">{formatCUSD(totalStake)}</div>
                    <div className="stat-label">Current Stake (cUSD)</div>
                </div>

                <div className="stat-box blue">
                    <div className="stat-value">{formatCUSD(stats.totalEarned)}</div>
                    <div className="stat-label">Total Earned (cUSD)</div>
                </div>

                <div className="stat-box orange">
                    <div className="stat-value">{stats.referralCount}</div>
                    <div className="stat-label">Referrals</div>
                </div>

                <div className="stat-box">
                    <div className="stat-value">{formatCUSD(stats.referralEarnings)}</div>
                    <div className="stat-label">Referral Earnings</div>
                </div>
            </div>

            {/* Referral Card */}
            <div className="card">
                <h3 className="card-title">Invite Friends & Earn</h3>
                <p style={{ color: "#616161", marginBottom: "16px" }}>
                    Share your referral link and earn 0.5% of every stake your friends make!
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
                        <button
                            className="btn btn-secondary"
                            onClick={copyReferralLink}
                            style={{ width: "auto", padding: "12px 24px" }}
                        >
                            Copy
                        </button>
                    </div>
                </div>

                {stats.referrer && stats.referrer !== ethers.constants.AddressZero && (
                    <div className="alert success">
                        You were referred by: {shortenAddress(stats.referrer)}
                    </div>
                )}
            </div>

            {/* How It Works */}
            <div className="card">
                <h3 className="card-title">How MiniSave Works</h3>
                <div style={{ lineHeight: "1.8" }}>
                    <h4 style={{ marginTop: "16px", marginBottom: "8px", fontSize: "16px" }}>
                        🏦 Staking
                    </h4>
                    <ul style={{ paddingLeft: "20px", color: "#616161" }}>
                        <li>Choose flexible (8% APY) or locked (15% APY) staking</li>
                        <li>Earn daily rewards paid in cUSD</li>
                        <li>Claim rewards anytime</li>
                        <li>Flexible: withdraw anytime | Locked: 30-day lockup</li>
                    </ul>

                    <h4 style={{ marginTop: "16px", marginBottom: "8px", fontSize: "16px" }}>
                        💰 Savings Circles
                    </h4>
                    <ul style={{ paddingLeft: "20px", color: "#616161" }}>
                        <li>Traditional Ajo/Susu system on blockchain</li>
                        <li>Create or join savings groups</li>
                        <li>Each member contributes monthly</li>
                        <li>Each round, one member receives the full pot</li>
                        <li>Transparent and trustless via smart contracts</li>
                    </ul>

                    <h4 style={{ marginTop: "16px", marginBottom: "8px", fontSize: "16px" }}>
                        🎁 Referral Program
                    </h4>
                    <ul style={{ paddingLeft: "20px", color: "#616161" }}>
                        <li>Earn 0.5% of every stake your referrals make</li>
                        <li>Unlimited referrals</li>
                        <li>Instant bonus payments</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
