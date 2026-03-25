# Smart Contracts Documentation

## Contracts Overview

### 1. CreatorChainNFT.sol (ERC721)
An ERC721-based smart contract for minting NFTs with built-in royalty tracking.

**Key Features:**
- Mint NFTs with IPFS hash metadata
- Track creator information and royalty percentages
- Update royalties on secondary sales
- Burn NFTs when needed

**Main Functions:**
```solidity
- mint(to, uri, ipfsHash, royaltyPercentage): uint256
- updateRoyalty(tokenId, newPercentage): void
- getRoyaltyInfo(tokenId): (address, uint256)
- burn(tokenId): void
```

### 2. PaymentHandler.sol
Handles all payment logic including NFT sales, license purchases, and royalty distribution.

**Key Features:**
- List NFTs for sale
- Execute purchases with automatic royalty distribution
- License purchase functionality
- Pay-per-use model
- Withdraw creator earnings

**Main Functions:**
```solidity
- listNFT(tokenId, price): void
- cancelListing(tokenId): void
- buyNFT(tokenId): void (payable)
- buyLicense(creator, amount): void (payable)
- payPerUse(creator, amount): void (payable)
- withdrawEarnings(): void
- getEarnings(creator): (uint256, uint256, uint256)
```

## Deployment

### Prerequisites
- Node.js and npm
- Hardhat or Truffle
- Ethereum Sepolia testnet account
- Testnet ETH for gas fees

### Step 1: Setup Environment
```bash
cd contracts
npm install hardhat @openzeppelin/contracts
npx hardhat init
```

### Step 2: Deploy Contracts
```bash
# Configure networks in hardhat.config.js
# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia
```

### Step 3: Verify on Etherscan
```bash
npx hardhat verify --network sepolia CONTRACT_ADDRESS "constructorArgs"
```

## Integration with Backend

1. Update contract addresses in `.env`:
```env
CONTRACT_ADDRESS=0x...deployed_nft_contract
PAYMENT_CONTRACT_ADDRESS=0x...deployed_payment_contract
```

2. Create ABI files in backend for contract interaction
3. Use Ethers.js to call contract functions from backend

## Testing

```bash
# Unit tests
npx hardhat test

# Test on Sepolia
npx hardhat run scripts/test.js --network sepolia
```

## Security Considerations

- Reentrancy protection on payment functions
- Input validation on all public functions
- Royalty percentage bounds checking
- Owner-based access control for critical functions
- SafeERC721 transfers

## Events

### CreatorChainNFT Events
- `NFTMinted(tokenId, creator, ipfsHash, royalty)`
- `RoyaltyUpdated(tokenId, newPercentage)`

### PaymentHandler Events
- `ListingCreated(tokenId, seller, price)`
- `ListingCancelled(tokenId, seller)`
- `NFTPurchased(tokenId, buyer, seller, price)`
- `RoyaltyPaid(tokenId, creator, amount)`
- `EarningsWithdrawn(creator, amount)`

## Frontend Integration

```javascript
// Example: Minting NFT
const tx = await nftContract.mint(
  userAddress,
  ipfsUri,
  ipfsHash,
  royaltyPercentage
);

// Example: Buying NFT
const tx = await paymentContract.buyNFT(tokenId, {
  value: ethers.utils.parseEther(price.toString())
});
```

