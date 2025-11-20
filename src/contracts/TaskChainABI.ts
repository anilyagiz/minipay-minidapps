export const TASKCHAIN_ABI = [
    "function createTask(string memory _title, string memory _description, uint256 _reward, uint256 _maxCompletions, uint8 _taskType, string memory _verificationData) external",
    "function submitTaskCompletion(uint256 _taskId, string memory _proof) external",
    "function verifyAndPay(uint256 _taskId, address _user) external",
    "function recordReferral(address _referrer) external",
    "function getUserCompletedTasks(address _user) external view returns (uint256[] memory)",
    "function getTaskCompletors(uint256 _taskId) external view returns (address[] memory)",
    "function getActiveTasks() external view returns (uint256[] memory)",
    "function tasks(uint256 taskId) external view returns (uint256 id, address creator, string memory title, string memory description, uint256 reward, uint256 totalBudget, uint256 remainingBudget, uint256 maxCompletions, uint256 completedCount, bool isActive, uint8 taskType, string memory verificationData)",
    "function userStats(address user) external view returns (uint256 tasksCompleted, uint256 totalEarned, uint256 referralCount, address referrer)",
    "function taskCompletions(uint256 taskId, address user) external view returns (address user, uint256 taskId, uint256 timestamp, string memory proof, bool verified, bool paid)",
    "function taskCounter() external view returns (uint256)",
    "function totalTasksCreated() external view returns (uint256)",
    "function totalRewardsPaid() external view returns (uint256)",
    "function platformFeePercentage() external view returns (uint256)",
    "event TaskCreated(uint256 indexed taskId, address indexed creator, uint256 reward, uint256 maxCompletions)",
    "event TaskCompleted(uint256 indexed taskId, address indexed user, string proof)",
    "event TaskVerified(uint256 indexed taskId, address indexed user, uint256 reward)",
    "event ReferralRecorded(address indexed referrer, address indexed referred, uint256 bonus)",
];

// cUSD Token ABI (minimal)
export const CUSD_ABI = [
    "function approve(address spender, uint256 amount) external returns (bool)",
    "function allowance(address owner, address spender) external view returns (uint256)",
    "function balanceOf(address account) external view returns (uint256)",
];
