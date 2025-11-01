import Link from "next/link"
import WalletConnect from "./WalletConnect"

interface HeaderProps {
  account: string | null
  connect: () => void
  disconnect: () => void
}

export default function Header({ account, connect, disconnect }: HeaderProps) {
  return (
    <header className="flex items-center justify-between py-6 px-6 bg-gradient-to-r from-black via-gray-900 to-green-800 text-white">
      <div>
        <Link href="/" className="text-2xl font-bold text-green-300">
          MatrixAI
        </Link>
        <div className="text-sm text-gray-300">Autonomous Staking · Money Market Integration</div>
      </div>
      <nav className="flex items-center gap-4">
        <Link href="/app" className="px-3 py-2 rounded bg-green-600 hover:bg-green-700">
          Launch DApp
        </Link>
        <WalletConnect account={account} connect={connect} disconnect={disconnect} />
      </nav>
    </header>
  )
}
