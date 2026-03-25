# 🚀 CreatorChain - Decentralized Creator Platform

A modern, production-ready full-stack web application for creators to upload content, prove ownership via NFT, prevent duplication, and monetize through licensing and smart contracts.

## 📋 Tech Stack

- **Frontend**: React.js + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Blockchain**: Ethereum (Ethers.js)
- **Storage**: IPFS (Pinata/Web3.storage)
- **Wallet**: MetaMask Integration
- **Styling**: Glassmorphism + Framer Motion

## 🎯 Core Features

### Authentication
- MetaMask wallet-based login
- ENS name integration (optional)
- MongoDB user profiles

### Content Management
- Drag-and-drop file upload
- IPFS integration for storage
- Duplicate detection (content hash comparison)
- NFT minting for unique content

### Marketplace
- Grid layout with advanced filters
- Price, category, popularity filters
- Content preview and creator info
- Buy license / Buy NFT options

### Monetization
- **Pay-per-Use Model**: Micropayments per usage
- **Subscription Model**: Creator subscription
- **NFT Purchase**: Full ownership transfer
- Smart contract-based payments

### Dashboard
- Earnings analytics (charts)
- Upload statistics
- View counts
- Purchase history
- Subscriber management

### Social Features
- Follow/Unfollow creators
- Like and share content
- Notifications (earnings, follower, usage alerts)
- Creator verification badges

## 🏗️ Project Structure

```
creatorchain/
├── frontend/                 # React + Vite app
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   ├── utils/           # Utility functions
│   │   ├── context/         # React Context
│   │   ├── styles/          # Global styles
│   │   └── App.jsx
│   ├── public/
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API endpoints
│   │   ├── controllers/     # Business logic
│   │   ├── middleware/      # Custom middleware
│   │   ├── utils/           # Helper functions
│   │   ├── config/          # Configuration
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── contracts/               # Smart Contracts
│   ├── CreatorChain.sol
│   ├── NFTMinter.sol
│   ├── PaymentHandler.sol
│   └── migrations/
│
├── docs/                    # Documentation
│   ├── API.md
│   ├── SMARTCONTRACTS.md
│   └── SETUP.md
│
├── docker-compose.yml       # Docker configuration
├── .env.example
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB local/Atlas
- MetaMask browser extension
- Ethereum testnet account (Sepolia)

### Installation

1. **Clone the repository**
   ```bash
   cd creatorchain
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Smart Contracts**
   - Deploy to Sepolia testnet
   - Update contract addresses in .env

## 📡 API Endpoints

### Auth
- `POST /api/auth/login` - Wallet login
- `GET /api/auth/verify` - Verify session

### Content
- `POST /api/upload` - Upload content
- `GET /api/content` - Get all content
- `GET /api/content/:id` - Get single content
- `DELETE /api/content/:id` - Delete content

### Marketplace
- `GET /api/marketplace` - Get all NFTs
- `GET /api/marketplace/filters` - Available filters
- `POST /api/marketplace/buy` - Purchase NFT/License

### NFT
- `POST /api/nft/mint` - Mint new NFT
- `GET /api/nft/my-nfts` - User's NFTs
- `GET /api/nft/:tokenId` - Get NFT details

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `POST /api/user/follow/:id` - Follow creator
- `GET /api/user/followers` - Get followers

### Dashboard
- `GET /api/dashboard/stats` - Get statistics
- `GET /api/dashboard/earnings` - Earnings data
- `GET /api/dashboard/activity` - Activity log

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications/mark-read` - Mark as read

## 🔐 Environment Variables

```env
# Backend
MONGO_URI=mongodb+srv://...
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/...
PRIVATE_KEY=your_private_key
JWT_SECRET=your_jwt_secret
PINATA_API_KEY=your_pinata_key
PINATA_SECRET_KEY=your_pinata_secret

# Frontend
VITE_API_URL=http://localhost:5000
VITE_CONTRACT_ADDRESS=0x...
VITE_PINATA_GATEWAY=https://...
```

## 📊 Database Schema

- **Users**: Profile, wallet, followers
- **Content**: Upload metadata, IPFS hash, creator
- **NFTs**: Token ID, contract address, ownership
- **Transactions**: Payments, purchases, royalties
- **Notifications**: User notifications
- **Licenses**: Content licenses and pricing

## 🔗 Smart Contracts

### CreatorChain
- NFT minting with metadata
- Royalty distribution
- Ownership tracking

### Payment Handler
- ETH/MATIC transfers
- Escrow for transactions
- Royalty splits

## 🎨 UI Components

- Navbar with wallet connection
- Sidebar navigation
- Glassmorphism cards
- Upload form with drag-drop
- Marketplace grid
- Dashboard charts
- Notification panel
- Profile view

## 🌐 Deployment

- **Frontend**: Vercel / Netlify
- **Backend**: Railway / Render / Heroku
- **Database**: MongoDB Atlas
- **Smart Contracts**: Ethereum Sepolia/Mainnet
- **IPFS**: Pinata / Web3.storage

## 📚 Documentation

See `/docs` folder for:
- [API Documentation](docs/API.md)
- [Smart Contract Guide](docs/SMARTCONTRACTS.md)
- [Setup Instructions](docs/SETUP.md)

## 🤝 Contributing

1. Create feature branch
2. Commit changes
3. Push and create pull request

## 📄 License

MIT License

## 👥 Team

Built for hackathon showcase

---

**Let's Build the Future of Creator Economy! 🚀**
