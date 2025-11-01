import Link from "next/link"
import WalletConnect from "./WalletConnect"

interface HeaderProps {
  account: string | null
  connect: () => void
  disconnect: () => void
}

export default function Header({ account, connect, disconnect }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center emerald-glow">
              <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <div className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                MatrixAI
              </div>
              <div className="text-xs text-muted-foreground">Autonomous Staking Platform</div>
            </div>
          </Link>

          <nav className="flex items-center gap-3">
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
