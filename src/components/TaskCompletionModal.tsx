import { useState } from "react";
import { ethers } from "ethers";
import { TASKCHAIN_ABI } from "../contracts/TaskChainABI";
import { TASKCHAIN_ADDRESS } from "../contracts/addresses";
import { Task, TaskTypeLabels } from "../types/taskchain";
import { formatCUSD, getTaskTypeColor } from "../utils/formatting";
import "../styles/taskchain.css";

interface TaskCompletionModalProps {
    task: Task;
    onClose: () => void;
    onSuccess: () => void;
}

export default function TaskCompletionModal({
    task,
    onClose,
    onSuccess,
}: TaskCompletionModalProps) {
    const [proof, setProof] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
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

            setMessage("Submitting task completion...");
            const tx = await contract.submitTaskCompletion(task.id, proof);
            await tx.wait();

            setMessage(
                "Task submitted successfully! Waiting for verification from task creator."
            );

            setTimeout(() => {
                onSuccess();
            }, 3000);

        } catch (error: any) {
            console.error("Error submitting task:", error);
            setMessage(`Error: ${error.message || "Failed to submit task"}`);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Complete Task</h2>
                    <button className="modal-close" onClick={onClose}>
                        ×
                    </button>
                </div>

                <div
                    className="task-type-badge"
                    style={{ backgroundColor: getTaskTypeColor(task.taskType) }}
                >
                    {TaskTypeLabels[task.taskType]}
                </div>

                <h3 className="task-title">{task.title}</h3>
                <p className="task-description">{task.description}</p>

                <div
                    className="alert info"
                    style={{ marginTop: "16px", marginBottom: "16px" }}
                >
                    <strong>Reward: {formatCUSD(task.reward)} cUSD</strong>
                    <div style={{ marginTop: "8px", fontSize: "13px" }}>
                        Plus 5% referral bonus for your referrer if you have one!
                    </div>
                </div>

                {task.verificationData && (
                    <div style={{ marginBottom: "16px" }}>
                        <strong className="form-label">Task Link:</strong>
                        <div style={{ marginTop: "8px" }}>
                            <a
                                href={task.verificationData}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "#35D07F", wordBreak: "break-all" }}
                            >
                                {task.verificationData}
                            </a>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">
                            Proof of Completion
                            <span style={{ color: "#757575", fontWeight: 400 }}>
                                {" "}
                                (Screenshot URL, confirmation code, etc.)
                            </span>
                        </label>
                        <textarea
                            className="form-textarea"
                            value={proof}
                            onChange={(e) => setProof(e.target.value)}
                            placeholder="Paste your proof here (e.g., screenshot link, completion code, etc.)"
                            required
                            rows={4}
                        />
                    </div>

                    {message && (
                        <div
                            className={`alert ${
                                message.includes("Error") ? "error" : "success"
                            }`}
                        >
                            {message}
                        </div>
                    )}

                    <div style={{ display: "flex", gap: "12px" }}>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                            style={{ flex: 1 }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                            style={{ flex: 1 }}
                        >
                            {loading ? "Submitting..." : "Submit Task"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
