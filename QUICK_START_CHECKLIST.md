# ✅ CreatorChain Smart Contract - Quick Start Checklist

## Phase 1: Environment Setup

- [ ] **Install Node.js dependencies**
  ```bash
  cd creatorchain
  npm install
  ```

- [ ] **Create .env file for Hardhat**
  ```bash
  # Create hardhat/.env or root .env
  PRIVATE_KEY=your_private_key_without_0x
  SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
  ETHERSCAN_API_KEY=your_etherscan_api_key
  ```

- [ ] **Get Infura/Alchemy API key**
  - Visit https://infura.io or https://www.alchemy.com
  - Create free account
  - Generate Sepolia RPC URL

- [ ] **Get private key from MetaMask**
  - Settings → Account Details → Export Private Key
  - Copy and paste into .env (without 0x prefix)

## Phase 2: Smart Contract Deployment

- [ ] **Install Hardhat dependencies**
  ```bash
  npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @openzeppelin/contracts ethers dotenv
  ```

- [ ] **Ensure contract file exists**
  - Verify: `contracts/ContentRoyalty.sol` is in place
  - Check: Contract compiles without errors

- [ ] **Deploy to Sepolia testnet**
  ```bash
  npx hardhat run hardhat-scripts/deploy.js --network sepolia
  ```

- [ ] **Copy deployed contract address**
  - Save the output: `✅ ContentRoyalty deployed to: 0x...`
  - Will need this in next steps

- [ ] **Verify deployment** (optional)
  - Visit: https://sepolia.etherscan.io/
  - Search for contract address
  - Confirm you see ContentRoyalty contract

## Phase 3: Frontend Configuration

- [ ] **Update contract config**
  - File: `frontend/src/config/contractConfig.js`
  - Find: `SEPOLIA: { contractAddress: ... }`
  - Replace with your deployed address

- [ ] **Verify contract ABI**
  - Find ABI at: `hardhat/artifacts/contracts/ContentRoyalty.sol/ContentRoyalty.json`
  - Copy the full `abi` array
  - Update in: `frontend/src/services/contentRoyaltyService.js`
  - Replace: `const CONTRACT_ABI = [ ... ]`

- [ ] **Check service exports**
  - File: `frontend/src/services/index.js`
  - Verify: `ContentRoyaltyService` is exported

## Phase 4: Backend & Frontend Setup

- [ ] **Start Backend**
  ```bash
  cd backend
  npm install
  npm start
  # Should show: "✅ Server running on port 5001"
  ```

- [ ] **Start Frontend** (new terminal)
  ```bash
  cd frontend
  npm install
  npm run dev
  # Should show: "➜  Local: http://localhost:3000"
  ```

- [ ] **Verify connectivity**
  - Open http://localhost:3000 in browser
  - Should see CreatorChain homepage
  - Check browser console for errors

## Phase 5: Wallet Setup

- [ ] **Install MetaMask**
  - Download: https://metamask.io/
  - Create account or import existing

- [ ] **Switch to Sepolia testnet**
  - Network selector → Show test networks
  - Select: Sepolia

- [ ] **Get test ETH**
  - Visit: https://sepoliafaucet.com/
  - Connect wallet
  - Claim 1-2 Sepolia ETH
  - Wait 30-60 seconds for confirmation

- [ ] **Verify wallet balance**
  - MetaMask shows Sepolia network
  - Balance shows 1+ ETH

- [ ] **Connect wallet to app**
  - Click "Connect Wallet" button on site
  - Approve in MetaMask
  - See account address displayed

## Phase 6: Test the Flow

- [ ] **Create test content** (backend/mock data)
  - Marketplace should show 6+ cards
  - Each card is clickable

- [ ] **Click on marketplace item**
  - Should navigate to detail page
  - Shows image, title, creator
  - Shows "Connected wallet" banner

- [ ] **Select license type**
  - Choose one of 4 options:
    - Personal
    - Commercial
    - Exclusive
    - Subscription

- [ ] **View payment breakdown**
  - Click "Payment Breakdown" button
  - Should show:
    - Creator Earnings (85%)
    - Creator Royalty (10%)
    - Platform Fee (5%)
    - Total Payment

- [ ] **Purchase license**
  - Click "Purchase for X ETH" button
  - MetaMask popup appears
  - Review amounts
  - Click "Confirm"
  - Wait for confirmation

- [ ] **Check transaction**
  - Wait 30 seconds
  - Should see success notification
  - Check https://sepolia.etherscan.io/ (optional)

- [ ] **View earnings**
  - Navigate to Dashboard
  - Should show recent purchase earnings
  - Shows "Withdraw" button

## Phase 7: Monitoring & Debugging

- [ ] **Check browser console**
  - Right click → Inspect → Console tab
  - Should see no red errors
  - Green logs showing contract calls

- [ ] **Check wallet transactions**
  - MetaMask → Activity tab
  - Should see transaction marked as "Safe"

- [ ] **Check backend logs**
  - Terminal running backend
  - Should show API requests and responses

- [ ] **Verify contract on chain**
  - Go to: https://sepolia.etherscan.io/
  - Search for contract address
  - Vision should see:
    - Contract name: ContentRoyalty
    - Functions visible
    - Recent transactions

## Phase 8: Common Issues & Fixes

### ❌ "Contract not found"
- [ ] Verify address in contractConfig.js matches deployed address
- [ ] Check Etherscan to confirm contract exists
- [ ] Rebuild frontend: `npm run build && npm run dev`

### ❌ "Network mismatch"  
- [ ] Switch MetaMask to Sepolia
- [ ] Check browser shows "Sepolia Testnet" in wallet banner
- [ ] Refresh page with F5

### ❌ "Insufficient balance"
- [ ] Get more test ETH from faucet
- [ ] Wait for confirmation (1-2 minutes)
- [ ] Refresh wallet balance

### ❌ "Transaction reverted"
- [ ] Check royalty is between 1-50%
- [ ] Verify price is > 0.001 ETH
- [ ] Check gas limit is sufficient
- [ ] See IMPLEMENTATION_GUIDE.md for details

### ❌ "MetaMask not connecting"
- [ ] Refresh browser: Ctrl+Shift+Delete → Clear cache
- [ ] Restart MetaMask browser extension
- [ ] Try different browser if issue persists

## Phase 9: Production Readiness Checklist

- [ ] All tests pass (Phase 1-8)
- [ ] Contract verified on Etherscan
- [ ] Environment variables are secure
- [ ] Documentation is reviewed
- [ ] Deployment script tested
- [ ] Rollback plan in place

### Before Mainnet Deployment:
- [ ] Smart contract is audited
- [ ] Testing done on Sepolia for 1+ week
- [ ] No known security issues
- [ ] Team agrees on parameters

## Phase 10: Optional - Layer 2 Deployment

For lower fees, you can deploy to Arbitrum:

- [ ] **Get Arbitrum RPC**
  ```bash
  # Already in hardhat.config.js
  https://arb1.arbitrum.io/rpc
  ```

- [ ] **Deploy to Arbitrum**
  ```bash
  npx hardhat run hardhat-scripts/deploy.js --network arbitrum
  ```

- [ ] **Update frontend configuration**
  - Add ARBITRUM contract address to contractConfig.js

- [ ] **Don't need testnet for Arbitrum**
  - Can use Sepolia ETH to bridge
  - Or get Arbitrum ETH directly

---

## 📋 Document Reference

- **For detailed setup:** See `SMART_CONTRACT_DEPLOYMENT.md`
- **For usage guidance:** See `IMPLEMENTATION_GUIDE.md`
- **For overview:** See `SMART_CONTRACT_SUMMARY.md`
- **For contract details:** See `contracts/ContentRoyalty.sol`

---

## 🎯 Success Criteria

You've successfully completed setup when:

✅ Smart contract deployed to Sepolia (0x... address)
✅ Frontend configured with contract address
✅ Wallet connected to Sepolia network
✅ Can see content in marketplace
✅ Can purchase license via smart contract
✅ Earnings visible in dashboard
✅ No errors in browser console
✅ Transactions confirm on Etherscan

---

## ⏱️ Estimated Time

- Setup: 15-20 minutes
- Deployment: 5-10 minutes
- Configuration: 5 minutes
- Testing: 10-15 minutes
- **Total: 40-60 minutes**

---

## 🚀 Next Actions

1. Start with "Phase 1: Environment Setup"
2. Work through phases sequentially
3. Check off each item as completed
4. Document any issues for debugging
5. Celebrate successful contract deployment! 🎉

---

**Ready to deploy? Let's go! 🚀**

For help: Check the relevant documentation file or see IMPLEMENTATION_GUIDE.md for detailed troubleshooting.
