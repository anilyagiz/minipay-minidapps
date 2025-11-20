import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { TASKCHAIN_ABI } from "../contracts/TaskChainABI";
import { TASKCHAIN_ADDRESS } from "../contracts/addresses";
import { Task, TaskType, TaskTypeLabels } from "../types/taskchain";
import { formatCUSD, getTaskTypeColor } from "../utils/formatting";
import "../styles/taskchain.css";

interface TaskListProps {
    onTaskClick: (task: Task) => void;
}

export default function TaskList({ onTaskClick }: TaskListProps) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<TaskType | null>(null);

    useEffect(() => {
        loadTasks();
    }, []);

    async function loadTasks() {
        try {
            if (!window.ethereum) return;

            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const contract = new ethers.Contract(
                TASKCHAIN_ADDRESS,
                TASKCHAIN_ABI,
                provider
            );

            const activeTaskIds = await contract.getActiveTasks();
            const loadedTasks: Task[] = [];

            for (const taskId of activeTaskIds) {
                const taskData = await contract.tasks(taskId);
                loadedTasks.push({
                    id: taskData.id.toNumber(),
                    creator: taskData.creator,
                    title: taskData.title,
                    description: taskData.description,
                    reward: taskData.reward.toString(),
                    totalBudget: taskData.totalBudget.toString(),
                    remainingBudget: taskData.remainingBudget.toString(),
                    maxCompletions: taskData.maxCompletions.toNumber(),
                    completedCount: taskData.completedCount.toNumber(),
                    isActive: taskData.isActive,
                    taskType: taskData.taskType,
                    verificationData: taskData.verificationData,
                });
            }

            setTasks(loadedTasks);
        } catch (error) {
            console.error("Error loading tasks:", error);
        } finally {
            setLoading(false);
        }
    }

    const filteredTasks = filter !== null
        ? tasks.filter(task => task.taskType === filter)
        : tasks;

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
                <p>Loading tasks...</p>
            </div>
        );
    }

    return (
        <div>
            <div className="taskchain-nav">
                <button
                    className={`nav-button ${filter === null ? 'active' : ''}`}
                    onClick={() => setFilter(null)}
                >
                    All Tasks ({tasks.length})
                </button>
                {Object.entries(TaskTypeLabels).map(([key, label]) => {
                    const taskType = parseInt(key) as TaskType;
                    const count = tasks.filter(t => t.taskType === taskType).length;
                    return (
                        <button
                            key={key}
                            className={`nav-button ${filter === taskType ? 'active' : ''}`}
                            onClick={() => setFilter(taskType)}
                        >
                            {label} ({count})
                        </button>
                    );
                })}
            </div>

            {filteredTasks.length === 0 ? (
                <div className="alert info">
                    No tasks available. Check back later!
                </div>
            ) : (
                <div>
                    {filteredTasks.map((task) => (
                        <div key={task.id} className="task-card">
                            <div className="task-header">
                                <div>
                                    <div
                                        className="task-type-badge"
                                        style={{ backgroundColor: getTaskTypeColor(task.taskType) }}
                                    >
                                        {TaskTypeLabels[task.taskType]}
                                    </div>
                                    <h3 className="task-title">{task.title}</h3>
                                </div>
                                <div className="task-reward">
                                    {formatCUSD(task.reward)} cUSD
                                </div>
                            </div>

                            <p className="task-description">{task.description}</p>

                            <div className="task-stats">
                                <span>
                                    📊 {task.completedCount} / {task.maxCompletions} completed
                                </span>
                                <span>
                                    💰 {formatCUSD(task.remainingBudget)} cUSD remaining
                                </span>
                            </div>

                            <div className="task-progress">
                                <div
                                    className="task-progress-bar"
                                    style={{
                                        width: `${(task.completedCount / task.maxCompletions) * 100}%`,
                                    }}
                                ></div>
                            </div>

                            <button
                                className="btn-primary"
                                onClick={() => onTaskClick(task)}
                                disabled={task.completedCount >= task.maxCompletions}
                            >
                                {task.completedCount >= task.maxCompletions
                                    ? "Task Completed"
                                    : "Start Task"}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
