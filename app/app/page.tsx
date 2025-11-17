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
}

export default function AppPage() {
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
  // Removed unused state variables
  // const [newLockDuration, setNewLockDuration] = useState("")
  // const [newDailyRate, setNewDailyRate] = useState("")
  // const [newCommunityPoolBp, setNewCommunityPoolBp] = useState("")
  const [emergencyWithdrawAddress, setEmergencyWithdrawAddress] = useState("")
  const [isPaused, setIsPaused] = useState(false)
  const [userReferralCode, setUserReferralCode] = useState("")
  const [newMinDeposit, setNewMinDeposit] = useState("0") // Declare newMinDeposit
  const [investAmount, setInvestAmount] = useState("")
  const [investRecipient, setInvestRecipient] = useState("")
  const [returnAmount, setReturnAmount] = useState("")
  const [communityPoolBalance, setCommunityPoolBalance] = useState("0")
  const [totalStaked, setTotalStaked] = useState("0")

  const [isMobile, setIsMobile] = useState(false)
  const [showMobileInstructions, setShowMobileInstructions] = useState(false)

  useEffect(() => {
    console.log("[v0] === Environment Variables Check ===")
    console.log("[v0] NEXT_PUBLIC_CHAIN_ID:", process.env.NEXT_PUBLIC_CHAIN_ID)
    console.log("[v0] NEXT_PUBLIC_MATRIXAI_ADDRESS:", process.env.NEXT_PUBLIC_MATRIXAI_ADDRESS)
    console.log("[v0] NEXT_PUBLIC_USDT_ADDRESS:", process.env.NEXT_PUBLIC_USDT_ADDRESS)
    console.log("[v0] Expected Chain ID (parsed):", Number(process.env.NEXT_PUBLIC_CHAIN_ID || "56"))
  }, [])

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
    try {
      console.log("[v0] Connecting with provider...")

      if (!provider || !provider.request) {
        setError("Invalid wallet provider. Please ensure your wallet extension is installed and unlocked.")
        return
      }

      const chainId = await provider.request({ method: "eth_chainId" })
      const currentChain = Number(chainId)
      setCurrentChainId(currentChain)
      
      const expectedChainId = 56 // BSC Mainnet
      
      console.log("[v0] Current chain ID:", currentChain)
      console.log("[v0] Expected chain ID:", expectedChainId)
      console.log("[v0] Chain IDs match:", currentChain === expectedChainId)
      
      setIsCorrectNetwork(currentChain === expectedChainId)

      let accounts
      try {
        accounts = await provider.request({ method: "eth_requestAccounts" })
      } catch (accountError: any) {
        if (accountError.code === 4001) {
          setError("Connection request was rejected. Please try again.")
        } else if (accountError.code === -32002) {
          setError("A connection request is already pending. Please check your wallet.")
        } else {
          setError(`Failed to connect: ${accountError.message || "Unknown error"}`)
        }
        return
      }

      if (accounts && accounts.length > 0) {
        const connectedAccount = ethers.getAddress(accounts[0])
        setAccount(connectedAccount)
        localStorage.setItem("connectedWallet", connectedAccount)
        localStorage.setItem("connectedProvider", "ethereum")

        const browserProvider = new ethers.BrowserProvider(provider)
        const signer = await browserProvider.getSigner()

        console.log("[v0] Signer created:", await signer.getAddress())

        const {
          matrix: matrixContract,
          usdt: usdtContract,
          matrixAddress: matAddr,
          usdtAddress: usdtAddr,
        } = getContracts(signer)

        console.log("[v0] Contract address:", matAddr)
        console.log("[v0] USDT address:", usdtAddr)

        setMatrixAddress(matAddr)
        setUsdtAddress(usdtAddr)
        setMatrix(matrixContract)
        setUsdt(usdtContract)

        // Use the 'owner' getter on the contract to check if the connected account is the owner
        const owner = await matrixContract.owner()
        const isOwnerResult = owner.toLowerCase() === connectedAccount.toLowerCase()
        setIsOwner(isOwnerResult)
        console.log("[v0] isOwner:", isOwnerResult)

        const currentBotPrice = await matrixContract.botPrice()
        setBotPrice(fromUnits(currentBotPrice))
        console.log("[v0] Bot price:", ethers.formatUnits(currentBotPrice, 18))

        const currentMinDeposit = await matrixContract.minDeposit()
        setMinDeposit(fromUnits(currentMinDeposit))
        console.log("[v0] Min deposit:", ethers.formatUnits(currentMinDeposit, 18))

        const paused = await matrixContract.paused() // Assuming a 'paused' view function exists
        setIsPaused(paused)
        console.log("[v0] Contract paused status:", paused)

        await refreshUser(matrixContract, connectedAccount)
        
        setShowWalletSelector(false)
      } else {
        setError("No accounts found. Please ensure your wallet is unlocked.")
      }
    } catch (e: any) {
      console.error("[v0] Connection error:", e)
      setError(e.message || "Failed to connect to wallet. Please check console for details.")
      setAccount(null)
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
    if (typeof window === "undefined" || !window.ethereum || !account) {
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
      const expectedChainId = 56 // BSC Mainnet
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

    if (window.ethereum?.isMetaMask) {
      wallets.push({ name: "MetaMask", provider: window.ethereum })
    }

    if (window.ethereum?.isTrust || window.trustwallet) {
      wallets.push({ name: "Trust Wallet", provider: window.trustwallet || window.ethereum })
    }

    if (window.ethereum?.isCoinbaseWallet || window.coinbaseWalletExtension) {
      wallets.push({ name: "Coinbase Wallet", provider: window.coinbaseWalletExtension || window.ethereum })
    }

    if (window.ethereum?.isBraveWallet) {
      wallets.push({ name: "Brave Wallet", provider: window.ethereum })
    }

    if (window.ethereum?.isTokenPocket) {
      wallets.push({ name: "TokenPocket", provider: window.ethereum })
    }

    if (window.ethereum && wallets.length === 0) {
      wallets.push({ name: "Web3 Wallet", provider: window.ethereum })
    }

    return wallets
  }

  async function initiateConnection() {
    const wallets = detectWallets()

    if (wallets.length === 0) {
      if (isMobile) {
        setShowMobileInstructions(true)
        setError(
          "No wallet detected. Please use your wallet's built-in browser (MetaMask Browser, Trust Wallet Browser, etc.) to connect.",
        )
      } else {
        setError(
          "No Web3 wallet detected. Please install MetaMask, Trust Wallet, Coinbase Wallet, or another Web3 wallet extension.",
        )
      }
      return
    }

    if (wallets.length === 1) {
      await connectWithProvider(wallets[0].provider)
    } else {
      setAvailableWallets(wallets)
      setShowWalletSelector(true)
    }
  }

  async function connect() {
    await initiateConnection()
  }

  async function switchNetwork() {
    try {
      if (!window.ethereum || typeof window.ethereum.request !== 'function') {
        setError("Wallet not available. Please refresh the page and try again.")
        return
      }

      const expectedChainId = 56 // BSC Mainnet
      const chainIdHex = "0x" + expectedChainId.toString(16)

      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHex }],
      })

      setTimeout(() => connect(), 1000)
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          const expectedChainId = 56 // BSC Mainnet
          const chainIdHex = "0x" + expectedChainId.toString(16)

          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: chainIdHex,
                chainName: "BNB Smart Chain",
                nativeCurrency: {
                  name: "BNB",
                  symbol: "BNB",
                  decimals: 18,
                },
                rpcUrls: ["https://bsc-dataseed.binance.org/"],
                blockExplorerUrls: ["https://bscscan.com"],
              },
            ],
          })

          setTimeout(() => connect(), 1000)
        } catch (addError) {
          setError("Failed to add BSC network to wallet")
        }
      } else {
        setError("Failed to switch network: " + switchError.message)
      }
    }
  }

  async function refreshUser(mat: any, addr: string) {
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
        usdt.balanceOf(addr),
        mat.referralCount(addr),
        mat.referralCodeOf(addr),
        mat.hasFreeBot(addr),
        mat.totalStaked(), // Fetch total platform<bos> staked amount
      ])

      setTotalStaked(fromUnits(platformTotalStaked))
      console.log("[v0] Platform total staked:", ethers.formatUnits(platformTotalStaked, 18), "USDT")

      if (isOwner) {
        const communityPool = await mat.communityPoolBalance()
        setCommunityPoolBalance(fromUnits(communityPool))
        console.log("[v0] Community pool balance:", ethers.formatUnits(communityPool, 18), "USDT")
      }

      console.log("[v0] Contract data fetched:")
      console.log("  - Deposit balance:", ethers.formatUnits(balance, 18), "USDT")
      console.log("  - Referral pending:", ethers.formatUnits(refPending, 18), "USDT")
      console.log("  - Referral count:", Number(refCount))
      console.log("  - User referral code:", userRefCode)
      console.log("  - Has free bot:", hasBot)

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

      const newUserInfo = {
        stakeAmount: fromUnits(balance),
        withdrawableStakeProfit: accruedProfit,
        pendingReferral: fromUnits(refPending),
        lockEnd: lockEnd,
        botAccess: hasBot,
      }

      console.log("[v0] Setting user info:", newUserInfo)
      setUserInfo(newUserInfo)

      console.log("[v0] refreshUser complete!")
    } catch (e) {
      console.error("[v0] refreshUser error:", e)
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
      await refreshUser(matrix, account!)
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
      await refreshUser(matrix, account!)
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
      await refreshUser(matrix, account!)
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
      await refreshUser(matrix, account!)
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
      await refreshUser(matrix, account!)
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
    try {
      setError("")
      setStatus("")
      setStatus("Generating your referral code...")
      const tx = await matrix.buyBot("")
      await tx.wait()
      setStatus("✓ Referral code generated successfully!")
      await refreshUser(matrix, account!)
    } catch (e: any) {
      console.error("[v0] Generate referral code error:", e)
      setError(e.message || String(e))
      setStatus("")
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
          <div className="bg-blue-900/30 backdrop-blur-sm p-4 rounded-lg border border-blue-500/40 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-blue-300 font-semibold text-sm">{'🔍 Contract Configuration:'}</span>
            </div>
            <div className="grid md:grid-cols-3 gap-3 text-xs font-mono">
              <div>
                <span className="text-gray-400">MatrixAI:</span>
                <div className="text-blue-300 break-all">{matrixAddress || "Not connected"}</div>
              </div>
              <div>
                <span className="text-gray-400">USDT:</span>
                <div className="text-blue-300 break-all">{usdtAddress || "Not connected"}</div>
              </div>
              <div>
                <span className="text-gray-400">Chain ID:</span>
                <div className="text-blue-300">{currentChainId || "Not connected"}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 pb-4">
          <div className="bg-gradient-to-br from-emerald-900/30 via-teal-900/30 to-blue-900/30 backdrop-blur-sm p-8 rounded-xl border border-emerald-500/40 shadow-lg">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-emerald-300 mb-4">
                Autonomous Staking and Money Market
              </h1>
              <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
                {'Stake BEP20 USDT, let AI backed strategies and real world money market allocations work for you. Earn daily yields, enjoy transparent on chain accounting, and participate in community rewards.'}
              </p>
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <div className="bg-gray-900/40 border border-emerald-500/30 rounded-lg p-4">
                  <div className="text-2xl mb-2">{'🤖'}</div>
                  <div className="text-sm font-semibold text-emerald-300">AI-Powered Returns</div>
                  <div className="text-xs text-gray-400 mt-1">{'0.55% daily yields'}</div>
                </div>
                <div className="bg-gray-900/40 border border-blue-500/30 rounded-lg p-4">
                  <div className="text-2xl mb-2">{'🔗'}</div>
                  <div className="text-sm font-semibold text-blue-300">Transparent On-Chain</div>
                  <div className="text-xs text-gray-400 mt-1">Verifiable accounting</div>
                </div>
                <div className="bg-gray-900/40 border border-amber-500/30 rounded-lg p-4">
                  <div className="text-2xl mb-2">{'💰'}</div>
                  <div className="text-sm font-semibold text-amber-300">Community Rewards</div>
                  <div className="text-xs text-gray-400 mt-1">{'50% referral earnings'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <main className="max-w-5xl mx-auto p-6">
          {!account && (
            <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 backdrop-blur-sm p-8 rounded-xl mb-6 border border-emerald-500/40 shadow-lg text-center">
              <div className="text-5xl mb-4">{'🤖'}</div>
              <h3 className="text-2xl font-bold text-emerald-300 mb-3">Welcome to MatrixAI</h3>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Get started by purchasing an AI Agent to unlock staking features and start earning daily yields
              </p>
              <button
                onClick={connect}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-8 py-3 rounded-lg font-semibold text-lg shadow-lg transition-all"
              >
                Connect Wallet
              </button>
            </div>
          )}

          {showWalletSelector && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-gray-900 border border-emerald-500/40 rounded-xl p-8 max-w-md w-full mx-4">
                <h3 className="text-2xl font-bold text-emerald-300 mb-6">Select Wallet</h3>
                <div className="space-y-3">
                  {availableWallets.map((wallet) => (
                    <button
                      key={wallet.name}
                      onClick={() => connectWithProvider(wallet.provider)}
                      className="w-full bg-gray-800 hover:bg-gray-700 border border-emerald-500/30 hover:border-emerald-500/60 rounded-lg p-4 text-left transition-all"
                    >
                      <div className="text-emerald-300 font-semibold">{wallet.name}</div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setShowWalletSelector(false)}
                  className="mt-6 w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {showMobileInstructions && (
            <div className="bg-amber-900/30 border border-amber-500/40 rounded-lg p-6 mb-6">
              <h3 className="text-xl font-bold text-amber-300 mb-4">Mobile Wallet Instructions</h3>
              <p className="text-gray-300 mb-4">To use this dApp on mobile, please open it in your wallet app browser:</p>
              <ol className="space-y-2 text-gray-300 text-sm list-decimal list-inside">
                <li>Open your wallet app (MetaMask, Trust Wallet, TokenPocket, etc.)</li>
                <li>Find the Browser or DApp browser section</li>
                <li>Navigate to this website URL</li>
                <li>Connect your wallet when prompted</li>
              </ol>
              <button
                onClick={() => setShowMobileInstructions(false)}
                className="mt-4 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg transition-all"
              >
                Got it
              </button>
            </div>
          )}

          {account && !isCorrectNetwork && (
            <div className="bg-red-900/30 border border-red-500/40 rounded-lg p-6 mb-6 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-red-300 mb-2">Wrong Network Detected</h3>
              <p className="text-gray-300 mb-4">
                {'You\'re connected to Chain ID: ' + currentChainId + '. This app requires BSC Mainnet (Chain ID: 56).'}
              </p>
              <button
                onClick={switchNetwork}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition-all"
              >
                Switch to BSC Network
              </button>
            </div>
          )}

          {account && isCorrectNetwork && (
            <>
              <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-purple-500/40">
                <h2 className="text-2xl font-bold text-purple-300 mb-4 text-center">Platform Statistics</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-gray-900/50 border border-purple-500/30 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Total Value Locked</div>
                    <div className="text-2xl font-bold text-purple-300">{formatBalance(totalStaked)} USDT</div>
                  </div>
                  <div className="bg-gray-900/50 border border-blue-500/30 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Your Referrals</div>
                    <div className="text-2xl font-bold text-blue-300">{referralCount}</div>
                  </div>
                  <div className="bg-gray-900/50 border border-emerald-500/30 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Daily Return Rate</div>
                    <div className="text-2xl font-bold text-emerald-300">0.55%</div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gradient-to-br from-teal-900/30 to-blue-900/30 backdrop-blur-sm p-6 rounded-xl border border-teal-500/40">
                  <h2 className="text-xl font-semibold mb-4 text-teal-300">Wallet Balance</h2>
                  <p className="text-3xl font-bold text-teal-300">{formatBalance(walletBalance)} USDT</p>
                </div>
                <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 backdrop-blur-sm p-6 rounded-xl border border-emerald-500/40">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-semibold text-emerald-300">Staked Balance</h2>
                    {userInfo.botAccess && (
                      <span className="bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-semibold text-emerald-300">
                        {'✓ AI Agent Active'}
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-bold text-emerald-300">{formatBalance(userInfo.stakeAmount)} USDT</p>
                  {userInfo.lockEnd > 0 && (
                    <p className="text-sm text-gray-400 mt-2">
                      Lock ends: {new Date(userInfo.lockEnd * 1000).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 backdrop-blur-sm p-6 rounded-xl border border-purple-500/40">
                  <h2 className="text-xl font-semibold mb-2 text-purple-300">Staking Profit</h2>
                  <p className="text-3xl font-bold text-purple-300 mb-4">
                    {formatBalance(userInfo.withdrawableStakeProfit)} USDT
                  </p>
                  <button
                    onClick={claimProfit}
                    disabled={Number(userInfo.withdrawableStakeProfit) === 0}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    Claim Profit
                  </button>
                </div>
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 backdrop-blur-sm p-6 rounded-xl border border-amber-500/40">
                  <h2 className="text-xl font-semibold mb-2 text-amber-300">
                    Referral Rewards {referralCount > 0 && `(${referralCount})`}
                  </h2>
                  <p className="text-3xl font-bold text-amber-300 mb-4">
                    {formatBalance(userInfo.pendingReferral)} USDT
                  </p>
                  <button
                    onClick={claimReferral}
                    disabled={Number(userInfo.pendingReferral) === 0}
                    className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-gray-700 disabled:text-gray-500 text-white py-2 rounded-lg font-semibold transition-all"
                  >
                    Claim Referral Rewards
                  </button>
                </div>
              </div>

              {(userInfo.botAccess || userReferralCode) && (
                <>
                  <div className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-blue-500/40">
                    <h2 className="text-xl font-semibold mb-4 text-blue-300">Deposit USDT</h2>
                    <p className="text-sm text-gray-400 mb-4">
                      Minimum deposit: {formatBalance(minDeposit)} USDT | Daily return: 0.55%
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder="Amount in USDT"
                        className="flex-1 bg-gray-900/50 border border-blue-500/40 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                      <button
                        onClick={deposit}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-all"
                      >
                        Deposit
                      </button>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-cyan-900/30 to-teal-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-cyan-500/40">
                    <h2 className="text-xl font-semibold mb-4 text-cyan-300">Withdraw Stake</h2>
                    <p className="text-sm text-gray-400 mb-4">Withdraw your staked balance (after lock period)</p>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder="Amount in USDT"
                        className="flex-1 bg-gray-900/50 border border-cyan-500/40 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        onClick={withdrawStake}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg font-semibold transition-all"
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                </>
              )}

              {!userInfo.botAccess && !userReferralCode && (
                <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 backdrop-blur-sm p-8 rounded-xl mb-6 border border-emerald-500/40 text-center">
                  <div className="text-5xl mb-4">{'🤖'}</div>
                  <h3 className="text-2xl font-bold text-emerald-300 mb-3">Purchase AI Agent</h3>
                  <p className="text-gray-300 mb-6">
                    Price: {formatBalance(botPrice)} USDT | Unlock staking features and earn 50% referral commissions
                  </p>
                  <div className="mb-4">
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      placeholder="Referral code (optional)"
                      className="w-full max-w-md mx-auto bg-gray-900/50 border border-emerald-500/40 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    onClick={buyBot}
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-8 py-3 rounded-lg font-semibold text-lg shadow-lg transition-all"
                  >
                    Purchase AI Agent
                  </button>
                </div>
              )}

              {userInfo.botAccess && !userReferralCode && (
                <div className="bg-gradient-to-br from-amber-900/30 to-orange-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-amber-500/40 text-center">
                  <h3 className="text-xl font-bold text-amber-300 mb-3">Generate Your Referral Code</h3>
                  <p className="text-gray-300 mb-4">
                    You have a free AI Agent! Click below to generate your referral link and start earning commissions.
                  </p>
                  <button
                    onClick={generateReferralCode}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-lg font-semibold transition-all"
                  >
                    Generate Referral Code
                  </button>
                </div>
              )}

              {userReferralCode && (
                <div className="bg-gradient-to-br from-pink-900/30 to-rose-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-pink-500/40">
                  <h2 className="text-xl font-semibold mb-4 text-pink-300">Your Referral Link</h2>
                  <p className="text-sm text-gray-400 mb-4">Share this link to earn 50% commission on bot purchases</p>
                  <div className="bg-gray-900/50 border border-pink-500/40 p-3 rounded-lg break-all text-pink-300 font-mono text-sm">
                    {typeof window !== "undefined" &&
                      `${window.location.origin}?ref=${userReferralCode}`}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Referral Code: {userReferralCode}</p>
                </div>
              )}

              {isOwner && (
                <div className="bg-gradient-to-br from-red-900/30 to-pink-900/30 backdrop-blur-sm p-6 rounded-xl border border-red-500/40">
                  <h2 className="text-2xl font-bold mb-6 text-red-300">Admin Panel</h2>

                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-900/50 border border-amber-500/30 rounded-lg p-4">
                      <div className="text-sm text-gray-400 mb-1">Community Pool Balance</div>
                      <div className="text-2xl font-bold text-amber-300">{formatBalance(communityPoolBalance)} USDT</div>
                    </div>
                    <div className="bg-gray-900/50 border border-purple-500/30 rounded-lg p-4">
                      <div className="text-sm text-gray-400 mb-1">Contract Status</div>
                      <div className="text-2xl font-bold text-purple-300">{isPaused ? "Paused" : "Active"}</div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Give Free AI Agent</h3>
                      <input
                        type="text"
                        value={freeBotAddress}
                        onChange={(e) => setFreeBotAddress(e.target.value)}
                        placeholder="User address"
                        className="w-full bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-red-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={giveFreeBotToUser}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold transition-all"
                        >
                          Give Free Bot
                        </button>
                        <button
                          onClick={checkHasFreeBot}
                          className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-all"
                        >
                          Check
                        </button>
                      </div>
                      {hasFreeBot !== null && (
                        <p className="text-sm mt-2 text-gray-300">
                          Has free bot: {hasFreeBot ? "Yes" : "No"}
                        </p>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Claim Admin Earnings</h3>
                      <button
                        onClick={claimAdminEarnings}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition-all"
                      >
                        Claim Admin Earnings
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Set Bot Price</h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newBotPrice}
                          onChange={(e) => setNewBotPrice(e.target.value)}
                          placeholder="New price in USDT"
                          className="flex-1 bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-red-500"
                        />
                        <button
                          onClick={async () => {
                            try {
                              setError("")
                              setStatus("")
                              const amt = ethers.parseUnits(String(newBotPrice), 18)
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
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-all"
                        >
                          Set
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Set Min Deposit</h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newMinDeposit}
                          onChange={(e) => setNewMinDeposit(e.target.value)}
                          placeholder="New min in USDT"
                          className="flex-1 bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-red-500"
                        />
                        <button
                          onClick={async () => {
                            try {
                              setError("")
                              setStatus("")
                              const amt = ethers.parseUnits(String(newMinDeposit), 18)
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
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-all"
                        >
                          Set
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Withdraw for Investment</h3>
                      <input
                        type="text"
                        value={investAmount}
                        onChange={(e) => setInvestAmount(e.target.value)}
                        placeholder="Amount in USDT"
                        className="w-full bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-red-500"
                      />
                      <input
                        type="text"
                        value={investRecipient}
                        onChange={(e) => setInvestRecipient(e.target.value)}
                        placeholder="Recipient address"
                        className="w-full bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-red-500"
                      />
                      <button
                        onClick={withdrawForInvestment}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-semibold transition-all"
                      >
                        Withdraw for Investment
                      </button>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Return Investment Funds</h3>
                      <input
                        type="text"
                        value={returnAmount}
                        onChange={(e) => setReturnAmount(e.target.value)}
                        placeholder="Amount in USDT"
                        className="w-full bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-red-500"
                      />
                      <button
                        onClick={depositReturnFunds}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition-all"
                      >
                        Return Investment Funds
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Emergency Withdraw</h3>
                      <input
                        type="text"
                        value={emergencyWithdrawAddress}
                        onChange={(e) => setEmergencyWithdrawAddress(e.target.value)}
                        placeholder="Recipient address"
                        className="w-full bg-gray-900/50 border border-red-500/40 text-white px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-red-500"
                      />
                      <button
                        onClick={emergencyWithdraw}
                        className="w-full bg-red-700 hover:bg-red-800 text-white py-2 rounded-lg font-semibold transition-all"
                      >
                        Emergency Withdraw All
                      </button>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-red-300">Contract Control</h3>
                      {!isPaused ? (
                        <button
                          onClick={pauseContract}
                          className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded-lg font-semibold transition-all mb-2"
                        >
                          Pause Contract
                        </button>
                      ) : (
                        <button
                          onClick={resumeContract}
                          className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition-all mb-2"
                        >
                          Resume Contract
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {status && (
                <div className="bg-blue-900/30 border border-blue-500/40 p-4 rounded-lg mb-4 text-blue-300">
                  {status}
                </div>
              )}
              {error && (
                <div className="bg-red-900/30 border border-red-500/40 p-4 rounded-lg mb-4 text-red-300">{error}</div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
