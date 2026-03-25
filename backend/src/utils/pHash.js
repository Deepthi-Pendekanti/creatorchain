import sharp from 'sharp'

/**
 * Calculate perceptual hash (pHash) for an image buffer
 * Uses a simplified approach: resize image, convert to grayscale, then compute hash
 */
export const calculatePHash = async (imageBuffer) => {
  try {
    // Resize to 8x8 and convert to grayscale
    const grayscale = await sharp(imageBuffer)
      .resize(8, 8, { fit: 'cover' })
      .grayscale()
      .raw()
      .toBuffer()

    // Calculate average pixel value
    let sum = 0
    for (let i = 0; i < grayscale.length; i++) {
      sum += grayscale[i]
    }
    const avg = sum / grayscale.length

    // Generate hash: 1 if pixel > avg, 0 otherwise
    let hash = ''
    for (let i = 0; i < grayscale.length; i++) {
      hash += grayscale[i] > avg ? '1' : '0'
    }

    return hash
  } catch (error) {
    console.error('Error calculating pHash:', error)
    return null
  }
}

/**
 * Calculate Hamming distance between two hashes
 * Returns the number of differing bits
 */
export const hammingDistance = (hash1, hash2) => {
  if (!hash1 || !hash2 || hash1.length !== hash2.length) {
    return Infinity
  }

  let distance = 0
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++
    }
  }

  return distance
}

/**
 * Calculate similarity percentage between two hashes
 * Returns value from 0 to 100
 * 100 = identical, lower values = more different
 */
export const calculateSimilarity = (hash1, hash2) => {
  if (!hash1 || !hash2) {
    return 0
  }

  const distance = hammingDistance(hash1, hash2)
  const maxDistance = hash1.length // Max possible distance is hash length (all bits different)
  
  // Convert distance to similarity percentage
  const similarity = ((maxDistance - distance) / maxDistance) * 100
  
  return Math.round(similarity * 100) / 100 // Round to 2 decimal places
}

/**
 * Find similar images by comparing hashes
 * Returns array of indices with hamming distances < 13 (85% similar for 64-bit hash)
 */
export const findSimilarImages = (newHash, existingHashes) => {
  if (!newHash || !existingHashes || existingHashes.length === 0) {
    return []
  }

  const results = []
  
  for (let i = 0; i < existingHashes.length; i++) {
    const distance = hammingDistance(newHash, existingHashes[i])
    const similarity = calculateSimilarity(newHash, existingHashes[i])
    
    // Consider >85% similar (distance < 10 for 64-bit hash)
    if (similarity > 85) {
      results.push({
        index: i,
        distance,
        similarity,
      })
    }
  }

  return results.sort((a, b) => b.similarity - a.similarity)
}

export default {
  calculatePHash,
  hammingDistance,
  calculateSimilarity,
  findSimilarImages,
}
