# MatrixAI DApp

A Next.js decentralized application for autonomous staking with money market integration on Binance Smart Chain.

## Features

- 🤖 Bot-based staking system with referral rewards
- 💰 Daily yield distribution (0.55% default)
- 🏦 Money market integration for enhanced returns
- 👥 Community rewards via Merkle proofs
- 🔐 Admin controls for investment management
- 📊 Real-time dashboard with wallet integration

## Setup

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Configure environment variables:**
   - Copy `.env.local` and update with your contract addresses
   - Set `NEXT_PUBLIC_MATRIXAI_ADDRESS` to your deployed MatrixAI contract
   - Set `NEXT_PUBLIC_USDT_ADDRESS` to the USDT token address
   - Set `NEXT_PUBLIC_CHAIN_ID` (56 for BSC mainnet, 97 for testnet)

3. **Run development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

4. **Build for production:**
   \`\`\`bash
   npm run build
   npm start
   \`\`\`

## Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

## Usage

### For Users:
- Connect your MetaMask wallet
- Buy bot access with USDT
- Deposit USDT to start earning
- Claim daily profits and referral rewards

### For Admins:
- Withdraw funds for external investment
- Return profits to the contract
- Publish community distributions
- Manage user permissions

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Ethers.js v6
- MetaMask integration

## Security Notes

- Always test on BSC Testnet first
- Verify all transactions before signing
- Admin functions are restricted to contract owner
- External investments are managed off-chain by trusted operators
