"use client"

import Link from "next/link"
import Header from "@/components/Header"
import { useState } from "react"
import { ethers } from "ethers"

export default function Home() {
  const [account, setAccount] = useState<string | null>(null)

  const connect = async () => {
    try {
      if (!window.ethereum) {
        alert("Please install MetaMask")
        return
      }
      await window.ethereum.request({ method: "eth_requestAccounts" })
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const addr = await signer.getAddress()
      setAccount(addr)
    } catch (e) {
      console.error(e)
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
          <section className="text-center py-20 lg:py-32">
            <div className="flex justify-center mb-8">
              <svg
                className="w-32 h-32 lg:w-40 lg:h-40 text-primary drop-shadow-2xl"
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Antenna */}
                <line x1="50" y1="15" x2="50" y2="25" />
                <circle cx="50" cy="12" r="4" fill="currentColor" />

                {/* Head */}
                <rect x="25" y="25" width="50" height="45" rx="12" />

                {/* Ears */}
                <rect x="15" y="40" width="10" height="20" rx="5" />
                <rect x="75" y="40" width="10" height="20" rx="5" />

                {/* Eyes */}
                <circle cx="38" cy="45" r="6" fill="currentColor" />
                <circle cx="62" cy="45" r="6" fill="currentColor" />

                {/* Mouth */}
                <line x1="40" y1="60" x2="60" y2="60" />
              </svg>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold text-balance leading-tight mb-6">
              <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                MatrixAI
              </span>
              <br />
              <span className="text-4xl lg:text-6xl text-muted-foreground font-light">
                Autonomous Staking + Money Market
              </span>
            </h1>

            <p className="mt-6 text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto text-pretty leading-relaxed">
              Stake BEP-20 USDT, let AI-backed strategies and real-world money market allocations work for you. Earn
              daily yields, enjoy transparent on-chain accounting, and participate in community rewards.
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

          <section className="grid lg:grid-cols-1 gap-6 lg:gap-8 mb-16">
            <div className="glass-card p-8 lg:p-10 rounded-2xl group hover:border-primary/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4">Platform Benefits</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Daily Yield Distribution</h4>
                    <p className="text-sm text-muted-foreground">
                      0.55% default rate calculated and claimable on-chain
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Transparent Referrals</h4>
                    <p className="text-sm text-muted-foreground">50% of AI agent purchase held securely in contract</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Community Distributions</h4>
                    <p className="text-sm text-muted-foreground">Fair allocation via Merkle proof verification</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Secure AI Controls</h4>
                    <p className="text-sm text-muted-foreground">Safe external investment management and returns</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="glass-card p-8 lg:p-10 rounded-2xl mb-16">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-foreground">Platform Benefits</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Daily Yield Distribution</h4>
                  <p className="text-sm text-muted-foreground">0.55% default rate calculated and claimable on-chain</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Transparent Referrals</h4>
                  <p className="text-sm text-muted-foreground">50% of AI agent purchase held securely in contract</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Community Distributions</h4>
                  <p className="text-sm text-muted-foreground">Fair allocation via Merkle proof verification</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Secure AI Controls</h4>
                  <p className="text-sm text-muted-foreground">Safe external investment management and returns</p>
                </div>
              </div>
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
