import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, Image, Music, Video, Plus, X, AlertCircle, AlertTriangle, ShieldCheck, Loader2, CheckCircle, Wallet } from 'lucide-react'
import { useNotification } from '../context/NotificationContext'
import { useWallet } from '../context/WalletContext'
import { contentService } from '../services/index'
import ContentRoyaltyService from '../services/contentRoyaltyService'
import {
  generateSHA256,
  generatePerceptualHash,
  verifyContent,
  registerContent,
} from '../lib/contentVerification'

export default function UploadPage() {
  const navigate = useNavigate()
  const { success, error } = useNotification()
  const { signer, account, isConnected, refetchBalance } = useWallet()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file: null,
    royalty: 10,
    price: '',
    category: 'art',
  })
  const [preview, setPreview] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [similarityWarning, setSimilarityWarning] = useState(null)

  // pHash verification states
  const [step, setStep] = useState('upload') // 'upload' | 'verifying' | 'result' | 'minting' | 'signing'
  const [verificationResult, setVerificationResult] = useState(null)
  const [hashes, setHashes] = useState(null)
  const [mintingStatus, setMintingStatus] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      error('File size must be less than 100MB')
      return
    }

    setFormData((prev) => ({ ...prev, file }))
    setSimilarityWarning(null)
    setStep('upload') // Reset verification step
    setVerificationResult(null)
    setHashes(null)

    // Generate preview
    const reader = new FileReader()
    reader.onload = (event) => {
      setPreview({
        url: event.target?.result,
        type: file.type.split('/')[0],
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2),
      })
    }
    reader.readAsDataURL(file)
  }

  // Handle verification (check pHash before upload)
  const handleVerify = async () => {
    if (!formData.file || !formData.title) {
      error('Please provide a file and title')
      return
    }

    setStep('verifying')
    console.log('🔍 Starting verification process...')

    try {
      // STEP 1: Generate SHA-256 hash
      console.log('📊 Step 1: Generating SHA-256 hash...')
      const sha256 = await generateSHA256(formData.file)
      console.log(`✅ SHA-256 generated: ${sha256.substring(0, 16)}...`)

      // STEP 2: Generate pHash for similarity detection
      console.log('📊 Step 2: Generating perceptual hash (pHash)...')
      const pHash = await generatePerceptualHash(formData.file)
      console.log(`✅ pHash generated: ${pHash}`)

      // Store hashes
      setHashes({ sha256, pHash })

      // Simulate verification delay for UX
      await new Promise((r) => setTimeout(r, 1500))

      // STEP 3: Verify content against registry
      console.log('📊 Step 3: Verifying against registry...')
      const result = verifyContent(sha256, pHash)
      
      console.log('═══════════════════════════════════')
      console.log('🔍 VERIFICATION RESULT:')
      console.log(`   Status: ${result.status}`)
      console.log(`   Message: ${result.message}`)
      console.log('═══════════════════════════════════')

      // Update state with results
      setVerificationResult(result)
      setStep('result')

      // Show appropriate message based on verification status
      if (result.status === 'exact_match') {
        console.error('❌ EXACT MATCH FOUND!')
        console.error(`   Existing: "${result.existingTitle}" (ID: ${result.existingId})`)
        error(`🚫 Exact match found! File "${result.existingTitle}" already exists - cannot upload`)
      } else if (result.status === 'similar') {
        console.error('⚠️ SIMILAR CONTENT FOUND!')
        console.error(`   ${Math.round(result.similarity * 100)}% similar to: "${result.existingTitle}"`)
        error(`⚠️ ${Math.round(result.similarity * 100)}% similar to existing content - cannot upload`)
      } else if (result.status === 'unique') {
        console.log('✅ Content is UNIQUE - Ready to mint!')
        success('✅ Content verified as unique! You can proceed to mint.')
      }
    } catch (err) {
      console.error('❌ Verification error:', err)
      error('Failed to verify content. Please try again.')
      setStep('upload')
    }
  }

  // Proceed with upload after verification
  const handleUploadAfterVerification = async () => {
    // CRITICAL CHECKS
    if (!formData.file || !formData.title || !formData.price || !hashes) {
      error('❌ Please fill all required fields')
      return
    }

    // Block upload if content is not unique
    if (verificationResult?.status !== 'unique') {
      error('❌ Cannot proceed - Content is not unique. Please upload a different file.')
      return
    }

    // Check wallet connection
    if (!isConnected) {
      error('❌ Please connect your wallet first')
      return
    }

    // Check signer availability
    if (!signer) {
      error('❌ MetaMask signer not available. Please reconnect wallet.')
      return
    }

    // Check account is connected
    if (!account) {
      error('❌ No account connected. Please check MetaMask.')
      return
    }

    console.log('═══════════════════════════════════')
    console.log('🚀 STARTING MINT PROCESS')
    console.log(`✅ Account: ${account}`)
    console.log(`✅ Content: "${formData.title}"`)
    console.log(`✅ Price: ${formData.price} ETH`)
    console.log(`✅ Royalty: ${formData.royalty}%`)
    console.log('═══════════════════════════════════')

    setStep('minting')
    setIsUploading(true)
    setMintingStatus('📤 Uploading content to backend...')

    try {
      // STEP 1: Upload content to backend
      console.log('📊 STEP 1: Uploading to backend...')
      const uploadData = new FormData()
      uploadData.append('file', formData.file)
      uploadData.append('title', formData.title)
      uploadData.append('description', formData.description)
      uploadData.append('category', formData.category)
      uploadData.append('royalty', formData.royalty)
      uploadData.append('price', formData.price)
      uploadData.append('sha256', hashes.sha256)
      uploadData.append('pHash', hashes.pHash)

      // Simulate progress for upload
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 40) return 40
          return prev + Math.random() * 10
        })
      }, 200)

      let response
      try {
        response = await contentService.uploadContent(uploadData)
        console.log('✅ Backend upload successful:', response)
      } catch (uploadErr) {
        console.error('❌ Backend upload error:', uploadErr)
        clearInterval(progressInterval)
        throw new Error(`Backend upload failed: ${uploadErr.message}`)
      }
      
      clearInterval(progressInterval)
      setUploadProgress(40)

      // STEP 2: Connect to blockchain and prepare minting
      console.log('📊 STEP 2: Preparing blockchain transaction...')
      setMintingStatus('🔐 Requesting MetaMask confirmation...')
      setUploadProgress(60)

      // Get contract address from environment
      const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '0xE9b025C2Fae9310996f43D5df88115BD1C33006B'
      console.log(`📌 Contract Address: ${CONTRACT_ADDRESS}`)

      // Initialize contract service with signer
      console.log('🔗 Initializing contract with signer...')
      const royaltyService = new ContentRoyaltyService(CONTRACT_ADDRESS)
      const initialized = await royaltyService.initialize(signer)
      
      if (!initialized) {
        throw new Error('Failed to initialize contract service')
      }
      console.log('✅ Contract initialized successfully')

      // STEP 3: Trigger MetaMask to sign transaction
      console.log('📊 STEP 3: Requesting MetaMask signature...')
      setMintingStatus('⛓️  Processing blockchain transaction... (check MetaMask)')

      const mintData = {
        title: formData.title,
        contentHash: hashes.sha256, // Use SHA-256 as content identifier
        price: formData.price,
        royaltyPercentage: formData.royalty,
      }
      console.log('📄 Mint data:', mintData)

      // Call minting function - this should trigger MetaMask popup
      console.log('🔔 Calling blockchain mint function...')
      const mintResult = await royaltyService.listContent(mintData)

      if (!mintResult || !mintResult.success) {
        const errorMsg = mintResult?.error || 'Failed to mint NFT on blockchain'
        throw new Error(errorMsg)
      }

      console.log('✅ NFT minted successfully!')
      console.log(`   Transaction Hash: ${mintResult.transactionHash}`)

      setUploadProgress(80)
      setMintingStatus('✅ Registering in local registry...')

      // STEP 4: Register content in local registry
      console.log('📊 STEP 4: Registering content...')
      const contentId = response.id || Date.now().toString()
      registerContent(contentId, hashes.sha256, hashes.pHash, formData.title, account)
      console.log(`✅ Content registered with ID: ${contentId}`)

      setUploadProgress(100)
      setMintingStatus('🎉 Complete!')
      success(`🎉 Success! NFT minted and registered. TX: ${mintResult.transactionHash?.substring(0, 10)}...`)

      // STEP 5: Refresh wallet balance
      console.log('📊 STEP 5: Refreshing wallet balance...')
      try {
        await refetchBalance()
        console.log('✅ Balance refreshed')
      } catch (balanceErr) {
        console.warn('⚠️ Could not refresh balance:', balanceErr)
      }

      // STEP 6: Reset form and redirect
      console.log('📊 STEP 6: Cleanup and redirect...')
      setTimeout(() => {
        setFormData({
          title: '',
          description: '',
          file: null,
          royalty: 10,
          price: '',
          category: 'art',
        })
        setPreview(null)
        setStep('upload')
        setVerificationResult(null)
        setHashes(null)
        setMintingStatus('')
        
        console.log('✅ Form reset, redirecting to marketplace...')
        navigate('/marketplace')
      }, 2000)

    } catch (err) {
      console.error('❌ MINTING ERROR:')
      console.error(`   Message: ${err.message}`)
      console.error(`   Code: ${err.code}`)
      console.error(err)

      // Handle different error types
      if (err.code === 4001 || err.message?.includes('user rejected') || err.message?.includes('User denied')) {
        error('❌ Transaction rejected in MetaMask. Please try again.')
        console.log('ℹ️  User rejected the transaction')
      } else if (err.message?.includes('insufficient funds')) {
        error('❌ Insufficient funds in your wallet. Please add more ETH.')
      } else if (err.message?.includes('Backend upload failed')) {
        error(err.message)
      } else if (err.message?.includes('Failed to initialize')) {
        error('❌ Could not connect to blockchain. Is MetaMask properly configured?')
      } else {
        error(`❌ Error: ${err.message || 'Upload failed. Please try again.'}`)
      }

      setMintingStatus('')
      setStep('result') // Go back to result step to retry
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <div className="max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Upload Your Content</h1>
          <p className="text-gray-400">
            Upload your work, create an NFT, and start monetizing instantly
          </p>
        </div>

        <form 
          onSubmit={(e) => { 
            e.preventDefault()
            console.log(`📝 Form submitted. Current step: ${step}`)
            
            if (step === 'upload') {
              console.log('🔍 Triggering verification...')
              handleVerify()
            } else if (step === 'result') {
              console.log(`📊 Verification status: ${verificationResult?.status}`)
              
              // CRITICAL: Only allow upload if verification passed (unique status)
              if (verificationResult?.status === 'unique') {
                console.log('✅ Content is unique - proceeding with mint')
                handleUploadAfterVerification()
              } else if (verificationResult?.status === 'exact_match') {
                error('🚫 Cannot proceed - This file already exists in the registry. Upload a different file.')
                console.error(`❌ Exact match detected: "${verificationResult.existingTitle}"`)
              } else if (verificationResult?.status === 'similar') {
                error(`🚫 Cannot proceed - Content is ${Math.round(verificationResult.similarity * 100)}% similar to existing file.`)
                console.error(`⚠️ Similar content detected: "${verificationResult.existingTitle}"`)
              } else {
                error('❌ Unknown verification status. Please verify again.')
                console.error('Unknown status:', verificationResult?.status)
              }
            }
          }} 
          className="glass rounded-2xl p-8 space-y-6"
        >
          {/* ===== UPLOAD STEP ===== */}
          {step === 'upload' && (
            <>
              {/* File Upload */}
              <div>
                <label className="block text-sm font-bold mb-3">Content File *</label>
                {!preview ? (
                  <label className="border-2 border-dashed border-primary-500 border-opacity-50 rounded-xl p-8 cursor-pointer hover:border-opacity-100 transition-all">
                    <input
                      type="file"
                      accept="image/*,video/*,audio/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="text-center">
                      <Upload size={32} className="mx-auto mb-3 text-primary-400" />
                      <p className="font-bold mb-1">Drag and drop your file here</p>
                      <p className="text-sm text-gray-400">
                        Supported: Images, Videos, Audio (Max 100MB)
                      </p>
                    </div>
                  </label>
                ) : (
                  <div className="relative rounded-xl overflow-hidden glass p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-lg bg-dark-800 flex items-center justify-center flex-shrink-0">
                        {preview.type === 'image' && <Image size={32} className="text-primary-400" />}
                        {preview.type === 'video' && <Video size={32} className="text-primary-400" />}
                        {preview.type === 'audio' && <Music size={32} className="text-primary-400" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold">{preview.name}</p>
                        <p className="text-sm text-gray-400">{preview.size} MB</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPreview(null)
                          setSimilarityWarning(null)
                          setFormData((prev) => ({ ...prev, file: null }))
                        }}
                        className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-bold mb-2">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter your content title"
                  className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Tell us about your creation..."
                  rows={3}
                  className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-bold mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                >
                  <option value="art">Art</option>
                  <option value="music">Music</option>
                  <option value="video">Video</option>
                  <option value="photography">Photography</option>
                  <option value="writing">Writing</option>
                </select>
              </div>

              {/* Pricing */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold mb-2">License Price (ETH) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    placeholder="0.00"
                    className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2">Creator Royalty %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.royalty}
                    onChange={(e) => setFormData((prev) => ({ ...prev, royalty: parseInt(e.target.value) }))}
                    className="w-full bg-dark-800 border border-white border-opacity-10 rounded-lg px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              {/* Verify Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={!formData.file || !formData.title || !formData.price}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShieldCheck size={20} />
                Verify & Check for Duplicates
              </motion.button>
            </>
          )}

          {/* ===== VERIFYING STEP ===== */}
          {step === 'verifying' && (
            <div className="space-y-6 text-center py-12">
              <Loader2 size={48} className="text-primary-400 animate-spin mx-auto" />
              <div>
                <h3 className="font-bold text-xl mb-2">Verifying Content Uniqueness</h3>
                <p className="text-gray-400">Generating hashes and checking for duplicates...</p>
              </div>
              <div className="space-y-2 text-left bg-dark-800 rounded-lg p-4">
                <p className="text-sm text-gray-400">⏳ Generating SHA-256 hash...</p>
                <p className="text-sm text-gray-400">⏳ Computing perceptual fingerprint...</p>
                <p className="text-sm text-gray-400">⏳ Checking against registry...</p>
              </div>
            </div>
          )}

          {/* ===== RESULT STEP ===== */}
          {step === 'result' && verificationResult && (
            <>
              {/* Verification Result Card */}
              <div
                className={`rounded-xl p-8 text-center border-2 transition-all ${
                  verificationResult.status === 'unique'
                    ? 'border-green-500 bg-green-500 bg-opacity-10'
                    : 'border-red-600 bg-red-600 bg-opacity-20'
                }`}
                data-status={verificationResult.status}
              >
                {verificationResult.status === 'unique' && (
                  <>
                    <ShieldCheck size={48} className="text-green-400 mx-auto mb-3" />
                    <h3 className="font-bold text-2xl text-green-400 mb-2">✅ Content Verified!</h3>
                    <p className="text-gray-300">{verificationResult.message}</p>
                  </>
                )}
                {verificationResult.status === 'exact_match' && (
                  <>
                    <AlertCircle size={48} className="text-red-600 mx-auto mb-3 animate-pulse" />
                    <h3 className="font-bold text-3xl text-red-600 mb-2">🚫 ALREADY EXISTS!</h3>
                    <p className="text-red-400 text-lg font-semibold mb-3">⛔ This exact file has already been registered.</p>
                    <p className="text-gray-200 mb-2">Existing content: <strong className="text-red-500">{verificationResult.existingTitle}</strong></p>
                    <div className="mt-4 bg-red-600 bg-opacity-30 border-2 border-red-600 rounded-lg p-4">
                      <p className="text-sm text-red-300 font-semibold">
                        🔒 Cannot proceed. Your file matches exactly with previously registered content.
                      </p>
                      <p className="text-xs text-red-300 mt-2">Please upload a different file.</p>
                    </div>
                  </>
                )}
                {verificationResult.status === 'similar' && (
                  <>
                    <AlertTriangle size={48} className="text-red-500 mx-auto mb-3 animate-pulse" />
                    <h3 className="font-bold text-3xl text-red-500 mb-2">🚫 Similar Content Found!</h3>
                    <p className="text-red-300 text-lg font-semibold mb-3">Cannot upload similar content.</p>
                    <p className="text-gray-300 mb-2">
                      <strong>{Math.round(verificationResult.similarity * 100)}%</strong> similar to: <strong className="text-red-400">{verificationResult.existingTitle}</strong>
                    </p>
                    <div className="mt-4 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-50 rounded-lg p-4">
                      <p className="text-sm text-red-300">
                        📌 Your file is too similar to existing content (threshold: 85%). Please upload original content.
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Hash Details */}
              {hashes && (
                <div className="bg-dark-800 rounded-xl p-6 space-y-4">
                  <h4 className="font-bold text-lg">🔐 Verification Details</h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="text-gray-400 mb-1">SHA-256 Hash:</p>
                      <p className="font-mono text-xs bg-dark-700 p-3 rounded break-all text-gray-300">
                        {hashes.sha256}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Perceptual Hash (pHash):</p>
                      <p className="font-mono text-xs bg-dark-700 p-3 rounded break-all text-gray-300">
                        {hashes.pHash}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4">
                {verificationResult.status === 'unique' && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={!isConnected || isUploading}
                    title={
                      isUploading 
                        ? 'Uploading in progress...' 
                        : !isConnected 
                        ? 'Please connect MetaMask wallet first' 
                        : 'Click to proceed to minting (requires MetaMask confirmation)'
                    }
                    className="flex-1 py-3 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle size={20} />
                    {isUploading ? '⏳ Minting...' : isConnected ? '✅ Proceed to Mint NFT' : '🔗 Connect MetaMask'}
                  </motion.button>
                )}

                {verificationResult.status !== 'unique' && (
                  <button
                    type="button"
                    disabled
                    className="flex-1 py-3 bg-red-600 bg-opacity-40 rounded-lg font-bold flex items-center justify-center gap-2 text-red-300 cursor-not-allowed border-2 border-red-500 border-opacity-70"
                    title="Cannot proceed - content is not unique"
                  >
                    <AlertCircle size={20} />
                    {verificationResult.status === 'exact_match' 
                      ? '🚫 Exact Match - Cannot Mint' 
                      : '⚠️ Similar Content - Cannot Mint'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setStep('upload')
                    setVerificationResult(null)
                    setHashes(null)
                    setPreview(null)
                    setFormData((prev) => ({ ...prev, file: null, title: '' }))
                    console.log('🔄 Reset to upload step')
                  }}
                  disabled={isUploading}
                  className="flex-1 py-3 border-2 border-white border-opacity-20 rounded-lg font-bold hover:bg-white hover:bg-opacity-5 transition-all disabled:opacity-50"
                  title="Choose a different file and verify again"
                >
                  {verificationResult.status === 'unique' ? '🔄 Try Different File' : '✏️ Upload Different File'}
                </button>
              </div>
            </>
          )}

          {/* ===== MINTING STEP ===== */}
          {step === 'minting' && (
            <div className="space-y-6 text-center py-12">
              <Loader2 size={48} className="text-primary-400 animate-spin mx-auto" />
              <div>
                <h3 className="font-bold text-xl mb-2">Minting Your NFT</h3>
                <p className="text-gray-400">Uploading and registering on blockchain...</p>
              </div>
              <div className="space-y-2 text-left bg-dark-800 rounded-lg p-4">
                <p className="text-sm text-gray-300">
                  {mintingStatus ? (
                    <>
                      {mintingStatus.includes('MetaMask') ? (
                        <Wallet size={16} className="inline mr-2 text-blue-400 animate-pulse" />
                      ) : (
                        <span>⏳</span>
                      )}
                      {mintingStatus}
                    </>
                  ) : (
                    <>⏳ Processing...</>
                  )}
                </p>
              </div>
              {isUploading && (
                <div className="mt-4">
                  <div className="w-full bg-dark-800 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                    />
                  </div>
                  <p className="text-sm text-gray-400 mt-2">{Math.round(uploadProgress)}% complete</p>
                </div>
              )}
            </div>
          )}
        </form>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: 'Upload',
              description: 'Upload your content to IPFS for permanent storage',
            },
            {
              title: 'Mint NFT',
              description: 'Create an NFT with metadata on Ethereum blockchain',
            },
            {
              title: 'Monetize',
              description: 'Earn from licenses, purchases, and royalties',
            },
          ].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="glass rounded-xl p-6"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4 font-bold">
                {i + 1}
              </div>
              <h3 className="font-bold mb-2">{step.title}</h3>
              <p className="text-sm text-gray-400">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
