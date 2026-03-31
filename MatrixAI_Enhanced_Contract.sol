// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title MatrixAI Enhanced Contract
 * @dev Enhanced version with investment limits, individual profit pause, auto-bot activation,
 *      referral daily earnings, and cross-chain support
 */
contract MatrixAIEnhanced is Ownable, ReentrancyGuard {
    
    // ============ Constants ============
    uint256 public constant BP_DENOM = 10000;
    uint256 public constant CODE_COOLDOWN = 1 days;
    
    // ============ State Variables ============
    IERC20 public usdt;
    uint8 public tokenDecimals;
    address public adminWallet;
    
    // Pricing & Settings
    uint256 public botPrice = 500 * 10**18; // 500 USDT
    uint256 public minDeposit = 100 * 10**18; // 100 USDT
    uint256 public maxDepositPerUser = 50000 * 10**18; // 50,000 USDT per user (NEW)
    uint256 public lockDuration = 30 days;
    uint256 public dailyRateBp = 20; // 0.20% daily
    uint256 public communityPoolBp = 1000; // 10% to community pool
    uint256 public referralDailyEarningBp = 50; // 0.5% daily from downline stakes (NEW)
    
    // Global State
    uint256 public totalStaked;
    uint256 public adminEarnings;
    uint256 public communityPoolBalance;
    uint256 public totalReferralPending;
    bool public paused;
    uint256 public lastEmergencyWithdrawTime;
    
    // User Data
    mapping(address => uint256) public depositBalance;
    mapping(address => uint256) public depositTimestamp;
    mapping(address => uint256) public lastProfitClaim;
    mapping(address => uint256) public referralPending;
    mapping(address => address) public referrerOf;
    mapping(address => uint256) public referralCount;
    mapping(address => bool) public hasFreeBot;
    mapping(address => bool) public profitWithdrawalPaused; // NEW: per-user profit pause
    mapping(address => uint256) public totalReferralEarned; // NEW: track total referral earnings
    
    // Referral Code System
    mapping(address => string) public referralCodeOf;
    mapping(string => address) public addressOfCode;
    mapping(address => uint256) public lastCodeGenerationTime;
    
    // Cross-Chain Support (NEW)
    mapping(uint256 => bool) public supportedChains; // chainId => isSupported
    mapping(address => mapping(uint256 => uint256)) public userStakePerChain; // user => chainId => amount
    
    // ============ Events ============
    event Paused();
    event Resumed();
    event Deposit(address indexed user, uint256 amount);
    event WithdrawStake(address indexed user, uint256 amount);
    event ProfitClaimed(address indexed user, uint256 amount);
    event ReferralClaimed(address indexed referrer, uint256 amount);
    event ReferralDailyEarning(address indexed referrer, address indexed downline, uint256 amount); // NEW
    event BotPurchased(address indexed buyer, address indexed referrer, uint256 paid, uint256 adminPart, uint256 refPart);
    event BotActivated(address indexed user); // NEW
    event FreeBotGiven(address indexed admin, address indexed to);
    event AdminWalletChanged(address indexed newAdmin);
    event AdminClaimed(address indexed admin, uint256 amount);
    event EmergencyWithdraw(address indexed admin, address indexed to, uint256 tokenAmt, uint256 bnbAmt);
    event ReferralCodeGenerated(address indexed user, string code);
    event ProfitWithdrawalPaused(address indexed user); // NEW
    event ProfitWithdrawalResumed(address indexed user); // NEW
    event MaxDepositUpdated(uint256 newMax); // NEW
    event ReferralDailyRateUpdated(uint256 newRate); // NEW
    event ChainSupported(uint256 indexed chainId, bool supported); // NEW
    
    // ============ Constructor ============
    constructor(
        address _usdt,
        uint8 _decimals,
        address _adminWallet
    ) {
        require(_usdt != address(0), "Invalid USDT address");
        require(_adminWallet != address(0), "Invalid admin wallet");
        
        usdt = IERC20(_usdt);
        tokenDecimals = _decimals;
        adminWallet = _adminWallet;
        
        // Initialize supported chains (BSC=56, Base=8453)
        supportedChains[56] = true;
        supportedChains[8453] = true;
    }
    
    // ============ Modifiers ============
    modifier notPaused() {
        require(!paused, "Contract is paused");
        _;
    }
    
    modifier onlyAdmin() {
        require(msg.sender == owner() || msg.sender == adminWallet, "Only admin can call");
        _;
    }
    
    // ============ Admin Functions ============
    
    function setAdminWallet(address _admin) external onlyOwner {
        require(_admin != address(0), "Invalid address");
        adminWallet = _admin;
        emit AdminWalletChanged(_admin);
    }
    
    function setBotPrice(uint256 _price) external onlyAdmin {
        botPrice = _price;
    }
    
    function setMinDeposit(uint256 _min) external onlyAdmin {
        minDeposit = _min;
    }
    
    function setMaxDepositPerUser(uint256 _max) external onlyAdmin {
        maxDepositPerUser = _max;
        emit MaxDepositUpdated(_max);
    }
    
    function setLockDuration(uint256 _secs) external onlyAdmin {
        lockDuration = _secs;
    }
    
    function setDailyRateBp(uint256 _bp) external onlyAdmin {
        require(_bp <= 1000, "Rate too high"); // Max 10% daily
        dailyRateBp = _bp;
    }
    
    function setCommunityPoolBp(uint256 _bp) external onlyAdmin {
        require(_bp <= 5000, "Rate too high"); // Max 50%
        communityPoolBp = _bp;
    }
    
    function setReferralDailyEarningBp(uint256 _bp) external onlyAdmin {
        require(_bp <= 500, "Rate too high"); // Max 5% daily
        referralDailyEarningBp = _bp;
        emit ReferralDailyRateUpdated(_bp);
    }
    
    function setSupportedChain(uint256 _chainId, bool _supported) external onlyAdmin {
        supportedChains[_chainId] = _supported;
        emit ChainSupported(_chainId, _supported);
    }
    
    function pauseProfitWithdrawal(address _user) external onlyAdmin {
        profitWithdrawalPaused[_user] = true;
        emit ProfitWithdrawalPaused(_user);
    }
    
    function resumeProfitWithdrawal(address _user) external onlyAdmin {
        profitWithdrawalPaused[_user] = false;
        emit ProfitWithdrawalResumed(_user);
    }
    
    function giveFreeBot(address user) external onlyAdmin {
        require(user != address(0), "Invalid user");
        hasFreeBot[user] = true;
        emit FreeBotGiven(msg.sender, user);
    }
    
    function adminTopUp(uint256 amount) external onlyAdmin {
        require(amount > 0, "Invalid amount");
        require(usdt.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        communityPoolBalance += amount;
    }
    
    function claimAdminEarnings() external onlyAdmin {
        uint256 amount = adminEarnings;
        require(amount > 0, "No earnings");
        adminEarnings = 0;
        require(usdt.transfer(adminWallet, amount), "Transfer failed");
        emit AdminClaimed(msg.sender, amount);
    }
    
    function withdrawForInvestment(uint256 amount, address to) external onlyAdmin {
        require(amount > 0 && to != address(0), "Invalid params");
        require(usdt.balanceOf(address(this)) >= amount, "Insufficient balance");
        require(usdt.transfer(to, amount), "Transfer failed");
    }
    
    function depositReturn(uint256 amount) external onlyAdmin {
        require(amount > 0, "Invalid amount");
        require(usdt.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        communityPoolBalance += amount;
    }
    
    function pauseContract() external onlyOwner {
        paused = true;
        emit Paused();
    }
    
    function resumeContract() external onlyOwner {
        paused = false;
        emit Resumed();
    }
    
    function emergencyWithdrawAll(address to) external onlyOwner nonReentrant {
        require(to != address(0), "Invalid address");
        require(block.timestamp > lastEmergencyWithdrawTime + 30 days, "Cooldown active");
        
        uint256 tokenBalance = usdt.balanceOf(address(this));
        uint256 bnbBalance = address(this).balance;
        
        if (tokenBalance > 0) {
            require(usdt.transfer(to, tokenBalance), "Transfer failed");
        }
        
        if (bnbBalance > 0) {
            (bool success, ) = payable(to).call{value: bnbBalance}("");
            require(success, "BNB transfer failed");
        }
        
        lastEmergencyWithdrawTime = block.timestamp;
        emit EmergencyWithdraw(msg.sender, to, tokenBalance, bnbBalance);
    }
    
    // ============ User Functions ============
    
    function generateReferralCode(string memory code) external {
        require(bytes(code).length >= 3 && bytes(code).length <= 20, "Invalid code length");
        require(addressOfCode[code] == address(0), "Code already exists");
        require(block.timestamp >= lastCodeGenerationTime[msg.sender] + CODE_COOLDOWN, "Cooldown active");
        
        referralCodeOf[msg.sender] = code;
        addressOfCode[code] = msg.sender;
        lastCodeGenerationTime[msg.sender] = block.timestamp;
        
        emit ReferralCodeGenerated(msg.sender, code);
    }
    
    function deposit(uint256 amount) external notPaused nonReentrant {
        require(amount >= minDeposit, "Below minimum deposit");
        require(depositBalance[msg.sender] + amount <= maxDepositPerUser, "Exceeds max deposit limit");
        
        require(usdt.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        if (depositBalance[msg.sender] == 0) {
            depositTimestamp[msg.sender] = block.timestamp;
            lastProfitClaim[msg.sender] = block.timestamp;
        }
        
        depositBalance[msg.sender] += amount;
        totalStaked += amount;
        uint256 chainId = block.chainid;
        userStakePerChain[msg.sender][chainId] += amount;
        
        emit Deposit(msg.sender, amount);
    }
    
    function buyBot(string memory refCode) external notPaused nonReentrant {
        require(usdt.balanceOf(msg.sender) >= botPrice, "Insufficient balance");
        require(!hasFreeBot[msg.sender], "Already has bot");
        
        address referrer = addressOfCode[refCode];
        require(referrer != address(0), "Invalid referral code");
        require(referrer != msg.sender, "Cannot refer self");
        
        uint256 adminPart = (botPrice * 5000) / BP_DENOM; // 50% to admin
        uint256 refPart = (botPrice * 5000) / BP_DENOM; // 50% to referrer
        
        require(usdt.transferFrom(msg.sender, address(this), botPrice), "Transfer failed");
        
        adminEarnings += adminPart;
        referralPending[referrer] += refPart;
        totalReferralPending += refPart;
        
        // Update referral data
        if (referrerOf[msg.sender] == address(0)) {
            referrerOf[msg.sender] = referrer;
            referralCount[referrer]++;
        }
        
        // AUTO-ACTIVATE BOT (NEW)
        hasFreeBot[msg.sender] = true;
        emit BotActivated(msg.sender);
        
        emit BotPurchased(msg.sender, referrer, botPrice, adminPart, refPart);
    }
    
    function claimProfit() external notPaused nonReentrant {
        require(!profitWithdrawalPaused[msg.sender], "Profit withdrawal is paused by admin");
        require(depositBalance[msg.sender] > 0, "No active deposit");
        require(block.timestamp >= depositTimestamp[msg.sender] + lockDuration, "Lock period not over");
        
        uint256 profit = calculateProfit(msg.sender);
        require(profit > 0, "No profit to claim");
        
        uint256 communityPart = (profit * communityPoolBp) / BP_DENOM;
        uint256 userPart = profit - communityPart;
        
        require(communityPoolBalance >= profit, "Insufficient pool balance");
        
        communityPoolBalance -= profit;
        lastProfitClaim[msg.sender] = block.timestamp;
        
        require(usdt.transfer(msg.sender, userPart), "Transfer failed");
        
        // Calculate and send referral daily earnings (NEW)
        if (referrerOf[msg.sender] != address(0)) {
            uint256 referralEarning = (depositBalance[msg.sender] * referralDailyEarningBp) / BP_DENOM;
            if (referralEarning > 0 && communityPoolBalance >= referralEarning) {
                communityPoolBalance -= referralEarning;
                referralPending[referrerOf[msg.sender]] += referralEarning;
                totalReferralPending += referralEarning;
                totalReferralEarned[referrerOf[msg.sender]] += referralEarning;
                emit ReferralDailyEarning(referrerOf[msg.sender], msg.sender, referralEarning);
            }
        }
        
        emit ProfitClaimed(msg.sender, userPart);
    }
    
    function withdrawStake(uint256 amount) external notPaused nonReentrant {
        require(amount > 0 && amount <= depositBalance[msg.sender], "Invalid amount");
        require(block.timestamp >= depositTimestamp[msg.sender] + lockDuration, "Lock period not over");
        
        depositBalance[msg.sender] -= amount;
        totalStaked -= amount;
        uint256 chainId = block.chainid;
        userStakePerChain[msg.sender][chainId] -= amount;
        
        require(usdt.transfer(msg.sender, amount), "Transfer failed");
        
        emit WithdrawStake(msg.sender, amount);
    }
    
    function claimReferral() external notPaused nonReentrant {
        uint256 amount = referralPending[msg.sender];
        require(amount > 0, "No referral pending");
        
        referralPending[msg.sender] = 0;
        totalReferralPending -= amount;
        
        require(usdt.transfer(msg.sender, amount), "Transfer failed");
        
        emit ReferralClaimed(msg.sender, amount);
    }
    
    // ============ View Functions ============
    
    function calculateProfit(address user) public view returns (uint256) {
        if (depositBalance[user] == 0) return 0;
        
        uint256 daysPassed = (block.timestamp - lastProfitClaim[user]) / 1 days;
        if (daysPassed == 0) return 0;
        
        uint256 dailyProfit = (depositBalance[user] * dailyRateBp) / BP_DENOM;
        return dailyProfit * daysPassed;
    }
    
    function getAddressByCode(string memory code) external view returns (address) {
        return addressOfCode[code];
    }
    
    function isProfitWithdrawalPaused(address user) external view returns (bool) {
        return profitWithdrawalPaused[user];
    }
    
    function getUserStakeOnChain(address user, uint256 chainId) external view returns (uint256) {
        return userStakePerChain[user][chainId];
    }
    
    function getTotalUserStake(address user) external view returns (uint256) {
        return depositBalance[user];
    }
    
    // ============ Fallback ============
    
    receive() external payable {}
}
