"use client"

interface WalletConnectProps {
  account: string | null
  connect: () => void
  disconnect: () => void
}

export default function WalletConnect({ account, connect, disconnect }: WalletConnectProps) {
  if (!account) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          onClick={connect}
          className="bg-emerald-600 px-6 py-2.5 rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          Connect Wallet
        </button>
        <div className="text-xs text-gray-400">Supports MetaMask, Trust Wallet, Coinbase Wallet & more</div>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3">
      <div className="text-sm font-mono bg-gray-800 px-3 py-2 rounded">
        {account.slice(0, 6)}...{account.slice(-4)}
      </div>
      <button onClick={disconnect} className="bg-red-600 px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors">
        Disconnect
      </button>
    </div>
  )
}
