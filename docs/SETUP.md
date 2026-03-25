# CreatorChain - Complete Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- MetaMask browser extension
- Git

### 1. Clone and Setup

```bash
cd creatorchain
npm install
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
# Runs on http://localhost:5000
```

### 4. Environment Configuration

Create `frontend/.env.local`:
```env
VITE_API_URL=http://localhost:5000
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
VITE_CONTRACT_ADDRESS=0x...
```

Create `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/creatorchain
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
JWT_SECRET=your_secret_key
PORT=5000
```

## 🐳 Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 🔐 MetaMask Setup

1. Install MetaMask extension
2. Create or import wallet
3. Add Sepolia testnet:
   - Network: Sepolia
   - RPC: https://sepolia.infura.io/v3/YOUR_KEY
   - Chain ID: 11155111
4. Get testnet ETH from faucet
5. Login to CreatorChain with wallet

## 📝 API Testing

Use Postman or cURL:

```bash
# Get nonce
curl -X POST http://localhost:5000/api/auth/nonce \
  -H "Content-Type: application/json" \
  -d '{"address":"0x..."}'

# Verify signature
curl -X POST http://localhost:5000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{"address":"0x...","signature":"0x...","nonce":"..."}'
```

## 🧪 Testing Workflow

1. **Login**: Connect MetaMask wallet
2. **Upload**: Create test content with file
3. **Marketplace**: View uploaded content
4. **Dashboard**: Check mock analytics
5. **Profile**: View creator profile

## 📱 Frontend Features

- ✅ Wallet authentication
- ✅ Content upload with preview
- ✅ Marketplace with filters
- ✅ Dashboard with charts
- ✅ Profile management
- ✅ Settings page
- ✅ Responsive design
- ✅ Dark mode with gradients

## 🔗 Backend API

All endpoints start with `/api/`:

**Auth:**
- `POST /auth/nonce` - Get nonce
- `POST /auth/verify` - Login
- `GET /auth/profile` - Get profile

**Content:**
- `POST /content/upload` - Upload file
- `GET /content` - Browse content
- `GET /content/my/content` - My uploads

**Marketplace:**
- `GET /marketplace` - View NFTs
- `POST /marketplace/buy-nft` - Purchase NFT

**User:**
- `GET /user/:address` - Get profile
- `POST /user/follow/:id` - Follow creator

**Dashboard:**
- `GET /dashboard/stats` - Get statistics
- `GET /dashboard/earnings` - Earnings data

## 🔗 Smart Contracts

**Deployment Checklist:**
- [ ] Deploy CreatorChainNFT.sol to Sepolia
- [ ] Deploy PaymentHandler.sol to Sepolia
- [ ] Verify contracts on Etherscan
- [ ] Update contract addresses in .env
- [ ] Test minting and payments

```bash
cd contracts
npm install
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

## 📊 Database Schema

**Users** - Profiles, followers, settings
**Content** - Uploaded files, metadata, IPFS hashes
**NFTs** - Token info, ownership, royalties
**Transactions** - Payment history, gas info
**Notifications** - User alerts and updates

## 🎨 UI/UX Features

- Glassmorphism design
- Framer Motion animations
- Responsive mobile/desktop
- Dark theme with gradients
- Real-time notifications
- Chart visualizations
- Drag-drop uploads

## 🔒 Security

- Wallet-based authentication
- JWT tokens with expiration
- Rate limiting on API
- Input validation
- CORS protection
- Helmet security headers
- Re-entrancy protection (contracts)

## 📈 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy dist folder
```

### Backend (Railway/Render)
```bash
# Set environment variables
# Connect GitHub repo
# Auto-deploy on push
```

### Smart Contracts
```bash
# Deploy to mainnet
npx hardhat run scripts/deploy.js --network ethereum
```

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Check MONGO_URI in .env
- Ensure MongoDB is running
- Verify credentials

**MetaMask Connection Error:**
- Install MetaMask extension
- Add Sepolia network
- Ensure wallet is unlocked

**API Errors:**
- Check JWT token validity
- Verify request headers
- Check API documentation

## 📚 Additional Resources

- [OpenZeppelin Contracts](https://docs.openzeppelin.com/)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

## 🆘 Support

For issues:
1. Check logs: `npm run dev` shows errors
2. Debug in browser console
3. Check API responses in Network tab
4. Review smart contract events in Etherscan

## 📄 License

MIT License - See LICENSE file

---

**Built with ❤️ for creators worldwide!**
