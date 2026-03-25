const { ethers } = require('hardhat')

async function main() {
  console.log('🚀 Starting ContentLicense contract deployment...')
  console.log('═══════════════════════════════════════════')

  try {
    // Check if Ganache is running
    const blockNumber = await ethers.provider.getBlockNumber()
    console.log(`✅ Connected to Ganache - Current block: ${blockNumber}`)

    // Get deployer account
    const [deployer] = await ethers.getSigners()
    console.log(`📦 Deploying from account: ${deployer.address}`)

    // Get balance
    const balance = await deployer.getBalance()
    const balanceEth = ethers.formatEther(balance)
    console.log(`💰 Account balance: ${balanceEth} ETH`)

    if (parseFloat(balanceEth) < 0.1) {
      throw new Error('⚠️ Insufficient balance for deployment!')
    }

    // Deploy ContentLicense
    console.log('\n📦 Deploying ContentLicense contract...')
    const ContentLicense = await ethers.getContractFactory('ContentLicense')
    const contentLicense = await ContentLicense.deploy()
    await contentLicense.waitForDeployment()

    const contractAddress = await contentLicense.getAddress()
    console.log(`✅ ContentLicense deployed to: ${contractAddress}`)

    // Verify contract
    console.log('\n📋 Contract Details:')
    console.log(`   Address: ${contractAddress}`)
    console.log(`   Owner: ${deployer.address}`)
    console.log(`   Network: Ganache (5777)`)
    console.log(`   Block deployed: ${blockNumber}`)

    // Test contract interaction
    console.log('\n🧪 Testing contract interaction...')

    // Get initial state
    const platformFee = await contentLicense.platformFeePercent()
    console.log(`   Platform fee: ${platformFee}%`)

    // Save contract info to file for frontend
    const fs = require('fs')
    const contractInfo = {
      address: contractAddress,
      network: 'ganache',
      chainId: 5777,
      deployedAt: new Date().toISOString(),
      deployer: deployer.address,
    }

    const infoPath = `${__dirname}/../ContractInfo.json`
    fs.writeFileSync(infoPath, JSON.stringify(contractInfo, null, 2))
    console.log(`\n📄 Contract info saved to: ${infoPath}`)

    console.log('\n═══════════════════════════════════════════')
    console.log('✅ Deployment successful!')
    console.log('\n📝 Next steps:')
    console.log(`1. Copy the contract address: ${contractAddress}`)
    console.log('2. Add to frontend .env.local:')
    console.log(`   VITE_CONTRACT_ADDRESS=${contractAddress}`)
    console.log('3. Restart your frontend dev server')
    console.log('4. Open app and test the license purchase flow')

    return contractAddress
  } catch (error) {
    console.error('❌ Deployment failed:')
    console.error(error.message)
    process.exit(1)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
