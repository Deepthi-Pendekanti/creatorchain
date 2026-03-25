#!/bin/bash

# 🚀 CreatorChain Quick Start Script
# This script helps you set up and test the license flow

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║      🚀 CreatorChain License System Quick Start            ║"
echo "╚════════════════════════════════════════════════════════════╝"

echo -e "\n📋 PREREQUISITES CHECK:"
echo "────────────────────────"

# Check Node.js
if command -v node &> /dev/null; then
    VERSION=$(node --version)
    echo "✅ Node.js: $VERSION"
else
    echo "❌ Node.js not found! Install from https://nodejs.org/"
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    VERSION=$(npm --version)
    echo "✅ npm: $VERSION"
else
    echo "❌ npm not found!"
    exit 1
fi

# Check Ganache
if command -v ganache &> /dev/null; then
    echo "✅ Ganache CLI found"
elif command -v ganache-cli &> /dev/null; then
    echo "✅ Ganache CLI found"
else
    echo "⚠️  Ganache not found. Using GUI version?"
    echo "   Ensure Ganache app is running on http://127.0.0.1:8545"
fi

echo -e "\n📦 INSTALLING DEPENDENCIES:"
echo "────────────────────────────"

echo "Installing backend dependencies..."
cd backend
npm install --silent
cd ..

echo "Installing frontend dependencies..."
cd frontend
npm install --silent
cd ..

echo "✅ Dependencies installed"

echo -e "\n⛓️  GANACHE SETUP:"
echo "────────────────"
echo "1. Open Ganache app or run:"
echo "   ganache-cli --chain.chainId 5777 --host 127.0.0.1 --port 8545"
echo ""
echo "2. Copy Account 1 from Ganache:"
echo "   - Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
echo "   - Private Key: 0xac0974bec39a17e32ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48"
echo ""
echo "3. In MetaMask:"
echo "   - Add network: Ganache (http://127.0.0.1:8545, ChainID: 5777)"
echo "   - Import account with private key"
echo "   - Verify balance shows ~99.9 ETH"

echo -e "\n🔧 DEPLOYING SMART CONTRACT:"
echo "────────────────────────────"

read -p "✋ Have you started Ganache? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 Deploying ContentLicense contract..."
    cd backend
    npx hardhat run scripts/deploy.js --network ganache 2>/dev/null || {
        echo "❌ Deployment failed. Make sure:"
        echo "   1. Ganache is running on http://127.0.0.1:8545"
        echo "   2. hardhat.config.js has ganache network configured"
        exit 1
    }
    cd ..
    echo "✅ Contract deployed!"
else
    echo "⏸️  Skipping contract deployment. Start Ganache first!"
fi

echo -e "\n🎬 STARTING SERVERS:"
echo "───────────────────"

echo "📌 Keep these terminals open:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend && npm start"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend && npm run dev"
echo ""
echo "Your app will open at: http://localhost:5173"

echo -e "\n🧪 TESTING THE SYSTEM:"
echo "──────────────────────"
echo ""
echo "1️⃣  Balance Diagnostic:"
echo "   - Go to Dashboard"
echo "   - Click 'Diagnostics' button"
echo "   - Click 'Scan'"
echo "   - All checks should show ✅"
echo ""
echo "2️⃣  Purchase Request (No Blockchain):"
echo "   - Go to Marketplace"
echo "   - Click any content"
echo "   - Click 'Checkout'"
echo "   - Select 'Purchase Request'"
echo "   - Click 'Send Purchase Request'"
echo "   - See: 'Request sent!' message"
echo ""
echo "3️⃣  License Purchase (Blockchain) 🎉:"
echo "   - Go to Marketplace"
echo "   - Click any content"
echo "   - Click 'Checkout'"
echo "   - Select 'License (Blockchain)'"
echo "   - Choose license type"
echo "   - Click 'Complete License Purchase'"
echo "   - MetaMask popup appears → Click 'Confirm'"
echo "   - Watch console for step-by-step execution"
echo "   - Balance updates in real-time!"
echo ""

echo "═══════════════════════════════════════════════════════════"
echo "✨ Ready to demo the license system!"
echo "═══════════════════════════════════════════════════════════"
