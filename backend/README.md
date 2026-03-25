# Backend API Documentation

## Environment Variables

Create a `.env` file with:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/creatorchain
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
JWT_SECRET=your_super_secret_jwt
PORT=5000
NODE_ENV=development
```

## Installation

```bash
cd backend
npm install
```

## Running

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/nonce` - Get nonce for signing
- `POST /api/auth/verify` - Verify signature and login
- `GET /api/auth/profile` - Get user profile (requires auth)
- `POST /api/auth/logout` - Logout

### Content
- `POST /api/content/upload` - Upload content (requires auth)
- `GET /api/content` - Get all content
- `GET /api/content/:id` - Get single content
- `GET /api/content/my/content` - Get user's content (requires auth)
- `DELETE /api/content/:id` - Delete content (requires auth)

### Marketplace
- `GET /api/marketplace` - Get marketplace NFTs
- `GET /api/marketplace/filters` - Get available filters
- `POST /api/marketplace/buy-license` - Buy content license (requires auth)
- `POST /api/marketplace/buy-nft` - Buy NFT (requires auth)

### User
- `GET /api/user/:address` - Get user profile
- `PUT /api/user/profile` - Update profile (requires auth)
- `POST /api/user/follow/:userId` - Follow user (requires auth)
- `DELETE /api/user/follow/:userId` - Unfollow user (requires auth)
- `GET /api/user/:address/followers` - Get followers
- `GET /api/user/:address/following` - Get following
- `GET /api/user/search` - Search creators

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard stats (requires auth)
- `GET /api/dashboard/earnings` - Get earnings data (requires auth)
- `GET /api/dashboard/activity` - Get activity log (requires auth)
- `GET /api/dashboard/earnings-trend` - Get earnings trend (requires auth)

### Notifications
- `GET /api/notifications` - Get notifications (requires auth)
- `PUT /api/notifications/:id/read` - Mark as read (requires auth)
- `DELETE /api/notifications/:id` - Delete notification (requires auth)
- `POST /api/notifications/mark-all-read` - Mark all as read (requires auth)

## Database Models

- **User** - User profiles and metadata
- **Content** - User-uploaded content with IPFS hashes
- **NFT** - Minted NFTs and ownership data
- **Transaction** - All blockchain transactions
- **Notification** - User notifications

## Features

- Wallet authentication with signature verification
- Content upload with duplicate detection
- NFT marketplace with filtering
- User profiles and social features
- Transaction history and analytics
- Real-time notifications (socket.io ready)

