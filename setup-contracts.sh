#!/bin/bash

# Setup script for CreatorChain Smart Contract Deployment
# This script helps you set up the necessary environment for deploying the smart contracts

echo "🚀 CreatorChain Smart Contract Setup"
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"

# Check if Hardhat is installed globally (optional)
if command -v hardhat &> /dev/null; then
    echo "✅ Hardhat is installed globally"
else
    echo "⚠️  Hardhat is not installed globally (will use local installation)"
fi

# Create hardhat directory if it doesn't exist
if [ ! -d "hardhat" ]; then
    echo "📁 Creating hardhat directory..."
    mkdir -p hardhat
    
    # Initialize Hardhat project
    cd hardhat
    npm init -y
    npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @openzeppelin/contracts ethers dotenv
    npx hardhat init --no-samples
    
    cd ..
else
    echo "✅ Hardhat directory already exists"
fi

# Create .env file for contract deployment
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cat > .env << 'EOF'
# Smart Contract Deployment Variables
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
ETHERSCAN_API_KEY=your_etherscan_api_key_here
EOF
    echo "⚠️  Please edit .env with your credentials"
else
    echo "✅ .env file already exists"
fi

# Check if contract file exists
if [ ! -f "contracts/ContentRoyalty.sol" ]; then
    echo "📝 Creating contracts directory..."
    mkdir -p contracts
    echo "⚠️  Copy ContentRoyalty.sol to contracts/ directory"
else
    echo "✅ ContentRoyalty.sol found"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Edit .env with your private key and RPC URLs"
echo "2. Copy ContentRoyalty.sol to contracts/ directory"
echo "3. Run deployment:"
echo "   npx hardhat run scripts/deploy.js --network sepolia"
echo ""
echo "📚 Resources:"
echo "- Get Sepolia ETH: https://sepoliafaucet.com/"
echo "- Etherscan: https://sepolia.etherscan.io/"
echo "- Hardhat docs: https://hardhat.org/docs"
