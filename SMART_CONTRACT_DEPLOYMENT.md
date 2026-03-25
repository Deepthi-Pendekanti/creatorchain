# Smart Contract Deployment Guide

## Overview
This guide explains how to deploy the `ContentRoyalty.sol` smart contract and integrate it with the CreatorChain application.

## Prerequisites

### 1. Install Required Tools
```bash
npm install -g hardhat
npm install --save-dev hardhat @openzeppelin/contracts ethers
```

### 2. Set Up Hardhat Project
```bash
cd creatorchain
npx hardhat init

# Select "Create a TypeScript project" or JavaScript (choose your preference)
```

### 3. Install OpenZeppelin Contracts
```bash
npm install @openzeppelin/contracts
```

## Contract Deployment Steps

### Step 1: Create Contract File
```bash
# Copy the contract to hardhat project
cp contracts/ContentRoyalty.sol hardhat/contracts/

# Or manually create: hardhat/contracts/ContentRoyalty.sol
```

### Step 2: Create Deployment Script
Create `hardhat/scripts/deploy.js`:

```javascript
const hre = require("hardhat");

async function main() {
  console.log("Deploying ContentRoyalty contract...");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy contract
  const ContentRoyalty = await ethers.getContractFactory("ContentRoyalty");
  const contract = await ContentRoyalty.deploy();

  await contract.deployed();

  console.log("✅ ContentRoyalty deployed to:", contract.address);
  console.log("Platform fee:", (await contract.platformFeePercentage()).toString(), "basis points");

  // Save contract address
  const fs = require("fs");
  const config = {
    contractAddress: contract.address,
    deploymentBlock: await ethers.provider.getBlockNumber(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(
    "hardhat/deployment.json",
    JSON.stringify(config, null, 2)
  );

  console.log("Deployment config saved to hardhat/deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### Step 3: Configure Hardhat
Edit `hardhat/hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Development
    hardhat: {
      chainId: 31337,
    },

    // Sepolia Testnet
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://sepolia.infura.io/v3/YOUR_INFURA_KEY",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 11155111,
    },

    // Ethereum Mainnet
    mainnet: {
      url: process.env.MAINNET_RPC_URL || "https://mainnet.infura.io/v3/YOUR_INFURA_KEY",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1,
    },

    // Arbitrum
    arbitrum: {
      url: "https://arb1.arbitrum.io/rpc",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 42161,
    },
  },
};
```

### Step 4: Create Environment File
Create `.env` in hardhat directory:

```bash
PRIVATE_KEY=your_private_key_here_without_0x
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
```

**⚠️ SECURITY WARNING:**
- Never commit `.env` to version control
- Use a separate wallet for testing (not your main wallet)
- Keep private keys secure

### Step 5: Deploy to Sepolia Testnet

```bash
cd hardhat

# Compile contract
npx hardhat compile

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Output should show:
# ✅ ContentRoyalty deployed to: 0x...
```

### Step 6: Verify Contract (Optional)
```bash
npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
```

## Frontend Integration

### Step 1: Update Contract Config
Edit `frontend/src/config/contractConfig.js`:

```javascript
export const CONTRACTS = {
  SEPOLIA: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    contractAddress: '0x_YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE',
  },
  // ... rest of config
}
```

### Step 2: Add Environment Variables
Create/update `.env` in frontend directory:

```bash
REACT_APP_CONTRACT_ADDRESS_SEPOLIA=0x_YOUR_DEPLOYED_CONTRACT_ADDRESS_
REACT_APP_CONTRACT_ADDRESS_MAINNET=0x_YOUR_MAINNET_ADDRESS_
REACT_APP_CONTRACT_ADDRESS_ARBITRUM=0x_YOUR_ARBITRUM_ADDRESS_
```

### Step 3: Get Contract ABI
After deployment, copy the ABI:

1. Find compiled ABI at: `hardhat/artifacts/contracts/ContentRoyalty.sol/ContentRoyalty.json`
2. Copy the `abi` array
3. Update `frontend/src/services/contentRoyaltyService.js` with the full ABI:

```javascript
const CONTRACT_ABI = [
  // Paste the full ABI here
]
```

## Testing the Contract

### 1. Local Testing with Hardhat
```bash
cd hardhat

# Run tests
npx hardhat test

# Start local network
npx hardhat node
```

### 2. Test Transactions on Sepolia
Use the frontend application:
1. Connect wallet to Sepolia testnet
2. Get Sepolia ETH from faucet: https://sepoliafaucet.com/
3. Try listing content in the app
4. Try purchasing a license
5. Check transaction on etherscan: https://sepolia.etherscan.io/

## Smart Contract Features

### 1. List Content
```javascript
listContent(title, contentHash, price, royaltyPercentage)
```
- Creates a new licensable content NFT
- Sets base price and royalty percentage
- Emits `ContentListed` event

### 2. License Content (Purchase)
```javascript
licenseContent(contentId, licenseType)
```
- Purchases a license for content
- Automatically distributes royalties
- Calculates platform fee and creator earnings

### 3. Add Royalty Recipients
```javascript
addRoyaltyRecipients(contentId, recipients, percentages)
```
- Configure multiple royalty recipients
- Useful for split ownership or team payments

### 4. Withdraw Earnings
```javascript
withdraw()
```
- Withdraw pending ETH earnings
- Uses reentrancy guard for security

## Debugging Common Issues

### Issue: "Contract not found"
**Solution:** Ensure contract address in `contractConfig.js` matches deployed address

### Issue: "Insufficient gas"
**Solution:** Estimate gas with `estimateGas()` method before transaction

### Issue: "Network mismatch"
**Solution:** Ensure wallet is connected to same network as contract

### Issue: "Transaction reverted"
**Solutions:**
1. Check royalty percentages don't exceed 100%
2. Ensure sufficient ETH for gas + contract interaction
3. Check contract balance for withdrawals

## Production Deployment (Mainnet)

⚠️ **BEFORE MAINNET DEPLOYMENT:**
1. ✅ Test thoroughly on Sepolia
2. ✅ Get contract audited
3. ✅ Verify all security features
4. ✅ Have emergency pause mechanism ready
5. ✅ Set correct platform fee percentage

```bash
# Deploy to mainnet
npx hardhat run scripts/deploy.js --network mainnet

# Verify on Etherscan:
# 1. Go to https://etherscan.io/
# 2. Search for contract address
# 3. Click "Verify & Publish" on Contract tab
# 4. Use Hardhat as compiler with exact solidity version
```

## Royalty Calculation Example

**Scenario:** Buyer purchases content for 1.0 ETH with 10% royalty

```
Purchase Price: 1.0 ETH
├─ Creator Earnings: 0.85 ETH (85%)
├─ Creator Royalty: 0.10 ETH (10%)
└─ Platform Fee: 0.05 ETH (5%)
```

**Payment Distribution:**
- Creator gets: 0.85 ETH immediately
- Royalty recipient: 0.10 ETH
- Platform owner: 0.05 ETH

## Monitoring & Analytics

### Track Transactions
```bash
# View event logs
curl https://api.etherscan.io/api?module=logs&action=getLogs&address=YOUR_CONTRACT_ADDRESS&apikey=YOUR_KEY
```

### Monitor Earnings
- Dashboard shows pending withdrawal amount
- Check contract balance: `getPendingWithdrawal(creatorAddress)`
- Track sales with `ContentLicensed` events

## Security Considerations

1. **ReentrancyGuard:** Protects against reentrancy attacks
2. **Ownership:** Only owner can pause/set fees
3. **Price Validation:** Prices must be > 0
4. **Royalty Caps:** Max 50% royalty to prevent errors

## Support & Resources

- **Solidity Docs:** https://docs.soliditylang.org/
- **OpenZeppelin:** https://docs.openzeppelin.com/contracts/4.x/
- **Hardhat:** https://hardhat.org/docs
- **Ethers.js:** https://docs.ethers.org/

## Next Steps

1. ✅ Deploy contract to Sepolia
2. ✅ Update frontend configuration
3. ✅ Test buying/selling flow
4. ✅ Monitor transaction costs
5. ✅ Plan mainnet deployment
