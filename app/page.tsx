"use client"

import Link from "next/link"
import Header from "@/components/Header"
import { useState } from "react"
import { ethers } from "ethers"

export default function Home() {
  const [account, setAccount] = useState<string | null>(null)

  const connect = async () => {
    try {
      if (typeof window === "undefined") {
        return
      }

      if (!window.ethereum) {
        alert("Please install MetaMask or another Web3 wallet extension")
        return
      }

      // Wait a moment for the extension to be ready
      await new Promise(resolve => setTimeout(resolve, 100))

      if (typeof window.ethereum.request !== 'function') {
        console.error("Wallet extension not fully loaded")
        return
      }

      await window.ethereum.request({ method: "eth_requestAccounts" })
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const addr = await signer.getAddress()
      setAccount(addr)
    } catch (e: any) {
      console.error("Wallet connection error:", e)
      // Don't show alert for user rejections
      if (e.code !== 4001) {
        alert("Failed to connect wallet. Please try again.")
      }
    }
  }

  const disconnect = () => setAccount(null)

  return (
    <div className="min-h-screen relative">
      {/* Matrix animated background */}
      <div className="matrix-rain" />

      {/* Green gradient overlay */}
      <div className="matrix-overlay" />

      {/* Content layer */}
      <div className="relative z-10">
        <Header account={account} connect={connect} disconnect={disconnect} />
        <main className="max-w-7xl mx-auto px-6 lg:px-8">
          <section className="relative rounded-3xl overflow-hidden my-16">
            {/* Background image */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5785141912460266423-z11ybtmz6VQqDhC5M1F1lwQx2vxOgD.jpg)",
              }}
            />

            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />

            {/* Content */}
            <div className="relative z-10 text-center py-20 lg:py-32 px-6">
              <div className="flex justify-center mb-8">
                <svg
                  className="w-32 h-32 lg:w-40 lg:h-40 drop-shadow-2xl"
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Antenna */}
                  <line x1="50" y1="10" x2="50" y2="25" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="50" cy="10" r="4" fill="#10b981" />

                  {/* Head */}
                  <rect x="25" y="25" width="50" height="45" rx="12" stroke="#10b981" strokeWidth="3" fill="none" />

                  {/* Ears */}
                  <rect x="18" y="35" width="7" height="20" rx="3" stroke="#10b981" strokeWidth="3" fill="none" />
                  <rect x="75" y="35" width="7" height="20" rx="3" stroke="#10b981" strokeWidth="3" fill="none" />

                  {/* Eyes */}
                  <circle cx="38" cy="45" r="6" fill="#10b981" />
                  <circle cx="62" cy="45" r="6" fill="#10b981" />

                  {/* Mouth */}
                  <line x1="38" y1="60" x2="62" y2="60" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold text-balance leading-tight mb-6">
                <span className="text-primary drop-shadow-2xl">MatrixAI</span>
                <br />
                <span className="text-3xl lg:text-5xl text-foreground/90 font-light">
                  Autonomous Staking + Money Market
                </span>
              </h1>

              <p className="mt-6 text-lg lg:text-xl text-foreground/80 max-w-3xl mx-auto text-pretty leading-relaxed drop-shadow-lg">
                Stake BEP-20 USDT, let AI backed strategies and real-world money market allocations work for you. Earn
                daily yields, enjoy transparent on chain accounting, and participate in community rewards.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  href="/app"
                  className="premium-button px-8 py-4 rounded-xl text-primary-foreground font-semibold text-lg inline-flex items-center gap-2 group"
                >
                  Launch DApp
                  <svg
                    className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <a
                  href="#how-it-works"
                  className="px-8 py-4 rounded-xl border border-border bg-card/50 backdrop-blur-sm text-foreground font-semibold text-lg hover:bg-card transition-all"
                >
                  Learn More
                </a>
              </div>
            </div>
          </section>

          <section id="how-it-works" className="relative rounded-3xl overflow-hidden mb-16">
            {/* Background image */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5785154475239607135-Vt2vCMeSxPuNG7p0Y5cdniGRJ7jpsd.jpg)",
              }}
            />

            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/80" />

            {/* Content */}
            <div className="relative z-10 p-8 lg:p-16">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h2 className="text-4xl lg:text-5xl font-bold text-primary mb-4">How MatrixAI Works</h2>
                  <p className="text-lg text-muted-foreground">Four simple steps to autonomous AI-powered staking</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
                  <div className="glass-card p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/20 text-primary text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        1
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">Buy AI Agent Access</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          Users buy AI agent access and deposit USDT into the protocol.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/20 text-primary text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        2
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">AI Pools & Invests</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          AI agent pools funds and invests into trusted money market strategies managed off-chain.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/20 text-primary text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        3
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">Daily Profit Distribution</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          Profits returned to the contract are distributed daily to stakers via on-chain accounting.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/20 text-primary text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        4
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">Claim Rewards</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          Referral rewards and community pool are claimable on-chain.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="relative rounded-3xl overflow-hidden mb-16">
            {/* Background image */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5785154475239607175-tJvJWCgvapcXLB8dYbIZNcIayCWi39.jpg)",
              }}
            />

            {/* Dark overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/75" />

            {/* Content */}
            <div className="relative z-10 p-8 lg:p-16">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <h2 className="text-4xl lg:text-5xl font-bold text-primary mb-6">Money Market Story</h2>
                  <div className="glass-card p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20">
                    <p className="text-lg text-foreground/90 leading-relaxed mb-6">
                      Money market funds provide short-term liquidity and earn yield by lending to institutions and
                      using high-quality, low-duration instruments. MatrixAI collaborates with vetted investment
                      operators to deploy portions of pooled capital into low-risk money market products — improving
                      yield stability and enabling daily profit distributions to our community.
                    </p>
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/30">
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        <span className="font-semibold text-primary">Note:</span> All external investments are managed
                        by the AI agent. Always verify returned funds on-chain via contract events and balance checks.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Platform Benefits Infographic */}
          <section className="relative rounded-3xl overflow-hidden mb-16">
            <div className="relative">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5785154475239607254-HHOoncfSZi2XAuh8fmh1zv6pYP3ZE3.jpg"
                alt="Platform Benefits - Daily Yield Distribution, Transparent Referrals, Community Distributions, and Secure AI Controls"
                className="w-full h-auto rounded-3xl"
              />
            </div>
          </section>
        </main>

        <footer className="border-t border-border/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} MatrixAI. All rights reserved.
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <a href="#" className="hover:text-primary transition-colors">
                  Documentation
                </a>
                <a href="#" className="hover:text-primary transition-colors">
                  Terms
                </a>
                <a href="#" className="hover:text-primary transition-colors">
                  Privacy
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
