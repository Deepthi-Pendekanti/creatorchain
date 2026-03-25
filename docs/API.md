# CreatorChain API Documentation

## Base URL
`http://localhost:5000/api`

## Authentication

All protected endpoints require Bearer token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### GET /auth/nonce
Get a one-time nonce for signing

**Request:**
```json
{
  "address": "0x1234..."
}
```

**Response:**
```json
{
  "nonce": "abc123def456..."
}
```

---

### POST /auth/verify
Verify signature and login

**Request:**
```json
{
  "address": "0x1234...",
  "signature": "0x1234...",
  "nonce": "abc123def456..."
}
```

**Response:**
```json
{
  "token": "eyJhbGc...",
  "user": {
    "address": "0x1234...",
    "username": "creator_123",
    "email": null,
    "avatar": null
  }
}
```

---

### GET /auth/profile
Get authenticated user profile (Requires Auth)

**Response:**
```json
{
  "_id": "507f...",
  "address": "0x1234...",
  "username": "creator_123",
  "email": "user@example.com",
  "avatar": "ipfs://...",
  "bio": "Digital creator",
  "followers": ["0xabcd...", "0xef01..."],
  "following": [],
  "verified": false,
  "totalEarnings": 1000,
  "nftsCreated": 12,
  "contentUploaded": 25,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

## Content Endpoints

### POST /content/upload
Upload new content (Requires Auth)

**Request:** (multipart/form-data)
```
file: <binary file>
title: "My Artwork"
description: "Beautiful digital art"
category: "art"
royalty: 10
price: "0.5"
```

**Response:**
```json
{
  "message": "Content uploaded successfully",
  "content": {
    "id": "507f...",
    "ipfsHash": "Qm1234...",
    "fileHash": "sha256hash",
    "title": "My Artwork"
  }
}
```

---

### GET /content
Get all published content

**Query Parameters:**
- `category` - Filter by category (art, music, video, etc.)
- `limit` - Items per page (default: 20)
- `skip` - Pagination offset (default: 0)
- `sort` - Sort field (default: -createdAt)

**Response:**
```json
{
  "content": [
    {
      "_id": "507f...",
      "title": "NFT #1",
      "creator": "0x1234...",
      "ipfsHash": "Qm1234...",
      "views": 1250,
      "likes": [/* array */],
      "licensePrice": 0.5,
      "royaltyPercentage": 10,
      "category": "art",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 250,
  "pages": 13
}
```

---

### GET /content/:id
Get specific content

**Response:** (Same as content object in GET /content)

---

### GET /content/my/content
Get user's uploaded content (Requires Auth)

**Response:**
```json
[
  {
    "_id": "507f...",
    "title": "My Content",
    "views": 500,
    "likes": [],
    "totalEarnings": 50,
    "usageCount": 25
  }
]
```

---

### DELETE /content/:id
Delete content (Requires Auth)

**Response:**
```json
{
  "message": "Content deleted"
}
```

---

## User Endpoints

### GET /user/:address
Get user profile by address

**Response:** (Same as /auth/profile)

---

### PUT /user/profile
Update user profile (Requires Auth)

**Request:**
```json
{
  "username": "new_username",
  "bio": "Updated bio",
  "avatar": "ipfs://...",
  "website": "https://example.com",
  "socialLinks": {
    "twitter": "@handle",
    "instagram": "handle",
    "discord": "handle#0000"
  }
}
```

**Response:**
```json
{
  "message": "Profile updated",
  "user": {...}
}
```

---

### POST /user/follow/:userId
Follow a creator (Requires Auth)

**Response:**
```json
{
  "message": "Followed successfully"
}
```

---

### DELETE /user/follow/:userId
Unfollow a creator (Requires Auth)

**Response:**
```json
{
  "message": "Unfollowed successfully"
}
```

---

### GET /user/:address/followers
Get user's followers

**Response:**
```json
[
  {
    "address": "0x1234...",
    "username": "follower",
    "avatar": "ipfs://..."
  }
]
```

---

### GET /user/:address/following
Get user's following list

**Response:** (Same as followers)

---

### GET /user/search?q=query
Search creators

**Response:**
```json
[
  {
    "address": "0x1234...",
    "username": "creator",
    "bio": "Digital artist",
    "followers": 125
  }
]
```

---

## Marketplace Endpoints

### GET /marketplace
Get marketplace NFTs with filtering

**Query Parameters:**
- `category` - Filter by category
- `minPrice` - Minimum ETH price
- `maxPrice` - Maximum ETH price
- `sort` - Sort by field
- `limit` - Items per page
- `skip` - Pagination offset

**Response:**
```json
{
  "nfts": [
    {
      "_id": "507f...",
      "tokenId": "1",
      "title": "NFT Title",
      "creator": "0x1234...",
      "price": 0.5,
      "views": 1000,
      "likes": [],
      "image": "ipfs://...",
      "description": "NFT description"
    }
  ],
  "total": 500,
  "pages": 25
}
```

---

### GET /marketplace/filters
Get available filters

**Response:**
```json
{
  "categories": ["art", "music", "video", "photography", "writing"],
  "priceRanges": [
    {"label": "0 - 1 ETH", "min": 0, "max": 1},
    {"label": "1 - 5 ETH", "min": 1, "max": 5}
  ],
  "sortOptions": [
    {"value": "-createdAt", "label": "Newest"},
    {"value": "price", "label": "Price: Low to High"}
  ]
}
```

---

### POST /marketplace/buy-license
Purchase a content license (Requires Auth)

**Request:**
```json
{
  "contentId": "507f...",
  "amount": 0.5,
  "transactionHash": "0x1234..."
}
```

**Response:**
```json
{
  "message": "License purchase initiated",
  "transaction": {
    "_id": "507f...",
    "type": "license",
    "status": "pending",
    "amount": 0.5
  }
}
```

---

### POST /marketplace/buy-nft
Purchase an NFT (Requires Auth)

**Request:**
```json
{
  "nftId": "507f...",
  "amount": 2.5,
  "transactionHash": "0x1234..."
}
```

**Response:** (Same as buy-license)

---

## Dashboard Endpoints

### GET /dashboard/stats
Get user dashboard statistics (Requires Auth)

**Response:**
```json
{
  "totalEarnings": 5000,
  "totalViews": 50000,
  "totalUploads": 15,
  "totalSales": 25,
  "contentCount": 15
}
```

---

### GET /dashboard/earnings
Get earnings trend data (Requires Auth)

**Query Parameters:**
- `period` - "week", "month", "year" (default: "month")

**Response:**
```json
[
  {"date": "Mon", "earnings": 50},
  {"date": "Tue", "earnings": 75},
  {"date": "Wed", "earnings": 60}
]
```

---

### GET /dashboard/activity
Get recent activity log (Requires Auth)

**Response:**
```json
[
  {
    "type": "purchase",
    "from": "0xbuyer...",
    "amount": 2.5,
    "status": "confirmed",
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

---

## Notification Endpoints

### GET /notifications
Get user notifications (Requires Auth)

**Response:**
```json
[
  {
    "_id": "507f...",
    "type": "earning",
    "title": "You earned $50!",
    "message": "Your NFT was purchased",
    "read": false,
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

---

### PUT /notifications/:id/read
Mark notification as read (Requires Auth)

**Response:**
```json
{
  "message": "Notification marked as read"
}
```

---

### DELETE /notifications/:id
Delete notification (Requires Auth)

**Response:**
```json
{
  "message": "Notification deleted"
}
```

---

### POST /notifications/mark-all-read
Mark all notifications as read (Requires Auth)

**Response:**
```json
{
  "message": "All notifications marked as read"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "message": "Error description"
}
```

**Common Status Codes:**
- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Access denied
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `500 Internal Server Error` - Server error

---

## Rate Limiting

API is rate limited to prevent abuse:
- 100 requests per 15 minutes per IP
- 1000 requests per hour per IP

---

## WebSocket Events (Real-time)

Socket.io for real-time updates:

```javascript
// Connect
const socket = io('http://localhost:5000');

// Listen for notifications
socket.on('notification', (data) => {
  console.log('New notification:', data);
});

// Listen for earnings updates
socket.on('earnings', (data) => {
  console.log('Earnings update:', data);
});
```

---

Last Updated: January 2024
