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
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [depositAmount, setDepositAmount] = useState("20")
  const [refCode, setRefCode] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [investDest, setInvestDest] = useState("")
  const [publishMerkle, setPublishMerkle] = useState("")
  const [publishTotal, setPublishTotal] = useState("")
  const [publishPeriod, setPublishPeriod] = useState("1")

  async function connect() {
    try {
      setError("")
      setStatus("")
      if (!window.ethereum) throw new Error("Install MetaMask")
      await window.ethereum.request({ method: "eth_requestAccounts" })
      const p = new ethers.BrowserProvider(window.ethereum)
      const s = await p.getSigner()
      const addr = await s.getAddress()
      setAccount(addr)

      const { matrix: mat, usdt: u } = getContracts(s)
      setMatrix(mat)
      setUsdt(u)

      const [bp, md, owner] = await Promise.all([mat.botPrice(), mat.minDeposit(), mat.owner()])
      setBotPrice(fromUnits(bp))
      setMinDeposit(fromUnits(md))
      setIsOwner(owner.toLowerCase() === addr.toLowerCase())

      await refreshUser(mat, addr)
    } catch (e: any) {
      setError(e.message || String(e))
    }
  }

  async function refreshUser(mat: any, addr: string) {
    try {
      const ui = await mat.getUserInfo(addr)
      setUserInfo({
        stakeAmount: fromUnits(ui[0]),
        withdrawableStakeProfit: fromUnits(ui[1]),
        pendingReferral: fromUnits(ui[2]),
        lockEnd: Number(ui[3]),
        botAccess: ui[4],
      })
    } catch (e) {
      console.error(e)
    }
  }

  async function approveIfNeeded(amount: bigint) {
    try {
      const allowance = await usdt.allowance(account, process.env.NEXT_PUBLIC_MATRIXAI_ADDRESS)
      if (BigInt(allowance) < BigInt(amount)) {
        setStatus("Approving USDT...")
        const tx = await usdt.approve(process.env.NEXT_PUBLIC_MATRIXAI_ADDRESS, amount)
        await tx.wait()
        setStatus("Approved")
      }
    } catch (e: any) {
      setError(e.message || String(e))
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
      await approveIfNeeded(price)
      const tx = await matrix.buyBot(refCode || "")
      setStatus("Buying bot...")
      await tx.wait()
      setStatus("Bot purchased")
      await refreshUser(matrix, account!)
    } catch (e: any) {
      setError(e.message || String(e))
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
      const addr = prompt("Address to grant free bot")
      if (!addr) return
      const tx = await matrix.adminGrantFreeBot(addr)
      await tx.wait()
      alert("Granted")
    } catch (e: any) {
      setError(e.message || String(e))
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

  return (
    <div>
      <Header account={account} connect={connect} disconnect={() => setAccount(null)} />
      <main className="max-w-5xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-green-300 mt-6">Dashboard</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-4">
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

          <div className="bg-gray-800 p-4 rounded">
            <h4 className="text-sm text-gray-300">Bot & Referral</h4>
            <div className="mt-2">Bot price: {botPrice} USDT</div>
            <input
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              placeholder="Referral code (optional)"
              className="w-full mt-2 p-2 rounded bg-gray-700 text-white"
            />
            <button onClick={buyBot} className="w-full mt-2 bg-blue-600 p-2 rounded hover:bg-blue-700">
              Buy Bot
            </button>
            <div className="mt-3">
              <button onClick={claimReferral} className="w-full bg-indigo-600 p-2 rounded hover:bg-indigo-700">
                Claim Referral
              </button>
            </div>
          </div>

          <div className="bg-gray-800 p-4 rounded">
            <h4 className="text-sm text-gray-300">Profit</h4>
            <div className="mt-2">Withdrawable: {userInfo.withdrawableStakeProfit} USDT</div>
            <button onClick={claimProfit} className="w-full mt-2 bg-yellow-500 p-2 rounded hover:bg-yellow-600">
              Claim Profit
            </button>
          </div>
        </div>

        {isOwner && (
          <section className="mt-6 bg-gray-900 p-6 rounded">
            <h3 className="text-lg text-red-300">Admin Panel</h3>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="bg-gray-800 p-4 rounded">
                <h4 className="text-sm text-gray-300">Withdraw For Investment</h4>
                <input
                  placeholder="Amount USDT"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full mt-2 p-2 rounded bg-gray-700 text-white"
                />
                <input
                  placeholder="Destination address"
                  value={investDest}
                  onChange={(e) => setInvestDest(e.target.value)}
                  className="w-full mt-2 p-2 rounded bg-gray-700 text-white"
                />
                <button onClick={withdrawForInvestment} className="w-full mt-2 bg-red-600 p-2 rounded hover:bg-red-700">
                  Withdraw
                </button>
              </div>

              <div className="bg-gray-800 p-4 rounded">
                <h4 className="text-sm text-gray-300">Return Deposit / Publish</h4>
                <input
                  placeholder="Total amount USDT"
                  value={publishTotal}
                  onChange={(e) => setPublishTotal(e.target.value)}
                  className="w-full mt-2 p-2 rounded bg-gray-700 text-white"
                />
                <input
                  placeholder="Merkle root (0x...)"
                  value={publishMerkle}
                  onChange={(e) => setPublishMerkle(e.target.value)}
                  className="w-full mt-2 p-2 rounded bg-gray-700 text-white"
                />
                <input
                  placeholder="Period ID"
                  value={publishPeriod}
                  onChange={(e) => setPublishPeriod(e.target.value)}
                  className="w-full mt-2 p-2 rounded bg-gray-700 text-white"
                />
                <div className="flex gap-2 mt-2">
                  <button onClick={depositReturn} className="flex-1 bg-green-600 p-2 rounded hover:bg-green-700">
                    Return
                  </button>
                  <button onClick={publishCommunity} className="flex-1 bg-indigo-600 p-2 rounded hover:bg-indigo-700">
                    Publish
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 grid md:grid-cols-2 gap-4">
              <div className="bg-gray-800 p-4 rounded">
                <h4 className="text-sm text-gray-300">Admin Earnings</h4>
                <button onClick={claimAdminEarnings} className="w-full bg-yellow-500 p-2 rounded hover:bg-yellow-600">
                  Claim Admin Earnings
                </button>
              </div>

              <div className="bg-gray-800 p-4 rounded">
                <h4 className="text-sm text-gray-300">Gifts & Referrals</h4>
                <button onClick={grantFreeBot} className="w-full bg-blue-500 p-2 rounded hover:bg-blue-600">
                  Grant Free Bot
                </button>
                <button onClick={assignReferral} className="w-full mt-2 bg-purple-500 p-2 rounded hover:bg-purple-600">
                  Assign Referral
                </button>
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
  )
}
