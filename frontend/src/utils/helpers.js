// Format wallet address
export const formatAddress = (address) => {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// Format large numbers
export const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
  return num.toFixed(2)
}

// Format currency
export const formatCurrency = (amount, decimals = 2) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount)
}

// Convert wei to ETH
export const weiToEth = (wei) => {
  return (BigInt(wei) / BigInt(10 ** 18)).toString()
}

// Convert ETH to wei
export const ethToWei = (eth) => {
  return (BigInt(eth) * BigInt(10 ** 18)).toString()
}

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

// Get IPFS URL
export const getIpfsUrl = (hash) => {
  const gateway = import.meta.env.VITE_IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs'
  return `${gateway}/${hash}`
}

// Validate ethereum address
export const isValidAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

// Get file type
export const getFileType = (file) => {
  const type = file.type
  if (type.startsWith('image/')) return 'image'
  if (type.startsWith('video/')) return 'video'
  if (type.startsWith('audio/')) return 'audio'
  return 'file'
}

// Truncate text
export const truncateText = (text, maxLength = 100) => {
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text
}

// Dummy data
export const generateMockNFT = (id) => ({
  id,
  tokenId: Math.floor(Math.random() * 10000),
  title: `NFT #${id}`,
  creator: `Creator ${id}`,
  creatorAddr: `0x${Math.random().toString(16).slice(2)}...`,
  image: `https://picsum.photos/400/300?random=${id}`,
  description: 'A unique digital creation',
  price: (Math.random() * 10).toFixed(2),
  views: Math.floor(Math.random() * 10000),
  purchases: Math.floor(Math.random() * 100),
  category: ['Art', 'Music', 'Video', 'Photography'][Math.floor(Math.random() * 4)],
})

export const generateMockUser = (address) => ({
  address,
  username: `creator_${Math.floor(Math.random() * 10000)}`,
  avatar: `https://i.pravatar.cc/150?u=${address}`,
  bio: 'Digital creator & artist',
  followers: Math.floor(Math.random() * 10000),
  following: Math.floor(Math.random() * 5000),
  totalEarnings: Math.random() * 100,
  contentCount: Math.floor(Math.random() * 50),
  verified: Math.random() > 0.5,
})
