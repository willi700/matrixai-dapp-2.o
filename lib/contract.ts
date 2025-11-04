import { ethers } from "ethers"

const MATRIXAI_ABI = [
  "function botPrice() view returns (uint256)",
  "function minDeposit() view returns (uint256)",
  "function owner() view returns (address)",
  "function getUserInfo(address) view returns (uint256,uint256,uint256,uint256,bool)",
  "function depositBalance(address) view returns (uint256)",
  "function depositTimestamp(address) view returns (uint256)",
  "function lastProfitClaim(address) view returns (uint256)",
  "function referralPending(address) view returns (uint256)",
  "function lockDuration() view returns (uint256)",
  "function dailyRateBp() view returns (uint256)",
  "function totalStaked() view returns (uint256)",
  "function userBots(address) view returns (uint256)",
  "function referralCount(address) view returns (uint256)", // Added referralCount function to track how many people used user's referral code
  "function buyBot(string)",
  "function deposit(uint256)",
  "function claimProfit()",
  "function claimReferral()",
  "function claimAdminEarnings()",
  "function withdrawForInvestment(uint256,address)",
  "function depositReturn(uint256)",
  "function publishCommunityDistribution(uint256,bytes32,uint256)",
  "function grantFreeBot(address)", // Common naming pattern
  "function adminGrantFreeBot(address)", // Alternative naming
  "function adminAssignReferral(address,address,bool)",
  "function setReferralCode(string)",
  "function codeToAddress(string) view returns (address)",
  "function ownerCode(address) view returns (bytes32)",
  "function lastCodeChange(address) view returns (uint256)",
  "function setBotPrice(uint256)", // Added setBotPrice function for admin to update AI agent price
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
