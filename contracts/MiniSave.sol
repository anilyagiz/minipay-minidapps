// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

/**
 * MiniSave - Simple DeFi Savings & Staking Platform
 * Features:
 * - Flexible staking (withdraw anytime)
 * - Locked staking (higher APY)
 * - Savings circles (group savings)
 * - Referral rewards
 */
contract MiniSave {
    IERC20 public cUSD;
    address public owner;

    // Staking Configuration
    uint256 public flexibleAPY = 800; // 8% APY (800 / 10000)
    uint256 public lockedAPY = 1500; // 15% APY (1500 / 10000)
    uint256 public lockDuration = 30 days;

    // Referral rewards
    uint256 public referralBonus = 50; // 0.5% of stake (50 / 10000)

    struct Stake {
        uint256 amount;
        uint256 startTime;
        uint256 lastClaimTime;
        bool isLocked;
        uint256 unlockTime;
    }

    struct SavingsCircle {
        uint256 id;
        address creator;
        string name;
        uint256 monthlyAmount;
        uint256 duration; // in months
        uint256 memberCount;
        uint256 maxMembers;
        uint256 currentRound;
        bool isActive;
        address[] members;
        mapping(address => bool) isMember;
        mapping(address => uint256) contributions;
        mapping(uint256 => address) payoutRecipient; // round => recipient
    }

    struct UserStats {
        uint256 totalStaked;
        uint256 totalEarned;
        uint256 referralEarnings;
        address referrer;
        uint256 referralCount;
    }

    mapping(address => Stake) public flexibleStakes;
    mapping(address => Stake) public lockedStakes;
    mapping(address => UserStats) public userStats;

    // Savings Circles
    mapping(uint256 => SavingsCircle) public savingsCircles;
    uint256 public circleCounter;

    mapping(address => uint256[]) public userCircles;

    uint256 public totalStaked;
    uint256 public totalRewardsPaid;

    event Staked(address indexed user, uint256 amount, bool isLocked);
    event Withdrawn(address indexed user, uint256 amount, bool isLocked);
    event RewardClaimed(address indexed user, uint256 reward);
    event CircleCreated(uint256 indexed circleId, address creator, string name);
    event CircleJoined(uint256 indexed circleId, address member);
    event PayoutMade(uint256 indexed circleId, uint256 round, address recipient, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(address _cUSDAddress) {
        cUSD = IERC20(_cUSDAddress);
        owner = msg.sender;
    }

    // ========== STAKING FUNCTIONS ==========

    function stakeFlexible(uint256 _amount, address _referrer) external {
        require(_amount > 0, "Amount must be > 0");
        require(cUSD.transferFrom(msg.sender, address(this), _amount), "Transfer failed");

        Stake storage stake = flexibleStakes[msg.sender];

        // Claim pending rewards first
        if (stake.amount > 0) {
            _claimRewards(msg.sender, false);
        }

        stake.amount += _amount;
        stake.startTime = block.timestamp;
        stake.lastClaimTime = block.timestamp;
        stake.isLocked = false;

        userStats[msg.sender].totalStaked += _amount;
        totalStaked += _amount;

        // Handle referral
        if (_referrer != address(0) && _referrer != msg.sender && userStats[msg.sender].referrer == address(0)) {
            userStats[msg.sender].referrer = _referrer;
            userStats[_referrer].referralCount++;

            uint256 bonus = (_amount * referralBonus) / 10000;
            userStats[_referrer].referralEarnings += bonus;
            require(cUSD.transfer(_referrer, bonus), "Referral bonus failed");
        }

        emit Staked(msg.sender, _amount, false);
    }

    function stakeLocked(uint256 _amount, address _referrer) external {
        require(_amount > 0, "Amount must be > 0");
        require(lockedStakes[msg.sender].amount == 0, "Already have locked stake");
        require(cUSD.transferFrom(msg.sender, address(this), _amount), "Transfer failed");

        Stake storage stake = lockedStakes[msg.sender];
        stake.amount = _amount;
        stake.startTime = block.timestamp;
        stake.lastClaimTime = block.timestamp;
        stake.isLocked = true;
        stake.unlockTime = block.timestamp + lockDuration;

        userStats[msg.sender].totalStaked += _amount;
        totalStaked += _amount;

        // Handle referral
        if (_referrer != address(0) && _referrer != msg.sender && userStats[msg.sender].referrer == address(0)) {
            userStats[msg.sender].referrer = _referrer;
            userStats[_referrer].referralCount++;

            uint256 bonus = (_amount * referralBonus) / 10000;
            userStats[_referrer].referralEarnings += bonus;
            require(cUSD.transfer(_referrer, bonus), "Referral bonus failed");
        }

        emit Staked(msg.sender, _amount, true);
    }

    function withdrawFlexible(uint256 _amount) external {
        Stake storage stake = flexibleStakes[msg.sender];
        require(stake.amount >= _amount, "Insufficient stake");

        _claimRewards(msg.sender, false);

        stake.amount -= _amount;
        totalStaked -= _amount;

        require(cUSD.transfer(msg.sender, _amount), "Transfer failed");
        emit Withdrawn(msg.sender, _amount, false);
    }

    function withdrawLocked() external {
        Stake storage stake = lockedStakes[msg.sender];
        require(stake.amount > 0, "No locked stake");
        require(block.timestamp >= stake.unlockTime, "Still locked");

        _claimRewards(msg.sender, true);

        uint256 amount = stake.amount;
        stake.amount = 0;
        totalStaked -= amount;

        require(cUSD.transfer(msg.sender, amount), "Transfer failed");
        emit Withdrawn(msg.sender, amount, true);
    }

    function claimRewards(bool isLocked) external {
        _claimRewards(msg.sender, isLocked);
    }

    function _claimRewards(address user, bool isLocked) internal {
        Stake storage stake = isLocked ? lockedStakes[user] : flexibleStakes[user];

        if (stake.amount == 0) return;

        uint256 reward = calculateRewards(user, isLocked);
        if (reward > 0) {
            stake.lastClaimTime = block.timestamp;
            userStats[user].totalEarned += reward;
            totalRewardsPaid += reward;

            require(cUSD.transfer(user, reward), "Reward transfer failed");
            emit RewardClaimed(user, reward);
        }
    }

    function calculateRewards(address user, bool isLocked) public view returns (uint256) {
        Stake storage stake = isLocked ? lockedStakes[user] : flexibleStakes[user];

        if (stake.amount == 0) return 0;

        uint256 timeStaked = block.timestamp - stake.lastClaimTime;
        uint256 apy = isLocked ? lockedAPY : flexibleAPY;

        // Reward = (stake * APY * time) / (365 days * 10000)
        return (stake.amount * apy * timeStaked) / (365 days * 10000);
    }

    // ========== SAVINGS CIRCLE FUNCTIONS ==========

    function createSavingsCircle(
        string memory _name,
        uint256 _monthlyAmount,
        uint256 _durationMonths,
        uint256 _maxMembers
    ) external {
        require(_maxMembers >= 2 && _maxMembers <= 20, "Invalid member count");
        require(_durationMonths == _maxMembers, "Duration must equal members");

        circleCounter++;
        SavingsCircle storage circle = savingsCircles[circleCounter];

        circle.id = circleCounter;
        circle.creator = msg.sender;
        circle.name = _name;
        circle.monthlyAmount = _monthlyAmount;
        circle.duration = _durationMonths;
        circle.maxMembers = _maxMembers;
        circle.isActive = true;

        circle.members.push(msg.sender);
        circle.isMember[msg.sender] = true;
        circle.memberCount = 1;

        userCircles[msg.sender].push(circleCounter);

        emit CircleCreated(circleCounter, msg.sender, _name);
    }

    function joinSavingsCircle(uint256 _circleId) external {
        SavingsCircle storage circle = savingsCircles[_circleId];
        require(circle.isActive, "Circle not active");
        require(!circle.isMember[msg.sender], "Already member");
        require(circle.memberCount < circle.maxMembers, "Circle full");

        circle.members.push(msg.sender);
        circle.isMember[msg.sender] = true;
        circle.memberCount++;

        userCircles[msg.sender].push(_circleId);

        emit CircleJoined(_circleId, msg.sender);
    }

    function contributeToCircle(uint256 _circleId) external {
        SavingsCircle storage circle = savingsCircles[_circleId];
        require(circle.isMember[msg.sender], "Not a member");
        require(circle.isActive, "Circle not active");

        require(
            cUSD.transferFrom(msg.sender, address(this), circle.monthlyAmount),
            "Transfer failed"
        );

        circle.contributions[msg.sender] += circle.monthlyAmount;
    }

    function processPayout(uint256 _circleId, uint256 _round, address _recipient) external {
        SavingsCircle storage circle = savingsCircles[_circleId];
        require(msg.sender == circle.creator, "Only creator");
        require(circle.isMember[_recipient], "Not a member");
        require(_round == circle.currentRound, "Invalid round");

        uint256 payout = circle.monthlyAmount * circle.memberCount;
        circle.payoutRecipient[_round] = _recipient;
        circle.currentRound++;

        if (circle.currentRound >= circle.duration) {
            circle.isActive = false;
        }

        require(cUSD.transfer(_recipient, payout), "Payout failed");
        emit PayoutMade(_circleId, _round, _recipient, payout);
    }

    // ========== VIEW FUNCTIONS ==========

    function getCircleMembers(uint256 _circleId) external view returns (address[] memory) {
        return savingsCircles[_circleId].members;
    }

    function getUserCircles(address _user) external view returns (uint256[] memory) {
        return userCircles[_user];
    }

    function getTotalStake(address _user) external view returns (uint256) {
        return flexibleStakes[_user].amount + lockedStakes[_user].amount;
    }

    function getPendingRewards(address _user) external view returns (uint256, uint256) {
        return (
            calculateRewards(_user, false),
            calculateRewards(_user, true)
        );
    }

    // ========== OWNER FUNCTIONS ==========

    function updateAPY(uint256 _flexibleAPY, uint256 _lockedAPY) external onlyOwner {
        flexibleAPY = _flexibleAPY;
        lockedAPY = _lockedAPY;
    }

    function fundRewards(uint256 _amount) external {
        require(cUSD.transferFrom(msg.sender, address(this), _amount), "Transfer failed");
    }

    function emergencyWithdraw() external onlyOwner {
        uint256 balance = cUSD.balanceOf(address(this));
        require(cUSD.transfer(owner, balance), "Transfer failed");
    }
}
