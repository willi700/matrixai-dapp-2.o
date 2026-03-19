"use client"

import Header from "@/components/Header"
import { useState, useEffect } from "react"
import { getContracts, fromUnits } from "@/lib/contract"
import { ethers } from "ethers"

interface TeamMember {
  address: string
  personalStake: string
  downlineStake: string
  totalTeamVolume: string
  downlineCount: number
}

interface LeaderboardEntry extends TeamMember {
  rank: number
  myTeamBreakdown?: {
    directReferrals: Array<{ address: string; stake: string }>
  }
}

export default function LeaderboardPage() {
  const MAINNET_CHAIN_ID = 56
  const MAINNET_MATRIXAI_ADDRESS = "0xa5605a68994e4b0F78a81bbA8A97f08D1BbA2605"
  const MAINNET_USDT_ADDRESS = "0x55d398326f99059fF775485246999027B3197955"

  const [account, setAccount] = useState<string | null>(null)
  const [matrix, setMatrix] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<"leadership" | "team-volume">("team-volume")
  const [teamLeaderboard, setTeamLeaderboard] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [showMyTeam, setShowMyTeam] = useState(false)
  const [selectedLeader, setSelectedLeader] = useState<LeaderboardEntry | null>(null)

  // Connect wallet
  useEffect(() => {
    const connectWallet = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" })
          if (accounts.length > 0) {
            setAccount(accounts[0])
            const chainId = await window.ethereum.request({ method: "eth_chainId" })
            if (parseInt(chainId, 16) === MAINNET_CHAIN_ID) {
              const { matrix: matrixContract } = getContracts(
                new ethers.BrowserProvider(window.ethereum),
                MAINNET_MATRIXAI_ADDRESS,
                MAINNET_USDT_ADDRESS
              )
              setMatrix(matrixContract)
            }
          }
        } catch (err) {
          console.error("[v0] Wallet connection error:", err)
        }
      }
    }

    connectWallet()

    if (typeof window !== "undefined" && window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length > 0) setAccount(accounts[0])
      })
    }
  }, [])

  // Fetch team volume leaderboard
  const fetchTeamLeaderboard = async () => {
    if (!matrix) {
      setError("Contract not loaded")
      return
    }

    try {
      setIsLoading(true)
      setError("")

      // Query BotPurchased events to get all referrers
      const filter = matrix.filters.BotPurchased()
      const events = await matrix.queryFilter(filter, 0, "latest")

      // Build referrer data map
      const referrerData: Record<string, { directReferrals: string[]; stakes: Record<string, string> }> = {}

      for (const event of events) {
        const referrer = event.args.referrer
        const buyer = event.args.buyer

        if (referrer && referrer !== ethers.ZeroAddress) {
          if (!referrerData[referrer]) {
            referrerData[referrer] = { directReferrals: [], stakes: {} }
          }
          if (!referrerData[referrer].directReferrals.includes(buyer)) {
            referrerData[referrer].directReferrals.push(buyer)
          }
        }
      }

      // Fetch staking data for each referrer and their direct downlines
      const leaderboardData: LeaderboardEntry[] = []

      for (const [referrer, data] of Object.entries(referrerData)) {
        if (data.directReferrals.length === 0) continue // Only include users with downlines

        try {
          // Get referrer's personal stake
          const personalStakeData = await matrix.depositBalance(referrer)
          const personalStake = fromUnits(personalStakeData)

          // Get downline stakes
          let downlineStake = 0
          const directReferrals: Array<{ address: string; stake: string }> = []

          for (const downline of data.directReferrals) {
            try {
              const downlineStakeData = await matrix.depositBalance(downline)
              const downlineStakeAmount = Number(fromUnits(downlineStakeData))
              downlineStake += downlineStakeAmount
              directReferrals.push({
                address: downline,
                stake: fromUnits(downlineStakeData),
              })
            } catch {
              // Skip if unable to fetch
            }
          }

          const totalTeamVolume = Number(personalStake) + downlineStake

          leaderboardData.push({
            address: referrer,
            personalStake,
            downlineStake: downlineStake.toFixed(2),
            totalTeamVolume: totalTeamVolume.toFixed(2),
            downlineCount: data.directReferrals.length,
            rank: 0,
            myTeamBreakdown: { directReferrals },
          })
        } catch {
          // Skip if unable to fetch referrer data
        }
      }

      // Sort by total team volume descending
      leaderboardData.sort((a, b) => Number(b.totalTeamVolume) - Number(a.totalTeamVolume))

      // Add ranks
      leaderboardData.forEach((entry, index) => {
        entry.rank = index + 1
      })

      setTeamLeaderboard(leaderboardData)
      setStatus(`Loaded ${leaderboardData.length} leaders`)
      setTimeout(() => setStatus(""), 3000)
    } catch (err) {
      console.error("[v0] Leaderboard fetch error:", err)
      setError("Failed to load leaderboard")
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-fetch on mount
  useEffect(() => {
    if (matrix) {
      fetchTeamLeaderboard()
    }
  }, [matrix])

  // Get rank badge color
  const getRankColor = (rank: number) => {
    if (rank === 1) return "from-yellow-500 to-amber-600"
    if (rank === 2) return "from-gray-400 to-gray-500"
    if (rank === 3) return "from-orange-600 to-orange-700"
    return "from-gray-700 to-gray-800"
  }

  // Get rank icon
  const getRankIcon = (rank: number) => {
    if (rank === 1) return "🥇"
    if (rank === 2) return "🥈"
    if (rank === 3) return "🥉"
    return `#${rank}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      <Header />
      <main className="container mx-auto px-3 sm:px-6 py-6 sm:py-8 max-w-6xl">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Leaderboards</h1>
          <p className="text-gray-400">Track network performance and team rankings</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 border-b border-gray-700">
          <button
            onClick={() => setActiveTab("team-volume")}
            className={`px-4 py-3 font-semibold transition-all ${
              activeTab === "team-volume"
                ? "text-amber-400 border-b-2 border-amber-400"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Team Volume Leaderboard
          </button>
          <button
            onClick={() => setActiveTab("leadership")}
            className={`px-4 py-3 font-semibold transition-all ${
              activeTab === "leadership"
                ? "text-amber-400 border-b-2 border-amber-400"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Leadership Leaderboard
          </button>
        </div>

        {/* Team Volume Leaderboard Tab */}
        {activeTab === "team-volume" && (
          <div className="space-y-4">
            {/* Refresh Button */}
            <button
              onClick={fetchTeamLeaderboard}
              disabled={isLoading}
              className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600 text-white px-4 py-2 rounded font-semibold transition-all"
            >
              {isLoading ? "Loading..." : "Refresh Leaderboard"}
            </button>

            {/* Status Messages */}
            {status && <div className="bg-green-900/30 border border-green-500/50 rounded p-3 text-green-300">{status}</div>}
            {error && <div className="bg-red-900/30 border border-red-500/50 rounded p-3 text-red-300">{error}</div>}

            {/* Leaderboard Table */}
            {teamLeaderboard.length === 0 ? (
              <div className="bg-gray-800/50 rounded-lg p-8 text-center text-gray-400">
                No data available yet. Leaders will appear as users build their teams.
              </div>
            ) : (
              <div className="space-y-2">
                {teamLeaderboard.map((entry) => (
                  <div
                    key={entry.address}
                    className={`bg-gradient-to-r ${getRankColor(
                      entry.rank
                    )} bg-opacity-20 border border-opacity-50 rounded-lg p-4 sm:p-6 hover:border-opacity-100 transition-all cursor-pointer ${
                      entry.rank <= 3 ? "border-2" : "border"
                    } ${account?.toLowerCase() === entry.address.toLowerCase() ? "ring-2 ring-amber-400" : ""}`}
                    onClick={() => {
                      setSelectedLeader(entry)
                      setShowMyTeam(true)
                    }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4 items-center">
                      {/* Rank */}
                      <div className="flex items-center gap-3">
                        <div className="text-2xl sm:text-3xl font-bold">{getRankIcon(entry.rank)}</div>
                        <div>
                          <div className="text-xs text-gray-400">Rank</div>
                          <div className="text-lg sm:text-xl font-bold text-white">#{entry.rank}</div>
                        </div>
                      </div>

                      {/* Wallet */}
                      <div className="col-span-1 sm:col-span-2 md:col-span-1">
                        <div className="text-xs text-gray-400 mb-1">Wallet</div>
                        <div className="font-mono text-xs sm:text-sm text-gray-200 break-all">{entry.address.slice(0, 10)}...{entry.address.slice(-8)}</div>
                        {account?.toLowerCase() === entry.address.toLowerCase() && (
                          <div className="text-xs text-amber-300 mt-1 font-semibold">Your Account</div>
                        )}
                      </div>

                      {/* Personal Stake */}
                      <div>
                        <div className="text-xs text-gray-400 mb-1">Personal Stake</div>
                        <div className="text-lg sm:text-xl font-bold text-white">${entry.personalStake}</div>
                      </div>

                      {/* Downline Total */}
                      <div>
                        <div className="text-xs text-gray-400 mb-1">Downline Total</div>
                        <div className="text-lg sm:text-xl font-bold text-amber-300">${entry.downlineStake}</div>
                        <div className="text-xs text-gray-500 mt-1">{entry.downlineCount} members</div>
                      </div>

                      {/* Total Team Volume */}
                      <div className="col-span-1 sm:col-span-2 md:col-span-1">
                        <div className="text-xs text-gray-400 mb-1">Total Volume</div>
                        <div className="text-xl sm:text-2xl font-bold text-white">${entry.totalTeamVolume}</div>
                        {entry.rank <= 3 && <div className="text-xs text-amber-300 mt-1 font-semibold">Top Performer</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* My Team Breakdown Modal */}
            {showMyTeam && selectedLeader && (
              <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                <div className="bg-gray-900 border border-gray-700 rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-white">Team Breakdown</h2>
                    <button
                      onClick={() => setShowMyTeam(false)}
                      className="text-gray-400 hover:text-white text-2xl"
                    >
                      ×
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-800/50 rounded p-4">
                      <div className="text-xs text-gray-400 mb-1">Personal Stake</div>
                      <div className="text-2xl font-bold text-white">${selectedLeader.personalStake}</div>
                    </div>
                    <div className="bg-gray-800/50 rounded p-4">
                      <div className="text-xs text-gray-400 mb-1">Downline Total</div>
                      <div className="text-2xl font-bold text-amber-300">${selectedLeader.downlineStake}</div>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3">Direct Referrals ({selectedLeader.downlineCount})</h3>
                  <div className="space-y-2">
                    {selectedLeader.myTeamBreakdown?.directReferrals.map((ref) => (
                      <div key={ref.address} className="bg-gray-800/50 rounded p-3 flex items-center justify-between">
                        <span className="font-mono text-sm text-gray-300">{ref.address.slice(0, 10)}...{ref.address.slice(-8)}</span>
                        <span className="font-bold text-white">${ref.stake}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Leadership Leaderboard Tab */}
        {activeTab === "leadership" && (
          <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-400">Leadership Leaderboard will appear here</p>
          </div>
        )}
      </main>
    </div>
  )
}
