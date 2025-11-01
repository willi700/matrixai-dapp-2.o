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
    <div className="text-right">
      <div className="text-sm">
        {account.slice(0, 8)}...{account.slice(-6)}
      </div>
      <button onClick={disconnect} className="mt-1 text-xs text-gray-300 hover:text-white">
        Disconnect
      </button>
    </div>
  )
}
