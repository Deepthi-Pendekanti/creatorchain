import { ethers } from 'ethers'

// Contract ABI - Replace with your actual contract ABI after deployment
const CONTRACT_ABI = [
  'function listContent(string memory _title, string memory _contentHash, uint256 _price, uint96 _royaltyPercentage) public',
  'function licenseContent(uint256 _contentId, string memory _licenseType) public payable',
  'function addRoyaltyRecipients(uint256 _contentId, address[] calldata _recipients, uint96[] calldata _percentages) public',
  'function updateContentPrice(uint256 _contentId, uint256 _newPrice) public',
  'function withdraw() public',
  'function getContent(uint256 _contentId) public view returns (tuple(uint256 contentId, address creator, string title, string contentHash, uint256 price, uint96 royaltyPercentage, uint256 totalSales, uint256 totalEarnings, bool exists))',
  'function getLicense(uint256 _licenseId) public view returns (tuple(uint256 licenseId, uint256 contentId, address licensee, string licenseType, uint256 purchasePrice, uint256 royaltyAmount, uint256 platformFeeAmount, uint256 timestamp, bool active))',
  'function getPendingWithdrawal(address _creator) public view returns (uint256)',
  'function setPlatformFee(uint96 _newFeePercentage) external',
  'function contentCounter() public view returns (uint256)',
  'function licenseCounter() public view returns (uint256)',
  'function platformFeePercentage() public view returns (uint96)',
]

class ContentRoyaltyService {
  constructor(contractAddress, provider) {
    this.contractAddress = contractAddress
    this.provider = provider
    this.contract = null
  }

  /**
   * Initialize contract connection
   * @param {ethers.Signer} signer - Ethers signer
   */
  async initialize(signer) {
    try {
      this.contract = new ethers.Contract(
        this.contractAddress,
        CONTRACT_ABI,
        signer
      )
      return true
    } catch (error) {
      console.error('Failed to initialize contract:', error)
      return false
    }
  }

  /**
   * List new content
   * @param {Object} contentData - Content details
   * @returns {Object} Transaction result
   */
  async listContent(contentData) {
    try {
      const {
        title,
        contentHash,
        price,
        royaltyPercentage,
      } = contentData

      // Convert price to wei
      const priceInWei = ethers.parseEther(price.toString())
      
      // Royalty percentage in basis points (100 = 1%)
      const royaltyBasisPoints = Math.round(royaltyPercentage * 100)

      const tx = await this.contract.listContent(
        title,
        contentHash,
        priceInWei,
        royaltyBasisPoints
      )

      const receipt = await tx.wait()
      
      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      }
    } catch (error) {
      console.error('Failed to list content:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * License content (purchase license)
   * @param {number} contentId - Content ID
   * @param {string} licenseType - Type of license
   * @param {string} paymentAmount - Amount in ETH
   * @returns {Object} Transaction result
   */
  async licenseContent(contentId, licenseType, paymentAmount) {
    try {
      const amountInWei = ethers.parseEther(paymentAmount.toString())

      const tx = await this.contract.licenseContent(
        contentId,
        licenseType,
        {
          value: amountInWei,
        }
      )

      const receipt = await tx.wait()

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        receipt: receipt,
      }
    } catch (error) {
      console.error('Failed to license content:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Add royalty recipients for content
   * @param {number} contentId - Content ID
   * @param {Array} recipients - Recipient addresses
   * @param {Array} percentages - Percentage allocations
   * @returns {Object} Transaction result
   */
  async addRoyaltyRecipients(contentId, recipients, percentages) {
    try {
      // Convert percentages to basis points
      const basisPoints = percentages.map((p) => Math.round(p * 100))

      const tx = await this.contract.addRoyaltyRecipients(
        contentId,
        recipients,
        basisPoints
      )

      const receipt = await tx.wait()

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      }
    } catch (error) {
      console.error('Failed to add royalty recipients:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Withdraw pending earnings
   * @returns {Object} Transaction result
   */
  async withdraw() {
    try {
      const tx = await this.contract.withdraw()
      const receipt = await tx.wait()

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      }
    } catch (error) {
      console.error('Failed to withdraw:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Get content details
   * @param {number} contentId - Content ID
   * @returns {Object} Content data
   */
  async getContent(contentId) {
    try {
      const content = await this.contract.getContent(contentId)
      return {
        success: true,
        contentId: Number(content.contentId),
        creator: content.creator,
        title: content.title,
        contentHash: content.contentHash,
        price: ethers.formatEther(content.price),
        royaltyPercentage: Number(content.royaltyPercentage) / 100, // Convert from basis points
        totalSales: Number(content.totalSales),
        totalEarnings: ethers.formatEther(content.totalEarnings),
        exists: content.exists,
      }
    } catch (error) {
      console.error('Failed to get content:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Get license details
   * @param {number} licenseId - License ID
   * @returns {Object} License data
   */
  async getLicense(licenseId) {
    try {
      const license = await this.contract.getLicense(licenseId)
      return {
        success: true,
        licenseId: Number(license.licenseId),
        contentId: Number(license.contentId),
        licensee: license.licensee,
        licenseType: license.licenseType,
        purchasePrice: ethers.formatEther(license.purchasePrice),
        royaltyAmount: ethers.formatEther(license.royaltyAmount),
        platformFeeAmount: ethers.formatEther(license.platformFeeAmount),
        timestamp: Number(license.timestamp),
        active: license.active,
      }
    } catch (error) {
      console.error('Failed to get license:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  /**
   * Get pending withdrawal for creator
   * @param {string} creatorAddress - Creator address
   * @returns {string} Pending amount in ETH
   */
  async getPendingWithdrawal(creatorAddress) {
    try {
      const amount = await this.contract.getPendingWithdrawal(creatorAddress)
      return ethers.formatEther(amount)
    } catch (error) {
      console.error('Failed to get pending withdrawal:', error)
      return '0'
    }
  }

  /**
   * Get platform fee percentage
   * @returns {number} Fee percentage
   */
  async getPlatformFee() {
    try {
      const fee = await this.contract.platformFeePercentage()
      return Number(fee) / 100 // Convert from basis points
    } catch (error) {
      console.error('Failed to get platform fee:', error)
      return 5
    }
  }

  /**
   * Estimate transaction cost
   * @param {number} contentId - Content ID
   * @param {string} licenseType - License type
   * @returns {Object} Gas estimate
   */
  async estimateGas(contentId, licenseType) {
    try {
      const content = await this.getContent(contentId)
      if (!content.success) {
        throw new Error('Content not found')
      }

      const priceInWei = ethers.parseEther(content.price)
      const gasEstimate = await this.contract.licenseContent.estimateGas(
        contentId,
        licenseType,
        { value: priceInWei }
      )

      return {
        success: true,
        gasEstimate: gasEstimate.toString(),
        estimatedCost: ethers.formatEther(gasEstimate * BigInt(25000000000)), // 25 Gwei gas price estimate
      }
    } catch (error) {
      console.error('Failed to estimate gas:', error)
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

export default ContentRoyaltyService
