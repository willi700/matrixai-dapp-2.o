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
      await new Promise((resolve) => setTimeout(resolve, 100))

      if (typeof window.ethereum.request !== "function") {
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
      <div className="matrix-rain" />
      <div className="matrix-overlay" />

      <div className="relative z-10">
        <Header account={account} connect={connect} disconnect={disconnect} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden my-8 sm:my-12 lg:my-16">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url(/images/5785141912460266423.jpg)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />

            <div className="relative z-10 text-center py-12 sm:py-16 lg:py-32 px-4 sm:px-6">
              <div className="flex justify-center mb-4 sm:mb-6 lg:mb-8">
                <svg
                  className="w-20 h-20 sm:w-28 sm:h-28 lg:w-40 lg:h-40 drop-shadow-2xl"
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <line x1="50" y1="10" x2="50" y2="25" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="50" cy="10" r="4" fill="#10b981" />
                  <rect x="25" y="25" width="50" height="45" rx="12" stroke="#10b981" strokeWidth="3" fill="none" />
                  <rect x="18" y="35" width="7" height="20" rx="3" stroke="#10b981" strokeWidth="3" fill="none" />
                  <rect x="75" y="35" width="7" height="20" rx="3" stroke="#10b981" strokeWidth="3" fill="none" />
                  <circle cx="38" cy="45" r="6" fill="#10b981" />
                  <circle cx="62" cy="45" r="6" fill="#10b981" />
                  <line x1="38" y1="60" x2="62" y2="60" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-balance leading-tight mb-4 sm:mb-6">
                <span className="text-primary drop-shadow-2xl">Ravo</span>
                <br />
                <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl text-foreground/90 font-light">
                  Autonomous Staking and Money Market
                </span>
              </h1>

              <p className="mt-4 sm:mt-6 text-sm sm:text-base lg:text-xl text-foreground/80 max-w-3xl mx-auto text-pretty leading-relaxed drop-shadow-lg">
                Ravo is an AI-powered market positioning network built on BNB Smart Chain. Activate your AI Node, deposit USDT, and let automated strategies work for you with full blockchain transparency.
              </p>

              <div className="mt-6 sm:mt-8 lg:mt-10 flex flex-col items-center justify-center gap-4">
                <div className="glass-card px-4 sm:px-8 py-3 sm:py-4 rounded-lg backdrop-blur-md bg-primary/10 border border-primary/40">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2">Potential Daily Returns</p>
                  <div className="flex gap-2 sm:gap-4 justify-center flex-wrap">
                    <div className="text-center">
                      <div className="text-lg sm:text-2xl font-bold text-primary">1.7%</div>
                      <div className="text-xs text-muted-foreground">Phase 1</div>
                    </div>
                    <div className="text-xl text-primary/50">→</div>
                    <div className="text-center">
                      <div className="text-lg sm:text-2xl font-bold text-primary">2.2%</div>
                      <div className="text-xs text-muted-foreground">Phase 2</div>
                    </div>
                    <div className="text-xl text-primary/50">→</div>
                    <div className="text-center">
                      <div className="text-lg sm:text-2xl font-bold text-primary">3.0%</div>
                      <div className="text-xs text-muted-foreground">Phase 3</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 sm:mt-8 lg:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center px-4 sm:px-0">
                <Link
                  href="/app"
                  className="premium-button px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg text-primary-foreground font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 group min-h-[44px]"
                >
                  Launch DApp
                  <svg
                    className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <a
                  href="#how-it-works"
                  className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg border border-border bg-card/50 backdrop-blur-sm text-foreground font-semibold text-sm sm:text-base hover:bg-card transition-all min-h-[44px] flex items-center justify-center"
                >
                  Learn More
                </a>
              </div>
            </div>
          </section>

          <section
            id="how-it-works"
            className="relative rounded-2xl sm:rounded-3xl overflow-hidden mb-8 sm:mb-12 lg:mb-16"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url(/images/5785154475239607135.jpg)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/80" />

            <div className="relative z-10 p-6 sm:p-8 lg:p-16">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8 sm:mb-12">
                  <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold text-primary mb-3 sm:mb-4">
                    How Ravo Works
                  </h2>
                  <p className="text-sm sm:text-base lg:text-lg text-muted-foreground">
                    Four simple steps to autonomous AI-powered staking
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                  <div className="glass-card p-4 sm:p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 text-primary text-lg sm:text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        1
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                          Activate AI Node
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          Participants activate a Ravo AI Node for 47 USDT and deposit funds into the protocol.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-4 sm:p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 text-primary text-lg sm:text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        2
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                          AI Positioning Engine
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          Ravo's AI studies blockchain activity, liquidity flow, and market opportunities to position capital automatically.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-4 sm:p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 text-primary text-lg sm:text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        3
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                          Automated Distribution
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          No manual trading, no human interference. The smart contract handles distribution automatically with 50% referral rewards.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-4 sm:p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20 hover:border-primary/40 transition-all group">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 text-primary text-lg sm:text-xl font-bold flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        4
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                          Blockchain Transparency
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          Every transaction and reward can be verified on BSCScan. Claim your rewards directly on-chain.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden mb-8 sm:mb-12 lg:mb-16">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url(/images/5785154475239607175.jpg)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/75" />

            <div className="relative z-10 p-6 sm:p-8 lg:p-16">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-6 sm:mb-8">
                  <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold text-primary mb-4 sm:mb-6">
                    Money Market Story
                  </h2>
                  <div className="glass-card p-4 sm:p-6 lg:p-8 rounded-xl backdrop-blur-md bg-black/40 border-primary/20">
                    <p className="text-sm sm:text-base lg:text-lg text-foreground/90 leading-relaxed mb-4 sm:mb-6">
                      Money market funds provide short-term liquidity and earn yield by lending to institutions and
                      using high-quality duration instruments. Ravo collaborates with vetted investment operators to
                      deploy portions of pooled capital into low-risk money market products, improving yield stability
                      and enabling daily profit distributions to our community.
                    </p>
                    <div className="p-3 sm:p-4 rounded-xl bg-primary/10 border border-primary/30">
                      <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed">
                        <span className="font-semibold text-primary">The Vision:</span> Ravo plans to expand into AI-driven market analytics, DeFi liquidity positioning, automated Web3 tools, and a global decentralized AI network. Early users are positioning themselves before mass adoption.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden mb-8 sm:mb-12 lg:mb-16">
            <div className="relative">
              <img
                src="/images/5785154475239607254.jpg"
                alt="Platform Benefits - Daily Yield Distribution, Transparent Referrals, Community Distributions, and Secure AI Controls"
                className="w-full h-auto rounded-2xl sm:rounded-3xl"
              />
            </div>
          </section>
        </main>

        <footer className="border-t border-border/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4">
              <div className="text-xs sm:text-sm text-muted-foreground text-center md:text-left">
                © {new Date().getFullYear()} Ravo. All rights reserved.
              </div>
              <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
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
