/**
 * Smart Contract Configuration
 * Update CONTRACT_ADDRESS with your deployed contract address
 */

// Mainnet and Sepolia testnet configuration
export const CONTRACTS = {
  SEPOLIA: {
    chainId: 11155111,
    name: 'Sepolia Testnet',
    rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
    contractAddress: process.env.REACT_APP_CONTRACT_ADDRESS_SEPOLIA || '0x1234567890123456789012345678901234567890',
  },
  MAINNET: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
    contractAddress: process.env.REACT_APP_CONTRACT_ADDRESS_MAINNET || '0x0987654321098765432109876543210987654321',
  },
  ARBITRUM: {
    chainId: 42161,
    name: 'Arbitrum One',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    contractAddress: process.env.REACT_APP_CONTRACT_ADDRESS_ARBITRUM || '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
  },
}

// Default to Sepolia for development
export const DEFAULT_NETWORK = CONTRACTS.SEPOLIA

// License types available
export const LICENSE_TYPES = {
  PERSONAL: {
    value: 'personal',
    label: 'Personal Use',
    description: 'For personal, non-commercial use',
    royaltyMultiplier: 1,
  },
  COMMERCIAL: {
    value: 'commercial',
    label: 'Commercial',
    description: 'For commercial projects and resale',
    royaltyMultiplier: 1.5,
  },
  EXCLUSIVE: {
    value: 'exclusive',
    label: 'Exclusive',
    description: 'Exclusive rights (one licensee only)',
    royaltyMultiplier: 3,
  },
  SUBSCRIPTION: {
    value: 'subscription',
    label: 'Subscription',
    description: 'Recurring monthly access',
    royaltyMultiplier: 0.5,
  },
}

// Platform configuration
export const PLATFORM_CONFIG = {
  platformFeePercentage: 5, // 5% platform fee
  defaultRoyaltyPercentage: 10, // 10% creator royalty
  minPrice: 0.01, // Minimum price in ETH
  maxPrice: 1000, // Maximum price in ETH
}
