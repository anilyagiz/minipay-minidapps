import { useState } from "react";
import { ethers } from "ethers";
import { TASKCHAIN_ABI, CUSD_ABI } from "../contracts/TaskChainABI";
import { TASKCHAIN_ADDRESS, CUSD_ADDRESS } from "../contracts/addresses";
import { TaskType, TaskTypeLabels } from "../types/taskchain";
import { parseCUSD } from "../utils/formatting";
import "../styles/taskchain.css";

interface CreateTaskProps {
    onSuccess: () => void;
}

export default function CreateTask({ onSuccess }: CreateTaskProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [reward, setReward] = useState("1");
    const [maxCompletions, setMaxCompletions] = useState("10");
    const [taskType, setTaskType] = useState<TaskType>(TaskType.SURVEY);
    const [verificationData, setVerificationData] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    async function handleCreateTask(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            if (!window.ethereum) {
                throw new Error("Please connect your wallet");
            }

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const userAddress = await signer.getAddress();

            // Calculate total cost
            const rewardWei = parseCUSD(reward);
            const totalBudget = ethers.BigNumber.from(rewardWei).mul(maxCompletions);
            const platformFee = totalBudget.mul(10).div(100); // 10% fee
            const totalCost = totalBudget.add(platformFee);

            // First approve cUSD spending
            const cUSDContract = new ethers.Contract(CUSD_ADDRESS, CUSD_ABI, signer);

            setMessage("Approving cUSD spending...");
            const approveTx = await cUSDContract.approve(TASKCHAIN_ADDRESS, totalCost);
            await approveTx.wait();

            // Create task
            const taskChainContract = new ethers.Contract(
                TASKCHAIN_ADDRESS,
                TASKCHAIN_ABI,
                signer
            );

            setMessage("Creating task...");
            const createTx = await taskChainContract.createTask(
                title,
                description,
                rewardWei,
                maxCompletions,
                taskType,
                verificationData
            );

            await createTx.wait();

            setMessage("Task created successfully!");

            // Reset form
            setTitle("");
            setDescription("");
            setReward("1");
            setMaxCompletions("10");
            setTaskType(TaskType.SURVEY);
            setVerificationData("");

            setTimeout(() => {
                onSuccess();
            }, 2000);

        } catch (error: any) {
            console.error("Error creating task:", error);
            setMessage(`Error: ${error.message || "Failed to create task"}`);
        } finally {
            setLoading(false);
        }
    }

    const totalBudget = parseFloat(reward) * parseInt(maxCompletions || "0");
    const platformFee = totalBudget * 0.1;
    const totalCost = totalBudget + platformFee;

    return (
        <div className="taskchain-container">
            <h2 style={{ marginBottom: "24px" }}>Create New Task</h2>

            <form onSubmit={handleCreateTask}>
                <div className="form-group">
                    <label className="form-label">Task Title</label>
                    <input
                        type="text"
                        className="form-input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Fill out customer survey"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-textarea"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe what users need to do..."
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Task Type</label>
                    <select
                        className="form-select"
                        value={taskType}
                        onChange={(e) => setTaskType(parseInt(e.target.value) as TaskType)}
                    >
                        {Object.entries(TaskTypeLabels).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label">Reward per Task (cUSD)</label>
                    <input
                        type="number"
                        className="form-input"
                        value={reward}
                        onChange={(e) => setReward(e.target.value)}
                        placeholder="1.0"
                        step="0.1"
                        min="0.1"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Maximum Completions</label>
                    <input
                        type="number"
                        className="form-input"
                        value={maxCompletions}
                        onChange={(e) => setMaxCompletions(e.target.value)}
                        placeholder="10"
                        min="1"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">
                        Verification Data (URL or instructions)
                    </label>
                    <input
                        type="text"
                        className="form-input"
                        value={verificationData}
                        onChange={(e) => setVerificationData(e.target.value)}
                        placeholder="https://survey.example.com"
                        required
                    />
                </div>

                <div className="alert info" style={{ marginBottom: "16px" }}>
                    <div><strong>Cost Breakdown:</strong></div>
                    <div>Task Budget: {totalBudget.toFixed(2)} cUSD</div>
                    <div>Platform Fee (10%): {platformFee.toFixed(2)} cUSD</div>
                    <div><strong>Total Cost: {totalCost.toFixed(2)} cUSD</strong></div>
                </div>

                {message && (
                    <div className={`alert ${message.includes("Error") ? "error" : "success"}`}>
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                >
                    {loading ? "Creating Task..." : `Create Task (${totalCost.toFixed(2)} cUSD)`}
                </button>
            </form>
        </div>
    );
}
