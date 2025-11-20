# 🚀 TaskChain - Micro-Task Reward Platform on Celo

TaskChain is a decentralized micro-task platform built on the Celo blockchain, enabling users to earn cUSD by completing simple tasks and businesses to crowdsource work efficiently.

## 🌟 Features

### For Users (Task Completers)
- ✅ **Complete Micro-Tasks**: Earn cUSD by completing simple tasks
- 💰 **Instant Rewards**: Get paid immediately upon task verification
- 👥 **Referral System**: Earn 5% bonus on every task your referrals complete
- 🏆 **Leaderboard**: Compete with other users and climb the rankings
- 📊 **Personal Dashboard**: Track your earnings, completed tasks, and referrals

### For Businesses (Task Creators)
- 📋 **Create Custom Tasks**: Post any type of micro-task
- 🎯 **Flexible Task Types**: Surveys, social media, app testing, data labeling, photo/video, referrals
- 💳 **Transparent Pricing**: 10% platform fee, pay only for completed tasks
- ✓ **Verification Control**: Approve or reject task submissions
- 📈 **Escrow System**: Funds held securely in smart contract

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript
- **Blockchain**: Celo (Layer-1 blockchain)
- **Smart Contracts**: Solidity ^0.8.0
- **Web3 Library**: ethers.js v5
- **Styling**: Custom CSS with mobile-first design
- **Wallet Integration**: MiniPay, MetaMask

## 📁 Project Structure

```
minipay-minidapps/
├── contracts/
│   └── TaskChain.sol              # Main smart contract
├── src/
│   ├── components/
│   │   ├── TaskList.tsx           # Display available tasks
│   │   ├── CreateTask.tsx         # Task creation form
│   │   ├── TaskCompletionModal.tsx # Task submission modal
│   │   ├── UserDashboard.tsx      # User stats and earnings
│   │   ├── Leaderboard.tsx        # Rankings and competition
│   │   └── ReferralHandler.tsx    # Referral system
│   ├── contracts/
│   │   ├── TaskChainABI.ts        # Contract ABI
│   │   └── addresses.ts           # Contract addresses
│   ├── types/
│   │   ├── taskchain.ts           # TypeScript types
│   │   └── window.d.ts            # Window object types
│   ├── utils/
│   │   └── formatting.ts          # Utility functions
│   ├── styles/
│   │   └── taskchain.css          # Main styles
│   └── App.tsx                    # Main app component
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js v16+
- npm or yarn
- MiniPay app (for mobile testing) or MetaMask (for desktop)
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

3. **Deploy Smart Contract** (or use existing deployment)

   The contract needs to be deployed to Celo network. Update the address in:
   ```typescript
   // src/contracts/addresses.ts
   export const TASKCHAIN_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS";
   ```

4. **Start Development Server**
   ```bash
   npm start
   ```
   App will run at `http://localhost:3000`

5. **Setup ngrok for MiniPay Testing**
   ```bash
   ngrok http --domain=<YOUR_STATIC_DOMAIN> 3000
   ```

## 📱 Testing in MiniPay

1. Open MiniPay app on your phone
2. Click on compass icon
3. Click on "Test Page"
4. Enter your ngrok URL
5. Start using TaskChain!

## 🔧 Smart Contract Deployment

### Using Hardhat

1. **Install Hardhat**
   ```bash
   npm install --save-dev hardhat @nomiclabs/hardhat-ethers
   ```

2. **Create hardhat.config.js**
   ```javascript
   require("@nomiclabs/hardhat-ethers");

   module.exports = {
     solidity: "0.8.0",
     networks: {
       alfajores: {
         url: "https://alfajores-forno.celo-testnet.org",
         accounts: ["YOUR_PRIVATE_KEY"],
         chainId: 44787,
       },
       celo: {
         url: "https://forno.celo.org",
         accounts: ["YOUR_PRIVATE_KEY"],
         chainId: 42220,
       },
     },
   };
   ```

3. **Create deployment script** (`scripts/deploy.js`)
   ```javascript
   async function main() {
     const cUSDAddress = "0x765DE816845861e75A25fCA122bb6898B8B1282a"; // Mainnet
     // const cUSDAddress = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1"; // Alfajores

     const TaskChain = await ethers.getContractFactory("TaskChain");
     const taskChain = await TaskChain.deploy(cUSDAddress);
     await taskChain.deployed();

     console.log("TaskChain deployed to:", taskChain.address);
   }

   main();
   ```

4. **Deploy**
   ```bash
   # Testnet (Alfajores)
   npx hardhat run scripts/deploy.js --network alfajores

   # Mainnet
   npx hardhat run scripts/deploy.js --network celo
   ```

## 💡 Usage Examples

### Creating a Task (Business)

```typescript
// User navigates to "Create Task" tab
// Fills in:
- Title: "Rate our mobile app"
- Description: "Download and rate our app on Play Store"
- Task Type: APP_TEST
- Reward: 1 cUSD
- Max Completions: 100
- Verification: "https://play.google.com/store/apps/details?id=com.example"

// Total Cost: 110 cUSD (100 for tasks + 10 platform fee)
```

### Completing a Task (User)

```typescript
// User clicks on a task
// Completes the task (e.g., fills survey)
// Submits proof (screenshot URL or completion code)
// Creator verifies
// User receives cUSD instantly!
```

### Referral System

```typescript
// User shares: https://taskchain.app?ref=0x123...
// Friend joins via link
// Friend completes task worth 1 cUSD
// Creator pays: 1 cUSD to friend
// System pays: 0.05 cUSD (5% bonus) to referrer
```

## 🎯 Task Types

| Type | Description | Avg. Reward |
|------|-------------|-------------|
| Survey | Fill questionnaires | 0.5 cUSD |
| Social Media | Like, share, comment | 0.3 cUSD |
| App Test | Download and test apps | 1.0 cUSD |
| Data Labeling | Tag images, categorize data | 0.1 cUSD |
| Photo/Video | Capture and upload content | 2.0 cUSD |
| Referral | Invite friends | 1.0 cUSD |

## 💰 Platform Economics

- **Platform Fee**: 10% of total task budget
- **Referral Bonus**: 5% of task reward to referrer
- **Gas Fees**: Paid by users (minimal on Celo)
- **Escrow**: All funds locked in smart contract until verification

## 🔒 Security Features

- ✅ Smart contract holds all funds in escrow
- ✅ Only task creator can verify completions
- ✅ No double-claiming (one task per user)
- ✅ Referral locked after first set (no gaming)
- ✅ Tasks can be cancelled only if no completions
- ✅ Transparent on-chain verification

## 🌍 Why Celo?

- **Low fees**: Transactions cost <$0.01
- **Mobile-first**: Perfect for MiniPay integration
- **Stablecoin**: cUSD for price stability
- **Fast**: ~5 second block times
- **Green**: Carbon-negative blockchain

## 📈 Growth Strategies

### User Acquisition
1. **Launch Bonus**: First 1000 users get 1 cUSD
2. **Daily Login**: 0.1 cUSD for daily check-in
3. **Referral Contests**: Top referrers win bonus
4. **Social Sharing**: Share earnings on Twitter for bonus

### Business Acquisition
1. **Free Trial**: First 10 tasks with 50% fee discount
2. **Bulk Discounts**: Volume pricing for enterprise
3. **API Access**: Integrate TaskChain in apps
4. **White Label**: Custom branding for large clients

## 🎁 Celo Grant Application

### Grant Alignment

✅ **Financial Inclusion**: Enables anyone to earn income
✅ **Mobile-First**: Built for MiniPay from day one
✅ **User Growth**: Viral referral mechanics
✅ **Social Impact**: Jobs for underserved communities
✅ **Ecosystem Growth**: Increases cUSD utility

### Metrics to Track
- Total users onboarded
- Daily active users
- Total cUSD volume
- Tasks created/completed
- Referral conversion rate

## 🔮 Roadmap

### Phase 1 (MVP) - Weeks 1-4 ✅
- ✅ Smart contract development
- ✅ Basic UI/UX
- ✅ Task creation and completion
- ✅ Referral system
- ✅ Leaderboard

### Phase 2 (Growth) - Weeks 5-8
- [ ] Mobile app (React Native)
- [ ] Push notifications
- [ ] Advanced task verification (AI)
- [ ] Multi-language support
- [ ] Business dashboard

### Phase 3 (Scale) - Weeks 9-12
- [ ] API for integrations
- [ ] Premium task marketplace
- [ ] NFT badges for achievements
- [ ] DAO governance
- [ ] Cross-chain expansion

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file

## 📞 Support

- Twitter: @taskchain
- Discord: discord.gg/taskchain
- Email: support@taskchain.app

## 🙏 Acknowledgments

- Celo Foundation for blockchain infrastructure
- MiniPay team for wallet integration
- Community testers and early adopters

---

Built with ❤️ on Celo blockchain
