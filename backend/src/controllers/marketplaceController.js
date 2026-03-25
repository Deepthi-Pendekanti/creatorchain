import Transaction from '../models/Transaction.js'
import NFT from '../models/NFT.js'
import { formatAddress } from '../utils/crypto.js'

export const getMarketplace = async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      sort = '-createdAt',
      limit = 20,
      skip = 0,
    } = req.query

    const filter = {}

    if (category && category !== 'all') {
      filter.category = category
    }

    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = parseFloat(minPrice)
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice)
    }

    const nfts = await NFT.find(filter)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .catch(() => [])

    const total = await NFT.countDocuments(filter).catch(() => 0)

    res.json({
      nfts: nfts || [],
      total: total || 0,
      pages: Math.ceil((total || 0) / parseInt(limit)),
    })
  } catch (error) {
    console.error('Marketplace getMarketplace error:', error)
    res.json({
      nfts: [],
      total: 0,
      pages: 0,
    })
  }
}

export const buyLicense = async (req, res) => {
  try {
    const { contentId, amount, transactionHash } = req.body
    const buyer = req.user.address

    // Record transaction
    const transaction = await Transaction.create({
      type: 'license',
      from: formatAddress(buyer),
      amount,
      contentId,
      transactionHash,
      status: 'pending',
      method: 'buyLicense',
    })

    res.json({
      message: 'License purchase initiated',
      transaction,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const buyNFT = async (req, res) => {
  try {
    const { nftId, amount, transactionHash } = req.body
    const buyer = req.user.address

    // Record transaction
    const transaction = await Transaction.create({
      type: 'purchase',
      from: formatAddress(buyer),
      amount,
      nftId,
      transactionHash,
      status: 'pending',
      method: 'buyNFT',
    })

    res.json({
      message: 'NFT purchase initiated',
      transaction,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getFilters = async (req, res) => {
  try {
    const categories = ['art', 'music', 'video', 'photography', 'writing']
    const priceRanges = [
      { label: '0 - 1 ETH', min: 0, max: 1 },
      { label: '1 - 5 ETH', min: 1, max: 5 },
      { label: '5 - 10 ETH', min: 5, max: 10 },
      { label: '10+ ETH', min: 10, max: 1000 },
    ]

    res.json({
      categories,
      priceRanges,
      sortOptions: [
        { value: '-createdAt', label: 'Newest' },
        { value: 'price', label: 'Price: Low to High' },
        { value: '-price', label: 'Price: High to Low' },
        { value: '-views', label: 'Most Viewed' },
      ],
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
