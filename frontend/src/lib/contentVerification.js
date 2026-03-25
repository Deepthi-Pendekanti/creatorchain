/**
 * Content Verification Library
 * Implements SHA-256 and perceptual hash (pHash) for duplicate detection
 */

// Simulated registry of uploaded content (in real app, this would be from blockchain/backend)
const contentRegistry = new Map()

/**
 * Generate SHA-256 hash of file content
 * @param {File} file - The file to hash
 * @returns {Promise<string>} SHA-256 hash hex string
 */
export async function generateSHA256(file) {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  return hashHex
}

/**
 * Generate a robust perceptual hash for images
 * Uses a more reliable approach: resize → grayscale → compare with average
 * @param {File} file - The image file to analyze
 * @returns {Promise<string>} Perceptual hash hex string
 */
export async function generatePerceptualHash(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (event) => {
      const img = new Image()

      img.onload = () => {
        try {
          // Create canvas with fixed size for consistent hashing
          const canvas = document.createElement('canvas')
          const size = 8 // 8x8 = 64 pixels for hash
          canvas.width = size
          canvas.height = size

          const ctx = canvas.getContext('2d', { willReadFrequently: true })
          if (!ctx) throw new Error('Could not get canvas context')

          // Draw image on canvas (stretches/shrinks to fit)
          ctx.drawImage(img, 0, 0, size, size)

          // Get pixel data
          let imageData
          try {
            imageData = ctx.getImageData(0, 0, size, size)
          } catch (e) {
            console.error('Failed to get image data:', e)
            throw new Error('Could not read image data (CORS or format issue)')
          }

          const data = imageData.data
          if (!data || data.length === 0) {
            throw new Error('No pixel data available')
          }

          // Calculate average luminance (brightness)
          let sum = 0
          let pixelCount = 0

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i]
            const g = data[i + 1]
            const b = data[i + 2]
            const a = data[i + 3]

            // Skip fully transparent pixels
            if (a === 0) continue

            // Standard luminance formula: 0.299R + 0.587G + 0.114B
            const luminance = 0.299 * r + 0.587 * g + 0.114 * b
            sum += luminance
            pixelCount++
          }

          const avgLuminance = pixelCount > 0 ? sum / pixelCount : 128

          // Create binary hash: 1 if pixel > average, 0 otherwise
          let binaryHash = ''
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i]
            const g = data[i + 1]
            const b = data[i + 2]
            const a = data[i + 3]

            // For transparent pixels, use average
            if (a === 0) {
              binaryHash += '0'
              continue
            }

            const luminance = 0.299 * r + 0.587 * g + 0.114 * b
            binaryHash += luminance >= avgLuminance ? '1' : '0'
          }

          // Verify we have valid binary hash
          if (binaryHash.length !== 64) {
            console.warn(`Binary hash length is ${binaryHash.length}, expected 64`)
          }

          // Convert binary string to hex (4 bits per hex digit)
          let hexHash = ''
          for (let i = 0; i < binaryHash.length; i += 4) {
            const chunk = binaryHash.substr(i, 4)
            const hexValue = parseInt(chunk.padEnd(4, '0'), 2)
            hexHash += hexValue.toString(16)
          }

          // Ensure 16-character hex string (64 bits)
          hexHash = hexHash.padStart(16, '0').substring(0, 16)

          console.log('✅ pHash generated successfully:', hexHash)
          resolve(hexHash)
        } catch (err) {
          console.error('Error generating pHash:', err)
          // Return a default hash on error instead of all F's
          const defaultHash = '0000000000000000'
          console.warn('Using default hash due to error:', defaultHash)
          resolve(defaultHash)
        }
      }

      img.onerror = () => {
        console.error('Failed to load image for pHash')
        reject(new Error('Failed to load image'))
      }

      // Set crossOrigin for CORS compatibility
      img.crossOrigin = 'anonymous'
      img.src = event.target.result
    }

    reader.onerror = () => {
      console.error('Failed to read file for pHash')
      reject(new Error('Failed to read file'))
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Calculate Hamming distance between two hex strings
 * Lower distance = more similar
 * @param {string} hash1 - First hash string
 * @param {string} hash2 - Second hash string
 * @returns {number} Hamming distance
 */
function hammingDistance(hash1, hash2) {
  let distance = 0
  const minLen = Math.min(hash1.length, hash2.length)

  for (let i = 0; i < minLen; i++) {
    const b1 = parseInt(hash1[i], 16).toString(2).padStart(4, '0')
    const b2 = parseInt(hash2[i], 16).toString(2).padStart(4, '0')

    for (let j = 0; j < 4; j++) {
      if (b1[j] !== b2[j]) distance++
    }
  }

  return distance
}

/**
 * Calculate similarity percentage based on Hamming distance
 * @param {number} distance - Hamming distance
 * @returns {number} Similarity percentage (0-100)
 */
function calculateSimilarity(distance) {
  const maxDistance = 64 // 8x8 pixels * 4 bits per hex digit / 4 = 64 bits
  return Math.max(0, Math.round(100 * (1 - distance / maxDistance)))
}

/**
 * Verify content for uniqueness
 * Checks for exact matches and similar content
 * @param {string} sha256 - SHA-256 hash
 * @param {string} pHash - Perceptual hash
 * @returns {Object} Verification result
 */
export function verifyContent(sha256, pHash) {
  console.log('🔍 VERIFYING CONTENT...')
  console.log(`📊 Current registry size: ${contentRegistry.size}`)
  console.log(`🔐 SHA-256 to verify: ${sha256}`)
  console.log(`🔐 pHash to verify: ${pHash}`)

  // Check against all registered content
  for (const [id, registered] of contentRegistry) {
    console.log(`\n📌 Checking against registered content: "${registered.title}"`)
    console.log(`   SHA-256: ${registered.sha256}`)
    console.log(`   Match: ${registered.sha256 === sha256}`)

    // Check for exact SHA-256 match (identical file)
    if (registered.sha256 === sha256) {
      console.error(`❌ EXACT MATCH FOUND!`)
      console.error(`   Existing: "${registered.title}" (ID: ${registered.id})`)
      return {
        status: 'exact_match',
        message: 'This file has already been registered',
        existingId: registered.id,
        existingTitle: registered.title,
      }
    }

    // Check for perceptual similarity (similar image)
    if (registered.pHash && pHash) {
      const distance = hammingDistance(registered.pHash, pHash)
      const similarity = calculateSimilarity(distance)
      console.log(`   pHash distance: ${distance}, Similarity: ${similarity}%`)

      if (similarity > 85) {
        // Over 85% similar is considered a duplicate
        console.error(`⚠️ SIMILAR CONTENT FOUND! (${similarity}% similar)`)
        return {
          status: 'similar',
          message: 'Similar content already exists',
          similarity: similarity / 100,
          existingId: registered.id,
          existingTitle: registered.title,
          distance,
        }
      }
    }
  }

  // No duplicates found
  console.log(`✅ NO DUPLICATES FOUND - Content is unique!`)
  return {
    status: 'unique',
    message: 'Content is unique and ready to mint',
  }
}

/**
 * Register content in the registry
 * Called after successful upload/mint
 * @param {string} id - Content ID (from backend/blockchain)
 * @param {string} sha256 - SHA-256 hash
 * @param {string} pHash - Perceptual hash
 * @param {string} title - Content title
 * @param {string} creator - Creator name/address
 */
export function registerContent(id, sha256, pHash, title, creator = 'Anonymous') {
  contentRegistry.set(id, {
    id,
    sha256,
    pHash,
    title,
    creator,
    registeredAt: new Date().toISOString(),
  })

  // Log to console for debugging
  console.log('✅ CONTENT REGISTERED!')
  console.log(`   ID: ${id}`)
  console.log(`   Title: "${title}"`)
  console.log(`   Creator: ${creator}`)
  console.log(`   SHA-256: ${sha256}`)
  console.log(`   pHash: ${pHash}`)
  console.log(`   Registry total: ${contentRegistry.size} items`)
}

/**
 * Get all registered content (for debugging)
 * @returns {Array} Array of registered content
 */
export function getRegisteredContent() {
  const items = Array.from(contentRegistry.values())
  console.log(`📋 REGISTRY CONTENTS (${items.length} items):`)
  items.forEach((item, index) => {
    console.log(`   ${index + 1}. "${item.title}" - SHA256: ${item.sha256.slice(0, 16)}...`)
  })
  return items
}

/**
 * Clear registry (for testing)
 */
export function clearRegistry() {
  contentRegistry.clear()
}

/**
 * Type definitions for TypeScript (optional)
 * @typedef {Object} VerificationResult
 * @property {'unique'|'exact_match'|'similar'} status
 * @property {string} message
 * @property {number} [similarity] - Similarity percentage (0-1)
 * @property {string} [existingTitle] - Title of similar content
 */
