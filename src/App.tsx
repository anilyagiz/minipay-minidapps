import { useState, useEffect } from "react";
import TaskList from "./components/TaskList";
import CreateTask from "./components/CreateTask";
import UserDashboard from "./components/UserDashboard";
import Leaderboard from "./components/Leaderboard";
import TaskCompletionModal from "./components/TaskCompletionModal";
import ReferralHandler from "./components/ReferralHandler";
import { Task } from "./types/taskchain";
import "./styles/taskchain.css";

type View = "tasks" | "create" | "dashboard" | "leaderboard";

export default function App() {
    const [currentView, setCurrentView] = useState<View>("tasks");
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [walletAddress, setWalletAddress] = useState("");

    useEffect(() => {
        checkConnection();
    }, []);

    async function checkConnection() {
        if (window.ethereum) {
            try {
                const accounts = await window.ethereum.request({
                    method: "eth_accounts",
                });
                if (accounts.length > 0) {
                    setIsConnected(true);
                    setWalletAddress(accounts[0]);
                }
            } catch (error) {
                console.error("Error checking connection:", error);
            }
        }
    }

    async function connectWallet() {
        try {
            if (!window.ethereum) {
                alert("Please install MiniPay or MetaMask to use TaskChain");
                return;
            }

            const accounts = await window.ethereum.request({
                method: "eth_requestAccounts",
            });

            if (accounts.length > 0) {
                setIsConnected(true);
                setWalletAddress(accounts[0]);
            }
        } catch (error) {
            console.error("Error connecting wallet:", error);
            alert("Failed to connect wallet. Please try again.");
        }
    }

    function handleTaskClick(task: Task) {
        setSelectedTask(task);
    }

    function handleTaskComplete() {
        setSelectedTask(null);
        // Reload current view to refresh data
        const temp = currentView;
        setCurrentView("dashboard");
        setTimeout(() => setCurrentView(temp), 100);
    }

    function handleTaskCreated() {
        setCurrentView("tasks");
    }

    return (
        <div style={{ minHeight: "100vh", background: "#F5F7FA" }}>
            {/* Header */}
            <div
                style={{
                    background: "linear-gradient(135deg, #35D07F 0%, #2CB872 100%)",
                    padding: "20px",
                    color: "white",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
            >
                <div className="taskchain-container">
                    <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 700 }}>
                        ⚡ TaskChain
                    </h1>
                    <p style={{ margin: "4px 0 0 0", opacity: 0.95, fontSize: "14px" }}>
                        Earn cUSD by completing micro-tasks
                    </p>
                </div>
            </div>

            {/* Connection Status */}
            {!isConnected && (
                <div className="taskchain-container" style={{ marginTop: "24px" }}>
                    <div className="task-card" style={{ textAlign: "center", padding: "40px 20px" }}>
                        <h2 style={{ marginBottom: "16px" }}>Welcome to TaskChain!</h2>
                        <p className="task-description" style={{ marginBottom: "24px" }}>
                            Connect your wallet to start earning cUSD by completing tasks.
                        </p>
                        <button className="btn-primary" onClick={connectWallet}>
                            Connect Wallet
                        </button>
                    </div>
                </div>
            )}

            {isConnected && (
                <>
                    {/* Referral Handler */}
                    <ReferralHandler />

                    {/* Navigation */}
                    <div className="taskchain-container" style={{ marginTop: "24px" }}>
                        <div className="taskchain-nav">
                            <button
                                className={`nav-button ${currentView === "tasks" ? "active" : ""}`}
                                onClick={() => setCurrentView("tasks")}
                            >
                                📋 Available Tasks
                            </button>
                            <button
                                className={`nav-button ${currentView === "dashboard" ? "active" : ""}`}
                                onClick={() => setCurrentView("dashboard")}
                            >
                                👤 My Dashboard
                            </button>
                            <button
                                className={`nav-button ${currentView === "leaderboard" ? "active" : ""}`}
                                onClick={() => setCurrentView("leaderboard")}
                            >
                                🏆 Leaderboard
                            </button>
                            <button
                                className={`nav-button ${currentView === "create" ? "active" : ""}`}
                                onClick={() => setCurrentView("create")}
                            >
                                ➕ Create Task
                            </button>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="taskchain-container" style={{ paddingBottom: "40px" }}>
                        {currentView === "tasks" && (
                            <TaskList onTaskClick={handleTaskClick} />
                        )}
                        {currentView === "create" && (
                            <CreateTask onSuccess={handleTaskCreated} />
                        )}
                        {currentView === "dashboard" && <UserDashboard />}
                        {currentView === "leaderboard" && <Leaderboard />}
                    </div>

                    {/* Task Completion Modal */}
                    {selectedTask && (
                        <TaskCompletionModal
                            task={selectedTask}
                            onClose={() => setSelectedTask(null)}
                            onSuccess={handleTaskComplete}
                        />
                    )}
                </>
            )}

            {/* Footer */}
            <div
                style={{
                    background: "#212121",
                    color: "white",
                    padding: "24px",
                    textAlign: "center",
                }}
            >
                <div className="taskchain-container">
                    <p style={{ margin: 0, fontSize: "14px", opacity: 0.8 }}>
                        Built on Celo • Powered by MiniPay • TaskChain v1.0
                    </p>
                    <p style={{ margin: "8px 0 0 0", fontSize: "12px", opacity: 0.6 }}>
                        Earn, Learn, and Grow with TaskChain
                    </p>
                </div>
            </div>
        </div>
    );
}
