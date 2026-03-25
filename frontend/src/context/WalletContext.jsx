import React, { createContext, useContext, useState, useEffect } from 'react'
import { ethers } from 'ethers'

const WalletContext = createContext()

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState(null)
  const [ens, setEns] = useState(null)
  const [balance, setBalance] = useState(100.0) // Default balance of 100 ETH

  // Check if wallet is already connected
  useEffect(() => {
    checkWalletConnection()
  }, [])

  const checkWalletConnection = async () => {
    try {
      if (!window.ethereum) return
      const accounts = await window.ethereum.request({ method: 'eth_accounts' })
      if (accounts.length > 0) {
        await connectWallet()
      }
    } catch (err) {
      console.error('Failed to check wallet connection:', err)
    }
  }

  const connectWallet = async () => {
    try {
      setIsConnecting(true)
      setError(null)

      if (!window.ethereum) {
        throw new Error('MetaMask not installed')
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      // Initialize provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const network = await provider.getNetwork()

      // Fetch wallet balance
      let balanceEth = 100.0 // Default to 100 ETH
      try {
        const balanceWei = await provider.getBalance(accounts[0])
        const fetchedBalance = parseFloat(ethers.formatEther(balanceWei))
        
        // Always use fetched balance - THIS IS THE REAL BALANCE
        balanceEth = fetchedBalance
        
        console.log(`✅ Connected to account: ${accounts[0]}`)
        console.log(`📡 Network: Chain ID ${network.chainId}`)
        console.log(`💰 Raw balance (Wei): ${balanceWei.toString()}`)
        console.log(`💰 REAL balance from Ganache: ${balanceEth} ETH`)
        
        if (balanceEth === 0) {
          console.error('❌ BALANCE IS 0 ETH!')
          console.error('⚠️  TO ADD FUNDS:')
          console.error('   1. Open Ganache app')
          console.error('   2. Go to "Accounts" tab')
          console.error('   3. You should see accounts with ~100 ETH by default')
          console.error('   4. Make sure your MetaMask account is one of these funded accounts')
          console.error('   5. If no funds, restart Ganache to reset it')
        }
      } catch (balanceErr) {
        console.error('❌ Failed to fetch balance from Ganache:', balanceErr)
        console.warn('Make sure Ganache is running on HTTP://127.0.0.1:17545')
        balanceEth = 0
      }
      
      setBalance(balanceEth)

      // Resolve ENS name if available
      let ensName = null
      try {
        ensName = await provider.lookupAddress(accounts[0])
      } catch (e) {
        // ENS name not found
      }

      setAccount(accounts[0])
      setProvider(provider)
      setSigner(signer)
      setChainId(Number(network.chainId))
      setEns(ensName)

      // Listen for account changes
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', () => window.location.reload())

      return accounts[0]
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsConnecting(false)
    }
  }

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnectWallet()
    } else {
      setAccount(accounts[0])
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setProvider(null)
    setSigner(null)
    setChainId(null)
    setEns(null)
  }

  const switchNetwork = async (chainId) => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      })
    } catch (err) {
      if (err.code === 4902) {
        // Chain not added to MetaMask
        throw new Error('Network not added to MetaMask')
      }
      throw err
    }
  }

  const updateBalance = (newBalance) => {
    setBalance(newBalance)
  }

  const refetchBalance = async () => {
    if (provider && account) {
      try {
        const balanceWei = await provider.getBalance(account)
        let balanceEth = parseFloat(ethers.formatEther(balanceWei))
        
        console.log(`🔄 Refreshing balance from Ganache...`)
        console.log(`💰 REAL balance: ${balanceEth} ETH`)
        setBalance(balanceEth)
        return balanceEth
      } catch (err) {
        console.error('❌ Failed to fetch balance from Ganache:', err)
        console.warn('Make sure Ganache is running on HTTP://127.0.0.1:17545')
        return 0
      }
    } else {
      console.warn('⚠️ Provider or account not available')
      return 0
    }
  }

  const value = {
    account,
    provider,
    signer,
    chainId,
    isConnecting,
    error,
    ens,
    balance,
    isConnected: !!account,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    updateBalance,
    refetchBalance,
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

export const useWallet = () => {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider')
  }
  return context
}
