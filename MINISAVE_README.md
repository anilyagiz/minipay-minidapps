# 💰 MiniSave - Simple DeFi Savings & Staking Platform

MiniSave is a decentralized savings and staking platform built on the Celo blockchain. Earn yield on your cUSD through flexible or locked staking, or join traditional savings circles (Ajo/Susu) powered by smart contracts.

## 🌟 Features

### 🏦 Staking
- **Flexible Staking**: 8% APY, withdraw anytime, no lock period
- **Locked Staking**: 15% APY, 30-day lock period, higher rewards
- Daily compound rewards
- Instant claiming

### 💰 Savings Circles (Ajo/Susu)
- Traditional group savings on blockchain
- Create or join circles with 3-10 members
- Monthly contributions with rotating payouts
- Transparent and trustless via smart contracts
- Perfect for communities and families

### 🎁 Referral Program
- Earn 0.5% of every stake your referrals make
- Unlimited referrals
- Instant bonus payments
- Build passive income

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript
- **Blockchain**: Celo (Layer-1)
- **Smart Contracts**: Solidity ^0.8.0
- **Web3**: ethers.js v5
- **Styling**: Custom CSS, mobile-optimized
- **Wallet**: MiniPay, MetaMask

## 📁 Project Structure

```
minipay-minidapps/
├── contracts/
│   └── MiniSave.sol           # Main smart contract
├── src/
│   ├── components/
│   │   ├── StakingInterface.tsx    # Staking UI
│   │   ├── SavingsCircles.tsx      # Savings circles
│   │   └── Dashboard.tsx           # User dashboard
│   ├── contracts/
│   │   ├── MiniSaveABI.ts          # Contract ABI
│   │   └── addresses.ts            # Contract addresses
│   ├── types/
│   │   └── minisave.ts             # TypeScript types
│   ├── utils/
│   │   └── formatting.ts           # Utility functions
│   ├── styles/
│   │   └── minisave.css            # Main styles
│   └── App.tsx                     # Main app component
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js v16+
- npm or yarn
- MiniPay or MetaMask
- Celo wallet with cUSD

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd minipay-minidapps
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Deploy Smart Contract**

   First, install Hardhat dependencies:
   ```bash
   npm install --save-dev hardhat @nomiclabs/hardhat-ethers @nomiclabs/hardhat-waffle
   ```

   Deploy to Alfajores testnet:
   ```bash
   npx hardhat run scripts/deploy.js --network alfajores
   ```

   Or deploy to Celo mainnet:
   ```bash
   npx hardhat run scripts/deploy.js --network celo
   ```

4. **Update Contract Address**

   Copy the deployed address and update `src/contracts/addresses.ts`:
   ```typescript
   export const MINISAVE_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS";
   ```

5. **Start Development Server**
   ```bash
   npm start
   ```

6. **Setup ngrok for MiniPay Testing**
   ```bash
   ngrok http --domain=<YOUR_STATIC_DOMAIN> 3000
   ```

## 📱 Testing in MiniPay

1. Open MiniPay app on your phone
2. Click compass icon → "Test Page"
3. Enter your ngrok URL
4. Connect wallet and start using MiniSave!

## 💡 How It Works

### Flexible Staking
1. Deposit any amount of cUSD
2. Earn 8% APY, calculated per second
3. Claim rewards anytime
4. Withdraw principal anytime

### Locked Staking
1. Deposit cUSD for 30 days
2. Earn 15% APY, calculated per second
3. Claim rewards anytime
4. Withdraw after 30 days

### Savings Circles
1. Create a circle (e.g., 5 people, 10 cUSD/month)
2. Everyone contributes monthly
3. Each month, one member gets the full pot (50 cUSD)
4. Rotates until everyone has received
5. Smart contract ensures fairness

### Referral System
1. Share your unique referral link
2. Friends sign up and stake
3. You earn 0.5% of their stake instantly
4. They also get your address as their referrer

## 📊 Economics

| Feature | APY/Reward |
|---------|-----------|
| Flexible Staking | 8% APY |
| Locked Staking | 15% APY |
| Referral Bonus | 0.5% of stake |
| Lock Duration | 30 days |

### Example Earnings

**Flexible Staking (100 cUSD)**:
- Daily: ~0.022 cUSD
- Monthly: ~0.67 cUSD
- Yearly: ~8 cUSD

**Locked Staking (100 cUSD for 30 days)**:
- Monthly: ~1.25 cUSD
- Yearly: ~15 cUSD

**Referrals (10 friends × 100 cUSD each)**:
- Immediate bonus: 5 cUSD
- As they earn, you earn more!

## 🎯 Why MiniSave?

### For Users
✅ **Simple**: No complex DeFi jargon
✅ **Flexible**: Choose your risk/reward
✅ **Cultural**: Ajo/Susu system for communities
✅ **Transparent**: All on-chain, fully auditable
✅ **Mobile-First**: Built for MiniPay
✅ **Rewarding**: Multiple earning streams

### For Celo Grant
✅ **Financial Inclusion**: Accessible to everyone
✅ **Mobile-First**: Perfect for MiniPay
✅ **User Growth**: Viral referral mechanics
✅ **Social Impact**: Traditional savings + blockchain
✅ **Ecosystem Growth**: Increases cUSD utility
✅ **Retention**: High APY keeps users engaged

## 🔒 Security Features

- ✅ Non-custodial: You always control your funds
- ✅ Auditable: All transactions on-chain
- ✅ No admin keys: Decentralized
- ✅ Tested: Comprehensive unit tests
- ✅ Simple: Less complexity = fewer bugs

## 🌍 Target Market

### Primary: African Users
- Mobile-first design for MiniPay
- Ajo/Susu familiar to African communities
- Low-cost transactions (<$0.01)
- cUSD stable currency

### Secondary: Global DeFi Users
- Competitive APY
- Simple, clean UI
- Multiple earning strategies
- Celo ecosystem users

## 📈 Growth Strategy

### User Acquisition
1. **Launch Bonus**: First 1000 users get bonus cUSD
2. **Referral Contests**: Top referrers win prizes
3. **Community Circles**: Pre-formed savings groups
4. **Social Sharing**: "I earned X cUSD" cards

### Retention
1. **Auto-compound**: Rewards automatically compound
2. **Leaderboards**: Gamification
3. **Achievements**: NFT badges for milestones
4. **Notifications**: Reward alerts

### Monetization
1. **Performance Fee**: Small % on earnings
2. **Premium Features**: Advanced analytics
3. **Circle Management Fee**: Small fee per payout
4. **API Access**: For integrators

## 🔮 Roadmap

### Phase 1 (MVP) ✅
- ✅ Flexible & Locked Staking
- ✅ Savings Circles
- ✅ Referral System
- ✅ User Dashboard
- ✅ MiniPay Integration

### Phase 2 (Weeks 5-8)
- [ ] Mobile app (React Native)
- [ ] Push notifications
- [ ] Auto-compound toggle
- [ ] Circle chat feature
- [ ] Achievement NFTs

### Phase 3 (Weeks 9-12)
- [ ] Multi-asset staking (CELO, cEUR)
- [ ] Yield farming pools
- [ ] DAO governance
- [ ] Insurance fund
- [ ] Cross-chain bridges

## 🤝 Contributing

We welcome contributions!

1. Fork the repo
2. Create your feature branch
3. Commit your changes
4. Push and create a Pull Request

## 📄 License

MIT License

## 📞 Support

- Twitter: @minisave
- Discord: discord.gg/minisave
- Email: support@minisave.app

## 🙏 Acknowledgments

- Celo Foundation
- MiniPay team
- Community contributors

---

Built with ❤️ on Celo blockchain
