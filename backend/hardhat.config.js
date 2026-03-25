require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Ganache local development network
    ganache: {
      url: "http://127.0.0.1:17545",
      chainId: 5777,
      accounts: process.env.PRIVATE_KEY
        ? [process.env.PRIVATE_KEY]
        : [], // Uses Ganache's default account if no PRIVATE_KEY
      gas: "auto",
      gasPrice: "auto",
    },

    // Hardhat local development network (for testing)
    hardhat: {
      chainId: 31337,
    },

    // Optional: Ethereum Mainnet (for production)
    // mainnet: {
    //   url: process.env.MAINNET_RPC_URL,
    //   accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    // },
  },

  paths: {
    sources: "./contracts",
    tests: "./test",
    artifacts: "./artifacts",
  },

  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || "",
  },
};
