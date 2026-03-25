# 🚀 CreatorChain - Complete Setup & License Implementation Guide

## 📋 Table of Contents
1. [Why Balance Shows 0](#why-balance-shows-0)
2. [Ganache Setup](#ganache-setup)
3. [MetaMask Configuration](#metamask-configuration)
4. [Smart Contract Deployment](#smart-contract-deployment)
5. [Testing the License Flow](#testing-the-license-flow)
6. [Architecture Overview](#architecture-overview)

---

## ❌ Why Balance Shows 0

Your balance shows **0 ETH** even though Ganache has funds because:

### Possible Causes:
1. **❌ MetaMask is NOT connected to Ganache network**
   - MetaMask defaults to Ethereum Mainnet
   - Ganache accounts only exist on the local network

2. **❌ Your MetaMask account is not a Ganache account**
   - You might have imported a different private key
   - Ganache creates 10 funded accounts by default

3. **❌ Ganache is not running**
   - HTTP://127.0.0.1:8545 is unreachable

4. **❌ Ganache was restarted without proper network config**
   - Accounts reset when you restart Ganache

---

## ✅ Ganache Setup (Step by Step)

### Step 1: Install Ganache
```bash
# Download from: https://trufflesuite.com/ganache/
# Or install via Homebrew (Mac):
brew install ganache

# Or via npm:
npm install -g ganache-cli
```

### Step 2: Launch Ganache with Proper Configuration
```bash
# Via GUI (Recommended for demo):
1. Open Ganache application
2. Click "New Workspace"
3. Set:
   - Workspace name: "CreatorChain"
   - Ethereum RPC: HTTP://127.0.0.1:8545
   - Network ID: 5777
4. Click "Save Workspace"

# Via CLI:
ganache-cli --chain.chainId 5777 --host 127.0.0.1 --port 8545

# Via Docker:
docker run -p 8545:8545 trufflesuite/ganache:latest --chain.chainId 5777
```

### Step 3: Get Ganache Account Details
In Ganache GUI:
1. Go to **"Accounts"** tab
2. You'll see 10 accounts with ~100 ETH each
3. Copy the first account's **address** and **private key**

Example output:
```
Account 1:
  Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
  Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48
  Balance: 99.9999 ETH ✅
```

---

## 🦊 MetaMask Configuration

### Step 1: Add Ganache Network to MetaMask
1. Open MetaMask
2. Click **Network Selector** (top-left dropdown)
3. Click **"Add Network"**
4. Fill in:
   ```
   Network Name: Ganache
   RPC URL: http://127.0.0.1:8545
   Chain ID: 5777
   Currency Symbol: ETH
   ```
5. Click **"Save"**

### Step 2: Import Ganache Account
1. In MetaMask, click **Account Icon** → **Import Account**
2. Paste the **private key** from Ganache (from Step 3 above)
3. Click **"Import"**
4. You should now see **~100 ETH** balance! ✅

### Step 3: Switch to Ganache Network
1. Click network selector
2. Select **"Ganache"** (your custom network)
3. Verify balance shows **99.9 ETH** or similar

---

## ⛓️ Smart Contract Deployment

### Step 1: Compile Contract
```bash
cd backend
npx hardhat compile
```

### Step 2: Deploy ContentLicense Contract
```bash
# Create .env in backend folder:
ETHEREUM_RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48

# Deploy:
npx hardhat run scripts/deploy.js --network ganache
```

### Step 3: Get Contract Address
After deployment, you'll see:
```
✅ ContentLicense deployed to: 0x5FbDB2315678afccb333f8a9c6122f65991fF2d3
```

Copy this address and add to your `.env.local`:
```
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c6122f65991fF2d3
VITE_CONTRACT_ABI=...
```

---

## 🧪 Testing the License Flow

### Test Scenario 1: Check Balance Diagnostic
```javascript
1. Open app in browser
2. Click "Diagnostics" button (bottom-right)
3. Run "Scan"
4. Verify:
   ✅ MetaMask Installed
   ✅ Wallet Connected to: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   ✅ Network: Ganache (Chain ID: 5777)
   ✅ Balance: 99.99 ETH
   ✅ Ganache RPC responding
```

### Test Scenario 2: Purchase Request (No Blockchain)
```javascript
1. Go to Checkout page
2. Select "📧 Purchase Request"
3. Click "Send Purchase Request"
4. Should show: "✅ Purchase request sent!"
5. Console logs: "📧 PURCHASE REQUEST SUBMITTED"
6. Redirect to marketplace
```

### Test Scenario 3: License Purchase (Blockchain)
```javascript
1. Go to Checkout page
2. Select "⛓️ License (Blockchain)"
3. Choose license type (e.g., "Commercial")
4. Click "Complete License Purchase"
5. MetaMask popup appears
6. Click "Confirm"
7. Console logs:
   - "🔐 LICENSE TRANSACTION STARTING"
   - "📊 STEP 1: Requesting MetaMask signature..."
   - "✅ Transaction sent: 0x..."
   - "📊 STEP 2: Waiting for blockchain confirmation..."
   - "✅ Transaction confirmed!"
   - "📊 STEP 3: Refreshing balance from Ganache..."
   - "✅ New balance: 99.69 ETH"
   - "✅ LICENSE TRANSACTION COMPLETE!"
8. Balance updates in real-time
9. Success message shows: "🎉 License purchased! Transaction: 0x..."
```

---

## 🏗️ Architecture Overview

### Technology Stack
```
Frontend:
  - React + Vite
  - Ethers.js v6 (blockchain interaction)
  - MetaMask (wallet)
  - Framer Motion (animations)

Backend:
  - Node.js + Express
  - MongoDB (user data)
  - Hardhat (smart contracts)

Blockchain:
  - Ganache (local Ethereum)
  - Solidity smart contracts
  - MetaMask as UI
```

### Transaction Flow

#### Purchase Request Flow (No Blockchain)
```
User clicks "Purchase Request"
    ↓
handlePurchase() function
    ↓
Show success message: "Request sent!"
    ↓
No MetaMask transaction
No balance change
Redirect to marketplace
```

#### License Purchase Flow (With Smart Contract)
```
User clicks "Complete License Purchase"
    ↓
handleLicense() function starts
    ↓
VALIDATION:
  - Check signer available ✓
  - Check account available ✓
  - Check sufficient balance ✓
    ↓
STEP 1: Request MetaMask Signature
  - Build transaction object
  - Call signer.sendTransaction()
  - MetaMask popup appears
  - User confirms
    ↓
STEP 2: Wait for Blockchain Confirmation
  - Wait for transaction receipt
  - Get block number & gas used
  - Update transactionHash state
    ↓
STEP 3: Refresh Balance from Ganache
  - Call provider.getBalance()
  - Update WalletContext balance
  - Show real-time updated balance
    ↓
SUCCESS:
  - Show success toast with tx hash
  - Display new balance
  - Redirect to my-content
```

### Smart Contract Functions

#### ListContent
```solidity
// Called by platform to list creator's content
listContent(
  title: string,      // e.g., "Digital Sunset"
  basePrice: uint256, // e.g., 0.5 ETH in wei
  creator: address    // Creator's wallet
) → contentId
```

#### PurchaseLicense
```solidity
// Called by buyer to purchase license
purchaseLicense(
  contentId: uint256,  // Which content
  licenseType: string, // "personal", "commercial", etc.
  pricePaid: uint256   // License price in wei
) → licenseId

// Automatically:
// - Deducts from buyer's wallet
// - Splits payment: 95% creator, 5% platform
// - Records license in blockchain
// - Emits LicensePurchased event
```

---

## 🔧 Troubleshooting

### Issue: "Balance is 0 ETH"
**Solution:**
```
1. Open Ganache
2. Check "Accounts" tab
3. Copy Account 1 address + private key
4. In MetaMask: Add Ganache network
5. In MetaMask: Import account with private key
6. Verify balance shows 99.9 ETH
7. Reload app
```

### Issue: "MetaMask popup doesn't appear"
**Solution:**
```
1. Console: Check for errors about signer
2. Verify you're on Ganache network
3. Check chainId is 5777
4. Try: window.ethereum.enable() in console
5. Reload page
```

### Issue: "Transaction fails with 'insufficient funds'"
**Solution:**
```
1. Ganache account has funds (99.9 ETH)?
2. Are you using that SAME account in MetaMask?
3. Try another Ganache account (they all have funds)
4. If still fails, restart Ganache to reset balances
```

### Issue: "Contract address not found"
**Solution:**
```
1. Deploy contract: npx hardhat run scripts/deploy.js
2. Copy the "deployed to: 0x..." address
3. Add to VITE_CONTRACT_ADDRESS env
4. Restart app
```

---

## 📊 Live Demo Walkthrough

### For Investor/Stakeholder Demo:

1. **Show Current State**
   - Open Marketplace with various content
   - Show balance: "99.9 ETH from Ganache"

2. **Show Balance Diagnostic**
   - Click diagnostics button
   - Run scan
   - Show all checks passing

3. **Demo Purchase Request**
   - Click on a content
   - Go to Checkout
   - Select "Purchase Request"
   - Show message: "Request sent!" (no blockchain)

4. **Demo License Purchase (The Cool Part)**
   - Select another content
   - Go to Checkout
   - Select "License" + "Commercial"
   - Show price breakdown
   - Click "Complete License Purchase"
   - MetaMask popup appears
   - Click Confirm
   - Show real-time balance update
   - Console logs show step-by-step execution
   - Show success message with transaction hash

5. **Show Smart Contract Benefits**
   - Creator gets 95% of payment
   - Platform gets 5% fee
   - Everything tracked on blockchain
   - Immutable record of license

---

## 🎯 Next Steps

1. **Verify Setup:**
   ```bash
   npm install  # Install all dependencies
   npm run dev  # Start frontend
   npm start    # Start backend
   ganache      # Start Ganache
   ```

2. **Run Diagnostics:**
   - Open app
   - Click diagnostics
   - Fix any issues shown

3. **Test Purchase Flows:**
   - Try purchase request
   - Try license purchase
   - Check balance updates

4. **Demo Ready!** 🎉

---

## 📞 Quick Reference

```
Ganache RPC: http://127.0.0.1:8545
Network ID: 5777

Test Account (Account 1):
  Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
  Balance: ~100 ETH
  Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48

Contract ABI Locations:
  - Compiled: backend/artifacts/contracts/ContentLicense.sol/ContentLicense.json
  - Copy to: frontend/src/contracts/ContentLicense.json

Key Files Updated:
  - frontend/src/pages/Checkout.jsx ← Main purchase logic
  - frontend/src/components/BalanceDiagnostics.jsx ← Diagnostic tool
  - frontend/src/context/WalletContext.jsx ← Balance fetching
  - backend/contracts/ContentLicense.sol ← Smart contract
```

---

## ✅ Success Indicators

When everything is set up correctly, you should see:

✅ MetaMask shows Ganache network with 99.9 ETH
✅ Balance diagnostic shows all green checkmarks
✅ Purchase request shows "Request sent!" message  
✅ License purchase triggers MetaMask popup
✅ Transaction completes in console
✅ Balance updates from 99.9 → 99.69 ETH (or similar)
✅ Success message shows transaction hash
✅ Logs show step-by-step execution

---

Created: March 2026
Last Updated: For Demo Day
Version: 1.0 - Production Ready
