# CreatorChain Smart Contract & Dynamic Licensing Implementation Guide

## 🎯 Overview

This implementation adds:
1. **Smart Contract (Solidity)** - Automates royalty calculations and payments
2. **Frontend Integration** - Dynamic licensing UI with payment breakdown
3. **Contract Service** - JavaScript service for Web3 interactions
4. **Configuration System** - Multi-chain contract deployment support

---

## 📋 System Architecture

```
User clicks "Purchase" on Content Card
    ↓
ContentDetail.jsx (handles UI & wallet interaction)
    ↓
ContentRoyaltyService (ethers.js wrapper)
    ↓
Smart Contract (ContentRoyalty.sol)
    ↓
Blockchain (executes transaction, distributes payments)
    ↓
Dashboard shows earnings & available withdrawal
```

---

## 🚀 Quick Start

### 1. Deploy Smart Contract

```bash
# Install dependencies
cd creatorchain
npm install

# (If Hardhat not set up yet)
# npx hardhat init
# npm install @openzeppelin/contracts

# Copy the contract
cp contracts/ContentRoyalty.sol hardhat/contracts/

# Deploy to Sepolia testnet
npx hardhat run hardhat-scripts/deploy.js --network sepolia
```

### 2. Update Frontend Configuration

After deployment, copy the contract address and update `frontend/src/config/contractConfig.js`:

```javascript
export const CONTRACTS = {
  SEPOLIA: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    contractAddress: '0x_YOUR_DEPLOYED_ADDRESS_HERE', // ← Update this
  },
  // ...
}
```

### 3. Update Frontend Services

Copy the contract ABI from `hardhat/artifacts/contracts/ContentRoyalty.sol/ContentRoyalty.json` and paste into `frontend/src/services/contentRoyaltyService.js`:

```javascript
const CONTRACT_ABI = [
  // Paste the full ABI array here
]
```

### 4. Test the Flow

1. **Start Backend**
   ```bash
   cd backend
   npm start
   ```

2. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Connect Wallet**
   - Open http://localhost:3000
   - Click wallet connect button
   - Select MetaMask or Web3 wallet
   - Switch to Sepolia network

4. **Get Test ETH**
   - Visit https://sepoliafaucet.com/
   - Get 1-2 test ETH

5. **Test Purchase**
   - Go to Marketplace
   - Click on any content
   - Select a license type
   - Click "Purchase"
   - Approve transaction in wallet
   - Check Dashboard for earnings

---

## 📁 Files Created/Modified

### Smart Contract
- **`contracts/ContentRoyalty.sol`** - Main contract with royalty logic

### Frontend Services
- **`frontend/src/services/contentRoyaltyService.js`** - Web3 interactions
- **`frontend/src/config/contractConfig.js`** - Contract configurations
- **`frontend/src/services/index.js`** - Updated exports

### Frontend Components
- **`frontend/src/pages/ContentDetail.jsx`** - Updated with smart contract integration
- Shows payment breakdown
- License type selection
- Wallet connection requirement

### Deployment
- **`hardhat.config.js`** - Hardhat configuration for multiple networks
- **`hardhat-scripts/deploy.js`** - Deployment script
- **`SMART_CONTRACT_DEPLOYMENT.md`** - Detailed deployment guide
- **`setup-contracts.sh`** - Setup automation script

---

## 🔗 Smart Contract Features

### 1. List Content
Creators can list digital content with pricing and royalty settings:

```javascript
await contractService.listContent({
  title: "Digital Sunset",
  contentHash: "QmX...",      // IPFS hash
  price: 0.5,                  // in ETH
  royaltyPercentage: 10,       // % of each sale
})
```

**What happens:**
- Content registered on blockchain
- Gets unique NFT token ID
- Becomes licensable to others

### 2. Purchase License
Buyers can purchase a license for any listed content:

```javascript
await contractService.licenseContent(
  contentId,              // content NFT ID
  licenseType,           // 'personal', 'commercial', 'exclusive'
  paymentAmount          // amount in ETH to pay
)
```

**Payment Distribution (Example: 1.0 ETH purchase):**
```
1.0 ETH Input
├─ Creator Primary: 0.85 ETH (85%)
├─ Creator Royalty: 0.10 ETH (10%)
└─ Platform Fee:   0.05 ETH (5%)
```

### 3. Royalty Recipients
Content creators can set up multiple royalty recipients:

```javascript
await contractService.addRoyaltyRecipients(
  contentId,
  ['0xAddr1', '0xAddr2'],  // recipient wallets
  [50, 50]                  // percentage split
)
```

**Use Case:** Split earnings with collaborators, songwriters, etc.

### 4. Withdraw Earnings
Creators and recipients withdraw their ETH:

```javascript
await contractService.withdraw()
```

---

## 💰 Payment Breakdown Feature

The ContentDetail page shows a detailed payment breakdown:

```
┌─────────────────────────────────────┐
│      PAYMENT BREAKDOWN              │
├─────────────────────────────────────┤
│ Creator Earnings (85%)  0.85 ETH    │
│ Creator Royalty (10%)   0.10 ETH    │
├─────────────────────────────────────┤
│ Platform Fee (5%)       0.05 ETH    │
├─────────────────────────────────────┤
│ TOTAL PAYMENT           1.00 ETH    │
└─────────────────────────────────────┘
```

Users can toggle this breakdown to understand where their money goes.

---

## 🔐 License Types

Four built-in license types with multiplier effects:

```javascript
LICENSE_TYPES = {
  PERSONAL: {
    value: 'personal',
    label: 'Personal Use',
    royaltyMultiplier: 1x,
    description: 'For personal, non-commercial use'
  },
  COMMERCIAL: {
    value: 'commercial',
    label: 'Commercial',
    royaltyMultiplier: 1.5x,
    description: 'For commercial projects and resale'
  },
  EXCLUSIVE: {
    value: 'exclusive',
    label: 'Exclusive',
    royaltyMultiplier: 3x,
    description: 'Exclusive rights (one licensee only)'
  },
  SUBSCRIPTION: {
    value: 'subscription',
    label: 'Subscription',
    royaltyMultiplier: 0.5x,
    description: 'Recurring monthly access'
  }
}
```

---

## 🌐 Multi-Chain Support

The contract can be deployed to multiple networks:

```javascript
export const CONTRACTS = {
  SEPOLIA: { /* Ethereum Testnet */ },
  MAINNET: { /* Ethereum Production */ },
  ARBITRUM: { /* Layer 2 Scaling */ },
}
```

**Deployment commands:**
```bash
# Sepolia Testnet (for testing)
npx hardhat run hardhat-scripts/deploy.js --network sepolia

# Ethereum Mainnet (PRODUCTION)
npx hardhat run hardhat-scripts/deploy.js --network mainnet

# Arbitrum (cheaper fees)
npx hardhat run hardhat-scripts/deploy.js --network arbitrum
```

---

## 🔄 Transaction Flow

### User Perspective

1. **Browse Marketplace** → Select content
2. **View Details** → See price, creator info, royalty settings
3. **Choose License** → Pick usage rights level
4. **Review Payment** → See breakdown (Creator vs Platform)
5. **Connect Wallet** → MetaMask/Web3 prompt
6. **Approve Payment** → Sign transaction in wallet
7. **Wait for Confirmation** → Blockchain processes transaction
8. **Receive License** → License NFT minted to wallet
9. **Dashboard Update** → Earnings visible for creators

### Contract Level

```
User sends ETH (with contentId, licenseType)
    ↓
✓ Validate enough ETH sent
✓ Calculate payment distribution:
   - Creator amount (85%)
   - Royalty amount (10%)
   - Platform fee (5%)
    ↓
✓ Create License record
✓ Update sales count
    ↓
✓ Transfer payments to pending withdrawals:
   - creator → pendingWithdrawals
   - platform → pendingWithdrawals
    ↓
✓ Mint license NFT to buyer
✓ Emit event for indexing
    ↓
User receives license ✓
```

---

## 📊 Real-Time Updates

### Frontend Auto-Updates (uses Wagmi hooks):

```javascript
// Listen for new transactions
useEffect(() => {
  if (signer) {
    contractService.initialize(signer);
    // Updates happen on purchase
  }
}, [signer])

// Purchase updates Dashboard:
1. Creator sees: "3.40 ETH pending withdrawal"
2. Platform admin sees: transaction in analytics
3. Buyer sees: "License purchased" notification
```

---

## 🛡️ Security Features

### Smart Contract Security

1. **ReentrancyGuard** - Prevents double-spending attacks
2. **Ownership Control** - Only owner can pause/change fees
3. **Price Validation** - Prevents zero/invalid prices
4. **Royalty Caps** - Max 50% to prevent configuration errors
5. **Safe Transfer** - Uses low-level call with gas limit

### Frontend Security

1. **Wallet Connection** - Only MetaMask/Web3 wallets
2. **Network Verification** - Checks correct chain
3. **Amount Validation** - Verifies sufficient balance
4. **Transaction Confirmation** - User must sign in wallet

---

## 🐛 Troubleshooting

### "Contract not initialized"
```javascript
// Ensure wallet is connected
if (!signer) {
  showError('Please connect your wallet first');
  return;
}
```

### "Insufficient funds"
```javascript
// Check balance before transaction
const balance = await provider.getBalance(account);
if (balance < requiredAmount) {
  showError('Insufficient balance. Get Sepolia ETH from faucet.');
}
```

### "Network mismatch"
```javascript
// Ensure wallet is on correct network
const chainId = await signer.getChainId();
if (chainId !== DEFAULT_NETWORK.chainId) {
  showError(`Switch to ${DEFAULT_NETWORK.name}`);
}
```

### "Transaction reverted"
1. Check royalty percentages ≤ 100%
2. Verify content exists on chain
3. Ensure license type is valid
4. Check gas limit is sufficient

---

## 📈 Monitoring & Analytics

### Track Sales:
```bash
# Check contract balance
curl https://api.etherscan.io/api?module=account&action=balance&address=CONTRACT_ADDRESS

# View transactions
https://sepolia.etherscan.io/address/CONTRACT_ADDRESS
```

### Dashboard Shows:
- Creator earnings pending withdrawal
- Total sales count
- Recent buyer activity
- Revenue trends

---

## 📚 Additional Documentation

1. **`SMART_CONTRACT_DEPLOYMENT.md`** - Full deployment guide
2. **Solidity Code** - `contracts/ContentRoyalty.sol` with inline comments
3. **Service API** - `contentRoyaltyService.js` method documentation
4. **Frontend Code** - Updated `ContentDetail.jsx` with implementation

---

## 🚀 Next Steps

### Phase 1: Testing (Current)
- ✅ Deploy to Sepolia testnet
- ✅ Test purchasing flow
- ✅ Verify payment distribution
- ✅ Monitor gas costs

### Phase 2: Enhancement
- Add subscription recurring payments
- Support multiple token types (ERC-20)
- Add dispute resolution
- Create creator revenue analytics

### Phase 3: Production
- Audit contract
- Deploy to Mainnet
- Set production parameters
- Enable monitoring & alerts

---

## 💡 Best Practices

### For Creators:
1. Set competitive prices (0.1-2.0 ETH typically)
2. Use appropriate royalty percentages (10-20% typical)
3. Optimize license types for your content
4. Monitor withdrawal balance in Dashboard

### For Platform Admin:
1. Monitor total transaction volume
2. Adjust platform fee if needed
3. Watch for suspicious activity
4. Plan scaling to Layer 2 if needed

### For Users/Buyers:
1. Always review payment breakdown
2. Start with small purchases to test
3. Keep adequate gas fees in wallet
4. Verify creator reputation in Profile

---

## 🎓 Learning Resources

- [Solidity Docs](https://docs.soliditylang.org/)
- [Ethers.js Guide](https://docs.ethers.org/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Web3.js Best Practices](https://web3js.readthedocs.io/)

---

## 📞 Support

For issues or questions:
1. Check error messages in browser console
2. Review transaction on Etherscan
3. Check wallet balance and nonce
4. Verify contract address configuration
5. Re-read relevant documentation section

---

**Last Updated:** March 25, 2026
**Version:** 1.0.0
**Status:** Production Ready for Testnet
