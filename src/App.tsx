import { useState, useEffect } from "react";
import StakingInterface from "./components/StakingInterface";
import SavingsCircles from "./components/SavingsCircles";
import Dashboard from "./components/Dashboard";
import "./styles/minisave.css";

type View = "stake" | "circles" | "dashboard";

export default function App() {
    const [currentView, setCurrentView] = useState<View>("stake");
    const [isConnected, setIsConnected] = useState(false);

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
                }
            } catch (error) {
                console.error("Error checking connection:", error);
            }
        }
    }

    async function connectWallet() {
        try {
            if (!window.ethereum) {
                alert("Please install MiniPay or MetaMask to use MiniSave");
                return;
            }

            const accounts = await window.ethereum.request({
                method: "eth_requestAccounts",
            });

            if (accounts.length > 0) {
                setIsConnected(true);
            }
        } catch (error) {
            console.error("Error connecting wallet:", error);
            alert("Failed to connect wallet. Please try again.");
        }
    }

    return (
        <div style={{ minHeight: "100vh", background: "#F5F7FA" }}>
            {/* Header */}
            <div
                style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    padding: "24px 20px",
                    color: "white",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
            >
                <div className="minisave-container">
                    <h1 style={{ margin: 0, fontSize: "32px", fontWeight: 700 }}>
                        💰 MiniSave
                    </h1>
                    <p style={{ margin: "6px 0 0 0", opacity: 0.95, fontSize: "15px" }}>
                        Stake, Save, and Earn with Celo
                    </p>
                </div>
            </div>

            {/* Connection Status */}
            {!isConnected && (
                <div className="minisave-container" style={{ marginTop: "32px" }}>
                    <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
                        <h2 style={{ marginBottom: "16px", fontSize: "24px" }}>Welcome to MiniSave!</h2>
                        <p style={{ color: "#616161", marginBottom: "32px", fontSize: "16px" }}>
                            The simplest way to earn yield on your cUSD
                        </p>
                        <div style={{ maxWidth: "500px", margin: "0 auto 32px" }}>
                            <div style={{ display: "grid", gap: "12px", textAlign: "left" }}>
                                <div style={{ padding: "16px", background: "#f3f4ff", borderRadius: "8px" }}>
                                    🏦 <strong>Flexible Staking:</strong> 8% APY, withdraw anytime
                                </div>
                                <div style={{ padding: "16px", background: "#f3f4ff", borderRadius: "8px" }}>
                                    🔒 <strong>Locked Staking:</strong> 15% APY, 30-day lock
                                </div>
                                <div style={{ padding: "16px", background: "#f3f4ff", borderRadius: "8px" }}>
                                    💰 <strong>Savings Circles:</strong> Traditional Ajo/Susu on blockchain
                                </div>
                            </div>
                        </div>
                        <button className="btn btn-primary" onClick={connectWallet}>
                            Connect Wallet to Start
                        </button>
                    </div>
                </div>
            )}

            {isConnected && (
                <>
                    {/* Navigation */}
                    <div className="minisave-container" style={{ marginTop: "32px" }}>
                        <div className="tabs">
                            <button
                                className={`tab-button ${currentView === "stake" ? "active" : ""}`}
                                onClick={() => setCurrentView("stake")}
                            >
                                🏦 Staking
                            </button>
                            <button
                                className={`tab-button ${currentView === "circles" ? "active" : ""}`}
                                onClick={() => setCurrentView("circles")}
                            >
                                💰 Savings Circles
                            </button>
                            <button
                                className={`tab-button ${currentView === "dashboard" ? "active" : ""}`}
                                onClick={() => setCurrentView("dashboard")}
                            >
                                📊 Dashboard
                            </button>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="minisave-container" style={{ paddingBottom: "48px" }}>
                        {currentView === "stake" && <StakingInterface />}
                        {currentView === "circles" && <SavingsCircles />}
                        {currentView === "dashboard" && <Dashboard />}
                    </div>
                </>
            )}

            {/* Footer */}
            <div
                style={{
                    background: "#212121",
                    color: "white",
                    padding: "32px 20px",
                    textAlign: "center",
                }}
            >
                <div className="minisave-container">
                    <p style={{ margin: 0, fontSize: "15px", opacity: 0.9 }}>
                        Built on Celo • Powered by MiniPay
                    </p>
                    <p style={{ margin: "12px 0 0 0", fontSize: "13px", opacity: 0.7 }}>
                        MiniSave - Simple DeFi for Everyone
                    </p>
                </div>
            </div>
        </div>
    );
}
