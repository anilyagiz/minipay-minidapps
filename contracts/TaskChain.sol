// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract TaskChain {
    IERC20 public cUSD;
    address public owner;
    uint256 public platformFeePercentage = 10; // 10% platform fee
    uint256 public taskCounter = 0;

    struct Task {
        uint256 id;
        address creator;
        string title;
        string description;
        uint256 reward;
        uint256 totalBudget;
        uint256 remainingBudget;
        uint256 maxCompletions;
        uint256 completedCount;
        bool isActive;
        TaskType taskType;
        string verificationData; // URL or data needed for verification
    }

    enum TaskType {
        SURVEY,
        SOCIAL_MEDIA,
        APP_TEST,
        DATA_LABELING,
        PHOTO_VIDEO,
        REFERRAL
    }

    struct TaskCompletion {
        address user;
        uint256 taskId;
        uint256 timestamp;
        string proof;
        bool verified;
        bool paid;
    }

    struct UserStats {
        uint256 tasksCompleted;
        uint256 totalEarned;
        uint256 referralCount;
        address referrer;
    }

    mapping(uint256 => Task) public tasks;
    mapping(address => UserStats) public userStats;
    mapping(uint256 => mapping(address => TaskCompletion)) public taskCompletions;
    mapping(address => uint256[]) public userCompletedTasks;
    mapping(uint256 => address[]) public taskCompletors;

    uint256 public totalTasksCreated;
    uint256 public totalRewardsPaid;
    uint256 public totalPlatformFees;

    event TaskCreated(uint256 indexed taskId, address indexed creator, uint256 reward, uint256 maxCompletions);
    event TaskCompleted(uint256 indexed taskId, address indexed user, string proof);
    event TaskVerified(uint256 indexed taskId, address indexed user, uint256 reward);
    event ReferralRecorded(address indexed referrer, address indexed referred, uint256 bonus);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor(address _cUSDAddress) {
        cUSD = IERC20(_cUSDAddress);
        owner = msg.sender;
    }

    // Create a new task
    function createTask(
        string memory _title,
        string memory _description,
        uint256 _reward,
        uint256 _maxCompletions,
        TaskType _taskType,
        string memory _verificationData
    ) external {
        uint256 totalBudget = _reward * _maxCompletions;
        uint256 platformFee = (totalBudget * platformFeePercentage) / 100;
        uint256 totalRequired = totalBudget + platformFee;

        require(cUSD.transferFrom(msg.sender, address(this), totalRequired), "Transfer failed");

        taskCounter++;
        tasks[taskCounter] = Task({
            id: taskCounter,
            creator: msg.sender,
            title: _title,
            description: _description,
            reward: _reward,
            totalBudget: totalBudget,
            remainingBudget: totalBudget,
            maxCompletions: _maxCompletions,
            completedCount: 0,
            isActive: true,
            taskType: _taskType,
            verificationData: _verificationData
        });

        totalPlatformFees += platformFee;
        totalTasksCreated++;

        emit TaskCreated(taskCounter, msg.sender, _reward, _maxCompletions);
    }

    // Submit task completion
    function submitTaskCompletion(uint256 _taskId, string memory _proof) external {
        Task storage task = tasks[_taskId];
        require(task.isActive, "Task is not active");
        require(task.completedCount < task.maxCompletions, "Task is fully completed");
        require(!taskCompletions[_taskId][msg.sender].verified, "Already completed this task");

        taskCompletions[_taskId][msg.sender] = TaskCompletion({
            user: msg.sender,
            taskId: _taskId,
            timestamp: block.timestamp,
            proof: _proof,
            verified: false,
            paid: false
        });

        emit TaskCompleted(_taskId, msg.sender, _proof);
    }

    // Verify and pay for task completion (called by task creator or owner)
    function verifyAndPay(uint256 _taskId, address _user) external {
        Task storage task = tasks[_taskId];
        require(msg.sender == task.creator || msg.sender == owner, "Not authorized");

        TaskCompletion storage completion = taskCompletions[_taskId][_user];
        require(!completion.verified, "Already verified");
        require(!completion.paid, "Already paid");

        completion.verified = true;
        completion.paid = true;

        task.completedCount++;
        task.remainingBudget -= task.reward;

        userStats[_user].tasksCompleted++;
        userStats[_user].totalEarned += task.reward;
        userCompletedTasks[_user].push(_taskId);
        taskCompletors[_taskId].push(_user);

        totalRewardsPaid += task.reward;

        if (task.completedCount >= task.maxCompletions) {
            task.isActive = false;
        }

        require(cUSD.transfer(_user, task.reward), "Payment failed");

        // Referral bonus
        if (userStats[_user].referrer != address(0)) {
            uint256 referralBonus = (task.reward * 5) / 100; // 5% referral bonus
            address referrer = userStats[_user].referrer;
            userStats[referrer].totalEarned += referralBonus;
            require(cUSD.transfer(referrer, referralBonus), "Referral bonus failed");
            emit ReferralRecorded(referrer, _user, referralBonus);
        }

        emit TaskVerified(_taskId, _user, task.reward);
    }

    // Record referral
    function recordReferral(address _referrer) external {
        require(userStats[msg.sender].referrer == address(0), "Referrer already set");
        require(_referrer != msg.sender, "Cannot refer yourself");
        require(_referrer != address(0), "Invalid referrer");

        userStats[msg.sender].referrer = _referrer;
        userStats[_referrer].referralCount++;
    }

    // Get user tasks
    function getUserCompletedTasks(address _user) external view returns (uint256[] memory) {
        return userCompletedTasks[_user];
    }

    // Get task completors
    function getTaskCompletors(uint256 _taskId) external view returns (address[] memory) {
        return taskCompletors[_taskId];
    }

    // Get active tasks
    function getActiveTasks() external view returns (uint256[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 1; i <= taskCounter; i++) {
            if (tasks[i].isActive) {
                activeCount++;
            }
        }

        uint256[] memory activeTasks = new uint256[](activeCount);
        uint256 index = 0;
        for (uint256 i = 1; i <= taskCounter; i++) {
            if (tasks[i].isActive) {
                activeTasks[index] = i;
                index++;
            }
        }

        return activeTasks;
    }

    // Withdraw platform fees
    function withdrawPlatformFees() external onlyOwner {
        require(cUSD.transfer(owner, totalPlatformFees), "Withdrawal failed");
        totalPlatformFees = 0;
    }

    // Update platform fee
    function setPlatformFee(uint256 _newFeePercentage) external onlyOwner {
        require(_newFeePercentage <= 20, "Fee too high");
        platformFeePercentage = _newFeePercentage;
    }

    // Cancel task (only if no completions yet)
    function cancelTask(uint256 _taskId) external {
        Task storage task = tasks[_taskId];
        require(msg.sender == task.creator || msg.sender == owner, "Not authorized");
        require(task.completedCount == 0, "Task has completions");

        task.isActive = false;

        // Refund creator
        uint256 refundAmount = task.totalBudget;
        require(cUSD.transfer(task.creator, refundAmount), "Refund failed");
    }
}
