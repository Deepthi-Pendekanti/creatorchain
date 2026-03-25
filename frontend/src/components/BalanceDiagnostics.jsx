import { useState } from 'react'
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import { useWallet } from '../context/WalletContext'

export default function BalanceDiagnostics() {
  const { account, provider, balance, refetchBalance, isConnected } = useWallet()
  const [diagnostics, setDiagnostics] = useState(null)
  const [isRunning, setIsRunning] = useState(false)

  const runDiagnostics = async () => {
    setIsRunning(true)
    const results = {
      timestamp: new Date().toISOString(),
      checks: [],
    }

    try {
      // Check 1: MetaMask Connection
      console.log('🔍 CHECK 1: MetaMask Connection')
      if (window.ethereum) {
        results.checks.push({
          name: 'MetaMask Installed',
          status: 'success',
          message: 'MetaMask is installed',
        })
        console.log('✅ MetaMask found')
      } else {
        results.checks.push({
          name: 'MetaMask Installed',
          status: 'error',
          message: '❌ MetaMask not found - Install it!',
        })
        console.error('❌ MetaMask not installed')
        setDiagnostics(results)
        setIsRunning(false)
        return
      }

      // Check 2: Wallet Connection
      console.log('🔍 CHECK 2: Wallet Connected')
      if (isConnected && account) {
        results.checks.push({
          name: 'Wallet Connected',
          status: 'success',
          message: `Connected to: ${account}`,
        })
        console.log(`✅ Connected to ${account}`)
      } else {
        results.checks.push({
          name: 'Wallet Connected',
          status: 'error',
          message: '❌ Wallet not connected',
        })
        console.error('❌ Not connected')
        setDiagnostics(results)
        setIsRunning(false)
        return
      }

      // Check 3: Provider
      console.log('🔍 CHECK 3: Provider')
      if (provider) {
        results.checks.push({
          name: 'Provider Available',
          status: 'success',
          message: 'Ethers provider initialized',
        })
        console.log('✅ Provider available')
      } else {
        results.checks.push({
          name: 'Provider Available',
          status: 'error',
          message: '❌ Provider not initialized',
        })
        console.error('❌ Provider missing')
        setDiagnostics(results)
        setIsRunning(false)
        return
      }

      // Check 4: Network
      console.log('🔍 CHECK 4: Network')
      const network = await provider.getNetwork()
      const chainName = network.chainId === 1 ? 'Mainnet' : network.chainId === 5 ? 'Goerli' : network.chainId === 5777 ? 'Ganache (Local)' : `Unknown (${network.chainId})`

      if (network.chainId === 5777) {
        results.checks.push({
          name: 'Network',
          status: 'success',
          message: `✅ Connected to Ganache (Chain ID: ${network.chainId})`,
        })
        console.log(`✅ On Ganache: ${network.chainId}`)
      } else {
        results.checks.push({
          name: 'Network',
          status: 'warning',
          message: `⚠️ Connected to ${chainName} (Chain ID: ${network.chainId}) - Should be Ganache (5777)`,
        })
        console.warn(`⚠️ Network: ${chainName}`)
      }

      // Check 5: Balance from RPC
      console.log('🔍 CHECK 5: Balance from RPC')
      const balanceWei = await provider.getBalance(account)
      const balanceEth = parseFloat(balanceWei.toString()) / 10 ** 18

      console.log(`Raw balance (Wei): ${balanceWei.toString()}`)
      console.log(`Formatted balance (ETH): ${balanceEth}`)

      if (balanceEth > 0) {
        results.checks.push({
          name: 'Balance from RPC',
          status: 'success',
          message: `✅ Balance: ${balanceEth.toFixed(6)} ETH`,
        })
      } else {
        results.checks.push({
          name: 'Balance from RPC',
          status: 'error',
          message: `❌ Balance is 0 ETH! This means your MetaMask account is NOT a Ganache account or Ganache has no funds`,
        })
        console.error('❌ BALANCE IS 0!')
      }

      // Check 6: Context Balance
      console.log('🔍 CHECK 6: Context Balance')
      results.checks.push({
        name: 'WalletContext Balance',
        status: balance > 0 ? 'success' : 'error',
        message: `Current context balance: ${balance?.toFixed(6) || '0'} ETH`,
      })

      // Check 7: Ganache Availability
      console.log('🔍 CHECK 7: Ganache RPC')
      try {
        const blockNumber = await provider.getBlockNumber()
        results.checks.push({
          name: 'Ganache RPC',
          status: 'success',
          message: `✅ Ganache responding - Current block: ${blockNumber}`,
        })
        console.log(`✅ Ganache block: ${blockNumber}`)
      } catch (err) {
        results.checks.push({
          name: 'Ganache RPC',
          status: 'error',
          message: `❌ Cannot reach Ganache at ${provider.connection?.url || 'unknown URL'}`,
        })
        console.error('❌ Ganache unreachable')
      }

      results.summary = {
        isHealthy: balanceEth > 0 && network.chainId === 5777,
        balanceEth,
        chainId: network.chainId,
        account,
      }

      setDiagnostics(results)
    } catch (error) {
      console.error('Diagnostic error:', error)
      results.checks.push({
        name: 'Diagnostic Error',
        status: 'error',
        message: error.message,
      })
      setDiagnostics(results)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 max-h-96 bg-dark-900 border border-white border-opacity-20 rounded-lg p-4 overflow-y-auto z-50">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-white">💊 Balance Diagnostics</h3>
        <button
          onClick={runDiagnostics}
          disabled={isRunning}
          className="px-3 py-1 bg-cyan-500 text-dark-950 rounded font-bold text-sm hover:bg-cyan-400 transition disabled:opacity-50"
        >
          {isRunning ? 'Running...' : 'Scan'}
        </button>
      </div>

      {isRunning && (
        <div className="flex items-center gap-2 text-cyan-400 mb-4">
          <Loader2 size={16} className="animate-spin" />
          <span>Running diagnostics...</span>
        </div>
      )}

      {diagnostics && (
        <div className="space-y-3">
          {diagnostics.checks.map((check, idx) => (
            <div
              key={idx}
              className={`p-3 rounded border ${
                check.status === 'success'
                  ? 'border-green-500 border-opacity-30 bg-green-500 bg-opacity-10'
                  : check.status === 'error'
                  ? 'border-red-500 border-opacity-30 bg-red-500 bg-opacity-10'
                  : 'border-yellow-500 border-opacity-30 bg-yellow-500 bg-opacity-10'
              }`}
            >
              <div className="flex items-center gap-2">
                {check.status === 'success' && <CheckCircle size={16} className="text-green-400" />}
                {check.status === 'error' && <AlertCircle size={16} className="text-red-400" />}
                {check.status === 'warning' && <AlertCircle size={16} className="text-yellow-400" />}
                <span className="font-semibold text-sm">{check.name}</span>
              </div>
              <p className="text-xs text-gray-300 mt-1">{check.message}</p>
            </div>
          ))}

          {diagnostics.summary && (
            <div className="mt-4 p-3 bg-dark-800 rounded border border-white border-opacity-10">
              <p className="text-xs text-gray-400 mb-2">
                <strong>Summary:</strong>
              </p>
              {diagnostics.summary.isHealthy ? (
                <p className="text-green-400 text-sm font-bold">✅ Everything looks good!</p>
              ) : (
                <div className="space-y-2 text-red-300 text-xs">
                  <p>❌ Issues detected:</p>
                  {diagnostics.summary.balanceEth === 0 && (
                    <p>
                      • Your account has 0 ETH. Make sure your MetaMask account matches a funded Ganache account!
                    </p>
                  )}
                  {diagnostics.summary.chainId !== 5777 && (
                    <p>
                      • You're not on Ganache network. Add it to MetaMask:
                      <br />
                      Network: Ganache
                      <br />
                      RPC: http://127.0.0.1:8545
                      <br />
                      Chain ID: 5777
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!diagnostics && (
        <p className="text-xs text-gray-400">Click "Scan" to check your wallet connection and balance</p>
      )}
    </div>
  )
}
