import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { TASKCHAIN_ABI } from "../contracts/TaskChainABI";
import { TASKCHAIN_ADDRESS } from "../contracts/addresses";
import { formatCUSD, shortenAddress } from "../utils/formatting";
import "../styles/taskchain.css";

interface LeaderboardEntry {
    address: string;
    tasksCompleted: number;
    totalEarned: string;
    referralCount: number;
}

export default function Leaderboard() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<"earnings" | "tasks" | "referrals">("earnings");

    useEffect(() => {
        loadLeaderboard();
    }, []);

    async function loadLeaderboard() {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const contract = new ethers.Contract(
                TASKCHAIN_ADDRESS,
                TASKCHAIN_ABI,
                provider
            );

            // Get all task IDs
            const taskCounter = await contract.taskCounter();
            const uniqueUsers = new Set<string>();

            // Collect all unique users who completed tasks
            for (let i = 1; i <= taskCounter.toNumber(); i++) {
                try {
                    const completors = await contract.getTaskCompletors(i);
                    completors.forEach((addr: string) => uniqueUsers.add(addr));
                } catch (error) {
                    // Skip if task doesn't exist
                    continue;
                }
            }

            // Load stats for each user
            const entries: LeaderboardEntry[] = [];
            for (const userAddress of uniqueUsers) {
                try {
                    const stats = await contract.userStats(userAddress);
                    if (stats.tasksCompleted.toNumber() > 0) {
                        entries.push({
                            address: userAddress,
                            tasksCompleted: stats.tasksCompleted.toNumber(),
                            totalEarned: stats.totalEarned.toString(),
                            referralCount: stats.referralCount.toNumber(),
                        });
                    }
                } catch (error) {
                    console.error(`Error loading stats for ${userAddress}:`, error);
                }
            }

            setLeaderboard(entries);
        } catch (error) {
            console.error("Error loading leaderboard:", error);
        } finally {
            setLoading(false);
        }
    }

    const sortedLeaderboard = [...leaderboard].sort((a, b) => {
        if (sortBy === "earnings") {
            return parseFloat(formatCUSD(b.totalEarned)) - parseFloat(formatCUSD(a.totalEarned));
        } else if (sortBy === "tasks") {
            return b.tasksCompleted - a.tasksCompleted;
        } else {
            return b.referralCount - a.referralCount;
        }
    });

    const getRankClass = (index: number) => {
        if (index === 0) return "gold";
        if (index === 1) return "silver";
        if (index === 2) return "bronze";
        return "";
    };

    const getRankEmoji = (index: number) => {
        if (index === 0) return "🥇";
        if (index === 1) return "🥈";
        if (index === 2) return "🥉";
        return `#${index + 1}`;
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Loading leaderboard...</p>
            </div>
        );
    }

    return (
        <div className="taskchain-container">
            <h2 style={{ marginBottom: "24px" }}>🏆 Leaderboard</h2>

            <div className="taskchain-nav">
                <button
                    className={`nav-button ${sortBy === "earnings" ? "active" : ""}`}
                    onClick={() => setSortBy("earnings")}
                >
                    💰 Top Earners
                </button>
                <button
                    className={`nav-button ${sortBy === "tasks" ? "active" : ""}`}
                    onClick={() => setSortBy("tasks")}
                >
                    ✅ Most Tasks
                </button>
                <button
                    className={`nav-button ${sortBy === "referrals" ? "active" : ""}`}
                    onClick={() => setSortBy("referrals")}
                >
                    👥 Top Referrers
                </button>
            </div>

            {sortedLeaderboard.length === 0 ? (
                <div className="alert info">
                    No users on the leaderboard yet. Be the first to complete a task!
                </div>
            ) : (
                <div>
                    {sortedLeaderboard.map((entry, index) => (
                        <div key={entry.address} className="leaderboard-item">
                            <div className={`leaderboard-rank ${getRankClass(index)}`}>
                                {getRankEmoji(index)}
                            </div>

                            <div className="leaderboard-user">
                                <div style={{ fontWeight: 600, marginBottom: "4px" }}>
                                    {shortenAddress(entry.address)}
                                </div>
                                <div style={{ fontSize: "13px", color: "#757575" }}>
                                    {entry.tasksCompleted} tasks • {entry.referralCount} referrals
                                </div>
                            </div>

                            <div className="leaderboard-earnings">
                                {formatCUSD(entry.totalEarned)} cUSD
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="task-card" style={{ marginTop: "24px" }}>
                <h3 style={{ marginBottom: "12px" }}>🎯 Weekly Challenges</h3>
                <p className="task-description">
                    Complete these challenges to climb the leaderboard faster:
                </p>
                <ul style={{ marginLeft: "20px", lineHeight: "1.8", marginTop: "12px" }}>
                    <li>Complete 10 tasks this week → Earn 2x bonus points</li>
                    <li>Refer 5 friends → Get featured on homepage</li>
                    <li>Perfect verification rate → Unlock premium tasks</li>
                    <li>Top 10 earners → Entry to monthly prize draw</li>
                </ul>
            </div>
        </div>
    );
}
