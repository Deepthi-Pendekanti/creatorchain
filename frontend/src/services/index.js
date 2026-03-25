import apiClient from './api'

export const authService = {
  getNonce: (address) =>
    apiClient.post('/auth/nonce', { address }),

  verify: (address, signature, nonce) =>
    apiClient.post('/auth/verify', { address, signature, nonce }),

  getProfile: () =>
    apiClient.get('/auth/profile'),

  logout: () =>
    apiClient.post('/auth/logout'),
}

export const contentService = {
  uploadContent: (formData) =>
    apiClient.post('/content/upload', formData),  // Let axios handle FormData headers automatically

  getContent: (id) =>
    apiClient.get(`/content/${id}`),

  getAllContent: (params = {}) =>
    apiClient.get('/content', { params }),

  deleteContent: (id) =>
    apiClient.delete(`/content/${id}`),

  getMyContent: (params = {}) =>
    apiClient.get('/content/my/content', { params }),
}

export const nftService = {
  mintNFT: (data) =>
    apiClient.post('/nft/mint', data),

  getMyNFTs: () =>
    apiClient.get('/nft/my-nfts'),

  getNFT: (tokenId) =>
    apiClient.get(`/nft/${tokenId}`),

  getAllNFTs: (params = {}) =>
    apiClient.get('/nft', { params }),
}

export const marketplaceService = {
  getMarketplace: (filters = {}) =>
    apiClient.get('/marketplace', { params: filters }),

  buyLicense: (data) =>
    apiClient.post('/marketplace/buy-license', data),

  buyNFT: (data) =>
    apiClient.post('/marketplace/buy-nft', data),

  getFilters: () =>
    apiClient.get('/marketplace/filters'),
}

export const userService = {
  getProfile: (address) =>
    apiClient.get(`/user/${address}`),

  updateProfile: (data) =>
    apiClient.put('/user/profile', data),

  follow: (userId) =>
    apiClient.post(`/user/follow/${userId}`),

  unfollow: (userId) =>
    apiClient.delete(`/user/follow/${userId}`),

  getFollowers: (address) =>
    apiClient.get(`/user/${address}/followers`),

  getFollowing: (address) =>
    apiClient.get(`/user/${address}/following`),

  searchCreators: (query) =>
    apiClient.get('/user/search', { params: { q: query } }),
}

export const dashboardService = {
  getStats: () =>
    apiClient.get('/dashboard/stats'),

  getEarnings: (period = 'month') =>
    apiClient.get('/dashboard/earnings', { params: { period } }),

  getActivity: () =>
    apiClient.get('/dashboard/activity'),

  getEarningsTrend: () =>
    apiClient.get('/dashboard/earnings-trend'),
}

export const notificationService = {
  getNotifications: () =>
    apiClient.get('/notifications'),

  markAsRead: (id) =>
    apiClient.put(`/notifications/${id}/read`),

  deleteNotification: (id) =>
    apiClient.delete(`/notifications/${id}`),

  markAllAsRead: () =>
    apiClient.post('/notifications/mark-all-read'),
}

export const ipfsService = {
  uploadToPinata: (file, pinataJwt) => {
    const formData = new FormData()
    formData.append('file', file)

    return fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${pinataJwt}`,
      },
      body: formData,
    }).then(res => res.json())
  },

  getGatewayUrl: (ipfsHash) => {
    const gateway = import.meta.env.VITE_IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs'
    return `${gateway}/${ipfsHash}`
  },
}

// Smart contract service for royalty management - initialized per instance
export { default as ContentRoyaltyService } from './contentRoyaltyService'
