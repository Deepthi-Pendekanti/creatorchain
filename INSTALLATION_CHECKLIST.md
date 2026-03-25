# ✅ CreatorChain Installation Checklist

Use this checklist to ensure everything is set up correctly before the demo.

## 🖥️ System Requirements

- [ ] Node.js v18+ installed (`node --version`)
- [ ] npm v9+ installed (`npm --version`)
- [ ] Git installed (`git --version`)
- [ ] 2GB free disk space
- [ ] Internet connection (for npm packages)
- [ ] Administrator access (for Ganache/MetaMask on some systems)

## 📦 Dependencies Installation

- [ ] `cd backend && npm install` completed without errors
- [ ] `cd.. && cd frontend && npm install` completed without errors
- [ ] No `npm ERR!` messages in output
- [ ] Run `npm list @nomicfoundation/hardhat-toolbox` in backend - should exist
- [ ] Run `npm list ethers` in backend and frontend - should be v6+

## 🔗 Ganache Setup

- [ ] **Ganache app downloaded** from https://trufflesuite.com/ganache/
- [ ] **Ganache app running** on http://127.0.0.1:8545
- [ ] **Ganache showing 10 accounts** in "Accounts" tab
- [ ] **First account has ~100 ETH** balance
- [ ] **Network ID is 5777** (shown in settings)
- [ ] **Copy Account 1 details:**
  - Address: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
  - Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48`

## 🦊 MetaMask Setup

### Network Configuration
- [ ] **MetaMask installed** (Chrome/Firefox extension)
- [ ] **Ganache network added:**
  - Network name: `Ganache`
  - RPC URL: `http://127.0.0.1:8545`
  - Chain ID: `5777`
  - Currency: `ETH`
- [ ] **Network shows as "Ganache"** in dropdown
- [ ] **Not on Mainnet** (danger! verify before clicking anything)

### Account Import
- [ ] **Account imported** from Ganache private key
- [ ] **Balance shows ~99.9 ETH** in MetaMask
- [ ] **Account address matches** Ganache Account 1
- [ ] **Only one account imported** (to avoid confusion)

## 📝 Project Files

### Backend Setup
- [ ] `backend/.env` exists with:
  ```
  ETHEREUM_RPC_URL=http://127.0.0.1:8545
  PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48
  ```
- [ ] `backend/hardhat.config.js` exists
- [ ] `backend/contracts/ContentLicense.sol` exists (~250 lines)
- [ ] `backend/scripts/deploy.js` exists
- [ ] `.env` file is NOT in git (check `.gitignore`)

### Frontend Setup
- [ ] `frontend/.env.local` created with:
  ```
  VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c6122f65991fF2d3
  ```
- [ ] `frontend/src/components/BalanceDiagnostics.jsx` exists
- [ ] `frontend/src/pages/Checkout.jsx` updated (has License logic)
- [ ] `frontend/src/pages/Dashboard.jsx` imports BalanceDiagnostics

## ⛓️ Smart Contract Deployment

- [ ] **Deployment command successful:**
  ```
  cd backend
  npx hardhat run scripts/deploy.js --network ganache
  ```
- [ ] **Contract address displayed** (e.g., `0x5FbDB2315678afccb333...`)
- [ ] **No compilation errors**
- [ ] **Constructor output shows:**
  - ✅ Connected to Ganache
  - 📦 Deploying from: 0xf39Fd6e...
  - 💰 Account balance: 99.99+ ETH
  - ✅ ContentLicense deployed to: 0x5FbDB2...
- [ ] **Contract address saved** to `VITE_CONTRACT_ADDRESS` in frontend `/.env.local`

## 🚀 Server Startup

### Backend
- [ ] Backend starts without errors:
  ```
  cd backend
  npm start
  ```
- [ ] Console shows:
  ```
  ✅ Server running on http://localhost:3000
  ✅ MongoDB connected
  ✅ Express listening
  ```
- [ ] Can access http://localhost:3000/health (returns OK)
- [ ] No "EADDRINUSE" errors (port 3000 is free)

### Frontend
- [ ] Frontend starts without errors:
  ```
  cd frontend
  npm run dev
  ```
- [ ] Console shows:
  ```
  ✅ Vite dev server running at
  Local: http://localhost:5173
  ```
- [ ] Browser opens automatically to http://localhost:5173
- [ ] No "EADDRINUSE" errors (port 5173 is free)

## 🌐 Application Load

- [ ] App loads without blank page
- [ ] **No red error banners** on page
- [ ] MetaMask extension shows in browser
- [ ] Can click MetaMask icon
- [ ] Can see account address in MetaMask
- [ ] App doesn't show "Please connect wallet" error

## 🧪 Diagnostics Test

- [ ] **Go to Dashboard** page
- [ ] **Find Diagnostics button** (bottom-right corner)
- [ ] **Click "Scan"** button
- [ ] All checks show ✅:
  ```
  ✅ MetaMask Installed
  ✅ Wallet Connected: 0xf39Fd6...
  ✅ Network: Ganache (5777)
  ✅ Balance: 99.9+ ETH
  ✅ Ganache RPC responding
  ```

If any check shows ❌, **FIX IT BEFORE CONTINUING!**

## 🧪 Functionality Tests

### Test 1: Purchase Request Flow
- [ ] Go to **Marketplace**
- [ ] Click any content card
- [ ] Click **Checkout** button
- [ ] Select **"📧 Purchase Request"** option
- [ ] Click **"Send Purchase Request"**
- [ ] See success message: ✅
- [ ] No MetaMask popup appears: ✅
- [ ] Balance unchanged: ✅
- [ ] Redirects to Marketplace: ✅

### Test 2: License Purchase Flow
- [ ] Go to **Marketplace**
- [ ] Click any content card
- [ ] Click **Checkout** button
- [ ] Select **"⛓️ License (Blockchain)"** option
- [ ] Choose license type (e.g., "Commercial")
- [ ] Verify price shows (e.g., 0.7 ETH): ✅
- [ ] Click **"Complete License Purchase"**
- [ ] **MetaMask popup appears**: ✅
- [ ] Can see transaction details in popup
- [ ] Click **"Confirm"** button
- [ ] See console logs of transaction process: ✅
- [ ] Balance updates (99.9 → 99.2 ETH): ✅
- [ ] See green success message: ✅
- [ ] Success shows transaction hash: ✅

## 📊 Console Output Verification

Open browser console (F12) and verify during license purchase:

- [ ] `🔐 LICENSE TRANSACTION STARTING` appears
- [ ] `📊 STEP 1: Requesting MetaMask signature...` appears
- [ ] `✅ Transaction sent: 0x...` appears
- [ ] `📊 STEP 2: Waiting for blockchain confirmation...` appears
- [ ] `✅ Transaction confirmed!` appears
- [ ] `📊 STEP 3: Refreshing balance from Ganache...` appears
- [ ] `✅ LICENSE TRANSACTION COMPLETE!` appears
- [ ] No `❌` error messages

## 🎬 Demo Readiness

- [ ] App fully loaded and responsive
- [ ] No console errors (red text)
- [ ] Balance diagnostic all ✅
- [ ] Purchase request test passed
- [ ] License purchase test passed
- [ ] MetaMask integration working
- [ ] Transaction visible in Ganache
- [ ] Console logs showing steps
- [ ] Ready to show investors! 🎉

## 📋 Demo Day Checklist

**30 minutes before demo:**

- [ ] Ganache running and showing 99.9 ETH
- [ ] MetaMask open and on Ganache network
- [ ] Backend running (`npm start` works)
- [ ] Frontend running (`npm run dev` works)
- [ ] App running at http://localhost:5173
- [ ] Diagnostics showing all ✅
- [ ] Test purchase request (works)
- [ ] Test license purchase (works)
- [ ] Console visible (F12) to show logs
- [ ] Browser zoomed to readable size (125%)
- [ ] Presentation ready with script

**During demo:**
- [ ] Slow down and explain each step
- [ ] Show MetaMask popup (impressive!)
- [ ] Pause to let audience see balance update
- [ ] Point to console logs (proves blockchain)
- [ ] Answer questions clearly

---

## 🆘 Quick Fixes

| Problem | Solution |
|---------|----------|
| Balance is 0 | See Ganache setup section - import private key |
| App won't load | Check ports 3000 & 5173 are free, restart servers |
| MetaMask popup won't appear | Switch to Ganache network, reload page |
| Transaction fails | Check balance is 99.9 ETH, restart Ganache |
| Diagnostics show ❌ | Click each failed check message for fix instructions |

---

## ✨ Success Indicators

You're ready for demo when you see:

1. ✅ Diagnostics all green
2. ✅ Purchase request shows message
3. ✅ License purchase triggers MetaMask
4. ✅ Balance updates in real-time
5. ✅ Console shows transaction steps
6. ✅ No error messages anywhere
7. ✅ Everything responds quickly

**READY TO DEMO!** 🚀

---

**Last Updated:** March 2026
**Version:** 1.0 - Production Ready
**Estimated Setup Time:** 15-30 minutes
