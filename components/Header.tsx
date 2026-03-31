import Link from "next/link"
import WalletConnect from "./WalletConnect"
import NetworkToggle from "./NetworkToggle"
import type { SupportedChainId } from "@/lib/chains"

interface HeaderProps {
  account: string | null
  connect: () => void
  disconnect: () => void
  /** Present only on /app — controls chain switching */
  activeChainId?: SupportedChainId
  onChainSwitch?: (chainId: SupportedChainId) => void
  isSwitchingNetwork?: boolean
}

export default function Header({ account, connect, disconnect, activeChainId, onChainSwitch, isSwitchingNetwork }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <Link href="/" className="flex items-center gap-3 group">
            {/* Robot Head Icon */}
            <svg
              className="w-12 h-12 text-emerald-400 group-hover:text-emerald-300 transition-colors"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Antenna */}
              <circle cx="50" cy="15" r="5" stroke="currentColor" strokeWidth="4" fill="none" />
              <line x1="50" y1="20" x2="50" y2="30" stroke="currentColor" strokeWidth="4" />

              {/* Robot Head */}
              <rect x="20" y="30" width="60" height="50" rx="15" stroke="currentColor" strokeWidth="4" fill="none" />

              {/* Left Ear */}
              <rect x="15" y="45" width="8" height="20" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />

              {/* Right Ear */}
              <rect x="77" y="45" width="8" height="20" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />

              {/* Left Eye */}
              <circle cx="35" cy="50" r="6" fill="currentColor" />

              {/* Right Eye */}
              <circle cx="65" cy="50" r="6" fill="currentColor" />

              {/* Mouth */}
              <line x1="40" y1="65" x2="60" y2="65" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>

            {/* RAVO Text */}
            <h1 className="text-3xl font-extrabold tracking-wide text-emerald-400 group-hover:text-emerald-300 transition-colors">
              RAVO
            </h1>
          </Link>

          <nav className="flex items-center gap-3">
            {/* Network toggle — only shown on the dApp page */}
            {activeChainId && onChainSwitch && (
              <NetworkToggle
                activeChainId={activeChainId}
                onSwitch={onChainSwitch}
                disabled={isSwitchingNetwork}
              />
            )}
            <Link
              href="/app"
              className="px-5 py-2.5 rounded-lg bg-card border border-border hover:border-primary/50 text-foreground font-medium transition-all hover:bg-card/80"
            >
              Launch DApp
            </Link>
            <WalletConnect account={account} connect={connect} disconnect={disconnect} />
          </nav>
        </div>
      </div>
    </header>
  )
}
