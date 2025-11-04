import { ethers } from "ethers"

const MATRIXAI_ABI = [
  // Admin configuration functions
  "function setAdminWallet(address) returns (bool)",
  "function setBotPrice(uint256)",
  "function setMinDeposit(uint256)",
  "function setLockDuration(uint256)",
  "function setDailyRateBp(uint256)",
  "function setCommunityPoolBp(uint256)",

  // Admin financial functions
  "function adminTopUp(uint256)",
  "function withdrawForInvestment(uint256, address)",
  "function depositReturn(uint256)",
  "function claimAdminEarnings()",

  // User deposit and withdrawal functions
  "function deposit(uint256)",
  "function claimProfit()",
  "function withdrawStake(uint256)",

  // Referral system functions
  "function setReferralCode(string)",
  "function codeToAddress(string) view returns (address)",
  "function buyBot(string)",
  "function claimReferral()",

  // Community distribution functions
  "function publishCommunityDistribution(uint256, bytes32, uint256)",
  "function claimCommunityReward(uint256, uint256, uint256, bytes32[])",
  "function isClaimed(uint256, uint256) view returns (bool)",

  // View functions - contract state
  "function usdt() view returns (address)",
  "function tokenDecimals() view returns (uint8)",
  "function adminWallet() view returns (address)",
  "function botPrice() view returns (uint256)",
  "function minDeposit() view returns (uint256)",
  "function lockDuration() view returns (uint256)",
  "function dailyRateBp() view returns (uint256)",
  "function communityPoolBp() view returns (uint256)",
  "function owner() view returns (address)",

  // View functions - user data
  "function depositBalance(address) view returns (uint256)",
  "function depositTimestamp(address) view returns (uint256)",
  "function lastProfitClaim(address) view returns (uint256)",
  "function totalStaked() view returns (uint256)",
  "function referralPending(address) view returns (uint256)",
  "function totalReferralPending() view returns (uint256)",
  "function adminEarnings() view returns (uint256)",
  "function communityPoolBalance() view returns (uint256)",

  // View functions - referral system
  "function codeOwner(bytes32) view returns (address)",
  "function ownerCode(address) view returns (bytes32)",
  "function lastCodeChange(address) view returns (uint256)",
  "function referrerOf(address) view returns (address)",
  "function referralCount(address) view returns (uint256)",

  // View functions - community distributions
  "function communityDistributions(uint256) view returns (bytes32, uint256, uint256)",

  // Events
  "event Deposit(address indexed user, uint256 amount)",
  "event WithdrawStakeExecuted(address indexed user, uint256 amount)",
  "event ProfitClaimed(address indexed user, uint256 amount)",
  "event ReferralClaimed(address indexed user, uint256 amount)",
  "event BotPurchasedRecorded(address indexed buyer, uint256 price)",
  "event InvestmentWithdrawn(uint256 amount, address destination)",
  "event InvestmentReturned(uint256 amount)",
  "event CommunityDistributionPublished(uint256 indexed distributionId, bytes32 merkleRoot, uint256 totalAmount)",
  "event ReferralCodeSet(address indexed user, string code)",
  "event AdminWalletChanged(address indexed oldWallet, address indexed newWallet)",
  "event AdminClaimed(uint256 amount)",
]

const ERC20_ABI = [
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address account) view returns (uint256)",
  "function decimals() view returns (uint8)",
]

export function getContracts(signerOrProvider: any) {
  const matrixAddr = process.env.NEXT_PUBLIC_MATRIXAI_ADDRESS
  const usdtAddr = process.env.NEXT_PUBLIC_USDT_ADDRESS
  const matrix = new ethers.Contract(matrixAddr!, MATRIXAI_ABI, signerOrProvider)
  const usdt = new ethers.Contract(usdtAddr!, ERC20_ABI, signerOrProvider)
  return { matrix, usdt }
}

export async function toUnits(value: string | number, decimals = 18) {
  return ethers.parseUnits(String(value), decimals)
}

export function fromUnits(value: bigint, decimals = 18) {
  return ethers.formatUnits(value, decimals)
}
