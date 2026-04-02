"use client"

import Header from "@/components/Header"
import React, { useState, useEffect } from "react"
import { getContractsForChain, fromUnits } from "@/lib/contract"
import { ethers } from "ethers"
import Link from "next/link"
import { BNB_CHAIN, BASE_CHAIN, getChainConfig, isSupportedChain } from "@/lib/chains"
import type { ChainConfig, SupportedChainId } from "@/lib/chains"

interface UserInfo {
  stakeAmount: string
  withdrawableStakeProfit: string
  pendingReferral: string
  lockEnd: number
  botAccess: boolean
  claimedReferral: string // Added this for clarity based on usage in referral section
}

export default function AppPage() {
  // ── Multi-chain state ─────────────────────────────────────────────────────
  // selectedChainId is the chain the user has CHOSEN in the UI toggle.
  // activeChain is the resolved config for that chain.
  // These are completely isolated from each other — switching clears all state.
  const [selectedChainId, setSelectedChainId] = useState<SupportedChainId>(BNB_CHAIN.chainId)
  const activeChain: ChainConfig = getChainConfig(selectedChainId) ?? BNB_CHAIN

  // Keep a ref so event listeners (chainChanged) always read the latest selectedChainId
  // without going stale inside the useEffect closure.
  const selectedChainIdRef = React.useRef<SupportedChainId>(selectedChainId)
  React.useEffect(() => { selectedChainIdRef.current = selectedChainId }, [selectedChainId])

  // ── Legacy constants kept for backwards-compat with any remaining references ──
  const MAINNET_CHAIN_ID = activeChain.chainId
  const MAINNET_MATRIXAI_ADDRESS = activeChain.contractAddress
  const MAINNET_USDT_ADDRESS = activeChain.usdtAddress
  const USDT_DECIMALS = activeChain.usdtDecimals

  // ── State that resets on chain switch ────────────────────────────────────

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
  const [maxDeposit, setMaxDeposit] = useState("0")
  const [newMaxDeposit, setNewMaxDeposit] = useState("")
  const [txHash, setTxHash] = useState<string | null>(null)
  const [isOwner, setIsOwner] = useState(false)
  // const [botCount, setBotCount] = useState(0)
  const [walletBalance, setWalletBalance] = useState("0")
  const [nativeBalance, setNativeBalance] = useState("0")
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
  const [dailyYield, setDailyYield] = useState<string>("1.7 - 3.0")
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
  const [adminEarnings, setAdminEarnings] = useState("0")
  const [totalStaked, setTotalStaked] = useState("0")
  const [isConnecting, setIsConnecting] = useState(false)
  const [showNetworkWarning, setShowNetworkWarning] = useState(false)

  const [isMobile, setIsMobile] = useState(false)
  const [showMobileInstructions, setShowMobileInstructions] = useState(false)
  const [contractValidationError, setContractValidationError] = useState<string | null>(null)

  const [copiedReferral, setCopiedReferral] = useState(false)
  const [isGeneratingReferral, setIsGeneratingReferral] = useState(false)
  const [currentLockDuration, setCurrentLockDuration] = useState("180")
  const [newLockDays, setNewLockDays] = useState("")
  const [referralDownline, setReferralDownline] = useState<Array<{ address: string; paid: string; timestamp: number }>>([])
  const [isLoadingDownline, setIsLoadingDownline] = useState(false)

  // Leadership Rewards
  const [monthlyDividend, setMonthlyDividend] = useState("")
  const [savedDividend, setSavedDividend] = useState("0")
  const [leaderboardData, setLeaderboardData] = useState<Array<{ address: string; purchases: number; tier: string; share: string }>>([])
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false)
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false)

  const [loading, setLoading] = useState(true)
  const [isSwitchingNetwork, setIsSwitchingNetwork] = useState(false)

  // Admin check is now determined by isOwner state, assuming is owner is set correctly
  const isAdmin = isOwner

  // ── Chain switching ───────────────────────────────────────────────────────
  // Switching chains resets ALL contract state to prevent cross-chain contamination.
  // BNB funds/state are never visible when Base is selected and vice-versa.
  async function handleChainSwitch(chainId: SupportedChainId) {
    if (chainId === selectedChainId) return
    setIsSwitchingNetwork(true)

    // Reset all contract and user state — total isolation between chains
    setMatrix(null)
    setUsdt(null)
    setMatrixAddress("")
    setUsdtAddress("")
    setAccount(null)
    setUserInfo({
      stakeAmount: "0",
      withdrawableStakeProfit: "0",
      pendingReferral: "0",
      lockEnd: 0,
      botAccess: false,
      claimedReferral: "0",
    })
    setBotPrice("0")
    setMinDeposit("0")
    setMaxDeposit("0")
    setIsOwner(false)
    setWalletBalance("0")
    setNativeBalance("0")
    setReferralCount(0)
    setUserReferralCode("")
    setTotalStaked("0")
    setCurrentChainId(null)
    setIsCorrectNetwork(true)
    setError("")
    setStatus("")
    setContractValidationError(null)
    setReferralDownline([])
    setLeaderboardData([])

    setSelectedChainId(chainId)

    // If wallet is connected, ask it to switch networks too
    if (typeof window !== "undefined" && window.ethereum) {
      const targetChain = getChainConfig(chainId)
      if (targetChain) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: targetChain.chainIdHex }],
          })
        } catch (switchErr: any) {
          // Chain not added to wallet yet — add it
          if (switchErr.code === 4902) {
            try {
              await window.ethereum.request({
                method: "wallet_addEthereumChain",
                params: [{
                  chainId: targetChain.chainIdHex,
                  chainName: targetChain.name,
                  nativeCurrency: { name: targetChain.nativeCurrency, symbol: targetChain.nativeCurrency, decimals: 18 },
                  rpcUrls: [targetChain.rpcUrl],
                  blockExplorerUrls: [targetChain.explorerUrl],
                }],
              })
            } catch (addErr) {
              console.error("[v0] Failed to add chain to wallet:", addErr)
            }
          }
        }
      }
    }

    setIsSwitchingNetwork(false)
  }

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
    setContractValidationError(null)

    try {
      console.log("[v0] === Chain Configuration ===")
      console.log("[v0] Chain:", activeChain.name, "| ID:", activeChain.chainId)
      console.log("[v0] Ravo Address:", MAINNET_MATRIXAI_ADDRESS)
      console.log("[v0] USDT Address:", MAINNET_USDT_ADDRESS)
      console.log("[v0] Connecting with provider...")

      // Add timeout wrapper for eth_requestAccounts to handle SafePal hanging
      let accounts: string[] = []
      try {
        // Create a promise that rejects after 15 seconds (SafePal timeout)
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Request timeout - SafePal may require manual approval")), 15000)
        )

        accounts = await Promise.race([
          provider.request({
            method: "eth_requestAccounts",
          }),
          timeoutPromise,
        ])
      } catch (timeoutError: any) {
        console.warn("[v0] eth_requestAccounts timed out, trying alternate method:", timeoutError.message)
        // For SafePal, try getting accounts directly if request timed out
        try {
          const accountsAlt = await provider.request({
            method: "eth_accounts",
          })
          if (accountsAlt && accountsAlt.length > 0) {
            accounts = accountsAlt
            console.log("[v0] Got accounts via eth_accounts:", accounts)
          } else {
            throw timeoutError
          }
        } catch {
          throw timeoutError
        }
      }

      if (!accounts || accounts.length === 0) {
        throw new Error("No accounts returned from wallet")
      }

      const addr = accounts[0]
      console.log("[v0] Connected to wallet:", addr)
      setAccount(addr)
      localStorage.setItem("connectedWallet", addr)

      // Add a small delay for wallet providers (especially SafePal) to fully initialize
      await new Promise((resolve) => setTimeout(resolve, 500))

      const browserProvider = new ethers.BrowserProvider(provider)
      const signer = await browserProvider.getSigner()

      // ── Network check FIRST — before any contract calls ───────────────────
      // selectedChainIdRef.current always reflects the current toggle selection
      const network = await browserProvider.getNetwork()
      const chainId = Number(network.chainId)
      setCurrentChainId(chainId)
      const isCorrect = chainId === selectedChainIdRef.current
      setIsCorrectNetwork(isCorrect)

      if (!isCorrect) {
        setShowNetworkWarning(true)
        setIsConnecting(false)
        return
      }
      // ─────────────────────────────────────────────────────────────────────

      // Use live chain config based on actual network, not React state closure
      const liveChain = getChainConfig(chainId) ?? BNB_CHAIN
      const liveDecimals = liveChain.usdtDecimals

      const {
        matrixContract,
        usdtContract,
        matrixAddress: matAddr,
        usdtAddress: usdAddr,
      } = getContractsForChain(signer, liveChain)

      console.log("[v0] Chain:", liveChain.name, "| Contract:", matAddr, "| USDT:", usdAddr, "| Decimals:", liveDecimals)

      setMatrixAddress(matAddr)
      setUsdtAddress(usdAddr)
      setMatrix(matrixContract)
      setUsdt(usdtContract)
      
      // Wrap refreshUser in error handling
      try {
        await refreshUser(matrixContract, usdtContract, addr, liveDecimals)
      } catch (refreshError) {
        console.error("[v0] Failed to refresh user data on connection:", refreshError)
        setError("Connected but failed to load data. Please refresh the page.")
      }

      // Check if owner/admin — BNB uses owner(), Base uses admin()
      // Falls back to hardcoded adminAddress in chains.ts if contract calls fail.
      try {
        let adminAddress: string | null = null

        try {
          adminAddress = await matrixContract.owner()
        } catch {
          try {
            adminAddress = await matrixContract.admin()
          } catch {
            adminAddress = liveChain.adminAddress ?? null
          }
        }

        // Also check against the known hardcoded admin as a safety net
        const knownAdmin = liveChain.adminAddress ?? null
        const isOwnerResult =
          (adminAddress ? adminAddress.toLowerCase() === addr.toLowerCase() : false) ||
          (knownAdmin ? knownAdmin.toLowerCase() === addr.toLowerCase() : false)

        setIsOwner(isOwnerResult)
      } catch (ownerError) {
        // Final fallback: hardcoded admin address from chain config
        const fallback = liveChain.adminAddress
        setIsOwner(fallback ? fallback.toLowerCase() === addr.toLowerCase() : false)
      }

      // Load contract data with error handling for each call
      try {
        const currentBotPrice = await matrixContract.botPrice()
        setBotPrice(fromUnits(currentBotPrice, liveDecimals))
        console.log("[v0] Bot price raw:", currentBotPrice.toString(), "| Formatted:", fromUnits(currentBotPrice, liveDecimals))
      } catch (error) {
        console.log("[v0] Could not fetch botPrice, using default:", error)
        setBotPrice("0.10")
      }

      try {
        const currentMinDeposit = await matrixContract.minDeposit()
        setMinDeposit(fromUnits(currentMinDeposit, liveDecimals))
      } catch (error) {
        console.log("[v0] Could not fetch minDeposit, using default:", error)
        setMinDeposit("100")
      }

      // paused() exists on BNB; Base uses withdrawalPaused (bool state var)
      try {
        if (selectedChainId === BASE_CHAIN.chainId) {
          const wp = await matrixContract.withdrawalPaused()
          setIsPaused(Boolean(wp))
        } else {
          const paused = await matrixContract.paused()
          setIsPaused(paused)
        }
      } catch (error) {
        console.log("[v0] Could not fetch paused status, assuming not paused:", error)
        setIsPaused(false)
      }

      // communityPoolBp only exists on BNB (MatrixAIEnhanced)
      if (selectedChainId !== BASE_CHAIN.chainId) {
        try {
          const communityPoolBasisPoints = await matrixContract.communityPoolBp()
          setCommunityPoolBp(String(communityPoolBasisPoints))
          setIsRewardsPaused(communityPoolBasisPoints === 0)
        } catch (error) {
          console.log("[v0] Could not fetch communityPoolBp, using default:", error)
          setCommunityPoolBp("100")
          setIsRewardsPaused(false)
        }
      } else {
        setCommunityPoolBp("0")
        setIsRewardsPaused(false)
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
      setCurrentChainId(newChainId)
      // Use the ref so we always compare against the currently selected chain,
      // not a stale closure value from when the effect first mounted.
      const expectedChainId = selectedChainIdRef.current
      const isCorrect = newChainId === expectedChainId
      setIsCorrectNetwork(isCorrect)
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

    // Wrap connection in timeout for SafePal compatibility
    try {
      const connectionPromise = connectWithProvider(wallets[0].provider)
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Connection timeout")), 30000)
      )

      await Promise.race([connectionPromise, timeoutPromise])
    } catch (error: any) {
      if (error.message.includes("timeout")) {
        setError("Connection timed out. If using SafePal, please check your wallet and try again.")
      }
      setIsConnecting(false)
      throw error
    }
  }

  async function connect() {
    try {
      await initiateConnection()
    } catch (error) {
      console.error("[v0] Connection error:", error)
    }
  }

  async function switchNetwork() {
    if (!window.ethereum) return
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: activeChain.chainIdHex }],
      })
      setShowNetworkWarning(false)
      window.location.reload()
    } catch (e: any) {
      console.error("[v0] Network switch error:", e)
      setError(`Failed to switch network. Please switch manually to ${activeChain.name}.`)
    }
  }

  async function validateContract(matrixContract: any, usdtContract: any, contractAddr: string, userAddr: string) {
    try {
      console.log("[v0] === Validating Contract Deployment ===")
      console.log("[v0] Contract address:", contractAddr)

      // Test critical view functions with individual error handling
      let botPrice, minDeposit, maxDeposit, totalStaked, paused
      
      try {
        botPrice = await matrixContract.botPrice()
      } catch {
        console.log("[v0] Could not fetch botPrice during validation")
        botPrice = ethers.parseUnits("0.1", activeChain.usdtDecimals)
      }

      try {
        minDeposit = await matrixContract.minDeposit()
      } catch {
        console.log("[v0] Could not fetch minDeposit during validation")
        minDeposit = ethers.parseUnits("100", activeChain.usdtDecimals)
      }

      try {
        maxDeposit = await matrixContract.maxDeposit()
        setMaxDeposit(fromUnits(maxDeposit, activeChain.usdtDecimals))
      } catch {
        // maxDeposit only exists on Base — silently skip on BNB
        maxDeposit = BigInt(0)
        setMaxDeposit("0")
      }

      try {
        totalStaked = await matrixContract.totalStaked()
      } catch {
        console.log("[v0] Could not fetch totalStaked during validation")
        totalStaked = ethers.parseUnits("0", activeChain.usdtDecimals)
      }

      try {
        paused = await matrixContract.paused()
      } catch {
        console.log("[v0] Could not fetch paused status during validation")
        paused = false
      }

      setContractValidationError(null)
      await refreshUser(matrixContract, usdtContract, userAddr, activeChain.usdtDecimals)
      return true
    } catch (e: any) {
      console.error("[v0] Contract validation failed:", e)
      const errorMsg = `Contract validation failed at ${contractAddr}. The contract may not be deployed on ${activeChain.name} or has a different ABI. Error: ${e.message}`
      setContractValidationError(errorMsg)
      setError(errorMsg)
      return false
    }
  }

  async function refreshUser(mat: any, usdtContract: any, addr: string, decimals = 18) {
    try {
      // ── Base chain path ────────────────────────────────────────────────────
      // Base contract exposes a users(address) struct + pendingProfit(address).
      // It has no depositBalance/referralPending/dailyRateBp/etc.
      if (activeChain.chainId === BASE_CHAIN.chainId) {
        const userStruct = await mat.users(addr)
        const pendingProfitRaw = await mat.pendingProfit(addr)
        const usdtBalance = await usdtContract.balanceOf(addr)
        const platformTotalStaked = await mat.totalStaked()
        const dailyROIRaw = await mat.dailyROI()

        setHasFreeBot(null)
        setReferralCount(0)
        // On Base, the wallet address IS the referral code — use it directly
        // so the existing referral link UI (/app?ref=0x...) works identically to BNB
        setUserReferralCode(addr)

        setWalletBalance(fromUnits(usdtBalance, decimals))

        // Fetch native ETH balance for gas using BrowserProvider directly
        try {
          const nativeProvider = new ethers.BrowserProvider(window.ethereum)
          const nativeBal = await nativeProvider.getBalance(addr)
          const formatted = ethers.formatEther(nativeBal)
          console.log("[v0] Native ETH balance:", formatted)
          setNativeBalance(formatted)
        } catch (err) {
          console.log("[v0] Native balance fetch failed:", err)
          setNativeBalance("-1") // Use -1 to distinguish "failed to fetch" from "zero balance"
        }

        setTotalStaked(fromUnits(platformTotalStaked, decimals))
        // dailyROI is in basis points (e.g. 170 = 1.70%)
        setDailyYield((Number(dailyROIRaw) / 100).toFixed(2))

        setUserInfo({
          stakeAmount: fromUnits(userStruct.deposit, decimals),
          withdrawableStakeProfit: fromUnits(pendingProfitRaw, decimals),
          pendingReferral: fromUnits(userStruct.referralBalance, decimals),
          lockEnd: 0, // Base contract does not enforce a lock end timestamp
          botAccess: isOwner ? true : Boolean(userStruct.botActive),
          claimedReferral: "0",
        })

        if (isOwner) {
          try {
            const lockDur = await mat.lockDuration()
            const lockDays = Math.round(Number(lockDur) / 86400)
            setCurrentLockDuration(String(lockDays))
          } catch {}
        }

        fetchLeaderboard(mat, savedDividend)
        return
      }

      // ── BNB chain path (MatrixAIEnhanced — unchanged) ─────────────────────
      const balance = await mat.depositBalance(addr)
      const refPending = await mat.referralPending(addr)
      const lastClaim = await mat.lastProfitClaim(addr)
      const depositTime = await mat.depositTimestamp(addr)
      const dailyRate = await mat.dailyRateBp()
      const usdtBalance = await usdtContract.balanceOf(addr)
      const refCount = await mat.referralCount(addr)
      const userRefCode = await mat.referralCodeOf(addr)

      // Fetch totalStaked for BNB (was missing — caused ReferenceError crash)
      const platformTotalStaked = await mat.totalStaked()

      // Fetch hasFreeBot / botAccess for BNB
      let hasBot = false
      try {
        const hasBotResult = await mat.hasFreeBot(addr)
        hasBot = Boolean(hasBotResult)
      } catch (botError) {
        console.error("[v0] Error fetching hasFreeBot:", botError)
      }

      setDailyYield((Number(dailyRate) / 100).toFixed(2))
      setTotalStaked(fromUnits(platformTotalStaked, decimals))

      if (isOwner) {
        try {
          const communityPool = await mat.communityPoolBalance()
          setCommunityPoolBalance(fromUnits(communityPool))
        } catch {}
        try {
          const adminEarningsData = await mat.adminEarnings()
          setAdminEarnings(fromUnits(adminEarningsData))
        } catch {}
        try {
          const lockDur = await mat.lockDuration()
          const lockDays = Math.round(Number(lockDur) / 86400)
          setCurrentLockDuration(String(lockDays))
        } catch {}
      }

      setWalletBalance(fromUnits(usdtBalance, decimals))

      // Fetch native BNB balance for gas using BrowserProvider directly
      try {
        const nativeProvider = new ethers.BrowserProvider(window.ethereum)
        const nativeBal = await nativeProvider.getBalance(addr)
        const formatted = ethers.formatEther(nativeBal)
        console.log("[v0] Native BNB balance:", formatted)
        setNativeBalance(formatted)
      } catch (err) {
        console.log("[v0] Native balance fetch failed:", err)
        setNativeBalance("-1") // Use -1 to distinguish "failed to fetch" from "zero balance"
      }

      setReferralCount(Number(refCount))
      setUserReferralCode(userRefCode)
      setHasFreeBot(Boolean(hasBot))

      const principal = BigInt(balance)
      const lastClaimNum = Number(lastClaim)
      let accruedProfit = "0"

      if (principal > 0n && lastClaimNum > 0) {
        const now = Math.floor(Date.now() / 1000)
        const elapsed = now - lastClaimNum
        const numerator = principal * BigInt(dailyRate) * BigInt(elapsed)
        const denominator = BigInt(10000) * BigInt(86400)
        const profit = numerator / denominator
        accruedProfit = fromUnits(profit, decimals)
      }

      const depositTimeNum = Number(depositTime)
      const lockEnd = depositTimeNum > 0 ? depositTimeNum + 180 * 24 * 60 * 60 : 0

      const hasBotAccess = isOwner ? true : Boolean(hasBot)

      const newUserInfo = {
        stakeAmount: fromUnits(balance, decimals),
        withdrawableStakeProfit: accruedProfit,
        pendingReferral: fromUnits(refPending, decimals),
        lockEnd: lockEnd,
        botAccess: hasBotAccess,
        claimedReferral: "0",
      }

      setUserInfo(newUserInfo)

      // Fetch referral downline if user has a referral code (BNB only)
      if (userRefCode && userRefCode.length > 0) {
        fetchReferralDownline(mat, addr)
      }

      // Fetch leaderboard (public, runs for all users)
      fetchLeaderboard(mat, savedDividend)
    } catch (e) {
      console.error("[v0] refreshUser error:", e instanceof Error ? e.message : String(e))
    }
  }

  async function fetchReferralDownline(matrixContract: any, userAddr: string) {
    try {
      setIsLoadingDownline(true)

      // Base contract emits BotActivated(user) with no referrer arg indexed —
      // referral tracking is on-chain via referralBalance only, not queryable by referrer.
      // Skip event queries on Base to avoid filter errors.
      if (selectedChainId === BASE_CHAIN.chainId) {
        setReferralDownline([])
        setIsLoadingDownline(false)
        return
      }

      // BNB: query BotPurchased events where referrer is the current user
      const filter = matrixContract.filters.BotPurchased(null, userAddr)
      const events = await matrixContract.queryFilter(filter, 0, "latest")

      const downline = events.map((event: any) => ({
        address: event.args.buyer,
          paid: ethers.formatUnits(event.args.paid, USDT_DECIMALS),
        timestamp: 0,
      }))

      // Try to get block timestamps for each event
      for (let i = 0; i < events.length; i++) {
        try {
          const block = await events[i].getBlock()
          if (block) {
            downline[i].timestamp = block.timestamp
          }
        } catch {
          // Skip timestamp if block fetch fails
        }
      }

      setReferralDownline(downline)
    } catch (error) {
      console.error("[v0] Failed to fetch downline:", error)
      setReferralDownline([])
    } finally {
      setIsLoadingDownline(false)
    }
  }

  async function fetchLeaderboard(matrixContract: any, dividend: string) {
    try {
      setIsLoadingLeaderboard(true)

      // Query all BotPurchased events
      const filter = matrixContract.filters.BotPurchased()
      const events = await matrixContract.queryFilter(filter, 0, "latest")

      // Count purchases per referrer (only count events that have a referrer)
      const referrerCounts: Record<string, number> = {}
      for (const event of events) {
        const referrer = event.args.referrer
        if (referrer && referrer !== ethers.ZeroAddress) {
          referrerCounts[referrer] = (referrerCounts[referrer] || 0) + 1
        }
      }

      // Calculate leadership pool: 30% of dividend
      const totalDividend = Number(dividend) || 0
      const leadershipPool = totalDividend * 0.30

      // Tier allocation
      const tier1Pool = leadershipPool * 0.50  // Elite: 50%
      const tier2Pool = leadershipPool * 0.30  // Senior: 30%
      const tier3Pool = leadershipPool * 0.20  // Rising: 20%

      // Classify leaders into tiers (minimum 5 purchases to qualify)
      const leaders: Array<{ address: string; purchases: number; tier: string; share: string }> = []
      let tier1Count = 0
      let tier2Count = 0
      let tier3Count = 0

      // First pass: count members per tier
      for (const [addr, count] of Object.entries(referrerCounts)) {
        if (count >= 15) tier1Count++
        else if (count >= 10) tier2Count++
        else if (count >= 5) tier3Count++
      }

      // Second pass: assign tiers and calculate shares
      for (const [addr, count] of Object.entries(referrerCounts)) {
        let tier = ""
        let share = "0"

        if (count >= 15) {
          tier = "Elite"
          share = tier1Count > 0 ? (tier1Pool / tier1Count).toFixed(2) : "0"
        } else if (count >= 10) {
          tier = "Senior"
          share = tier2Count > 0 ? (tier2Pool / tier2Count).toFixed(2) : "0"
        } else if (count >= 5) {
          tier = "Rising"
          share = tier3Count > 0 ? (tier3Pool / tier3Count).toFixed(2) : "0"
        }

        if (tier) {
          leaders.push({ address: addr, purchases: count, tier, share })
        }
      }

      // Sort: Elite first, then Senior, then Rising, and by purchases descending within each
      const tierOrder: Record<string, number> = { Elite: 1, Senior: 2, Rising: 3 }
      leaders.sort((a, b) => {
        if (tierOrder[a.tier] !== tierOrder[b.tier]) return tierOrder[a.tier] - tierOrder[b.tier]
        return b.purchases - a.purchases
      })

      setLeaderboardData(leaders)
    } catch (error) {
      console.error("[v0] Failed to fetch leaderboard:", error)
      setLeaderboardData([])
    } finally {
      setIsLoadingLeaderboard(false)
    }
  }

  /**
   * Build a fresh signer-backed contract pair from window.ethereum.
   * Always call this at the start of any write transaction — never read
   * from the stale `matrix`/`usdt` React state which may lag behind.
   *
   * IMPORTANT: reads chainId live from window.ethereum so the correct chain
   * config and ABI are always used, regardless of React closure staleness.
   */
  async function getFreshContracts() {
    if (!window.ethereum) throw new Error("No wallet detected")
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()

    // Read the actual connected chainId from the wallet — NOT from React state
    // which may be stale inside closures.
    const network = await provider.getNetwork()
    const liveChainId = Number(network.chainId)
    const { getChainConfig: _gcfg, BNB_CHAIN: _bnb } = await import("@/lib/chains")
    const liveChain = _gcfg(liveChainId) ?? _bnb

    const { matrixContract, usdtContract } = getContractsForChain(signer, liveChain)
    return { matrixContract, usdtContract, provider, liveChain }
  }

  async function deposit() {
    try {
      setError("")
      setStatus("")
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()
      const decimals = liveChain.usdtDecimals
      const amt = ethers.parseUnits(String(depositAmount), decimals)

      // ── Pre-flight checks using live on-chain state ──────────────────────────

      // 1. USDT balance
      const balance = await uc.balanceOf(account)
      if (BigInt(balance) < BigInt(amt)) {
        throw new Error(
          `Insufficient USDT balance. You have ${ethers.formatUnits(balance, decimals)} USDT but tried to deposit ${depositAmount} USDT.`,
        )
      }

      // 2. Bot must be active — deposit() reverts silently if not
      if (liveChain.chainId === BASE_CHAIN.chainId) {
        const userState = await mc.users(account)
        if (!userState.botActive) {
          throw new Error(
            "You must activate an AI Node before depositing. Please purchase an AI Node first.",
          )
        }
        if (userState.withdrawalPaused) {
          throw new Error("Your account withdrawals are currently paused. Contact support.")
        }
      }

      // 3. minDeposit — read live from contract, not stale React state
      const [onChainMin, onChainMax] = await Promise.all([
        mc.minDeposit().catch(() => BigInt(0)),
        mc.maxDeposit ? mc.maxDeposit().catch(() => BigInt(0)) : Promise.resolve(BigInt(0)),
      ])
      if (BigInt(onChainMin) > BigInt(0) && BigInt(amt) < BigInt(onChainMin)) {
        throw new Error(
          `Amount too low. Minimum deposit is ${ethers.formatUnits(onChainMin, decimals)} USDT.`,
        )
      }
      if (BigInt(onChainMax) > BigInt(0) && BigInt(amt) > BigInt(onChainMax)) {
        throw new Error(
          `Amount too high. Maximum deposit is ${ethers.formatUnits(onChainMax, decimals)} USDT.`,
        )
      }

      // ── Approve ──────────────────────────────────────────────────────────────
      const allowance = await uc.allowance(account, liveChain.contractAddress)
      if (BigInt(allowance) < BigInt(amt)) {
        setStatus("Step 1/2: Approving USDT... (confirm in wallet)")
        if (BigInt(allowance) > BigInt(0)) {
          const reset = await uc.approve(liveChain.contractAddress, 0)
          await reset.wait()
        }
        const approveTx = await uc.approve(liveChain.contractAddress, amt)
        await approveTx.wait()
        setStatus("Approval confirmed. Depositing...")
      }

      // ── Deposit ──────────────────────────────────────────────────────────────
      setStatus("Step 2/2: Depositing... (confirm in wallet)")
      const tx = await mc.deposit(amt)
      setStatus("Waiting for confirmation...")
      const receipt = await tx.wait()
      setTxHash(receipt.hash)
      setStatus("Deposit successful")
      await refreshUser(mc, uc, account!, decimals)
    } catch (e: any) {
      // Surface a clean message — strip the raw ethers internals
      const raw: string = e.message || String(e)
      const clean = raw.includes("estimateGas")
        ? "Transaction would fail on-chain. Check you have an active AI Node and your deposit amount meets the minimum."
        : raw
      setError(clean)
      setStatus("")
    }
  }

  async function buyBot() {
    try {
      setError("")
      setStatus("")
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()
      const decimals = liveChain.usdtDecimals

      // ── Pre-flight: bot must NOT already be active ────────────────────────
      if (liveChain.chainId === BASE_CHAIN.chainId) {
        const userState = await mc.users(account)
        if (userState.botActive) {
          throw new Error("Your AI Node is already active. You cannot purchase it again.")
        }
      }

      const price = await mc.botPrice()
      const balance = await uc.balanceOf(account)

      if (BigInt(balance) < BigInt(price)) {
        throw new Error(
          `Insufficient USDT balance. You have ${ethers.formatUnits(balance, decimals)} USDT but need ${ethers.formatUnits(price, decimals)} USDT.`,
        )
      }

      // ── Approve ──────────────────────────────────────────────────────────
      const allowance = await uc.allowance(account, liveChain.contractAddress)
      if (BigInt(allowance) < BigInt(price)) {
        setStatus("Step 1/2: Approving USDT... (confirm in wallet)")
        if (BigInt(allowance) > BigInt(0)) {
          const reset = await uc.approve(liveChain.contractAddress, 0)
          await reset.wait()
        }
        const approveTx = await uc.approve(liveChain.contractAddress, price)
        await approveTx.wait()
        setStatus("Approval confirmed. Activating AI Node...")
      }

      setStatus("Step 2/2: Activating AI Node... (confirm in wallet)")

      let tx
      if (liveChain.chainId === BASE_CHAIN.chainId) {
        const referrerAddress =
          referralCode && ethers.isAddress(referralCode)
            ? referralCode
            : "0x0000000000000000000000000000000000000000"
        tx = await mc.buyBot(referrerAddress)
      } else {
        tx = await mc.buyBot(referralCode || "")
      }

      setStatus("Waiting for confirmation...")
      const receipt = await tx.wait()
      setTxHash(receipt.hash)
      setStatus("AI Node activated successfully!")
      setShowWhatsAppPrompt(true)
      setTimeout(() => setShowWhatsAppPrompt(false), 10000)
      await refreshUser(mc, uc, account!, decimals)
    } catch (e: any) {
      const raw: string = e.message || String(e)
      const clean = raw.includes("estimateGas")
        ? "Transaction would fail. Your AI Node may already be active, or your USDT balance is insufficient."
        : raw
      setError(clean)
      setStatus("")
    }
  }

  async function claimProfit() {
    try {
      setError("")
      setStatus("")
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()

      // Pre-flight: check pending profit is non-zero before sending tx
      const pending = await mc.pendingProfit(account).catch(() => BigInt(0))
      if (BigInt(pending) === BigInt(0)) {
        throw new Error("No profit available to claim yet.")
      }

      const tx = await mc.claimProfit()
      setStatus("Claiming...")
      const receipt = await tx.wait()
      setTxHash(receipt.hash)
      setStatus("Claimed successfully")
      await refreshUser(mc, uc, account!, liveChain.usdtDecimals)
    } catch (e: any) {
      const raw: string = e.message || String(e)
      const clean = raw.includes("estimateGas")
        ? "Nothing to claim yet, or withdrawals are currently paused."
        : raw
      setError(clean)
    }
  }

  async function claimReferral() {
    try {
      setError("")
      setStatus("")
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()

      // Pre-flight: check referral balance before sending tx
      const refBal = liveChain.chainId === BASE_CHAIN.chainId
        ? (await mc.users(account).catch(() => null))?.referralBalance ?? BigInt(0)
        : await mc.referralPending(account).catch(() => BigInt(0))
      if (BigInt(refBal) === BigInt(0)) {
        throw new Error("No referral earnings available to claim yet.")
      }

      const tx = await mc.claimReferral()
      setStatus("Claiming referral...")
      const receipt = await tx.wait()
      setTxHash(receipt.hash)
      setStatus("Referral claimed successfully")
      await refreshUser(mc, uc, account!, liveChain.usdtDecimals)
    } catch (e: any) {
      const raw: string = e.message || String(e)
      const clean = raw.includes("estimateGas")
        ? "No referral earnings to claim, or withdrawals are paused."
        : raw
      setError(clean)
    }
  }

  async function pauseRewards() {
    try {
      setError("")
      setStatus("")
      const { matrixContract: mc } = await getFreshContracts()
      const tx = await mc.setCommunityPoolBp(0)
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
      const { matrixContract: mc } = await getFreshContracts()
      const tx = await mc.setCommunityPoolBp(bp)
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
      const { matrixContract: mc } = await getFreshContracts()
      const tx = await mc.claimAdminEarnings()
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
      // hasFreeBot only exists on BNB
      if (selectedChainId === BASE_CHAIN.chainId) {
        setError("Free bot check is not available on Base chain")
        return
      }
      const { matrixContract: mc } = await getFreshContracts()
      const result = await mc.hasFreeBot(freeBotAddress)
      setHasFreeBot(result)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function giveFreeBotToUser() {
    // giveFreeBot exists on BOTH Base and BNB chains
    try {
      setError("")
      setStatus("")
      if (!freeBotAddress || !ethers.isAddress(freeBotAddress)) {
        setError("Please enter a valid address")
        return
      }
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()
      setStatus("Giving free bot...")
      const tx = await mc.giveFreeBot(freeBotAddress)
      await tx.wait()
      setStatus("Free bot given successfully!")
      if (account && freeBotAddress.toLowerCase() === account.toLowerCase()) {
        await refreshUser(mc, uc, account, liveChain.usdtDecimals)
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
      const { matrixContract: mc } = await getFreshContracts()
      let tx
      if (selectedChainId === BASE_CHAIN.chainId) {
        tx = await mc.emergencyWithdrawAll()
      } else {
        if (!emergencyWithdrawAddress || !ethers.isAddress(emergencyWithdrawAddress)) {
          setError("Please enter a valid address")
          return
        }
        tx = await mc.emergencyWithdrawAll(emergencyWithdrawAddress)
      }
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
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()
      const amt = ethers.parseUnits(String(withdrawAmount), liveChain.usdtDecimals)
      const tx = await mc.withdrawStake(amt)
      setStatus("Withdrawing stake...")
      const receipt = await tx.wait()
      setTxHash(receipt.hash)
      setStatus("Stake withdrawn successfully!")
      setWithdrawAmount("")
      await refreshUser(mc, uc, account!, liveChain.usdtDecimals)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function pauseContract() {
    try {
      setError("")
      setStatus("")
      const { matrixContract: mc } = await getFreshContracts()
      const tx = selectedChainId === BASE_CHAIN.chainId
        ? await mc.pauseWithdrawals()
        : await mc.pauseContract()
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
      const { matrixContract: mc } = await getFreshContracts()
      const tx = selectedChainId === BASE_CHAIN.chainId
        ? await mc.resumeWithdrawals()
        : await mc.resumeContract()
      setStatus("Resuming contract...")
      await tx.wait()
      setStatus("Contract resumed!")
      setIsPaused(false)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function generateReferralCode() {
    // generateReferralCode is a BNB-only feature (MatrixAIEnhanced)
    if (selectedChainId === BASE_CHAIN.chainId) return
    if (isGeneratingReferral) return

    try {
      setIsGeneratingReferral(true)
      setError("")
      setStatus("Generating your referral code...")

      console.log("[v0] Starting referral code generation...")
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()
      const tx = await mc.buyBot("")
      console.log("[v0] Transaction sent, waiting for confirmation...")

      await tx.wait()
      console.log("[v0] Transaction confirmed!")

      setStatus("Referral code generated! Refreshing data...")
      await refreshUser(mc, uc, account!, liveChain.usdtDecimals)
      setStatus("Referral code generated successfully!")
      setTimeout(() => setStatus(""), 3000)
    } catch (e: any) {
      setError(`Failed to generate referral code: ${e.message || String(e)}`)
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
      const { matrixContract: mc, liveChain } = await getFreshContracts()
      const amt = ethers.parseUnits(String(investAmount), liveChain.usdtDecimals)
      setStatus("Withdrawing for investment...")
      const tx = await mc.withdrawForInvestment(amt, investRecipient)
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
      const { matrixContract: mc, usdtContract: uc, liveChain } = await getFreshContracts()
      const amt = ethers.parseUnits(String(returnAmount), liveChain.usdtDecimals)
      const allowance = await uc.allowance(account, liveChain.contractAddress)
      if (BigInt(allowance) < BigInt(amt)) {
        setStatus("Approving USDT...")
        if (BigInt(allowance) > BigInt(0)) {
          const reset = await uc.approve(liveChain.contractAddress, 0)
          await reset.wait()
        }
        const approveTx = await uc.approve(liveChain.contractAddress, amt)
        await approveTx.wait()
      }
      setStatus("Returning investment funds...")
      const tx = await mc.depositReturn(amt)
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

      {/* ── Base Chain: Contract Not Yet Deployed ───────────��──────────────────
           This overlay is shown when the user selects Base but the contract
           address is still the zero address. Remove this block and set
           BASE_CHAIN.isLive = true in lib/chains.ts once you deploy on Base.
      */}
      {selectedChainId === BASE_CHAIN.chainId && !BASE_CHAIN.isLive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="max-w-md w-full mx-4 bg-gray-900 border-2 rounded-2xl p-8 text-center shadow-2xl"
            style={{ borderColor: BASE_CHAIN.color + "66" }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: BASE_CHAIN.color + "22", border: `2px solid ${BASE_CHAIN.color}66` }}
            >
              <span className="text-3xl font-black" style={{ color: BASE_CHAIN.color }}>B</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Base Network</h2>
            <p className="text-gray-400 mb-6 leading-relaxed">
              The RAVO staking contract is being deployed on Base. Your BNB Smart Chain funds and positions are completely safe and unaffected.
            </p>
            <div className="bg-gray-800/60 rounded-xl p-4 mb-6 text-left space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-gray-300">BNB Smart Chain — Live & Active</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                <span className="text-gray-300">Base Network — Deploying Soon</span>
              </div>
            </div>
            <button
              onClick={() => handleChainSwitch(BNB_CHAIN.chainId)}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: BNB_CHAIN.color + "cc" }}
            >
              Switch Back to BNB Chain
            </button>
          </div>
        </div>
      )}
      <div className="relative z-10">
        <Header
          account={account}
          connect={connect}
          disconnect={() => setAccount(null)}
          activeChainId={selectedChainId}
          onChainSwitch={handleChainSwitch}
          isSwitchingNetwork={isSwitchingNetwork}
        />

        <div className="max-w-5xl mx-auto px-6 pt-4">
          {isAdmin && (
            <div className="bg-blue-900/30 backdrop-blur-sm p-4 rounded-lg border border-blue-500/40 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-blue-300 font-semibold text-sm">{"🔍 Contract Configuration:"}</span>
              </div>
              <div className="grid md:grid-cols-3 gap-3 text-xs font-mono">
                <div>
                  <span className="text-gray-400">Ravo:</span>
                  <div className="text-blue-300 break-all">{matrixAddress || MAINNET_MATRIXAI_ADDRESS}</div>
                </div>
                <div>
                  <span className="text-gray-400">USDT:</span>
                  <div className="text-blue-300 break-all">{usdtAddress || MAINNET_USDT_ADDRESS}</div>
                </div>
                <div>
                  <span className="text-gray-400">Chain ID:</span>
                  <div className="text-blue-300">{currentChainId || activeChain.chainId} ({activeChain.name})</div>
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
                {`Stake ${activeChain.shortName === "Base" ? "Base" : "BEP20"} USDT on ${activeChain.name}, let AI backed strategies and real world money market allocations work for you. Earn daily yields, enjoy transparent on chain accounting, and participate in community rewards.`}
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
                <div className="text-xs text-gray-400 mt-0.5">Current Daily Return</div>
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
                {`. This app requires ${activeChain.name} (Chain ID: ${activeChain.chainId}).`}
              </p>
              <button
                onClick={switchNetwork}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-all"
              >
                {`Switch to ${activeChain.name}`}
              </button>
            </div>
          ) : (
            <>
              {/* Dashboard Navigation Tabs */}
              <div className="mb-4 sm:mb-6 flex flex-wrap gap-2 items-center">
                <Link
                  href="/app"
                  className="px-3 sm:px-4 py-2 rounded-lg bg-primary/20 border border-primary/40 text-primary font-semibold text-xs sm:text-sm hover:bg-primary/30 transition-all"
                >
                  Dashboard
                </Link>
              </div>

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
                      {/* Native gas balance — ETH on Base, BNB on BSC */}
                      <div className="text-xs text-gray-500 mt-1">
                        {nativeBalance === "0" || nativeBalance === "-1"
                          ? "fetching..."
                          : `${parseFloat(nativeBalance).toFixed(4)} ${activeChain.nativeCurrency}`}{" "}
                        <span className="text-gray-600">(gas)</span>
                      </div>
                      {/* Only warn if balance has been fetched AND is genuinely below 0.0005 */}
                      {nativeBalance !== "0" && nativeBalance !== "-1" && parseFloat(nativeBalance) < 0.0005 && (
                        <div className="text-xs text-red-400 mt-1 font-medium">
                          Low {activeChain.nativeCurrency} — add {activeChain.nativeCurrency} for gas fees.
                        </div>
                      )}
                    </div>
                    <div className="bg-gray-900/50 border border-blue-500/30 rounded-lg p-3">
                      <div className="text-xs text-gray-400 mb-1">Staked Balance</div>
                      <div className="text-lg sm:text-xl font-bold text-blue-300 flex items-center gap-2">
                        {formatBalance(userInfo.stakeAmount)} USDT
                        {userInfo.botAccess && (
                          <span className="text-xs bg-green-500/20 text-green-300 px-2 py-0.5 rounded">
                            {"AI Node Active"}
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

                  {/* 180-Day Lockup Countdown */}
                  {userInfo.lockEnd > 0 && (
                    <div className="bg-gray-900/50 border border-cyan-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-sm sm:text-base font-bold text-cyan-300 mb-3">Lockup Period (180 Days)</h3>
                      {(() => {
                        const now = Math.floor(Date.now() / 1000)
                        const lockStart = userInfo.lockEnd - 180 * 24 * 60 * 60
                        const totalDuration = 180 * 24 * 60 * 60
                        const elapsed = now - lockStart
                        const remaining = userInfo.lockEnd - now
                        const progress = Math.min(Math.max((elapsed / totalDuration) * 100, 0), 100)
                        const isUnlocked = remaining <= 0

                        const daysRemaining = Math.max(Math.ceil(remaining / 86400), 0)
                        const daysElapsed = Math.min(Math.floor(elapsed / 86400), 180)
                        const endDate = new Date(userInfo.lockEnd * 1000)

                        return (
                          <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-2">
                                <div className="text-lg sm:text-2xl font-bold text-cyan-200">{daysElapsed}</div>
                                <div className="text-xs text-gray-400">Days Elapsed</div>
                              </div>
                              <div className="bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-2">
                                <div className={`text-lg sm:text-2xl font-bold ${isUnlocked ? 'text-green-300' : 'text-cyan-200'}`}>
                                  {isUnlocked ? '0' : daysRemaining}
                                </div>
                                <div className="text-xs text-gray-400">Days Left</div>
                              </div>
                              <div className="bg-cyan-900/20 border border-cyan-500/20 rounded-lg p-2">
                                <div className="text-sm sm:text-base font-bold text-cyan-200">
                                  {endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                                <div className="text-xs text-gray-400">Unlock Date</div>
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div>
                              <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Start</span>
                                <span>{Math.round(progress)}% Complete</span>
                                <span>Unlock</span>
                              </div>
                              <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${isUnlocked ? 'bg-green-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500'}`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>

                            {/* Status */}
                            <div className={`text-center text-xs sm:text-sm font-semibold rounded-lg py-2 ${isUnlocked ? 'bg-green-900/30 border border-green-500/30 text-green-300' : 'bg-cyan-900/20 border border-cyan-500/20 text-cyan-300'}`}>
                              {isUnlocked ? 'Funds Unlocked - Ready to Withdraw' : `${daysRemaining} days until your funds unlock`}
                            </div>
                          </div>
                        )
                      })()}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    {/* AI Node Activation Section */}
                    <div className="bg-gray-900/50 border border-purple-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-purple-300 mb-2 sm:mb-3">{"AI Node"}</h3>
                      <div className="space-y-2 sm:space-y-3">
                        <div className="bg-purple-900/20 border border-purple-500/20 rounded p-2 sm:p-3">
                          <div className="text-xs sm:text-sm text-gray-400">Node Price</div>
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
                          {userInfo.botAccess ? "Node Active" : "Activate AI Node"}
                        </button>
                      </div>
                    </div>

                    {/* Node Activity Monitor - Shows when node is active */}
                    {userInfo.botAccess && (
                      <a
                        href={`${activeChain.explorerUrl}/txs`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block bg-gray-950 border border-green-500/30 rounded-lg p-3 sm:p-4 hover:border-green-500/60 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs sm:text-sm font-bold text-green-400">Node Activity Monitor</span>
                          </div>
                          <span className="text-xs text-gray-500 group-hover:text-green-400 transition-colors">
                            {`Click to view on ${activeChain.explorerName} →`}
                          </span>
                        </div>
                        <div className="font-mono text-xs overflow-hidden rounded bg-black/50 p-2 h-32 relative">
                          <div className="animate-scroll-code space-y-1">
                            <div className="text-green-400/80">[{new Date().toLocaleTimeString()}] Initializing AI Node...</div>
                            <div className="text-cyan-400/70">→ Connecting to BNB Smart Chain</div>
                            <div className="text-gray-500">  chainId: 56 | block: {Math.floor(Math.random() * 1000000 + 40000000)}</div>
                            <div className="text-green-400/80">[{new Date().toLocaleTimeString()}] Scanning market positions...</div>
                            <div className="text-purple-400/70">→ Analyzing liquidity pools</div>
                            <div className="text-gray-500">  pools: 847 | tvl: $2.4B</div>
                            <div className="text-cyan-400/70">→ Checking yield opportunities</div>
                            <div className="text-gray-500">  apr_range: 1.7% - 3.0%</div>
                            <div className="text-green-400/80">[{new Date().toLocaleTimeString()}] Processing transactions...</div>
                            <div className="text-yellow-400/70">→ tx: 0x{Math.random().toString(16).slice(2, 10)}...{Math.random().toString(16).slice(2, 6)}</div>
                            <div className="text-gray-500">  gas: 21000 | status: confirmed</div>
                            <div className="text-purple-400/70">→ Distributing rewards</div>
                            <div className="text-gray-500">  recipients: {Math.floor(Math.random() * 500 + 100)} | total: {(Math.random() * 10000).toFixed(2)} USDT</div>
                            <div className="text-green-400/80">[{new Date().toLocaleTimeString()}] Node sync complete</div>
                            <div className="text-cyan-400/70">→ Next cycle in {Math.floor(Math.random() * 60)} seconds</div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="text-gray-500">Contract: {matrixAddress?.slice(0, 6)}...{matrixAddress?.slice(-4)}</span>
                          <span className="text-green-400/70 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            Live
                          </span>
                        </div>
                      </a>
                    )}

                    {/* Stake USDT Section */}
                    <div className="bg-gray-900/50 border border-emerald-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-emerald-300 mb-2 sm:mb-3">
                        {"💰 Stake USDT"}
                      </h3>
                      <div className="space-y-2 sm:space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">
                            Amount (Min: {formatBalance(minDeposit)} USDT{Number(maxDeposit) > 0 ? ` / Max: ${formatBalance(maxDeposit)} USDT` : ""})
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
                          {userInfo.botAccess ? "Stake USDT" : "AI Node Required"}
                        </button>
                        {!userInfo.botAccess && (
                          <p className="text-xs text-amber-400 text-center">Activate an AI Node to start staking</p>
                        )}
                      </div>
                    </div>

                    {/* Claim Profit Section */}
                    <div className="bg-gray-900/50 border border-blue-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-blue-300 mb-2 sm:mb-3">{"��� Claim Profit"}</h3>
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

                    {/* Withdraw Stake — BNB only (Base contract has no withdrawStake) */}
                    {selectedChainId !== BASE_CHAIN.chainId && (
                    <div className="bg-gray-900/50 border border-orange-500/30 rounded-lg p-3 sm:p-4">
                      <h3 className="text-base sm:text-lg font-bold text-orange-300 mb-2 sm:mb-3">
                        {"Withdraw Stake"}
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
                    )}
                  </div>

                  {/* Leadership Dashboard */}
                  {userReferralCode && (
                    <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/40 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4">
                      <h3 className="text-base sm:text-lg font-bold text-indigo-300 mb-3 sm:mb-4 flex items-center gap-2">
                        <span>{"🏆"}</span>
                        <span>Leadership Dashboard</span>
                      </h3>
                      
                      {/* Daily Bonus Info */}
                      <div className="bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border border-emerald-500/30 rounded-lg p-3 sm:p-4 mb-3">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{"💎"}</div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-emerald-300 mb-1">0.1% Daily Referral Bonus</div>
                            <p className="text-xs text-gray-400">
                              Earn an additional 0.1% daily bonus on all deposits made by your downline referrals. 
                              The more your team deposits, the more you earn passively every day!
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <div className="bg-emerald-900/20 border border-emerald-500/20 rounded p-2 text-center">
                            <div className="text-xs text-gray-400">Team Size</div>
                            <div className="text-lg font-bold text-emerald-200">{referralDownline.length}</div>
                          </div>
                          <div className="bg-emerald-900/20 border border-emerald-500/20 rounded p-2 text-center">
                            <div className="text-xs text-gray-400">Daily Bonus Rate</div>
                            <div className="text-lg font-bold text-emerald-200">0.1%</div>
                          </div>
                        </div>
                      </div>

                      {/* Referral Stats */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                        <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-3 sm:p-4 text-center hover:border-purple-500/60 transition-colors">
                          <div className="text-xs sm:text-sm text-gray-400 mb-1">Active Referrals</div>
                          <div className="text-2xl sm:text-3xl font-bold text-purple-200">{referralCount}</div>
                          <div className="text-xs text-gray-500 mt-1">Direct Users</div>
                        </div>
                        <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-3 sm:p-4 text-center hover:border-purple-500/60 transition-colors">
                          <div className="text-xs sm:text-sm text-gray-400 mb-1">Commission Rate</div>
                          <div className="text-2xl sm:text-3xl font-bold text-pink-200">50%</div>
                          <div className="text-xs text-gray-500 mt-1">Per AI Node</div>
                        </div>
                        <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-3 sm:p-4 text-center hover:border-purple-500/60 transition-colors">
                          <div className="text-xs sm:text-sm text-gray-400 mb-1">Earned from Sales</div>
                          <div className="text-2xl sm:text-3xl font-bold text-emerald-200">
                            {formatBalance(String(referralCount * (Number(botPrice) / 2)))}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">USDT</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Referral Downline List - Full width on mobile */}
                  {userReferralCode && (
                    <div className="col-span-1 md:col-span-2 w-full bg-purple-900/20 border border-purple-500/30 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-purple-300">
                            Your Referral Downline
                          </h3>
                          <p className="text-xs text-gray-500">Earn 0.1% daily on their deposits</p>
                        </div>
                        <button
                          onClick={() => matrix && account && fetchReferralDownline(matrix, account)}
                          disabled={isLoadingDownline}
                          className="w-full sm:w-auto text-xs bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 px-3 py-1 rounded transition-all disabled:opacity-50"
                        >
                          {isLoadingDownline ? "Loading..." : "Refresh"}
                        </button>
                      </div>

                      {isLoadingDownline ? (
                        <div className="text-center py-4 text-gray-400 text-sm">Loading downline data...</div>
                      ) : referralDownline.length === 0 ? (
                        <div className="text-center py-4 text-gray-500 text-sm">
                          No referrals yet. Share your referral link to start earning.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                          <div className="hidden sm:grid grid-cols-12 gap-2 text-xs text-gray-500 px-2 pb-1 border-b border-purple-500/20">
                            <div className="col-span-1">#</div>
                            <div className="col-span-6">Wallet Address</div>
                            <div className="col-span-3 text-right">Bot Paid</div>
                            <div className="col-span-2 text-right">Date</div>
                          </div>
                          {referralDownline.map((ref, index) => (
                            <div
                              key={`${ref.address}-${index}`}
                              className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 bg-purple-900/20 border border-purple-500/15 rounded-lg p-2 sm:px-2 sm:py-1.5 text-sm hover:border-purple-500/40 transition-colors"
                            >
                              <div className="sm:col-span-1 text-gray-500 text-xs flex items-center">
                                <span className="sm:hidden text-gray-400 mr-1">No.</span>
                                {index + 1}
                              </div>
                              <div className="sm:col-span-6 font-mono text-purple-200 text-xs flex items-center gap-1">
                                <span className="sm:hidden text-gray-400 mr-1 font-sans">Wallet:</span>
                                <span className="hidden sm:inline">{ref.address.slice(0, 6)}...{ref.address.slice(-6)}</span>
                                <span className="sm:hidden">{ref.address.slice(0, 8)}...{ref.address.slice(-6)}</span>
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(ref.address)
                                    setStatus("Address copied!")
                                    setTimeout(() => setStatus(""), 2000)
                                  }}
                                  className="text-purple-400 hover:text-purple-200 transition-colors ml-1"
                                  title="Copy full address"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
                                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
                                  </svg>
                                </button>
                              </div>
                              <div className="sm:col-span-3 text-emerald-300 text-xs flex items-center sm:justify-end">
                                <span className="sm:hidden text-gray-400 mr-1">Paid:</span>
                                {Number(ref.paid).toFixed(2)} USDT
                              </div>
                              <div className="sm:col-span-2 text-gray-400 text-xs flex items-center sm:justify-end">
                                <span className="sm:hidden text-gray-400 mr-1">Date:</span>
                                {ref.timestamp > 0
                                  ? new Date(ref.timestamp * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })
                                  : '-'
                                }
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Referral Section - Full width */}
                  <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-3 sm:p-4">
                    <h3 className="text-base sm:text-lg font-bold text-purple-300 mb-2 sm:mb-3">
                      {userReferralCode ? "Your Referral Link" : "Generate Referral Code"}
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
                              setStatus("Referral link copied to clipboard!")
                              setTimeout(() => {
                                setCopiedReferral(false)
                                setStatus("")
                              }, 3000)
                            }}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded font-semibold transition-all text-xs sm:text-sm whitespace-nowrap"
                          >
                            {copiedReferral ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-400">
                          Earn 50% commission ({formatBalance(String(Number(botPrice) / 2))} USDT) for each AI Node
                          purchased using your {selectedChainId === BASE_CHAIN.chainId ? "referral link" : "code"}!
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
                      // No referral code yet — generate one (BNB) or activate link (Base)
                      <div className="space-y-2 sm:space-y-3">
                        <p className="text-xs sm:text-sm text-gray-400">
                          {selectedChainId === BASE_CHAIN.chainId
                            ? "Activate your referral link to start earning 50% commissions on every AI Node purchase!"
                            : "Generate your unique referral code to start earning commissions. You need an AI Node to create a referral link."}
                        </p>
                        {selectedChainId === BASE_CHAIN.chainId ? (
                          <button
                            onClick={() => {
                              if (account) {
                                setUserReferralCode(account)
                                setStatus("Referral link activated! Share it to earn 50% commission on every AI Node purchase.")
                                setTimeout(() => setStatus(""), 5000)
                              }
                            }}
                            disabled={!account}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-all text-sm flex items-center justify-center gap-2"
                          >
                            <span>{"🎉"}</span>
                            <span>Generate My Referral Link</span>
                          </button>
                        ) : (
                          <button
                            onClick={generateReferralCode}
                            disabled={!userInfo.botAccess || isGeneratingReferral}
                            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-2 rounded font-semibold transition-all text-xs sm:text-sm"
                          >
                            {isGeneratingReferral
                              ? "Generating..."
                              : !userInfo.botAccess
                                ? "Activate AI Node First"
                                : "Generate Referral Code"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-gray-900/50 border border-gray-500/30 rounded-lg p-8 text-center">
                  <h3 className="text-2xl font-bold text-gray-300 mb-4">{"🚀 Get Started"}</h3>
                  <p className="text-gray-400 mb-6">
                    Activate an AI Node to access the staking platform and start earning daily yields.
                  </p>
                  <div className="bg-gray-800/50 border border-gray-600/30 rounded-lg p-6 mb-6">
                    <div className="text-sm text-gray-400 mb-2">AI Node Activation</div>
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
                      Activate AI Node
                    </button>
                  </div>
                </div>
              )}

              {/* Admin Panel */}
              {isOwner && (
                <div className="mt-8 bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                  <h2 className="text-2xl font-bold text-red-300 mb-6">{"🔐 Admin Panel"}</h2>

                  {/* Community Pool Balance and Admin Earnings — BNB only */}
                  {selectedChainId !== BASE_CHAIN.chainId && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-900/50 border border-purple-500/30 rounded-lg p-4">
                      <div className="text-sm text-gray-400 mb-1">Community Pool Balance</div>
                      <div className="text-2xl font-bold text-purple-300">{formatBalance(communityPoolBalance)} USDT</div>
                    </div>
                    <div className="bg-gray-900/50 border border-emerald-500/30 rounded-lg p-4">
                      <div className="text-sm text-gray-400 mb-1">Your Admin Earnings</div>
                      <div className="text-2xl font-bold text-emerald-300">{formatBalance(adminEarnings)} USDT</div>
                    </div>
                  </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {/* Give Free Bot — BNB only */}
                    {selectedChainId !== BASE_CHAIN.chainId ? (
                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Give Free AI Node</h3>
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
                        Check Node Status
                      </button>
                      {hasFreeBot !== null && (
                        <div
                          className={`p-2 rounded ${hasFreeBot ? "bg-green-900/30 text-green-300" : "bg-gray-800/30 text-gray-400"}`}
                        >
                          {hasFreeBot ? "Has free bot" : "No free bot"}
                        </div>
                      )}
                    </div>
                    ) : (
                    /* Base: has both giveFreeBot AND pauseUser */
                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Give Free AI Node</h3>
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
                        onClick={async () => {
                          try {
                            setError("")
                            if (!freeBotAddress || !ethers.isAddress(freeBotAddress)) {
                              setError("Please enter a valid address")
                              return
                            }
                            const { matrixContract: mc } = await getFreshContracts()
                            const tx = await mc.pauseUser(freeBotAddress)
                            setStatus("Toggling user pause...")
                            await tx.wait()
                            setStatus("User pause toggled!")
                            setFreeBotAddress("")
                          } catch (e: any) {
                            setError(e.message || String(e))
                          }
                        }}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded transition-all"
                      >
                        Pause User
                      </button>
                    </div>
                    )}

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
                          if (!newDailyYield) return
                          try {
                            const bp = Math.floor(Number.parseFloat(newDailyYield) * 100)
                            if (isNaN(bp) || bp <= 0) throw new Error("Invalid yield rate")
                            setStatus(`Updating yield to ${newDailyYield}% (${bp} BP)...`)
                            const { matrixContract: mc, liveChain } = await getFreshContracts()
                            const tx = liveChain.chainId === BASE_CHAIN.chainId
                              ? await mc.setDailyROI(bp)
                              : await mc.setDailyRateBp(bp)
                            await tx.wait()
                            setDailyYield(newDailyYield)
                            setNewDailyYield("")
                            setStatus("Yield rate updated successfully!")
                            setTimeout(() => setStatus(""), 3000)
                          } catch (e: any) {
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
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Set Node Price</h3>
                      <input
                        type="number"
                        placeholder="New node price (USDT)"
                        value={newBotPrice}
                        onChange={(e) => setNewBotPrice(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={async () => {
                          try {
                            if (!newBotPrice) return
                            const { matrixContract: mc, liveChain } = await getFreshContracts()
                            const amt = ethers.parseUnits(newBotPrice, liveChain.usdtDecimals)
                            const tx = await mc.setBotPrice(amt)
                            setStatus("Setting node price...")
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
                        Update Node Price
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
                            if (!newMinDeposit) return
                            const { matrixContract: mc, liveChain } = await getFreshContracts()
                            const amt = ethers.parseUnits(newMinDeposit, liveChain.usdtDecimals)
                            const tx = await mc.setMinDeposit(amt)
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

                    {/* Set Max Deposit — Base chain only (MatrixAIV2 has setMaxDeposit) */}
                    {selectedChainId === BASE_CHAIN.chainId && (
                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">
                        Set Max Deposit
                        {Number(maxDeposit) > 0 && (
                          <span className="ml-2 text-xs text-gray-400 font-normal">
                            (Current: {formatBalance(maxDeposit)} USDT)
                          </span>
                        )}
                      </h3>
                      <input
                        type="number"
                        placeholder="Max deposit (USDT)"
                        value={newMaxDeposit}
                        onChange={(e) => setNewMaxDeposit(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      <button
                        onClick={async () => {
                          try {
                            if (!newMaxDeposit) return
                            const { matrixContract: mc, liveChain } = await getFreshContracts()
                            const amt = ethers.parseUnits(newMaxDeposit, liveChain.usdtDecimals)
                            const tx = await mc.setMaxDeposit(amt)
                            setStatus("Setting max deposit...")
                            await tx.wait()
                            setStatus("Max deposit updated!")
                            setMaxDeposit(newMaxDeposit)
                            setNewMaxDeposit("")
                          } catch (e: any) {
                            setError(e.message || String(e))
                          }
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Update Max Deposit
                      </button>
                    </div>
                    )}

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
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Leadership Rewards - Set Monthly Dividend</h3>
                      <div className="flex flex-col gap-2">
                        <div className="text-xs text-gray-400">
                          Current Dividend: ${savedDividend} | Leadership Pool (30%): ${(Number(savedDividend) * 0.3).toFixed(2)}
                        </div>
                        <input
                          type="number"
                          placeholder="Monthly company dividend (USD)"
                          value={monthlyDividend}
                          onChange={(e) => setMonthlyDividend(e.target.value)}
                          className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                        />
                      </div>
                      <button
                        onClick={() => {
                          if (!monthlyDividend || Number(monthlyDividend) <= 0) {
                            setError("Enter a valid dividend amount")
                            return
                          }
                          setSavedDividend(monthlyDividend)
                          if (matrix) {
                            fetchLeaderboard(matrix, monthlyDividend)
                          }
                          setStatus(`Monthly dividend set to $${monthlyDividend}. Leaderboard updated.`)
                          setMonthlyDividend("")
                          setTimeout(() => setStatus(""), 3000)
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Set Dividend & Refresh Leaderboard
                      </button>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <h3 className="text-sm sm:text-base font-semibold text-red-200">Set Lock Duration</h3>
                      <div className="flex flex-col gap-2">
                        <div className="text-xs text-gray-400">Current: {currentLockDuration} days</div>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => setNewLockDays("30")}
                            className={`py-1.5 rounded text-xs font-medium transition-all ${newLockDays === "30" ? "bg-cyan-600 text-white" : "bg-gray-800 text-gray-300 border border-gray-600 hover:border-cyan-500"}`}
                          >
                            30 Days
                          </button>
                          <button
                            onClick={() => setNewLockDays("90")}
                            className={`py-1.5 rounded text-xs font-medium transition-all ${newLockDays === "90" ? "bg-cyan-600 text-white" : "bg-gray-800 text-gray-300 border border-gray-600 hover:border-cyan-500"}`}
                          >
                            90 Days
                          </button>
                          <button
                            onClick={() => setNewLockDays("180")}
                            className={`py-1.5 rounded text-xs font-medium transition-all ${newLockDays === "180" ? "bg-cyan-600 text-white" : "bg-gray-800 text-gray-300 border border-gray-600 hover:border-cyan-500"}`}
                          >
                            180 Days
                          </button>
                        </div>
                        <input
                          type="number"
                          placeholder="Or enter custom days"
                          value={newLockDays}
                          onChange={(e) => setNewLockDays(e.target.value)}
                          className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                        />
                      </div>
                      <button
                        onClick={async () => {
                          if (!newLockDays) return
                          try {
                            const days = Number.parseInt(newLockDays)
                            if (isNaN(days) || days <= 0) throw new Error("Invalid number of days")
                            const seconds = days * 86400
                            setStatus(`Updating lock duration to ${days} days (${seconds} seconds)...`)
                            const { matrixContract: mc } = await getFreshContracts()
                            const tx = await mc.setLockDuration(seconds)
                            await tx.wait()
                            setCurrentLockDuration(String(days))
                            setNewLockDays("")
                            setStatus(`Lock duration updated to ${days} days!`)
                            setTimeout(() => setStatus(""), 3000)
                          } catch (e: any) {
                            console.error("[v0] Lock duration update error:", e)
                            setError(e.message || "Failed to update lock duration")
                            setTimeout(() => setError(""), 5000)
                          }
                        }}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition-all"
                      >
                        Update Lock Duration
                      </button>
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
                      {/* BNB requires a recipient address; Base sends to admin automatically */}
                      {selectedChainId !== BASE_CHAIN.chainId && (
                      <input
                        type="text"
                        placeholder="Recipient address"
                        value={emergencyWithdrawAddress}
                        onChange={(e) => setEmergencyWithdrawAddress(e.target.value)}
                        className="w-full bg-gray-800 border border-red-500/30 rounded px-3 py-2 text-sm sm:text-base text-white"
                      />
                      )}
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

              {/* Leadership Leaderboard - Public */}
              {leaderboardData.length > 0 && (
                <div className="mt-6 bg-gradient-to-br from-amber-900/30 to-yellow-900/20 border border-amber-500/40 rounded-xl p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg sm:text-xl font-bold text-amber-300">Leadership Leaderboard</h2>
                    <button
                      onClick={() => matrix && fetchLeaderboard(matrix, savedDividend)}
                      disabled={isLoadingLeaderboard}
                      className="text-xs bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 px-3 py-1 rounded transition-all disabled:opacity-50"
                    >
                      {isLoadingLeaderboard ? "Loading..." : "Refresh"}
                    </button>
                  </div>

                  {/* Summary */}
                  {Number(savedDividend) > 0 && (
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="bg-amber-900/20 border border-amber-500/20 rounded-lg p-2 text-center">
                        <div className="text-xs text-gray-400">Monthly Dividend</div>
                        <div className="text-sm font-bold text-amber-200">${Number(savedDividend).toLocaleString()}</div>
                      </div>
                      <div className="bg-amber-900/20 border border-amber-500/20 rounded-lg p-2 text-center">
                        <div className="text-xs text-gray-400">Leadership Pool</div>
                        <div className="text-sm font-bold text-amber-200">${(Number(savedDividend) * 0.3).toLocaleString()}</div>
                      </div>
                      <div className="bg-amber-900/20 border border-amber-500/20 rounded-lg p-2 text-center">
                        <div className="text-xs text-gray-400">Total Leaders</div>
                        <div className="text-sm font-bold text-amber-200">{leaderboardData.length}</div>
                      </div>
                    </div>
                  )}

                  {/* Your Tier Banner */}
                  {account && (() => {
                    const myEntry = leaderboardData.find(l => l.address.toLowerCase() === account.toLowerCase())
                    if (!myEntry) return null
                    const tierColors: Record<string, string> = {
                      Elite: "from-yellow-500/20 to-amber-500/20 border-yellow-500/50 text-yellow-300",
                      Senior: "from-gray-400/20 to-gray-500/20 border-gray-400/50 text-gray-300",
                      Rising: "from-orange-500/20 to-amber-700/20 border-orange-500/50 text-orange-300",
                    }
                    const rank = leaderboardData.indexOf(myEntry) + 1
                    return (
                      <div className={`bg-gradient-to-r ${tierColors[myEntry.tier]} border rounded-lg p-3 mb-4 text-center`}>
                        <div className="text-sm font-bold">You are a {myEntry.tier} Leader - Rank #{rank}</div>
                        <div className="text-xs mt-1">{myEntry.purchases} purchases | Estimated Share: ${myEntry.share}</div>
                      </div>
                    )
                  })()}

                  {/* Tier Sections */}
                  {["Elite", "Senior", "Rising"].map((tierName) => {
                    const tierMembers = leaderboardData.filter(l => l.tier === tierName)
                    if (tierMembers.length === 0) return null

                    const tierConfig: Record<string, { badge: string; color: string; border: string; bg: string; poolPct: string; minPurchases: string }> = {
                      Elite: { badge: "Tier 1", color: "text-yellow-300", border: "border-yellow-500/30", bg: "bg-yellow-900/15", poolPct: "50%", minPurchases: "15+" },
                      Senior: { badge: "Tier 2", color: "text-gray-300", border: "border-gray-400/30", bg: "bg-gray-800/30", poolPct: "30%", minPurchases: "10-14" },
                      Rising: { badge: "Tier 3", color: "text-orange-300", border: "border-orange-500/30", bg: "bg-orange-900/15", poolPct: "20%", minPurchases: "5-9" },
                    }

                    const config = tierConfig[tierName]

                    return (
                      <div key={tierName} className={`${config.bg} ${config.border} border rounded-lg p-3 mb-3`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${config.color}`}>{config.badge} - {tierName} Leaders</span>
                            <span className="text-xs text-gray-500">({config.minPurchases} purchases | {config.poolPct} of pool)</span>
                          </div>
                          <button
                            onClick={() => {
                              const addresses = tierMembers.map(m => m.address).join("\n")
                              navigator.clipboard.writeText(addresses)
                              setStatus(`${tierName} tier - ${tierMembers.length} addresses copied!`)
                              setTimeout(() => setStatus(""), 3000)
                            }}
                            className={`text-xs ${config.bg} hover:opacity-80 ${config.color} border ${config.border} px-2 py-1 rounded transition-all`}
                          >
                            Copy All Addresses
                          </button>
                        </div>

                        {/* Header */}
                        <div className="hidden sm:grid grid-cols-12 gap-2 text-xs text-gray-500 px-2 pb-1 border-b border-gray-700/50 mb-1">
                          <div className="col-span-1">Rank</div>
                          <div className="col-span-7">Wallet Address</div>
                          <div className="col-span-2 text-right">Purchases</div>
                          <div className="col-span-2 text-right">Est. Share</div>
                        </div>

                        {tierMembers.map((leader) => {
                          const globalRank = leaderboardData.indexOf(leader) + 1
                          const isYou = account && leader.address.toLowerCase() === account.toLowerCase()

                          return (
                            <div
                              key={leader.address}
                              className={`grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 rounded-lg p-2 sm:px-2 sm:py-1.5 text-sm ${isYou ? "bg-amber-500/10 border border-amber-500/30" : "hover:bg-white/5"} transition-colors`}
                            >
                              <div className="sm:col-span-1 text-gray-400 text-xs flex items-center">
                                <span className="sm:hidden text-gray-500 mr-1">Rank:</span>
                                #{globalRank}
                              </div>
                              <div className="sm:col-span-7 font-mono text-xs flex items-center gap-1">
                                <span className="sm:hidden text-gray-500 mr-1 font-sans">Wallet:</span>
                                <span className={isYou ? "text-amber-200" : "text-gray-200"}>
                                  {leader.address}
                                </span>
                                {isYou && <span className="text-amber-400 text-xs font-sans">(You)</span>}
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(leader.address)
                                    setStatus("Address copied!")
                                    setTimeout(() => setStatus(""), 2000)
                                  }}
                                  className="text-gray-500 hover:text-gray-300 transition-colors ml-1 flex-shrink-0"
                                  title="Copy address"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
                                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
                                  </svg>
                                </button>
                              </div>
                              <div className="sm:col-span-2 text-xs flex items-center sm:justify-end">
                                <span className="sm:hidden text-gray-500 mr-1">Purchases:</span>
                                <span className={config.color}>{leader.purchases}</span>
                              </div>
                              <div className="sm:col-span-2 text-xs flex items-center sm:justify-end">
                                <span className="sm:hidden text-gray-500 mr-1">Share:</span>
                                <span className="text-emerald-300">${leader.share}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}

                  {/* Qualification info */}
                  <div className="mt-3 text-center text-xs text-gray-500">
                    Minimum 5 bot purchases required to qualify. Rewards distributed monthly by admin.
                  </div>
                </div>
              )}

              {/* WhatsApp Join Prompt - After successful purchase */}
              {showWhatsAppPrompt && (
                <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 bg-gradient-to-r from-green-900 to-emerald-900 border-2 border-green-500 rounded-lg p-4 sm:p-6 shadow-2xl z-50 max-w-sm">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-sm sm:text-base font-bold text-green-300">Next Step: Complete Activation</h3>
                    <button
                      onClick={() => setShowWhatsAppPrompt(false)}
                      className="text-gray-400 hover:text-white text-xl"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 mb-4">
                    Send your wallet address to our support group to complete manual activation and start staking.
                  </p>
                  <a
                    href={`https://chat.whatsapp.com/DmiLo4U7gKSDYp2tiMZC7S?text=Hi, I just purchased an AI Node. My wallet: ${account}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-5.031 1.378c-1.557.946-2.833 2.562-3.532 4.48C3.02 10.75 3 11.961 3 13.818c0 3.064 1.124 5.812 3.152 7.812 1.856 1.802 4.355 2.922 7.152 2.922 1.719 0 3.378-.348 4.928-1.027l.314-.118 3.068.987-.987-3.068.118-.314c.679-1.55 1.027-3.209 1.027-4.928 0-2.797-1.12-5.296-2.922-7.152-2-2.028-4.748-3.152-7.812-3.152"/>
                    </svg>
                    Join WhatsApp Support
                  </a>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Your wallet will be pre-filled in the message
                  </p>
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

      {/* Fixed bottom toast — transaction confirmed */}
      {txHash && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-emerald-900 border border-emerald-500/60 text-emerald-200 px-4 py-3 rounded-xl shadow-2xl max-w-sm w-full mx-4">
          <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">Transaction Confirmed</p>
            <p className="text-xs text-emerald-400 truncate font-mono">{txHash}</p>
          </div>
          <a
            href={`${activeChain.explorerUrl}/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-emerald-300 underline underline-offset-2 shrink-0"
          >
            View
          </a>
          <button
            onClick={() => setTxHash(null)}
            className="text-emerald-500 hover:text-emerald-300 shrink-0 text-lg leading-none"
            aria-label="Dismiss"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  )
}
