const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying ContentRoyalty smart contract...");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH");

  // Compile contract
  console.log("📦 Compiling contract...");
  await hre.run("compile");

  // Deploy contract
  console.log("⏳ Deploying ContentRoyalty contract to network...");
  const ContentRoyalty = await ethers.getContractFactory("ContentRoyalty");
  const contract = await ContentRoyalty.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("✅ ContentRoyalty contract deployed!");
  console.log("📍 Contract Address:", contractAddress);

  // Log contract details
  const contractDetails = {
    contractAddress: contractAddress,
    network: hre.network.name,
    deploymentBlock: await ethers.provider.getBlockNumber(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
  };

  console.log("\n📋 Contract Details:");
  console.log("  Network:", contractDetails.network);
  console.log("  Deployment Block:", contractDetails.deploymentBlock);
  console.log("  Deployer:", contractDetails.deployer);

  // Save deployment config
  const fs = require("fs");
  const configPath = hre.network.name === "hardhat" 
    ? "deployment_local.json" 
    : `deployment_${hre.network.name}.json`;

  fs.writeFileSync(configPath, JSON.stringify(contractDetails, null, 2));
  console.log("\n💾 Deployment details saved to:", configPath);

  // Verify on Etherscan (if not local)
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n⏳ Waiting for block confirmations before verification...");
    await contract.deploymentTransaction().wait(6);
    
    console.log("🔍 Verifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("✅ Contract verified on Etherscan!");
    } catch (error) {
      if (error.message.includes("Already Verified")) {
        console.log("✅ Contract already verified on Etherscan!");
      } else {
        console.log("⚠️  Manual verification may be required:", error.message);
      }
    }
  }

  // Output next steps
  console.log("\n📝 Next Steps:");
  console.log("1. Update frontend/src/config/contractConfig.js with contract address:");
  console.log(`   contractAddress: '${contractAddress}',`);
  console.log("\n2. Run frontend: npm run dev");
  console.log("\n3. Get test ETH from faucet (if on testnet)");
  console.log("\n4. Test listing and licensing content in the app");

  return contractAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
