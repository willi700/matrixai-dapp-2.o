/**
 * RAVO Multi-Chain Configuration
 *
 * IMPORTANT: BNB and Base are completely isolated.
 * Never cross contract calls, balances, or transactions between chains.
 * BNB chain is LIVE with real user funds — do not modify its config.
 */

export type SupportedChainId = 56 | 8453

export interface ChainConfig {
  chainId: SupportedChainId
  name: string
  shortName: string
  nativeCurrency: string
  rpcUrl: string
  explorerUrl: string
  explorerName: string
  /** RAVO staking contract address on this chain */
  contractAddress: string
  /** USDT token address on this chain */
  usdtAddress: string
  /** USDT token decimals (18 on BSC, 6 on Base) */
  usdtDecimals: number
  /** Hex chain ID for wallet_switchEthereumChain */
  chainIdHex: string
  /** Brand color used in UI toggles */
  color: string
  /** Is this chain currently live/deployed? */
  isLive: boolean
}

/**
 * BNB Smart Chain — LIVE, real user funds.
 * Contract and USDT addresses must NOT be changed.
 */
export const BNB_CHAIN: ChainConfig = {
  chainId: 56,
  name: "BNB Smart Chain",
  shortName: "BNB",
  nativeCurrency: "BNB",
  rpcUrl: "https://bsc-dataseed.binance.org/",
  explorerUrl: "https://bscscan.com",
  explorerName: "BscScan",
  contractAddress: "0xa5605a68994e4b0F78a81bbA8A97f08D1BbA2605",
  usdtAddress: "0x55d398326f99059fF775485246999027B3197955", // BEP20 USDT (18 decimals)
  usdtDecimals: 18,
  chainIdHex: "0x38",
  color: "#F0B90B", // Binance yellow
  isLive: true,
}

/**
 * Base Network — deploy your Base contract and update contractAddress below.
 * Base USDT is 6 decimals (bridged USDT).
 */
export const BASE_CHAIN: ChainConfig = {
  chainId: 8453,
  name: "Base",
  shortName: "Base",
  nativeCurrency: "ETH",
  rpcUrl: "https://mainnet.base.org",
  explorerUrl: "https://basescan.org",
  explorerName: "BaseScan",
  // TODO: Replace with your deployed Base contract address
  contractAddress: "0x0000000000000000000000000000000000000000",
  usdtAddress: "0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2", // USDT on Base (6 decimals)
  usdtDecimals: 6,
  chainIdHex: "0x2105",
  color: "#0052FF", // Base blue
  isLive: false, // Set to true after deploying contract on Base
}

export const SUPPORTED_CHAINS: Record<SupportedChainId, ChainConfig> = {
  56: BNB_CHAIN,
  8453: BASE_CHAIN,
}

export function getChainConfig(chainId: number): ChainConfig | null {
  return SUPPORTED_CHAINS[chainId as SupportedChainId] ?? null
}

export function isSupportedChain(chainId: number): chainId is SupportedChainId {
  return chainId === 56 || chainId === 8453
}
