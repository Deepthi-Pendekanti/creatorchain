import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Content from '../models/Content.js'
import NFT from '../models/NFT.js'
import User from '../models/User.js'
import crypto from 'crypto'

dotenv.config()

const mockCreators = [
  {
    address: '0x1234567890abcdef1234567890abcdef12345678',
    name: 'Luna Art Studio',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=luna',
  },
  {
    address: '0x2345678901bcdef01234567890abcdef23456789',
    name: 'Quantum Beats',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=quantum',
  },
  {
    address: '0x3456789012cdef012345678901abcdef34567890',
    name: 'Pixel Dreams',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=pixel',
  },
  {
    address: '0x456789012def0123456789012abcdef345678901',
    name: 'Aurora Films',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aurora',
  },
  {
    address: '0x5678901234ef01234567890123abcdef456789012',
    name: 'Zen Photography',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zen',
  },
]

const mockContent = [
  {
    title: 'Ethereal Sunset',
    description: 'A breathtaking digital painting capturing the colors of a sunset over digital mountains.',
    category: 'art',
    creator: mockCreators[0].address,
    royaltyPercentage: 15,
    price: 0.5,
    image: 'https://images.unsplash.com/photo-1578926078328-123456789?w=400&h=400&fit=crop',
    views: 2340,
    likes: 156,
  },
  {
    title: 'Cosmic Symphony',
    description: 'An ambient electronic track blending space sounds with synthesizers, perfect for meditation.',
    category: 'music',
    creator: mockCreators[1].address,
    royaltyPercentage: 10,
    price: 0.2,
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
    views: 5620,
    likes: 423,
  },
  {
    title: 'Urban Explorer',
    description: 'A cinematic short film exploring the hidden corners of metropolitan cities with drone footage.',
    category: 'video',
    creator: mockCreators[2].address,
    royaltyPercentage: 20,
    price: 1.2,
    image: 'https://images.unsplash.com/photo-1485579149c0-123456789?w=400&h=400&fit=crop',
    views: 8934,
    likes: 567,
  },
  {
    title: 'Mountain Majesty',
    description: 'Fine art photography capturing the untouched beauty of alpine peaks during golden hour.',
    category: 'photography',
    creator: mockCreators[3].address,
    royaltyPercentage: 12,
    price: 0.8,
    image: 'https://images.unsplash.com/photo-1506905925346-123456789?w=400&h=400&fit=crop',
    views: 3456,
    likes: 289,
  },
  {
    title: 'Digital Abstraction #7',
    description: 'A unique piece of generative art created using AI algorithms and digital brushstrokes.',
    category: 'art',
    creator: mockCreators[4].address,
    royaltyPercentage: 25,
    price: 0.6,
    image: 'https://images.unsplash.com/photo-1578683078519-123456789?w=400&h=400&fit=crop',
    views: 4521,
    likes: 312,
  },
  {
    title: 'Neon Nights',
    description: 'A synthwave inspired electronic music piece with retro 80s vibes and modern production.',
    category: 'music',
    creator: mockCreators[0].address,
    royaltyPercentage: 10,
    price: 0.15,
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
    views: 6789,
    likes: 445,
  },
  {
    title: 'Ocean Depths',
    description: 'Underwater documentary showcasing marine life and coral ecosystems in stunning 4K quality.',
    category: 'video',
    creator: mockCreators[1].address,
    royaltyPercentage: 18,
    price: 0.95,
    image: 'https://images.unsplash.com/photo-1504384308090-123456789?w=400&h=400&fit=crop',
    views: 7234,
    likes: 523,
  },
  {
    title: 'Cherry Blossoms',
    description: 'Delicate macro photography of spring cherry blossoms with dew drops and soft light.',
    category: 'photography',
    creator: mockCreators[2].address,
    royaltyPercentage: 14,
    price: 0.7,
    image: 'https://images.unsplash.com/photo-1490299036544-123456789?w=400&h=400&fit=crop',
    views: 5123,
    likes: 378,
  },
  {
    title: 'Cyber Punk Portrait',
    description: 'A striking digital art portrait blending cyberpunk aesthetics with classical portraiture techniques.',
    category: 'art',
    creator: mockCreators[3].address,
    royaltyPercentage: 22,
    price: 0.55,
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=400&fit=crop',
    views: 3890,
    likes: 267,
  },
  {
    title: 'Lo-Fi Beats',
    description: 'Chill lo-fi hip-hop beats for studying, working, or just relaxing with friends.',
    category: 'music',
    creator: mockCreators[4].address,
    royaltyPercentage: 8,
    price: 0.1,
    image: 'https://images.unsplash.com/photo-1459749411175-123456789?w=400&h=400&fit=crop',
    views: 12456,
    likes: 892,
  },
]

const generateFileHash = () => {
  return crypto.randomBytes(32).toString('hex')
}

const generateIPFSHash = () => {
  return 'Qm' + crypto.randomBytes(20).toString('hex')
}

const generateTokenId = () => {
  return crypto.randomBytes(32).toString('hex')
}

const generateContractAddress = () => {
  return '0x' + crypto.randomBytes(20).toString('hex')
}

const seedMarketplace = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/creatorchain'

    console.log('🔗 Connecting to MongoDB...')
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB')

    // Clear existing content and NFTs
    console.log('🗑️  Clearing existing data...')
    await Content.deleteMany({})
    await NFT.deleteMany({})
    await User.deleteMany({})
    console.log('✅ Cleared existing data')

    // Create users for each creator
    console.log('👥 Creating creators...')
    const creators = []
    for (const creator of mockCreators) {
      const user = await User.create({
        address: creator.address,
        username: creator.name,
        avatar: creator.avatar,
        bio: `${creator.name} - Digital Creator & NFT Artist`,
        contentUploaded: Math.floor(Math.random() * 10) + 5,
        followers: Math.floor(Math.random() * 5000) + 100,
      })
      creators.push(user)
    }
    console.log(`✅ Created ${creators.length} creators`)

    // Create content items
    console.log('🎨 Creating content items...')
    for (const item of mockContent) {
      const content = await Content.create({
        title: item.title,
        description: item.description,
        category: item.category,
        creator: item.creator,
        ipfsHash: generateIPFSHash(),
        fileHash: generateFileHash(),
        fileType: item.category === 'music' ? 'audio' : item.category === 'video' ? 'video' : 'image',
        fileSize: Math.floor(Math.random() * 50) + 1, // MB
        thumbnail: item.image,
        views: item.views,
        likes: Array(item.likes)
          .fill(0)
          .map(() => mockCreators[Math.floor(Math.random() * mockCreators.length)].address),
        royaltyPercentage: item.royaltyPercentage,
        licensePrice: item.price,
        published: true,
      })

      // Create corresponding NFT
      const purchaseCount = Math.floor(Math.random() * 15) + 1
      const nft = await NFT.create({
        tokenId: generateTokenId(),
        contractAddress: generateContractAddress(),
        creator: item.creator,
        owner: null,
        contentId: content._id,
        title: item.title,
        description: item.description,
        image: item.image,
        ipfsHash: content.ipfsHash,
        price: item.price,
        royaltyPercentage: item.royaltyPercentage,
        totalSales: purchaseCount,
        totalEarnings: purchaseCount * item.price * (1 - 0.05), // 5% platform fee
        views: item.views,
        likes: Array(item.likes)
          .fill(0)
          .map(() => mockCreators[Math.floor(Math.random() * mockCreators.length)].address),
        category: item.category,
        purchaseHistory: Array(purchaseCount)
          .fill(0)
          .map(() => ({
            buyer: mockCreators[Math.floor(Math.random() * mockCreators.length)].address,
            price: item.price,
            timestamp: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random date within last 90 days
          })),
      })

      content.nftTokenId = nft.tokenId
      content.nftContractAddress = nft.contractAddress
      content.published = true
      await content.save()
    }
    console.log(`✅ Created ${mockContent.length} content items with NFTs`)

    // Create some additional NFTs for diversity
    console.log('🎭 Creating additional marketplace items...')
    const categories = ['art', 'music', 'video', 'photography']
    const adjectives = ['Divine', 'Mystic', 'Eternal', 'Radiant', 'Vibrant', 'Serene', 'Cosmic', 'Electric']
    const subjects = ['Dreams', 'Journey', 'Harmony', 'Echo', 'Essence', 'Nebula', 'Energy', 'Aura']

    for (let i = 0; i < 8; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)]
      const title = `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${subjects[Math.floor(Math.random() * subjects.length)]}`
      const creator = mockCreators[Math.floor(Math.random() * mockCreators.length)]
      const price = (Math.random() * 1.5 + 0.1).toFixed(2)
      const royalty = Math.floor(Math.random() * 25) + 5

      const content = await Content.create({
        title,
        description: `A unique ${category} piece created with passion and creativity.`,
        category,
        creator: creator.address,
        ipfsHash: generateIPFSHash(),
        fileHash: generateFileHash(),
        fileType: category === 'music' ? 'audio' : category === 'video' ? 'video' : 'image',
        fileSize: Math.floor(Math.random() * 50) + 1,
        thumbnail: `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000000)}-123456789?w=400&h=400&fit=crop`,
        views: Math.floor(Math.random() * 10000) + 100,
        likes: Array(Math.floor(Math.random() * 500))
          .fill(0)
          .map(() => mockCreators[Math.floor(Math.random() * mockCreators.length)].address),
        royaltyPercentage: royalty,
        licensePrice: parseFloat(price),
        published: true,
      })

      const purchaseCount = Math.floor(Math.random() * 20) + 0
      const nft = await NFT.create({
        tokenId: generateTokenId(),
        contractAddress: generateContractAddress(),
        creator: creator.address,
        owner: null,
        contentId: content._id,
        title,
        description: `A unique ${category} piece created with passion and creativity.`,
        image: content.thumbnail,
        ipfsHash: content.ipfsHash,
        price: parseFloat(price),
        royaltyPercentage: royalty,
        totalSales: purchaseCount,
        totalEarnings: purchaseCount * parseFloat(price) * 0.95,
        views: content.views,
        likes: content.likes,
        category,
        purchaseHistory: Array(purchaseCount)
          .fill(0)
          .map(() => ({
            buyer: mockCreators[Math.floor(Math.random() * mockCreators.length)].address,
            price: parseFloat(price),
            timestamp: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
          })),
      })

      content.nftTokenId = nft.tokenId
      content.nftContractAddress = nft.contractAddress
      await content.save()
    }
    console.log('✅ Created additional marketplace items')

    console.log('🎉 Marketplace seeding completed successfully!')
    console.log(`📊 Summary:`)
    console.log(`  - Creators: ${creators.length}`)
    console.log(`  - Content items: ${mockContent.length + 8}`)
    console.log(`  - Total marketplace items: ${(await NFT.countDocuments())}`)

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding marketplace:', error)
    process.exit(1)
  }
}

seedMarketplace()
