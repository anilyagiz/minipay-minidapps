export const MINISAVE_ABI = [
    // Staking Functions
    "function stakeFlexible(uint256 _amount, address _referrer) external",
    "function stakeLocked(uint256 _amount, address _referrer) external",
    "function withdrawFlexible(uint256 _amount) external",
    "function withdrawLocked() external",
    "function claimRewards(bool isLocked) external",

    // Savings Circle Functions
    "function createSavingsCircle(string memory _name, uint256 _monthlyAmount, uint256 _durationMonths, uint256 _maxMembers) external",
    "function joinSavingsCircle(uint256 _circleId) external",
    "function contributeToCircle(uint256 _circleId) external",
    "function processPayout(uint256 _circleId, uint256 _round, address _recipient) external",

    // View Functions
    "function flexibleStakes(address user) external view returns (uint256 amount, uint256 startTime, uint256 lastClaimTime, bool isLocked, uint256 unlockTime)",
    "function lockedStakes(address user) external view returns (uint256 amount, uint256 startTime, uint256 lastClaimTime, bool isLocked, uint256 unlockTime)",
    "function userStats(address user) external view returns (uint256 totalStaked, uint256 totalEarned, uint256 referralEarnings, address referrer, uint256 referralCount)",
    "function calculateRewards(address user, bool isLocked) external view returns (uint256)",
    "function getTotalStake(address _user) external view returns (uint256)",
    "function getPendingRewards(address _user) external view returns (uint256, uint256)",
    "function getCircleMembers(uint256 _circleId) external view returns (address[] memory)",
    "function getUserCircles(address _user) external view returns (uint256[] memory)",
    "function savingsCircles(uint256 id) external view returns (uint256 id, address creator, string memory name, uint256 monthlyAmount, uint256 duration, uint256 memberCount, uint256 maxMembers, uint256 currentRound, bool isActive)",

    // State Variables
    "function flexibleAPY() external view returns (uint256)",
    "function lockedAPY() external view returns (uint256)",
    "function lockDuration() external view returns (uint256)",
    "function totalStaked() external view returns (uint256)",
    "function totalRewardsPaid() external view returns (uint256)",
    "function circleCounter() external view returns (uint256)",

    // Events
    "event Staked(address indexed user, uint256 amount, bool isLocked)",
    "event Withdrawn(address indexed user, uint256 amount, bool isLocked)",
    "event RewardClaimed(address indexed user, uint256 reward)",
    "event CircleCreated(uint256 indexed circleId, address creator, string name)",
    "event CircleJoined(uint256 indexed circleId, address member)",
    "event PayoutMade(uint256 indexed circleId, uint256 round, address recipient, uint256 amount)",
];

export const CUSD_ABI = [
    "function approve(address spender, uint256 amount) external returns (bool)",
    "function allowance(address owner, address spender) external view returns (uint256)",
    "function balanceOf(address account) external view returns (uint256)",
];
