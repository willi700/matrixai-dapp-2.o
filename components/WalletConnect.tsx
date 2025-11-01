"use client"

interface WalletConnectProps {
  account: string | null
  connect: () => void
  disconnect: () => void
}

export default function WalletConnect({ account, connect, disconnect }: WalletConnectProps) {
  if (!account) {
    return (
      <button onClick={connect} className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700">
        Connect Wallet
      </button>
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
