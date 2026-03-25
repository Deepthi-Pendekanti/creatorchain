import { ethers } from 'ethers'
import dotenv from 'dotenv'

dotenv.config()

class BlockchainService {
  constructor() {
    this.provider = null
    this.signer = null
    this.initialized = false
    this.initializeProvider()
  }

  /**
   * Initialize Ethereum provider and signer
   */
  initializeProvider() {
    try {
      const rpcUrl = process.env.ETHEREUM_RPC_URL
      const privateKey = process.env.PRIVATE_KEY

      if (!rpcUrl) {
        console.error('❌ ETHEREUM_RPC_URL not configured in .env')
        return false
      }

      this.provider = new ethers.JsonRpcProvider(rpcUrl)
      
      if (privateKey) {
        this.signer = new ethers.Wallet(privateKey, this.provider)
        console.log('✅ BlockchainService initialized with signer')
        console.log(`   RPC: ${rpcUrl}`)
        console.log(`   Account: ${this.signer.address}`)
      } else {
        console.warn('⚠️ No PRIVATE_KEY in .env - read-only mode')
      }

      this.initialized = true
      return true
    } catch (error) {
      console.error('❌ Failed to initialize blockchain service:', error.message)
      return false
    }
  }

  /**
   * Get wallet balance from Ganache
   * @param {string} address - Wallet address
   * @returns {Promise<{balanceEth: number, balanceWei: string}>}
   */
  async getBalance(address) {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized')
      }

      const balanceWei = await this.provider.getBalance(address)
      const balanceEth = parseFloat(ethers.formatEther(balanceWei))

      console.log(`💰 Balance for ${address}: ${balanceEth} ETH`)

      return {
        balanceEth,
        balanceWei: balanceWei.toString(),
        address,
        timestamp: new Date(),
      }
    } catch (error) {
      console.error(`❌ Failed to fetch balance for ${address}:`, error.message)
      throw error
    }
  }

  /**
   * Get balance from blockchain in a standardized format
   * @param {string} address - Wallet address to check
   * @returns {Promise<number>} Balance in ETH
   */
  async fetchBalanceFromGanache(address) {
    try {
      if (!this.provider) {
        throw new Error('Blockchain provider not initialized. Check ETHEREUM_RPC_URL in .env')
      }

      const balanceWei = await this.provider.getBalance(address)
      const balanceEth = parseFloat(ethers.formatEther(balanceWei))
      
      return balanceEth
    } catch (error) {
      console.error(`❌ Failed to fetch balance from Ganache:`, error.message)
      throw new Error(`Could not fetch balance from Ganache (${process.env.ETHEREUM_RPC_URL}): ${error.message}`)
    }
  }

  /**
   * Verify wallet balance meets minimum requirement
   * @param {string} address - Wallet address
   * @param {number} minimumEth - Minimum balance required in ETH
   * @returns {Promise<boolean>}
   */
  async validateSufficientBalance(address, minimumEth = 0.01) {
    try {
      const balance = await this.fetchBalanceFromGanache(address)
      return balance >= minimumEth
    } catch (error) {
      console.error('Validation error:', error.message)
      return false
    }
  }

  /**
   * Get transaction history
   * @param {string} address - Wallet address
   * @returns {Promise<Object>} Transaction data
   */
  async getTransactionHistory(address) {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized')
      }

      const blockNumber = await this.provider.getBlockNumber()
      const balance = await this.getBalance(address)

      console.log(`📊 Account: ${address}`)
      console.log(`📊 Current Block: ${blockNumber}`)
      console.log(`💰 Balance: ${balance.balanceEth} ETH`)

      return {
        address,
        blockNumber,
        balance: balance.balanceEth,
      }
    } catch (error) {
      console.error('Failed to get transaction history:', error.message)
      throw error
    }
  }

  /**
   * Check if Ganache is running and accessible
   * @returns {Promise<boolean>}
   */
  async isGanacheRunning() {
    try {
      if (!this.provider) {
        return false
      }

      const blockNumber = await this.provider.getBlockNumber()
      console.log(`✅ Ganache is running (Block: ${blockNumber})`)
      return true
    } catch (error) {
      console.error(`❌ Ganache not running or not accessible`)
      console.error(`   Check: ${process.env.ETHEREUM_RPC_URL}`)
      return false
    }
  }
}

// Singleton instance
const blockchainService = new BlockchainService()

export default blockchainService
