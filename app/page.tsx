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
    <div>
      <Header account={account} connect={connect} disconnect={disconnect} />
      <main className="max-w-5xl mx-auto p-8">
        <section className="text-center py-12">
          <h1 className="text-4xl font-extrabold text-green-300">MatrixAI — Autonomous Staking + Money Market</h1>
          <p className="mt-4 text-gray-300">
            Stake BEP-20 USDT, let AI-backed strategies and real-world money market allocations work for you. Earn daily
            yields, enjoy transparent on-chain accounting, and participate in community rewards.
          </p>
          <div className="mt-6">
            <Link href="/app" className="bg-green-600 px-6 py-3 rounded text-white inline-block hover:bg-green-700">
              Launch DApp
            </Link>
          </div>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-6 rounded">
            <h3 className="text-xl font-semibold text-green-200">How MatrixAI Works</h3>
            <ol className="mt-3 text-gray-300 list-decimal ml-5 space-y-2">
              <li>Users buy bot access and deposit USDT into the protocol.</li>
              <li>Admin pools funds and invests into trusted money market strategies managed off-chain.</li>
              <li>Profits returned to the contract are distributed daily to stakers via on-chain accounting.</li>
              <li>Referral rewards and community pool are claimable on-chain.</li>
            </ol>
          </div>

          <div className="bg-gray-800 p-6 rounded">
            <h3 className="text-xl font-semibold text-green-200">Money Market Story</h3>
            <p className="mt-3 text-gray-300">
              Money market funds provide short-term liquidity and earn yield by lending to institutions and using
              high-quality, low-duration instruments. MatrixAI collaborates with vetted investment operators to deploy
              portions of pooled capital into low-risk money market products — improving yield stability and enabling
              daily profit distributions to our community.
            </p>
            <p className="mt-3 text-sm text-gray-400">
              Note: All external investments are managed by the admin; always verify returned funds on-chain via
              contract events and balance checks.
            </p>
          </div>
        </section>

        <section className="mt-8 bg-gray-800 p-6 rounded">
          <h3 className="text-xl font-semibold text-green-200">Benefits</h3>
          <ul className="mt-3 text-gray-300 list-disc ml-5">
            <li>Daily yield (0.55% default) calculated and claimable on-chain</li>
            <li>Transparent referrals (50% of bot purchase held in contract)</li>
            <li>Community distributions via Merkle proofs</li>
            <li>Admin controls for safe external investment and returns</li>
          </ul>
        </section>
      </main>
      <footer className="text-center text-sm text-gray-500 p-6">© {new Date().getFullYear()} MatrixAI</footer>
    </div>
  )
}
