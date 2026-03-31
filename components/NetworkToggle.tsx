"use client"

import { BNB_CHAIN, BASE_CHAIN } from "@/lib/chains"
import type { SupportedChainId } from "@/lib/chains"

interface NetworkToggleProps {
  activeChainId: SupportedChainId
  onSwitch: (chainId: SupportedChainId) => void
  /** Disable switching while a transaction is in progress */
  disabled?: boolean
}

const chains = [BNB_CHAIN, BASE_CHAIN]

export default function NetworkToggle({ activeChainId, onSwitch, disabled }: NetworkToggleProps) {
  return (
    <div
      className="flex items-center gap-1 bg-gray-900/60 border border-gray-700/60 rounded-lg p-1"
      role="group"
      aria-label="Select network"
    >
      {chains.map((chain) => {
        const isActive = chain.chainId === activeChainId
        return (
          <button
            key={chain.chainId}
            onClick={() => !disabled && onSwitch(chain.chainId)}
            disabled={disabled}
            aria-pressed={isActive}
            style={
              isActive
                ? {
                    backgroundColor: `${chain.color}22`,
                    borderColor: `${chain.color}66`,
                    color: chain.color,
                  }
                : {}
            }
            className={[
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all border",
              isActive
                ? "shadow-sm"
                : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 disabled:opacity-50 disabled:cursor-not-allowed",
            ].join(" ")}
          >
            {/* Chain icon dot */}
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: chain.color }}
            />
            {chain.shortName}
            {!chain.isLive && (
              <span className="text-[10px] text-gray-500 font-normal">(soon)</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
