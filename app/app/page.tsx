"use client"

import Header from "@/components/Header"
import { useState } from "react"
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
  const [botCount, setBotCount] = useState(0)
  const [walletBalance, setWalletBalance] = useState("0")
  const [referralCount, setReferralCount] = useState(0)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [depositAmount, setDepositAmount] = useState("20")
  const [refCode, setRefCode] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [investDest, setInvestDest] = useState("")
  const [publishMerkle, setPublishMerkle] = useState("")
  const [publishTotal, setPublishTotal] = useState("")
  const [publishPeriod, setPublishPeriod] = useState("1")
  const [copied, setCopied] = useState(false)
  const [myReferralCode, setMyReferralCode] = useState("")
  const [newReferralCode, setNewReferralCode] = useState("")
  const [canChangeCode, setCanChangeCode] = useState(true)
  const [nextChangeDate, setNextChangeDate] = useState<Date | null>(null)
  const [newBotPrice, setNewBotPrice] = useState("")
  const [currentChainId, setCurrentChainId] = useState<number | null>(null)
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(true)
  const [showWalletSelector, setShowWalletSelector] = useState(false)
  const [availableWallets, setAvailableWallets] = useState<Array<{ name: string; provider: any }>>([])

  function detectWallets() {
    const wallets: Array<{ name: string; provider: any }> = []

    if (typeof window === "undefined") return wallets

    // Check for MetaMask
    if (window.ethereum?.isMetaMask) {
      wallets.push({ name: "MetaMask", provider: window.ethereum })
    }

    // Check for Trust Wallet
    if (window.ethereum?.isTrust || window.trustwallet) {
      wallets.push({ name: "Trust Wallet", provider: window.trustwallet || window.ethereum })
    }

    // Check for Coinbase Wallet
    if (window.ethereum?.isCoinbaseWallet || window.coinbaseWalletExtension) {
      wallets.push({ name: "Coinbase Wallet", provider: window.coinbaseWalletExtension || window.ethereum })
    }

    // Check for Brave Wallet
    if (window.ethereum?.isBraveWallet) {
      wallets.push({ name: "Brave Wallet", provider: window.ethereum })
    }

    // Check for generic ethereum provider (fallback)
    if (window.ethereum && wallets.length === 0) {
      wallets.push({ name: "Web3 Wallet", provider: window.ethereum })
    }

    return wallets
  }

  async function initiateConnection() {
    const wallets = detectWallets()

    if (wallets.length === 0) {
      setError(
        "No Web3 wallet detected. Please install MetaMask, Trust Wallet, Coinbase Wallet, or another Web3 wallet.",
      )
      return
    }

    if (wallets.length === 1) {
      // Only one wallet, connect directly
      await connectWithProvider(wallets[0].provider)
    } else {
      // Multiple wallets, show selector
      setAvailableWallets(wallets)
      setShowWalletSelector(true)
    }
  }

  async function connectWithProvider(provider: any) {
    try {
      setError("")
      setStatus("")
      setShowWalletSelector(false)

      await provider.request({ method: "eth_requestAccounts" })
      const p = new ethers.BrowserProvider(provider)
      const s = await p.getSigner()
      const addr = await s.getAddress()

      const network = await p.getNetwork()
      const chainId = Number(network.chainId)
      setCurrentChainId(chainId)

      const expectedChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || "56")
      const correctNetwork = chainId === expectedChainId
      setIsCorrectNetwork(correctNetwork)

      if (!correctNetwork) {
        const networkName =
          expectedChainId === 56
            ? "BSC Mainnet"
            : expectedChainId === 97
              ? "BSC Testnet"
              : `Chain ID ${expectedChainId}`
        setError(
          `⚠️ Wrong network! Please switch to ${networkName} (Chain ID: ${expectedChainId}). You're currently on Chain ID: ${chainId}`,
        )
        setAccount(addr)
        return
      }

      setAccount(addr)

      const { matrix: mat, usdt: u } = getContracts(s)
      setMatrix(mat)
      setUsdt(u)

      try {
        const [bp, md, owner] = await Promise.all([mat.botPrice(), mat.minDeposit(), mat.owner()])
        setBotPrice(fromUnits(bp))
        setMinDeposit(fromUnits(md))
        setIsOwner(owner.toLowerCase() === addr.toLowerCase())
      } catch (contractError: any) {
        console.error("[v0] Contract call error:", contractError)
        setError(
          "⚠️ Contract connection issue. Please verify: (1) Contract address is correct in environment variables, (2) Contract is deployed at that address.",
        )
        setBotPrice("0")
        setMinDeposit("0")
        setIsOwner(false)
        return
      }

      await refreshUser(mat, addr)
      await loadReferralCode(mat, addr)
    } catch (e: any) {
      console.error("[v0] Connection error:", e)
      setError(e.message || String(e))
    }
  }

  // Keep the old connect function for backward compatibility
  async function connect() {
    await initiateConnection()
  }

  async function switchNetwork() {
    try {
      const expectedChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || "56")
      const chainIdHex = "0x" + expectedChainId.toString(16)

      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHex }],
      })

      setTimeout(() => connect(), 1000)
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          const expectedChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || "56")
          const chainIdHex = "0x" + expectedChainId.toString(16)

          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: chainIdHex,
                chainName: expectedChainId === 56 ? "BNB Smart Chain" : "BNB Smart Chain Testnet",
                nativeCurrency: {
                  name: "BNB",
                  symbol: "BNB",
                  decimals: 18,
                },
                rpcUrls:
                  expectedChainId === 56
                    ? ["https://bsc-dataseed.binance.org/"]
                    : ["https://data-seed-prebsc-1-s1.binance.org:8545/"],
                blockExplorerUrls: expectedChainId === 56 ? ["https://bscscan.com"] : ["https://testnet.bscscan.com"],
              },
            ],
          })

          setTimeout(() => connect(), 1000)
        } catch (addError) {
          setError("Failed to add BSC network to MetaMask")
        }
      } else {
        setError("Failed to switch network: " + switchError.message)
      }
    }
  }

  async function loadReferralCode(mat: any, addr: string) {
    try {
      const storedCode = localStorage.getItem(`referralCode_${addr.toLowerCase()}`)

      const codeHash = await mat.ownerCode(addr)
      if (codeHash && codeHash !== "0x0000000000000000000000000000000000000000000000000000000000000000") {
        if (storedCode) {
          setMyReferralCode(storedCode)
        } else {
          setMyReferralCode("(Code set - contact support to retrieve)")
        }
      } else {
        setMyReferralCode("")
      }

      const lastChange = await mat.lastCodeChange(addr)
      const lastChangeNum = Number(lastChange)
      if (lastChangeNum > 0) {
        const cooldownEnd = lastChangeNum + 30 * 24 * 60 * 60 // 30 days in seconds
        const now = Math.floor(Date.now() / 1000)
        if (now < cooldownEnd) {
          setCanChangeCode(false)
          setNextChangeDate(new Date(cooldownEnd * 1000))
        } else {
          setCanChangeCode(true)
          setNextChangeDate(null)
        }
      } else {
        setCanChangeCode(true)
        setNextChangeDate(null)
      }
    } catch (e) {
      console.error("Error loading referral code:", e)
    }
  }

  async function refreshUser(mat: any, addr: string) {
    try {
      const [balance, refPending, lastClaim, depositTime, dailyRate, userBotsCount, usdtBalance, refCount] =
        await Promise.all([
          mat.depositBalance(addr),
          mat.referralPending(addr),
          mat.lastProfitClaim(addr),
          mat.depositTimestamp(addr),
          mat.dailyRateBp(),
          mat.userBots(addr),
          usdt.balanceOf(addr),
          mat.referralCount(addr),
        ])

      setBotCount(Number(userBotsCount))
      setWalletBalance(fromUnits(usdtBalance))
      setReferralCount(Number(refCount))

      const principal = BigInt(balance)
      const lastClaimNum = Number(lastClaim)
      let accruedProfit = "0"

      if (principal > 0n && lastClaimNum > 0) {
        const now = Math.floor(Date.now() / 1000)
        const elapsed = now - lastClaimNum
        const numerator = principal * BigInt(dailyRate) * BigInt(elapsed)
        const denominator = BigInt(10000) * BigInt(86400) // BP_DENOM * 1 day in seconds
        const profit = numerator / denominator
        accruedProfit = fromUnits(profit)
      }

      const depositTimeNum = Number(depositTime)
      const lockEnd = depositTimeNum > 0 ? depositTimeNum + 180 * 24 * 60 * 60 : 0

      setUserInfo({
        stakeAmount: fromUnits(balance),
        withdrawableStakeProfit: accruedProfit,
        pendingReferral: fromUnits(refPending),
        lockEnd: lockEnd,
        botAccess: false,
      })
    } catch (e) {
      console.error(e)
    }
  }

  async function approveIfNeeded(amount: bigint) {
    const allowance = await usdt.allowance(account, process.env.NEXT_PUBLIC_MATRIXAI_ADDRESS)
    console.log("[v0] Current allowance:", ethers.formatUnits(allowance, 18), "USDT")
    console.log("[v0] Required amount:", ethers.formatUnits(amount, 18), "USDT")

    if (BigInt(allowance) < BigInt(amount)) {
      setStatus("Step 1/2: Approving USDT spend... (confirm in wallet)")
      const tx = await usdt.approve(process.env.NEXT_PUBLIC_MATRIXAI_ADDRESS, amount)
      setStatus("Step 1/2: Waiting for approval confirmation...")
      await tx.wait()
      setStatus("Step 1/2: USDT approved ✓")
      await new Promise((resolve) => setTimeout(resolve, 2000))
    } else {
      console.log("[v0] Sufficient allowance already exists")
    }
  }

  async function deposit() {
    try {
      setError("")
      setStatus("")
      const amt = ethers.parseUnits(String(depositAmount), 18)
      await approveIfNeeded(amt)
      const tx = await matrix.deposit(amt)
      setStatus("Depositing...")
      await tx.wait()
      setStatus("Deposit successful")
      await refreshUser(matrix, account!)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function buyBot() {
    try {
      setError("")
      setStatus("")
      const price = await matrix.botPrice()
      console.log("[v0] AI Agent price:", ethers.formatUnits(price, 18), "USDT")

      const balance = await usdt.balanceOf(account)
      console.log("[v0] Your USDT balance:", ethers.formatUnits(balance, 18), "USDT")

      if (BigInt(balance) < BigInt(price)) {
        throw new Error(
          `Insufficient USDT balance. You have ${ethers.formatUnits(balance, 18)} USDT but need ${ethers.formatUnits(price, 18)} USDT`,
        )
      }

      await approveIfNeeded(price)

      setStatus("Step 2/2: Buying AI Agent... (confirm in wallet)")
      const tx = await matrix.buyBot(refCode || "")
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

  async function withdrawForInvestment() {
    try {
      setError("")
      setStatus("")
      const amt = ethers.parseUnits(String(withdrawAmount), 18)
      const tx = await matrix.withdrawForInvestment(amt, investDest)
      setStatus("Withdrawing...")
      await tx.wait()
      setStatus("Withdraw done")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function depositReturn() {
    try {
      setError("")
      setStatus("")
      const amt = ethers.parseUnits(String(publishTotal), 18)
      await approveIfNeeded(amt)
      const tx = await matrix.depositReturn(amt)
      setStatus("Returning...")
      await tx.wait()
      setStatus("Return done")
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

  async function publishCommunity() {
    try {
      setError("")
      setStatus("")
      const total = ethers.parseUnits(String(publishTotal), 18)
      const tx = await matrix.publishCommunityDistribution(Number(publishPeriod), publishMerkle, total)
      setStatus("Publishing...")
      await tx.wait()
      setStatus("Published")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function grantFreeBot() {
    try {
      setError("")
      setStatus("")
      const addr = prompt("Address to grant free AI Agent")
      if (!addr) return

      console.log("[v0] Attempting to grant free bot to:", addr)

      try {
        // Try grantFreeBot first (more common naming)
        const tx = await matrix.grantFreeBot(addr)
        setStatus("Granting free AI Agent...")
        await tx.wait()
        setStatus("✓ Free AI Agent granted successfully!")
      } catch (firstError: any) {
        console.log("[v0] grantFreeBot failed, trying adminGrantFreeBot:", firstError.message)
        // If that fails, try adminGrantFreeBot
        const tx = await matrix.adminGrantFreeBot(addr)
        setStatus("Granting free AI Agent...")
        await tx.wait()
        setStatus("✓ Free AI Agent granted successfully!")
      }
    } catch (e: any) {
      console.error("[v0] Grant free bot error:", e)
      if (e.message?.includes("no fallback")) {
        setError(
          "⚠️ Contract ABI mismatch. The function doesn't exist in the deployed contract. Please verify: (1) Contract address is correct, (2) Contract ABI matches deployed contract, (3) Function name is correct in the contract.",
        )
      } else {
        setError(e.message || String(e))
      }
    }
  }

  async function assignReferral() {
    try {
      const user = prompt("User address")
      const ref = prompt("Referrer address")
      if (!user || !ref) return
      const tx = await matrix.adminAssignReferral(user, ref, true)
      await tx.wait()
      alert("Assigned")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function updateBotPrice() {
    try {
      setError("")
      setStatus("")
      if (!newBotPrice || Number(newBotPrice) <= 0) {
        setError("Please enter a valid price")
        return
      }
      const priceInWei = ethers.parseUnits(String(newBotPrice), 18)
      const tx = await matrix.setBotPrice(priceInWei)
      setStatus("Updating AI Agent price...")
      await tx.wait()
      setStatus("Price updated successfully!")
      setBotPrice(newBotPrice)
      setNewBotPrice("")
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function setReferralCode() {
    try {
      setError("")
      setStatus("")
      if (!newReferralCode.trim()) {
        setError("Please enter a referral code")
        return
      }
      if (!canChangeCode) {
        setError("You can only change your code once every 30 days")
        return
      }

      const owner = await matrix.codeToAddress(newReferralCode)
      if (owner !== "0x0000000000000000000000000000000000000000" && owner.toLowerCase() !== account?.toLowerCase()) {
        setError("This referral code is already taken. Please choose another one.")
        return
      }

      const tx = await matrix.setReferralCode(newReferralCode)
      setStatus("Setting referral code...")
      await tx.wait()
      setStatus("Referral code set successfully!")

      localStorage.setItem(`referralCode_${account!.toLowerCase()}`, newReferralCode)

      setMyReferralCode(newReferralCode)
      setNewReferralCode("")
      await loadReferralCode(matrix, account!)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  function copyReferralCode() {
    if (
      myReferralCode &&
      myReferralCode !== "(Code set - share the code you created)" &&
      myReferralCode !== "(Code set - contact support to retrieve)"
    ) {
      navigator.clipboard.writeText(myReferralCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="relative min-h-screen">
      <div className="matrix-rain" />
      <div className="matrix-overlay" />
      <div className="relative z-10">
        <Header account={account} connect={connect} disconnect={() => setAccount(null)} />

        {showWalletSelector && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-emerald-500/30 rounded-xl p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-emerald-300">Select Wallet</h3>
                <button onClick={() => setShowWalletSelector(false)} className="text-gray-400 hover:text-white">
                  ✕
                </button>
              </div>
              <p className="text-sm text-gray-400 mb-4">Multiple wallets detected. Choose which one to connect:</p>
              <div className="space-y-2">
                {availableWallets.map((wallet, index) => (
                  <button
                    key={index}
                    onClick={() => connectWithProvider(wallet.provider)}
                    className="w-full px-4 py-3 bg-gray-800 hover:bg-gray-700 border border-emerald-500/20 hover:border-emerald-500/40 rounded-lg text-left transition-all"
                  >
                    <div className="font-medium text-white">{wallet.name}</div>
                    <div className="text-xs text-gray-400 mt-1">Click to connect</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <main className="max-w-5xl mx-auto p-6">
          {!account && (
            <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 backdrop-blur-sm p-8 rounded-xl mb-6 border border-emerald-500/40 shadow-lg text-center">
              <div className="text-5xl mb-4">🤖</div>
              <h3 className="text-2xl font-bold text-emerald-300 mb-3">Welcome to MatrixAI</h3>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Get started by purchasing your first AI Agent to unlock staking rewards, referral earnings, and access
                to the full platform features.
              </p>
              <div className="inline-flex items-center gap-2 text-sm text-emerald-400 bg-emerald-900/30 px-4 py-2 rounded-lg border border-emerald-500/30">
                <span>↓</span>
                <span>Connect your wallet to begin</span>
                <span>↓</span>
              </div>
            </div>
          )}

          {account && !isCorrectNetwork && (
            <div className="bg-red-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-red-500/50 shadow-lg">
              <div className="flex items-start gap-4">
                <div className="text-3xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-300 mb-2">Wrong Network Detected</h3>
                  <p className="text-gray-300 mb-4">
                    You're connected to Chain ID: {currentChainId}. This app requires{" "}
                    {Number(process.env.NEXT_PUBLIC_CHAIN_ID || "56") === 56 ? "BSC Mainnet" : "BSC Testnet"} (Chain ID:{" "}
                    {process.env.NEXT_PUBLIC_CHAIN_ID || "56"}).
                  </p>
                  <button
                    onClick={switchNetwork}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors"
                  >
                    Switch to BSC Network
                  </button>
                </div>
              </div>
            </div>
          )}

          {account && (botCount > 0 || isOwner) && (
            <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 backdrop-blur-sm p-6 rounded-xl mb-6 border border-emerald-500/40 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-emerald-300">Your Staked Balance</h3>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full">0.55% Daily</span>
                  <span className="text-xs text-emerald-400 bg-emerald-900/30 px-3 py-1 rounded-full border border-emerald-500/30">
                    {botCount} AI Agent{botCount !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-gray-900/40 border border-blue-500/20 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Wallet Balance</div>
                  <div className="text-2xl font-bold text-blue-300">{walletBalance}</div>
                  <div className="text-xs text-blue-400 mt-1">USDT</div>
                </div>
                <div className="bg-gray-900/40 border border-emerald-500/20 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Total Staked</div>
                  <div className="text-2xl font-bold text-white">{userInfo.stakeAmount}</div>
                  <div className="text-xs text-emerald-400 mt-1">USDT</div>
                </div>
                <div className="bg-gray-900/40 border border-emerald-500/20 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Accrued Profit</div>
                  <div className="text-2xl font-bold text-emerald-300">{userInfo.withdrawableStakeProfit}</div>
                  <div className="text-xs text-emerald-400 mt-1">USDT</div>
                </div>
                <div className="bg-gray-900/40 border border-emerald-500/20 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Referral Rewards</div>
                  <div className="text-2xl font-bold text-amber-300">{userInfo.pendingReferral}</div>
                  <div className="text-xs text-amber-400 mt-1">USDT</div>
                </div>
              </div>
              <div className="mt-4 p-3 rounded-lg bg-emerald-900/20 border border-emerald-500/20">
                <p className="text-xs text-gray-300 leading-relaxed">
                  <span className="font-semibold text-emerald-400">ℹ️ Note:</span> All external investments are managed
                  by the AI agent to optimize returns.
                </p>
              </div>
              {userInfo.lockEnd > 0 && (
                <div className="mt-4 text-sm text-gray-400">
                  Lock ends: {new Date(userInfo.lockEnd * 1000).toLocaleDateString()}
                </div>
              )}
            </div>
          )}

          {account && (botCount > 0 || isOwner) && (
            <div className="bg-gray-800/50 backdrop-blur-sm p-5 rounded-lg mb-6 border border-emerald-500/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-emerald-400">My Referral Code</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 bg-emerald-900/30 px-2 py-1 rounded border border-emerald-500/30">
                    {referralCount} referral{referralCount !== 1 ? "s" : ""}
                  </span>
                  <span className="text-xs text-gray-400 bg-gray-700/50 px-2 py-1 rounded">Earn 50% per referral</span>
                </div>
              </div>

              {myReferralCode &&
              myReferralCode !== "(Code set - share the code you created)" &&
              myReferralCode !== "(Code set - contact support to retrieve)" ? (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <div className="flex-1 bg-gray-900/50 border border-emerald-500/20 rounded-lg px-4 py-2.5 font-mono text-emerald-300 text-sm">
                      {myReferralCode}
                    </div>
                    <button
                      onClick={copyReferralCode}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
                    >
                      {copied ? "✓ Copied" : "Copy Code"}
                    </button>
                  </div>
                  <div className="bg-emerald-900/20 border border-emerald-500/20 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-2">Share this with your referrals:</div>
                    <div className="flex gap-2">
                      <div className="flex-1 bg-gray-900/50 border border-emerald-500/10 rounded px-3 py-2 text-xs text-emerald-300 font-mono break-all">
                        {typeof window !== "undefined" ? `${window.location.origin}/app?ref=${myReferralCode}` : ""}
                      </div>
                      <button
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            navigator.clipboard.writeText(`${window.location.origin}/app?ref=${myReferralCode}`)
                            setCopied(true)
                            setTimeout(() => setCopied(false), 2000)
                          }
                        }}
                        className="px-3 py-2 bg-emerald-600/80 hover:bg-emerald-700 rounded text-xs whitespace-nowrap"
                      >
                        {copied ? "✓" : "Copy Link"}
                      </button>
                    </div>
                  </div>
                  {!canChangeCode && nextChangeDate && (
                    <p className="text-xs text-amber-400/80">
                      Next change available: {nextChangeDate.toLocaleDateString()}
                    </p>
                  )}
                </div>
              ) : myReferralCode === "(Code set - contact support to retrieve)" ? (
                <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-4">
                  <p className="text-sm text-amber-300 mb-2">
                    ⚠️ You have a referral code set, but it's not stored locally.
                  </p>
                  <p className="text-xs text-gray-400 mb-3">
                    The blockchain only stores a hash of your code. Please enter your code below to restore it:
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={newReferralCode}
                      onChange={(e) => setNewReferralCode(e.target.value)}
                      placeholder="Enter your existing code"
                      className="flex-1 px-4 py-2.5 rounded-lg bg-gray-900/50 text-white border border-gray-700 focus:border-emerald-500 focus:outline-none text-sm"
                    />
                    <button
                      onClick={async () => {
                        if (!newReferralCode.trim()) return
                        const owner = await matrix.codeToAddress(newReferralCode)
                        if (owner.toLowerCase() === account?.toLowerCase()) {
                          localStorage.setItem(`referralCode_${account!.toLowerCase()}`, newReferralCode)
                          setMyReferralCode(newReferralCode)
                          setNewReferralCode("")
                          setStatus("Referral code restored!")
                        } else {
                          setError("This code doesn't belong to your account")
                        }
                      }}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
                    >
                      Restore
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={newReferralCode}
                      onChange={(e) => setNewReferralCode(e.target.value)}
                      placeholder="Create your code (e.g., MATRIX2024)"
                      className="flex-1 px-4 py-2.5 rounded-lg bg-gray-900/50 text-white border border-gray-700 focus:border-emerald-500 focus:outline-none text-sm"
                    />
                    <button
                      onClick={setReferralCode}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
                    >
                      Create Code
                    </button>
                  </div>
                  <p className="text-xs text-gray-400">
                    Choose a unique code. Can be changed once every 30 days.{" "}
                    <span className="text-emerald-400 font-medium">
                      Save your code - you'll need it to share with others!
                    </span>
                  </p>
                </div>
              )}

              {(botCount > 0 || isOwner) &&
                myReferralCode &&
                myReferralCode !== "(Code set - share the code you created)" &&
                myReferralCode !== "(Code set - contact support to retrieve)" && (
                  <details className="mt-3 pt-3 border-t border-gray-700/50">
                    <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-300">
                      Change referral code
                    </summary>
                    <div className="flex gap-2 mt-2">
                      <input
                        value={newReferralCode}
                        onChange={(e) => setNewReferralCode(e.target.value)}
                        placeholder="Enter new code"
                        className="flex-1 px-3 py-2 rounded-lg bg-gray-900/50 text-white border border-gray-700 focus:border-emerald-500 focus:outline-none text-sm"
                      />
                      <button
                        onClick={setReferralCode}
                        className="px-4 py-2 bg-emerald-600 p-2 rounded hover:bg-emerald-700"
                      >
                        Update
                      </button>
                    </div>
                  </details>
                )}
            </div>
          )}

          {account && botCount === 0 && !isOwner && (
            <div className="bg-gradient-to-br from-blue-900/30 to-indigo-900/30 backdrop-blur-sm p-8 rounded-xl mb-6 border border-blue-500/40 shadow-lg text-center">
              <div className="text-5xl mb-4">🤖</div>
              <h3 className="text-2xl font-bold text-blue-300 mb-3">Welcome to MatrixAI</h3>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Get started by purchasing your first AI Agent to unlock staking rewards, referral earnings, and access
                to the full platform features.
              </p>
              <div className="inline-flex items-center gap-2 text-sm text-blue-400 bg-blue-900/30 px-4 py-2 rounded-lg border border-blue-500/30">
                <span>↓</span>
                <span>Purchase your first AI Agent below</span>
                <span>↓</span>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6 mt-4">
            {(botCount > 0 || isOwner) && (
              <div className="bg-gray-800 p-4 rounded">
                <h4 className="text-sm text-gray-300">Staked</h4>
                <div className="text-white text-xl">{userInfo.stakeAmount} USDT</div>
                <div className="text-gray-400 mt-2">Pending profit: {userInfo.withdrawableStakeProfit} USDT</div>
                <div className="text-gray-400 mt-1">Referral pending: {userInfo.pendingReferral} USDT</div>
                <div className="mt-3">
                  <input
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full p-2 rounded bg-gray-700 text-white"
                    placeholder="Amount to deposit"
                  />
                  <button onClick={deposit} className="w-full mt-2 bg-green-600 p-2 rounded hover:bg-green-700">
                    Deposit
                  </button>
                </div>
              </div>
            )}

            <div
              className={`bg-gray-800 p-4 rounded ${
                botCount === 0 && !isOwner
                  ? "md:col-span-3 border-2 border-blue-500/50 shadow-lg shadow-blue-500/20"
                  : ""
              }`}
            >
              <h4
                className={`text-sm text-gray-300 ${botCount === 0 && !isOwner ? "text-lg font-semibold text-blue-300" : ""}`}
              >
                AI Agent & Referral
              </h4>
              <div className="mt-2">AI Agent price: {botPrice} USDT</div>
              <input
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder="Referral code (optional)"
                className="w-full mt-2 p-2 rounded-lg bg-gray-700 text-white"
              />
              <button onClick={buyBot} className="w-full mt-2 bg-blue-600 p-2 rounded hover:bg-blue-700">
                Buy AI Agent
              </button>
              {(botCount > 0 || isOwner) && (
                <div className="mt-3">
                  <button onClick={claimReferral} className="w-full bg-indigo-600 p-2 rounded hover:bg-indigo-700">
                    Claim Referral
                  </button>
                </div>
              )}
            </div>

            {(botCount > 0 || isOwner) && (
              <div className="bg-gray-800 p-4 rounded">
                <h4 className="text-sm text-gray-300">Profit</h4>
                <div className="mt-2">Withdrawable: {userInfo.withdrawableStakeProfit} USDT</div>
                <button onClick={claimProfit} className="w-full mt-2 bg-yellow-500 p-2 rounded hover:bg-yellow-600">
                  Claim Profit
                </button>
              </div>
            )}
          </div>

          {isOwner && (
            <section className="mt-8 bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg border border-amber-500/30">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-amber-400">Admin Panel</h3>
                <span className="text-xs text-gray-400 bg-gray-700/50 px-3 py-1 rounded-full">Owner Access</span>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gray-900/50 border border-gray-700/50 p-5 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Withdraw For Investment</h4>
                  <div className="space-y-2">
                    <input
                      placeholder="Amount USDT"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-gray-800/50 text-white border border-gray-700 focus:border-amber-500 focus:outline-none text-sm"
                    />
                    <input
                      placeholder="Destination address"
                      value={investDest}
                      onChange={(e) => setInvestDest(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-gray-800/50 text-white border border-gray-700 focus:border-amber-500 focus:outline-none text-sm"
                    />
                    <button
                      onClick={withdrawForInvestment}
                      className="w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors text-sm"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>

                <div className="bg-gray-900/50 border border-gray-700/50 p-5 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Return Deposit / Publish</h4>
                  <div className="space-y-2">
                    <input
                      placeholder="Total amount USDT"
                      value={publishTotal}
                      onChange={(e) => setPublishTotal(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-gray-800/50 text-white border border-gray-700 focus:border-amber-500 focus:outline-none text-sm"
                    />
                    <input
                      placeholder="Merkle root (0x...)"
                      value={publishMerkle}
                      onChange={(e) => setPublishMerkle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-gray-800/50 text-white border border-gray-700 focus:border-amber-500 focus:outline-none text-sm"
                    />
                    <input
                      placeholder="Period ID"
                      value={publishPeriod}
                      onChange={(e) => setPublishPeriod(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-gray-800/50 text-white border border-gray-700 focus:border-amber-500 focus:outline-none text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={depositReturn}
                        className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 rounded-lg font-medium transition-colors text-sm"
                      >
                        Return
                      </button>
                      <button
                        onClick={publishCommunity}
                        className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-colors text-sm"
                      >
                        Publish
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900/50 border border-gray-700/50 p-5 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Admin Earnings</h4>
                  <button
                    onClick={claimAdminEarnings}
                    className="w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-700 rounded-lg font-medium transition-colors text-sm"
                  >
                    Claim Admin Earnings
                  </button>
                </div>

                <div className="bg-gray-900/50 border border-gray-700/50 p-5 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Gifts & Referrals</h4>
                  <div className="space-y-2">
                    <button
                      onClick={grantFreeBot}
                      className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors text-sm"
                    >
                      Grant Free AI Agent
                    </button>
                    <button
                      onClick={assignReferral}
                      className="w-full px-4 py-2.5 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-colors text-sm"
                    >
                      Assign Referral
                    </button>
                  </div>
                </div>

                <div className="bg-gray-900/50 border border-gray-700/50 p-5 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Set AI Agent Price</h4>
                  <div className="space-y-2">
                    <div className="text-xs text-gray-400 mb-2">Current price: {botPrice} USDT</div>
                    <input
                      placeholder="New price in USDT (e.g., 47)"
                      value={newBotPrice}
                      onChange={(e) => setNewBotPrice(e.target.value)}
                      type="number"
                      step="0.01"
                      className="w-full px-4 py-2.5 rounded-lg bg-gray-800/50 text-white border border-gray-700 focus:border-amber-500 focus:outline-none text-sm"
                    />
                    <button
                      onClick={updateBotPrice}
                      className="w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-700 rounded-lg font-medium transition-colors text-sm"
                    >
                      Update Price
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="mt-6">
            {status && <div className="p-3 rounded bg-green-900 text-green-200">{status}</div>}
            {error && <div className="p-3 rounded bg-red-900 text-red-200 mt-2">{error}</div>}
          </div>
        </main>
      </div>
    </div>
  )
}
