"use client"

import Header from "@/components/Header"
import { useState, useEffect } from "react"
import { getContracts, fromUnits } from "@/lib/contract"
import { ethers } from "ethers"

interface UserInfo {
  stakeAmount: string
  withdrawableStakeProfit: string
  pendingReferral: string
  lockEnd: number
  botAccess: boolean
  claimedReferral: string // Added this for clarity based on usage in referral section
}

export default function AppPage() {
  const MAINNET_CHAIN_ID = 56
  const MAINNET_MATRIXAI_ADDRESS = "0xa5605a68994e4b0F78a81bbA8A97f08D1BbA2605"
  const MAINNET_USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955"

  const [account, setAccount] = useState<string | null>(null)
  const [matrix, setMatrix] = useState<any>(null)
  const [usdt, setUsdt] = useState<any>(null)
  const [matrixAddress, setMatrixAddress] = useState<string>("")
  const [usdtAddress, setUsdtAddress] = useState<string>("")
  const [userInfo, setUserInfo] = useState<UserInfo>({
    stakeAmount: "0",
    withdrawableStakeProfit: "0",
    pendingReferral: "0",
    lockEnd: 0,
    botAccess: false,
    claimedReferral: "0", // Initialize claimedReferral
  })
  const [botPrice, setBotPrice] = useState("0")
  const [minDeposit, setMinDeposit] = useState("0")
  const [isOwner, setIsOwner] = useState(false)
  // const [botCount, setBotCount] = useState(0)
  const [walletBalance, setWalletBalance] = useState("0")
  const [referralCount, setReferralCount] = useState(0)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [depositAmount, setDepositAmount] = useState("20")
  const [referralCode, setReferralCode] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  // Removed unused state variables
  // const [investDest, setInvestDest] = useState("")
  // const [publishMerkle, setPublishTotal] = useState("")
  // const [publishPeriod, setPublishPeriod] = useState("1")
  const [newBotPrice, setNewBotPrice] = useState("")
  const [currentChainId, setCurrentChainId] = useState<number | null>(null)
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(true)
  const [showWalletSelector, setShowWalletSelector] = useState(false)
  const [availableWallets, setAvailableWallets] = useState<Array<{ name: string; provider: any }>>([])
  const [freeBotAddress, setFreeBotAddress] = useState("")
  const [hasFreeBot, setHasFreeBot] = useState<boolean | null>(null)
  const [dailyYield, setDailyYield] = useState<string>("0.55")
  const [newDailyYield, setNewDailyYield] = useState<string>("")
  const [emergencyWithdrawAddress, setEmergencyWithdrawAddress] = useState("")
  const [isRewardsPaused, setIsRewardsPaused] = useState(false)
  const [communityPoolBp, setCommunityPoolBp] = useState("0")
  const [newCommunityPoolBp, setNewCommunityPoolBp] = useState("")

  const [isPaused, setIsPaused] = useState(false)
  const [userReferralCode, setUserReferralCode] = useState("")
  const [newMinDeposit, setNewMinDeposit] = useState("0") // Declare newMinDeposit
  const [investAmount, setInvestAmount] = useState("")
  const [investRecipient, setInvestRecipient] = useState("")
  const [returnAmount, setReturnAmount] = useState("")
  const [communityPoolBalance, setCommunityPoolBalance] = useState("0")
  const [totalStaked, setTotalStaked] = useState("0")
  const [isConnecting, setIsConnecting] = useState(false)
  const [showNetworkWarning, setShowNetworkWarning] = useState(false)

  const [isMobile, setIsMobile] = useState(false)
  const [showMobileInstructions, setShowMobileInstructions] = useState(false)
  const [contractValidationError, setContractValidationError] = useState<string | null>(null)

  const [copiedReferral, setCopiedReferral] = useState(false)
  const [isGeneratingReferral, setIsGeneratingReferral] = useState(false)

  const [loading, setLoading] = useState(true)

  // Admin check is now determined by isOwner state, assuming is owner is set correctly
  const isAdmin = isOwner

  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      setIsMobile(checkMobile)
    }
  }, [])

  function formatBalance(value: string): string {
    const num = Number.parseFloat(value)
    if (isNaN(num)) return "0.00"
    return num.toFixed(2)
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const ref = params.get("ref")
      if (ref) {
        setReferralCode(ref)
      }
    }
  }, [])

  // Users now need to manually connect their wallet each time

  const connectWithProvider = async (provider: any) => {
    setIsConnecting(true)
    setError("")
    setContractValidationError(null) // Clear contract validation errors on new connection attempt

    try {
      console.log("[v0] === Mainnet Configuration ===")
      console.log("[v0] Chain ID:", MAINNET_CHAIN_ID)
      console.log("[v0] MatrixAI Address:", MAINNET_MATRIXAI_ADDRESS)
      console.log("[v0] USDT Address:", MAINNET_USDT_ADDRESS)
      console.log("[v0] Connecting with provider...")

      const accounts = await provider.request({
        method: "eth_requestAccounts",
      })

      if (!accounts || accounts.length === 0) {
        throw new Error("No accounts returned from wallet")
      }

      const addr = accounts[0]
      console.log("[v0] Connected to wallet:", addr)
      setAccount(addr)
      localStorage.setItem("connectedWallet", addr)

      const browserProvider = new ethers.BrowserProvider(provider)
      const signer = await browserProvider.getSigner()

      const {
        matrixContract,
        usdtContract,
        matrixAddress: matAddr,
        usdtAddress: usdAddr,
      } = getContracts(signer, MAINNET_MATRIXAI_ADDRESS, MAINNET_USDT_ADDRESS)

      console.log("[v0] Using contract addresses:", { matrixAddr: matAddr, usdtAddr: usdAddr })

      setMatrixAddress(matAddr)
      setUsdtAddress(usdAddr)
      setMatrix(matrixContract)
      setUsdt(usdtContract)

      // Check if owner
      const owner = await matrixContract.owner()
      const isOwnerResult = owner.toLowerCase() === addr.toLowerCase()
      setIsOwner(isOwnerResult)
      console.log("[v0] Is owner:", isOwnerResult, "Owner address:", owner)

      // Load contract data
      const currentBotPrice = await matrixContract.botPrice()
      setBotPrice(fromUnits(currentBotPrice))

      const currentMinDeposit = await matrixContract.minDeposit()
      setMinDeposit(fromUnits(currentMinDeposit))

      const paused = await matrixContract.paused()
      setIsPaused(paused)

      // Load community pool BP and check if rewards are paused
      const communityPoolBasisPoints = await matrixContract.communityPoolBp()
      setCommunityPoolBp(String(communityPoolBasisPoints))
      setIsRewardsPaused(communityPoolBasisPoints === 0)

      // Check current network
      const network = await browserProvider.getNetwork()
      const chainId = Number(network.chainId)
      console.log("[v0] Current chain ID:", chainId, "Expected:", MAINNET_CHAIN_ID)
      setCurrentChainId(chainId)
      const isCorrect = chainId === MAINNET_CHAIN_ID
      setIsCorrectNetwork(isCorrect)

      if (!isCorrect) {
        setShowNetworkWarning(true)
        setIsConnecting(false)
        return
      }

      // Load user data
      const validationSuccess = await validateContract(matrixContract, usdtContract, matAddr, addr)

      setShowWalletSelector(false)
      setIsConnecting(false)
      setError("")
    } catch (e: any) {
      console.error("[v0] Connection error:", e)

      let errorMessage = "Failed to connect wallet"
      if (e.code === 4001) {
        errorMessage = "Connection request was rejected"
      } else if (e.code === -32002) {
        errorMessage = "Connection request already pending. Please check your wallet."
      } else if (e.message) {
        errorMessage = e.message
      }

      setError(errorMessage)
      setAccount(null)
      setIsConnecting(false)
      localStorage.removeItem("connectedWallet")
      localStorage.removeItem("connectedProvider")
    }
  }

  // Removed unused auto-reconnect useEffect
  // useEffect(() => {
  //   const reconnectWallet = async () => {
  //     if (typeof window === "undefined") {
  //       return
  //     }

  //     // Wait for extension to be ready
  //     await new Promise((resolve) => setTimeout(resolve, 800))

  //     // Check if ethereum provider exists and is ready
  //     if (!window.ethereum || typeof window.ethereum.request !== 'function') {
  //       console.log("[v0] No wallet provider available")
  //       return
  //     }

  //     const savedAddress = localStorage.getItem("connectedWallet")
  //     if (!savedAddress) {
  //       return
  //     }

  //     try {
  //       console.log("[v0] Attempting auto-reconnect...")

  //       // Silent check - don't prompt user
  //       const accounts = await window.ethereum.request({ method: "eth_accounts" })

  //       if (accounts && accounts.length > 0 && accounts[0].toLowerCase() === savedAddress.toLowerCase()) {
  //         console.log("[v0] Wallet still connected, reconnecting...")
  //         await connectWithProvider(window.ethereum)
  //       } else {
  //         console.log("[v0] Wallet not connected, clearing saved data")
  //         localStorage.removeItem("connectedWallet")
  //         localStorage.removeItem("connectedProvider")
  //       }
  //     } catch (e: any) {
  //       console.log("[v0] Auto-reconnect skipped:", e.message)
  //       // Don't clear storage on connection errors - user may need to unlock wallet
  //       // Only clear on specific errors that indicate wallet is truly disconnected
  //       if (e.code === 4100 || e.message?.includes('User rejected')) {
  //         localStorage.removeItem("connectedWallet")
  //         localStorage.removeItem("connectedProvider")
  //       }
  //     }
  //   }

  //   // Longer delay to ensure extension is loaded
  //   const timer = setTimeout(reconnectWallet, 1000)
  //   return () => clearTimeout(timer)
  // }, [])

  useEffect(() => {
    if (typeof window !== "undefined" || !window.ethereum || !account) {
      return
    }

    const handleAccountsChanged = (accounts: string[]) => {
      console.log("[v0] Accounts changed:", accounts)
      if (accounts.length === 0) {
        // User disconnected wallet
        console.log("[v0] Wallet disconnected")
        setAccount(null)
        setMatrix(null)
        setUsdt(null)
        localStorage.removeItem("connectedWallet")
        localStorage.removeItem("connectedProvider")
      } else if (accounts[0].toLowerCase() !== account.toLowerCase()) {
        // User switched accounts
        console.log("[v0] Account switched, reconnecting...")
        connectWithProvider(window.ethereum)
      }
    }

    const handleChainChanged = (chainId: string) => {
      const newChainId = Number(chainId)
      console.log("[v0] Chain changed to:", newChainId)
      setCurrentChainId(newChainId)
      const expectedChainId = MAINNET_CHAIN_ID // BSC Mainnet
      const isCorrect = newChainId === expectedChainId
      console.log("[v0] Is correct network:", isCorrect)
      setIsCorrectNetwork(isCorrect)
      // Reconnect when chain changes to refresh data
      if (isCorrect) {
        window.location.reload()
      }
    }

    const handleDisconnect = () => {
      console.log("[v0] Wallet disconnected")
      setAccount(null)
      setMatrix(null)
      setUsdt(null)
      localStorage.removeItem("connectedWallet")
      localStorage.removeItem("connectedProvider")
    }

    // Add event listeners
    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)
    window.ethereum.on("disconnect", handleDisconnect)

    // Cleanup on unmount
    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum.removeListener("chainChanged", handleChainChanged)
        window.ethereum.removeListener("disconnect", handleDisconnect)
      }
    }
  }, [account])

  function detectWallets() {
    const wallets: Array<{ name: string; provider: any }> = []

    if (typeof window === "undefined") return wallets

    if (window.ethereum) {
      wallets.push({ name: "MetaMask", provider: window.ethereum })
    }

    return wallets
  }

  async function initiateConnection() {
    setError("")
    const wallets = detectWallets()

    if (wallets.length === 0) {
      if (isMobile) {
        setShowMobileInstructions(true)
        setError("Please use your wallet's built-in browser to connect")
      } else {
        setError("No wallet detected. Please install MetaMask or another Web3 wallet.")
      }
      return
    }

    await connectWithProvider(wallets[0].provider)
  }

  async function connect() {
    await initiateConnection()
  }

  async function switchNetwork() {
    if (!window.ethereum) return
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${MAINNET_CHAIN_ID.toString(16)}` }],
      })
      setShowNetworkWarning(false)
      window.location.reload()
    } catch (e: any) {
      console.error("[v0] Network switch error:", e)
      setError("Failed to switch network. Please switch manually to BSC Mainnet.")
    }
  }

  async function validateContract(matrixContract: any, usdtContract: any, contractAddr: string, userAddr: string) {
    try {
      console.log("[v0] === Validating Contract Deployment ===")
      console.log("[v0] Contract address:", contractAddr)

      // Test critical view functions
      const [owner, botPrice, minDeposit, totalStaked, paused] = await Promise.all([
        matrixContract.owner(),
        matrixContract.botPrice(),
        matrixContract.minDeposit(),
        matrixContract.totalStaked(),
        matrixContract.paused(),
      ])

      console.log("[v0] Contract validation successful!")
      console.log("  - Owner:", owner)
      console.log("  - Bot Price:", ethers.formatUnits(botPrice, 18), "USDT")
      console.log("  - Min Deposit:", ethers.formatUnits(minDeposit, 18), "USDT")
      console.log("  - Total Staked:", ethers.formatUnits(totalStaked, 18), "USDT")
      console.log("  - Paused:", paused)

      setContractValidationError(null)

      await refreshUser(matrixContract, usdtContract, userAddr)

      return true
    } catch (e: any) {
      console.error("[v0] Contract validation failed:", e)
      const errorMsg = `Contract validation failed at ${contractAddr}. The contract may not be deployed on BSC Mainnet or has a different ABI. Error: ${e.message}`
      setContractValidationError(errorMsg)
      setError(errorMsg)
      return false
    }
  }

  async function refreshUser(mat: any, usdtContract: any, addr: string) {
    try {
      console.log("[v0] refreshUser called for address:", addr)

      const [
        balance,
        refPending,
        lastClaim,
        depositTime,
        dailyRate,
        usdtBalance,
        refCount,
        userRefCode,
        hasBot,
        platformTotalStaked,
      ] = await Promise.all([
        mat.depositBalance(addr),
        mat.referralPending(addr),
        mat.lastProfitClaim(addr),
        mat.depositTimestamp(addr),
        mat.dailyRateBp(),
        usdtContract.balanceOf(addr),
        mat.referralCount(addr),
        mat.referralCodeOf(addr),
        mat.hasFreeBot(addr),
        mat.totalStaked(),
      ])

      setDailyYield((Number(dailyRate) / 100).toFixed(2))
      setTotalStaked(fromUnits(platformTotalStaked))
      console.log("[v0] Platform total staked:", ethers.formatUnits(platformTotalStaked, 18), "USDT")

      if (isOwner) {
        const communityPool = await mat.communityPoolBalance()
        setCommunityPoolBalance(fromUnits(communityPool))
        console.log("[v0] Community pool balance:", ethers.formatUnits(communityPool, 18), "USDT")
      }

      console.log("[v0] === User Data Fetched ===")
      console.log("  - Deposit balance:", ethers.formatUnits(balance, 18), "USDT")
      console.log("  - Referral pending:", ethers.formatUnits(refPending, 18), "USDT")
      console.log("  - Referral count:", Number(refCount))
      console.log("  - User referral code:", userRefCode)
      console.log("  - Has free bot:", hasBot)
      console.log("  - Bot access (raw value):", hasBot)
      console.log("  - Bot access (type):", typeof hasBot)
      console.log("  - Bot access (boolean check):", Boolean(hasBot))

      setWalletBalance(fromUnits(usdtBalance))
      setReferralCount(Number(refCount))
      setUserReferralCode(userRefCode)

      const principal = BigInt(balance)
      const lastClaimNum = Number(lastClaim)
      let accruedProfit = "0"

      if (principal > 0n && lastClaimNum > 0) {
        const now = Math.floor(Date.now() / 1000)
        const elapsed = now - lastClaimNum
        const numerator = principal * BigInt(dailyRate) * BigInt(elapsed)
        const denominator = BigInt(10000) * BigInt(86400)
        const profit = numerator / denominator
        accruedProfit = fromUnits(profit)
        console.log("[v0] Calculated profit:", accruedProfit, "USDT")
      }

      const depositTimeNum = Number(depositTime)
      const lockEnd = depositTimeNum > 0 ? depositTimeNum + 180 * 24 * 60 * 60 : 0

      const hasBotAccess = isOwner ? true : Boolean(hasBot)

      const newUserInfo = {
        stakeAmount: fromUnits(balance),
        withdrawableStakeProfit: accruedProfit,
        pendingReferral: fromUnits(refPending),
        lockEnd: lockEnd,
        botAccess: hasBotAccess,
      }

      console.log("[v0] === Final User Info ===")
      console.log("  - Stake amount:", newUserInfo.stakeAmount, "USDT")
      console.log("  - Withdrawable profit:", newUserInfo.withdrawableStakeProfit, "USDT")
      console.log("  - Bot access:", newUserInfo.botAccess)
      console.log("  - Is Admin:", isOwner)
      console.log("  - Complete userInfo object:", JSON.stringify(newUserInfo, null, 2))
      setUserInfo(newUserInfo)

      console.log("[v0] refreshUser complete!")
    } catch (e) {
      console.error("[v0] refreshUser error:", e)
      console.error("[v0] Error details:", e instanceof Error ? e.message : String(e))
      console.error("[v0] Error stack:", e instanceof Error ? e.stack : "No stack trace")
    }
  }

  async function approveIfNeeded(amount: bigint) {
    try {
      // Get current allowance
      const allowance = await usdt.allowance(account, matrixAddress)
      console.log("[v0] Current USDT allowance:", ethers.formatUnits(allowance, 18))
      console.log("[v0] Required amount:", ethers.formatUnits(amount, 18))

      // Approve if insufficient
      if (BigInt(allowance) < BigInt(amount)) {
        setStatus("Step 1/2: Approving USDT for MatrixAI...")
        const tx = await usdt.approve(matrixAddress, ethers.MaxUint256)
        await tx.wait()
        setStatus("✓ Step 1 complete: Approval successful!")
      } else {
        console.log("[v0] Sufficient allowance, skipping approval")
      }
    } catch (err: any) {
      console.error("[v0] approveIfNeeded error:", err)
      setError(err.message || String(err))
      throw err
    }
  }

  async function deposit() {
    try {
      setError("")
      setStatus("")

      console.log("[v0] Deposit - Contract address:", await matrix.getAddress())
      console.log("[v0] Deposit - Amount:", depositAmount, "USDT")

      const amt = ethers.parseUnits(String(depositAmount), 18)
      console.log("[v0] Deposit - Amount in wei:", amt.toString())

      const balance = await usdt.balanceOf(account)
      console.log("[v0] Your USDT balance:", ethers.formatUnits(balance, 18), "USDT")

      if (BigInt(balance) < BigInt(amt)) {
        throw new Error(
          `Insufficient USDT balance. You have ${ethers.formatUnits(balance, 18)} USDT but trying to deposit ${depositAmount} USDT`,
        )
      }

      await approveIfNeeded(amt)

      console.log("[v0] Deposit - Calling matrix.deposit()...")
      const tx = await matrix.deposit(amt)
      setStatus("Depositing...")
      await tx.wait()
      setStatus("Deposit successful")
      await refreshUser(matrix, usdt, account!) // Pass usdt contract
    } catch (e: any) {
      console.error("[v0] Deposit error:", e)
      setError(e.message || String(e))
    }
  }

  async function buyBot() {
    try {
      setError("")
      setStatus("")

      console.log("[v0] BuyBot - Contract address:", await matrix.getAddress())

      const price = await matrix.botPrice()
      console.log("[v0] AI Agent price:", ethers.formatUnits(price, 18), "USDT")
      console.log("[v0] AI Agent price in wei:", price.toString())

      const balance = await usdt.balanceOf(account)
      console.log("[v0] Your USDT balance:", ethers.formatUnits(balance, 18), "USDT")

      if (BigInt(balance) < BigInt(price)) {
        throw new Error(
          `Insufficient USDT balance. You have ${ethers.formatUnits(balance, 18)} USDT but need ${ethers.formatUnits(price, 18)} USDT`,
        )
      }

      await approveIfNeeded(price)

      const refCode = referralCode || ""

      console.log("[v0] BuyBot - Calling matrix.buyBot() with refCode:", refCode)
      setStatus("Step 2/2: Buying AI Agent... (confirm in wallet)")
      const tx = await matrix.buyBot(refCode)
      setStatus("Step 2/2: Waiting for transaction confirmation...")
      await tx.wait()
      setStatus("✓ AI Agent purchased successfully!")
      await refreshUser(matrix, usdt, account!) // Pass usdt contract
    } catch (e: any) {
      console.error("[v0] Buy AI Agent error:", e)
      setError(e.message || String(e))
      setStatus("")
    }
  }

  async function claimProfit() {
    try {
      setError("")
      setStatus("")
      const tx = await matrix.claimProfit()
      setStatus("Claiming...")
      await tx.wait()
      setStatus("Claimed")
      await refreshUser(matrix, usdt, account!) // Pass usdt contract
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function claimReferral() {
    try {
      setError("")
      setStatus("")
      const tx = await matrix.claimReferral()
      setStatus("Claiming referral...")
      await tx.wait()
      setStatus("Referral claimed")
      await refreshUser(matrix, usdt, account!) // Pass usdt contract
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function pauseRewards() {
    try {
      setError("")
      setStatus("")
      // The contract uses setCommunityPoolBp(0) to effectively pause rewards
      const tx = await matrix.setCommunityPoolBp(0)
      setStatus("Pausing community rewards...")
      await tx.wait()
      setStatus("Community rewards paused!")
      setIsRewardsPaused(true)
      setCommunityPoolBp("0")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function resumeRewards() {
    try {
      setError("")
      setStatus("")
      if (!newCommunityPoolBp || isNaN(Number(newCommunityPoolBp))) {
        setError("Please enter a valid Basis Points value to resume")
        return
      }
      const bp = Number(newCommunityPoolBp)
      const tx = await matrix.setCommunityPoolBp(bp)
      setStatus(`Resuming rewards with ${bp} BP...`)
      await tx.wait()
      setStatus("Community rewards resumed!")
      setIsRewardsPaused(false)
      setCommunityPoolBp(newCommunityPoolBp)
      setNewCommunityPoolBp("")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function claimAdminEarnings() {
    try {
      setError("")
      setStatus("")
      const tx = await matrix.claimAdminEarnings()
      setStatus("Claiming admin earnings...")
      await tx.wait()
      setStatus("Admin claimed")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function checkHasFreeBot() {
    try {
      setError("")
      setHasFreeBot(null)

      if (!freeBotAddress || !ethers.isAddress(freeBotAddress)) {
        setError("Please enter a valid address")
        return
      }

      const result = await matrix.hasFreeBot(freeBotAddress)
      setHasFreeBot(result)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function giveFreeBotToUser() {
    try {
      setError("")
      setStatus("")
      if (!freeBotAddress || !ethers.isAddress(freeBotAddress)) {
        setError("Please enter a valid address")
        return
      }
      setStatus("Giving free bot...")
      const tx = await matrix.giveFreeBot(freeBotAddress)
      await tx.wait()
      setStatus("✅ Free bot given successfully!")

      if (account && freeBotAddress.toLowerCase() === account.toLowerCase()) {
        console.log("[v0] Refreshing current user data after receiving free bot")
        await refreshUser(matrix, usdt, account) // Pass usdt contract
      }

      setHasFreeBot(true)
      setFreeBotAddress("")
    } catch (e: any) {
      setError(e.message || String(e))
      setStatus("")
    }
  }

  async function emergencyWithdraw() {
    try {
      setError("")
      setStatus("")
      if (!emergencyWithdrawAddress || !ethers.isAddress(emergencyWithdrawAddress)) {
        setError("Please enter a valid address")
        return
      }
      const tx = await matrix.emergencyWithdrawAll(emergencyWithdrawAddress)
      setStatus("Emergency withdrawing...")
      await tx.wait()
      setStatus("Emergency withdrawal complete!")
      setEmergencyWithdrawAddress("")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function withdrawStake() {
    try {
      setError("")
      setStatus("")
      if (!withdrawAmount || Number(withdrawAmount) <= 0) {
        setError("Please enter a valid amount")
        return
      }
      const amt = ethers.parseUnits(String(withdrawAmount), 18)
      const tx = await matrix.withdrawStake(amt)
      setStatus("Withdrawing stake...")
      await tx.wait()
      setStatus("Stake withdrawn successfully!")
      setWithdrawAmount("")
      await refreshUser(matrix, usdt, account!) // Pass usdt contract
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function pauseContract() {
    try {
      setError("")
      setStatus("")
      const tx = await matrix.pauseContract()
      setStatus("Pausing contract...")
      await tx.wait()
      setStatus("Contract paused!")
      setIsPaused(true)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function resumeContract() {
    try {
      setError("")
      setStatus("")
      const tx = await matrix.resumeContract()
      setStatus("Resuming contract...")
      await tx.wait()
      setStatus("Contract resumed!")
      setIsPaused(false)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function generateReferralCode() {
    if (isGeneratingReferral) return // Prevent multiple clicks

    try {
      setIsGeneratingReferral(true)
      setError("")
      setStatus("Generating your referral code...")

      console.log("[v0] Starting referral code generation...")
      const tx = await matrix.buyBot("")
      console.log("[v0] Transaction sent, waiting for confirmation...")

      await tx.wait()
      console.log("[v0] Transaction confirmed!")

      setStatus("Referral code generated! Refreshing data...")
      await refreshUser(matrix, usdt, account!)

      setStatus("✓ Referral code generated successfully!")
      setTimeout(() => setStatus(""), 3000)
    } catch (e: any) {
      console.error("[v0] Generate referral code error:", e)
      const errorMsg = e.message || String(e)
      setError(`Failed to generate referral code: ${errorMsg}`)
      setStatus("")
    } finally {
      setIsGeneratingReferral(false)
    }
  }

  async function withdrawForInvestment() {
    try {
      setError("")
      setStatus("")
      if (!investAmount || Number(investAmount) <= 0) {
        setError("Please enter a valid amount")
        return
      }
      if (!investRecipient || !ethers.isAddress(investRecipient)) {
        setError("Please enter a valid recipient address")
        return
      }
      const amt = ethers.parseUnits(String(investAmount), 18)
      setStatus("Withdrawing for investment...")
      const tx = await matrix.withdrawForInvestment(amt, investRecipient)
      await tx.wait()
      setStatus("✅ Funds withdrawn for investment successfully!")
      setInvestAmount("")
      setInvestRecipient("")
    } catch (e: any) {
      setError(e.message || String(e))
      setStatus("")
    }
  }

  async function depositReturnFunds() {
    try {
      setError("")
      setStatus("")
      if (!returnAmount || Number(returnAmount) <= 0) {
        setError("Please enter a valid amount")
        return
      }
      const amt = ethers.parseUnits(String(returnAmount), 18)

      // Approve USDT first
      await approveIfNeeded(amt)

      setStatus("Returning investment funds...")
      const tx = await matrix.depositReturn(amt)
      await tx.wait()
      setStatus("✅ Investment funds returned successfully!")
      setReturnAmount("")
    } catch (e: any) {
      setError(e.message || String(e))
      setStatus("")
    }
  }

  return (
    <div className="relative min-h-screen">
      <div className="matrix-rain" />
      <div className="matrix-overlay" />
      <div className="relative z-10">
        <Header account={account} connect={connect} disconnect={() => setAccount(null)} />

        <div className="max-w-5xl mx-auto px-6 pt-4">
          {isAdmin && (
            <div className="bg-blue-900/30 backdrop-blur-sm p-4 rounded-lg border border-blue-500/40 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-blue-300 font-semibold text-sm">{"🔍 Contract Configuration:"}</span>
              </div>
              <div className="grid md:grid-cols-3 gap-3 text-xs font-mono">
                <div>
                  <span className="text-gray-400">MatrixAI:</span>
                  <div className="text-blue-300 break-all">{matrixAddress || MAINNET_MATRIXAI_ADDRESS}</div>
                </div>
                <div>
                  <span className="text-gray-400">USDT:</span>
                  <div className="text-blue-300 break-all">{usdtAddress || MAINNET_USDT_ADDRESS}</div>
                </div>
                <div>
                  <span className="text-gray-400">Chain ID:</span>
                  <div className="text-blue-300">{currentChainId || MAINNET_CHAIN_ID} (BSC Mainnet)</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Hero Section */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
          <div className="bg-gradient-to-br from-emerald-900/30 via-teal-900/30 to-blue-900/30 backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-emerald-500/40 shadow-lg">
            <div className="text-center">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-emerald-300 mb-2">
                Autonomous Staking and Money Market
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 max-w-3xl mx-auto leading-relaxed">
                {
                  "Stake BEP20 USDT, let AI backed strategies and real world money market allocations work for you. Earn daily yields, enjoy transparent on chain accounting, and participate in community rewards."
                }
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 mt-4">
                <div className="bg-gray-900/40 border border-emerald-500/30 rounded-lg p-2 sm:p-3">
                  <div className="text-lg sm:text-xl mb-1">{"🤖"}</div>
                  <div className="text-xs font-semibold text-emerald-300">AI-Powered Returns</div>
                  <div className="text-xs text-gray-400 mt-0.5">{`${dailyYield}% daily yields`}</div>
                </div>
                <div className="bg-gray-900/40 border border-blue-500/30 rounded-lg p-2 sm:p-3">
                  <div className="text-lg sm:text-xl mb-1">{"🔗"}</div>
                  <div className="text-xs font-semibold text-blue-300">Transparent On-Chain</div>
                  <div className="text-xs text-gray-400 mt-0.5">Verifiable accounting</div>
                </div>
                <div className="bg-gray-900/40 border border-amber-500/30 rounded-lg p-2 sm:p-3">
                  <div className="text-lg sm:text-xl mb-1">{"💰"}</div>
                  <div className="text-xs font-semibold text-amber-300">Community Rewards</div>
                  <div className="text-xs text-gray-400 mt-0.5">{"50% referral earnings"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Statistics */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
          <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-sm p-3 sm:p-4 rounded-xl border border-purple-500/40">
            <h2 className="text-base sm:text-lg font-bold text-purple-300 mb-2 sm:mb-3 text-center">
              {"📊 Platform Statistics"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              <div className="text-center bg-gray-900/30 rounded-lg p-2">
                <div className="text-lg sm:text-xl font-bold text-purple-200">{formatBalance(totalStaked)} USDT</div>
                <div className="text-xs text-gray-400 mt-0.5">Total Value Locked</div>
              </div>
              <div className="text-center bg-gray-900/30 rounded-lg p-2">
                <div className="text-lg sm:text-xl font-bold text-pink-200">{account ? referralCount : "-"}</div>
                <div className="text-xs text-gray-400 mt-0.5">Your Referrals</div>
              </div>
              <div className="text-center bg-gray-900/30 rounded-lg p-2">
                <div className="text-lg sm:text-xl font-bold text-purple-200">{`${dailyYield}%`}</div>
                <div className="text-xs text-gray-400 mt-0.5">Daily Returns</div>
              </div>
            </div>
          </div>
        </div>

        <main className="max-w-5xl mx-auto p-6">
          {!account ? (
            <div className="text-center">
              <button
                onClick={connect}
                disabled={isConnecting}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg font-semibold text-base shadow-lg transition-all"
              >
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
              <p className="text-gray-400 mt-4 text-sm">
                Connect your wallet to access staking, referrals, and earnings
              </p>
            </div>
          ) : !isCorrectNetwork ? (
            <div className="bg-red-900/30 border border-red-500/40 rounded-lg p-6">
              <h3 className="text-xl font-bold text-red-300 mb-2">{"⚠️ Wrong Network Detected"}</h3>
              <p className="text-gray-300 mb-4">
                {"You're connected to Chain ID: "}
                {currentChainId}
                {". This app requires BSC Mainnet (Chain ID: 56)."}
              </p>
              <button
                onClick={switchNetwork}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-all"
              >
                Switch to BSC Network
              </button>
            </div>
          ) : (
            <>
              {/* Display contract validation error if it exists */}
              {contractValidationError && (
                <div className="bg-red-900/30 border border-red-500/40 rounded-lg p-6 mb-4">
                  <h3 className="text-xl font-bold text-red-300 mb-2">{"⚠️ Contract Validation Failed"}</h3>
                  <p className="text-red-300">{contractValidationError}</p>
                </div>
              )}

              {/* Main Dashboard - Show to all connected users on mainnet */}
              {account && isCorrectNetwork && !contractValidationError ? (
                <div className="space-y-3 sm:space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                    <div className="bg-gray-900/50 border border-emerald-500/30 rounded-lg p-3">
                      <div className="text-xs text-gray-400 mb-1">Wallet Balance</div>
                      <div className="text-lg sm:text-xl font-bold text-emerald-300">
                        {formatBalance(walletBalance)} USDT
                      </div>
                    </div>
                    <div className="bg-gray-900/50 border border-blue-500/30 rounded-lg p-3">
                      <div className="text-xs text-gray-400 mb-1">Staked Balance</div>
                      <div className="text-lg sm:text-xl font-bold text-blue-300 flex items-center gap-2">
                        {formatBalance(userInfo.stakeAmount)} USDT
                        {userInfo.botAccess && (
                          <span className="text-xs bg-green-500/20 text-green-300 px-2 py-0.5 rounded">
                            {"✓ AI Agent"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="bg-gray-900/50 border border-amber-500/30 rounded-lg p-3">
                      <div className="text-xs text-gray-400 mb-1">Profit Earned</div>
                      <div className="text-lg sm:text-xl font-bold text-amber-300">
                        {formatBalance(userInfo.withdrawableStakeProfit)} USDT
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    {/* Buy AI Agent Section */}
                    <div className="bg-gray-900/50 border border-purple-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-purple-300 mb-2 sm:mb-3">{"🤖 AI Agent"}</h3>
                      <div className="space-y-2 sm:space-y-3">
                        <div className="bg-purple-900/20 border border-purple-500/20 rounded p-2 sm:p-3">
                          <div className="text-xs sm:text-sm text-gray-400">Agent Price</div>
                          <div className="text-base sm:text-lg font-bold text-purple-200">
                            {formatBalance(botPrice)} USDT
                          </div>
                        </div>
                        {referralCode && (
                          <div className="text-xs sm:text-sm text-amber-300 bg-amber-900/20 p-1 sm:p-2 rounded">
                            Using referral code: {referralCode}
                          </div>
                        )}
                        <button
                          onClick={buyBot}
                          disabled={userInfo.botAccess}
                          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                        >
                          {userInfo.botAccess ? "✓ Agent Active" : "Purchase AI Agent"}
                        </button>
                      </div>
                    </div>

                    {/* Stake USDT Section */}
                    <div className="bg-gray-900/50 border border-emerald-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-emerald-300 mb-2 sm:mb-3">
                        {"💰 Stake USDT"}
                      </h3>
                      <div className="space-y-2 sm:space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">
                            Amount (Min: {formatBalance(minDeposit)} USDT)
                          </label>
                          <input
                            type="number"
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            disabled={!userInfo.botAccess}
                            className="w-full bg-gray-800 border border-emerald-500/30 rounded-lg px-3 py-2 text-white text-sm disabled:bg-gray-700 disabled:cursor-not-allowed"
                            placeholder="Enter amount"
                          />
                        </div>
                        <button
                          onClick={deposit}
                          disabled={!userInfo.botAccess}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                        >
                          {userInfo.botAccess ? "Stake USDT" : "AI Agent Required"}
                        </button>
                        {!userInfo.botAccess && (
                          <p className="text-xs text-amber-400 text-center">Purchase an AI Agent to start staking</p>
                        )}
                      </div>
                    </div>

                    {/* Claim Profit Section */}
                    <div className="bg-gray-900/50 border border-blue-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-blue-300 mb-2 sm:mb-3">{"💎 Claim Profit"}</h3>
                      <div className="space-y-2 sm:space-y-3">
                        <div className="bg-blue-900/20 border border-blue-500/20 rounded p-2 sm:p-3">
                          <div className="text-xs sm:text-sm text-gray-400">Available Profit</div>
                          <div className="text-base sm:text-lg font-bold text-blue-200">
                            {formatBalance(userInfo.withdrawableStakeProfit)} USDT
                          </div>
                        </div>
                        <button
                          onClick={claimProfit}
                          disabled={Number(userInfo.withdrawableStakeProfit) <= 0}
                          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                        >
                          {Number(userInfo.withdrawableStakeProfit) > 0 ? "Claim Profit" : "No Profit to Claim"}
                        </button>
                      </div>
                    </div>

                    {/* Withdraw Stake Section */}
                    <div className="bg-gray-900/50 border border-orange-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-orange-300 mb-2 sm:mb-3">
                        {"🔓 Withdraw Stake"}
                      </h3>
                      <div className="space-y-2 sm:space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Withdraw Amount</label>
                          <input
                            type="number"
                            value={withdrawAmount}
                            onChange={(e) => setWithdrawAmount(e.target.value)}
                            className="w-full bg-gray-800 border border-orange-500/30 rounded-lg px-3 py-2 text-white text-sm"
                            placeholder="Enter amount"
                          />
                        </div>
                        <button
                          onClick={withdrawStake}
                          className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                        >
                          Withdraw
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Referral Section - Full width */}
                  <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-3 sm:p-4">
                    <h3 className="text-base sm:text-lg font-bold text-purple-300 mb-2 sm:mb-3">
                      {userReferralCode ? "🔗 Your Referral Link" : "⚠️ Generate Referral Code"}
                    </h3>

                    {userReferralCode ? (
                      <div className="space-y-2 sm:space-y-3">
                        <div className="flex gap-2">
                          <div className="flex-1 bg-gray-900/50 p-2 rounded border border-purple-500/20">
                            <input
                              type="text"
                              value={`${typeof window !== "undefined" ? window.location.origin : ""}/app?ref=${userReferralCode}`}
                              readOnly
                              className="w-full bg-transparent text-purple-200 text-xs font-mono outline-none"
                            />
                          </div>
                          <button
                            onClick={() => {
                              const link = `${typeof window !== "undefined" ? window.location.origin : ""}/app?ref=${userReferralCode}`
                              navigator.clipboard.writeText(link)
                              setCopiedReferral(true)
                              setStatus("✓ Referral link copied to clipboard!")
                              setTimeout(() => {
                                setCopiedReferral(false)
                                setStatus("")
                              }, 3000)
                            }}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded font-semibold transition-all text-xs sm:text-sm whitespace-nowrap"
                          >
                            {copiedReferral ? "✓ Copied" : "📋 Copy"}
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-400">
                          Earn 50% commission ({formatBalance(String(Number(botPrice) / 2))} USDT) for each AI Agent
                          purchased using your code!
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                          <div className="bg-purple-900/20 border border-purple-500/20 rounded p-2 sm:p-3">
                            <div className="text-xs text-gray-400">Pending Rewards</div>
                            <div className="text-base sm:text-lg font-bold text-purple-200">
                              {formatBalance(userInfo.pendingReferral)} USDT
                            </div>
                          </div>
                          <div className="bg-purple-900/20 border border-purple-500/20 rounded p-2 sm:p-3">
                            <div className="text-xs text-gray-400">Total Earned</div>
                            <div className="text-base sm:text-lg font-bold text-purple-200">
                              {formatBalance(userInfo.claimedReferral)} USDT
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={claimReferral}
                          disabled={Number(userInfo.pendingReferral) <= 0}
                          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                        >
                          {Number(userInfo.pendingReferral) > 0 ? "Claim Referral Rewards" : "No Rewards to Claim"}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2 sm:space-y-3">
                        <p className="text-xs sm:text-sm text-gray-400">
                          Generate your unique referral code to start earning commissions. You need an AI Agent to
                          create a referral link.
                        </p>
                        <button
                          onClick={generateReferralCode}
                          disabled={!userInfo.botAccess || isGeneratingReferral}
                          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                        >
                          {isGeneratingReferral
                            ? "Generating..."
                            : !userInfo.botAccess
                              ? "Purchase AI Agent First"
                              : "Generate Referral Code"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-gray-900/50 border border-gray-500/30 rounded-lg p-8 text-center">
                  <h3 className="text-2xl font-bold text-gray-300 mb-4">{"🚀 Get Started"}</h3>
                  <p className="text-gray-400 mb-6">
                    Purchase an AI Agent to access the staking platform and start earning daily yields.
                  </p>
                  <div className="bg-gray-800/50 border border-gray-600/30 rounded-lg p-6 mb-6">
                    <div className="text-sm text-gray-400 mb-2">AI Agent Price</div>
                    <div className="text-3xl font-bold text-emerald-300 mb-4">{formatBalance(botPrice)} USDT</div>
                    {referralCode && (
                      <div className="text-sm text-blue-300 mb-4">
                        {"Using referral code: "}
                        {referralCode}
                      </div>
                    )}
                    <button
                      onClick={buyBot}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold transition-all"
                    >
                      Purchase AI Agent
                    </button>
                  </div>
                </div>
              )}

              {/* Admin Panel */}
              {isOwner && (
                <div className="mt-8 bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                  <h2 className="text-2xl font-bold text-red-300 mb-6">{"🔐 Admin Panel"}</h2>

                  {/* Community Pool Balance */}
                  <div className="bg-gray-900/50 border border-purple-500/30 rounded-lg p-4 mb-6">
                    <div className="text-sm text-gray-400 mb-1">Community Pool Balance</div>
                    <div className="text-2xl font-bold text-purple-300">{formatBalance(communityPoolBalance)} USDT</div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Give Free AI Agent</h3>
                      <input
                        type="text"
                        placeholder="User address"
                        value={freeBotAddress}
                        onChange={(e) => setFreeBotAddress(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={giveFreeBotToUser}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Give Free Bot
                      </button>
                      <button
                        onClick={checkHasFreeBot}
                        className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 rounded transition-all"
                      >
                        Check Free Bot Status
                      </button>
                      {hasFreeBot !== null && (
                        <div
                          className={`p-2 rounded ${hasFreeBot ? "bg-green-900/30 text-green-300" : "bg-gray-800/30 text-gray-400"}`}
                        >
                          {hasFreeBot ? "✓ Has free bot" : "✗ No free bot"}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Adjust Daily Yield</h3>
                      <div className="flex flex-col gap-2">
                        <div className="text-xs text-gray-400">Current Rate: {dailyYield}%</div>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="New rate % (e.g. 0.60)"
                          value={newDailyYield}
                          onChange={(e) => setNewDailyYield(e.target.value)}
                          className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                        />
                      </div>
                      <button
                        onClick={async () => {
                          if (!matrix || !newDailyYield) return
                          try {
                            // Convert percentage to basis points (0.55% -> 55 BP)
                            const bp = Math.floor(Number.parseFloat(newDailyYield) * 100)
                            if (isNaN(bp) || bp <= 0) throw new Error("Invalid yield rate")

                            setStatus(`Updating yield to ${newDailyYield}% (${bp} BP)...`)
                            const tx = await matrix.setDailyRateBp(bp)
                            await tx.wait()

                            setDailyYield(newDailyYield)
                            setNewDailyYield("")
                            setStatus("Yield rate updated successfully!")
                            setTimeout(() => setStatus(""), 3000)
                          } catch (e: any) {
                            console.error("[v0] Yield update error:", e)
                            setError(e.message || "Failed to update yield rate")
                            setTimeout(() => setError(""), 5000)
                          }
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Update Yield Rate
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Set Bot Price</h3>
                      <input
                        type="number"
                        placeholder="New bot price (USDT)"
                        value={newBotPrice}
                        onChange={(e) => setNewBotPrice(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={async () => {
                          try {
                            const amt = ethers.parseUnits(newBotPrice, 18)
                            const tx = await matrix.setBotPrice(amt)
                            setStatus("Setting bot price...")
                            await tx.wait()
                            setStatus("Bot price updated!")
                            setBotPrice(newBotPrice)
                            setNewBotPrice("")
                          } catch (e: any) {
                            setError(e.message || String(e))
                          }
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Update Bot Price
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Set Min Deposit</h3>
                      <input
                        type="number"
                        placeholder="Min deposit (USDT)"
                        value={newMinDeposit}
                        onChange={(e) => setNewMinDeposit(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={async () => {
                          try {
                            const amt = ethers.parseUnits(newMinDeposit, 18)
                            const tx = await matrix.setMinDeposit(amt)
                            setStatus("Setting min deposit...")
                            await tx.wait()
                            setStatus("Min deposit updated!")
                            setMinDeposit(newMinDeposit)
                            setNewMinDeposit("")
                          } catch (e: any) {
                            setError(e.message || String(e))
                          }
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Update Min Deposit
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Withdraw for Investment</h3>
                      <input
                        type="number"
                        placeholder="Amount (USDT)"
                        value={investAmount}
                        onChange={(e) => setInvestAmount(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <input
                        type="text"
                        placeholder="Recipient address"
                        value={investRecipient}
                        onChange={(e) => setInvestRecipient(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={withdrawForInvestment}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Withdraw for Investment
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Return Investment Funds</h3>
                      <input
                        type="number"
                        placeholder="Amount (USDT)"
                        value={returnAmount}
                        onChange={(e) => setReturnAmount(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={depositReturnFunds}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Return Funds
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      {/* added community reward management to the Admin Panel UI */}
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Community Rewards Control</h3>
                      <div className="flex flex-col gap-2">
                        <div className="text-xs text-gray-400">Current Setting: {communityPoolBp} BP</div>
                        <input
                          type="number"
                          placeholder="New BP (e.g. 100 for 1%)"
                          value={newCommunityPoolBp}
                          onChange={(e) => setNewCommunityPoolBp(e.target.value)}
                          className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={pauseRewards}
                          disabled={isRewardsPaused}
                          className={`py-2 rounded transition-all text-white ${isRewardsPaused ? "bg-gray-600 cursor-not-allowed" : "bg-amber-600 hover:bg-amber-700"}`}
                        >
                          Pause Rewards
                        </button>
                        <button
                          onClick={resumeRewards}
                          className="bg-green-600 hover:bg-green-700 text-white py-2 rounded transition-all"
                        >
                          Update/Resume
                        </button>
                      </div>
                      {isRewardsPaused && (
                        <div className="text-xs text-amber-400 mt-1 italic">
                          Rewards are currently set to 0 BP (Paused)
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Contract Control</h3>
                      <button
                        onClick={claimAdminEarnings}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded transition-all"
                      >
                        Claim Admin Earnings
                      </button>
                      {isPaused ? (
                        <button
                          onClick={resumeContract}
                          className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded transition-all"
                        >
                          Resume Contract
                        </button>
                      ) : (
                        <button
                          onClick={pauseContract}
                          className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded transition-all"
                        >
                          Pause Contract
                        </button>
                      )}
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Emergency Withdraw</h3>
                      <input
                        type="text"
                        placeholder="Recipient address"
                        value={emergencyWithdrawAddress}
                        onChange={(e) => setEmergencyWithdrawAddress(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={emergencyWithdraw}
                        className="w-full bg-red-700 hover:bg-red-800 text-white py-2 rounded transition-all"
                      >
                        Emergency Withdraw All
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Status and Error Messages */}
              {status && (
                <div className="mt-6 bg-blue-900/30 border border-blue-500/40 rounded-lg p-4">
                  <p className="text-blue-300">{status}</p>
                </div>
              )}
              {error && (
                <div className="mt-6 bg-red-900/30 border border-red-500/40 rounded-lg p-4">
                  <p className="text-red-300">{error}</p>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
