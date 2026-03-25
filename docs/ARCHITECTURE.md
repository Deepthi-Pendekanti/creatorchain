# CreatorChain - Architecture & Deployment Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Browser                              │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  CreatorChain Frontend (React + Vite)                      │ │
│  │  - Wallet Connection (MetaMask)                            │ │
│  │  - Content Upload, Marketplace, Dashboard                  │ │
│  │  - Real-time animations & notifications                    │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↕
                         HTTPS/WebSocket
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                   Node.js + Express Backend                      │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  API Routes (auth, content, marketplace, user, dashboard) │ │
│  │  Controllers & Business Logic                              │ │
│  │  Token Verification & Authentication                       │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
           ↕                      ↕                      ↕
         HTTP                    HTTP                   HTTP
           ↕                      ↕                      ↕
    ┌───────────────┐      ┌──────────────┐      ┌──────────────┐
    │   MongoDB     │      │ Ethereum RPC │      │   IPFS/Pinata│
    │   (Data)      │      │  (Blockchain)│      │  (Storage)   │
    └───────────────┘      └──────────────┘      └──────────────┘
```

## Data Flow

### Content Upload Flow
1. User uploads file in React frontend
2. Frontend sends to backend with JWT token
3. Backend calculates file hash (duplicate check)
4. File stored in IPFS/Pinata
5. Content record saved in MongoDB
6. Backend returns IPFS hash to frontend
7. User initiates NFT mint via MetaMask
8. Smart contract mints NFT with metadata
9. Transaction recorded in database

### NFT Purchase Flow
1. User browses marketplace
2. Selects NFT and clicks "Buy"
3. Frontend initiates MetaMask transaction
4. Payment smart contract executes
5. Royalties distributed automatically
6. NFT transferred to buyer
7. Transaction confirmed on blockchain
8. Backend updates ownership records
9. Seller receives earnings notification

### Authentication Flow
1. User clicks "Connect Wallet"
2. MetaMask opens, user approves connection
3. Frontend requests nonce from backend
4. Backend generates random nonce
5. User signs nonce with private key
6. Frontend sends signature + nonce to backend
7. Backend verifies signature
8. Backend creates JWT token
9. Frontend stores token in localStorage
10. Future requests include token in header

## Deployment Architecture

### Development
```
Local Machine
├── Frontend (npm run dev) → localhost:3000
├── Backend (npm run dev) → localhost:5000
└── MongoDB → localhost:27017
```

### Production (Docker)
```
Docker Host
├── Container: frontend:3000
├── Container: backend:5000
└── Container: mongodb:27017
```

### Cloud Deployment
```
Frontend Deployment (Vercel/Netlify)
├── GitHub integration
├── Auto-deploy on push
└── Global CDN

Backend Deployment (Railway/Render)
├── GitHub integration
├── Environment variables
├── Auto-scaling
└── Database backup

Smart Contracts (Ethereum)
├── Sepolia Testnet (development)
└── Ethereum Mainnet (production)
```

## Security Layers

### Frontend
- CSP headers for XSS prevention
- HTTPS only communications
- Encrypted local storage
- MetaMask signature verification

### Backend
- Helmet security headers
- CORS configuration
- JWT token validation
- Rate limiting
- Input validation with Joi
- SQL injection prevention (MongoDB)

### Smart Contracts
- Re-entrancy guards
- Ownable access control
- SafeERC721 transfers
- Input bounds checking
- Event logging

### Database
- MongoDB authentication
- Connection encryption
- Index on sensitive fields
- Regular backups

## Scalability Considerations

### Horizontal Scaling
- Load balancer for API servers
- Stateless auth (JWT)
- Caching layer (Redis)
- CDN for static assets

### Vertical Scaling
- Optimize database queries
- Implement pagination
- Compress IPFS uploads
- Cache frequently accessed data

### Future Optimizations
- GraphQL API for efficient querying
- WebSocket real-time updates
- Message queues (RabbitMQ)
- Microservices architecture
- IPFS pinning with Filecoin

## Monitoring & Alerting

### Application Metrics
```
- API response times
- Error rates
- Database query time
- User authentication success rate
- Transaction confirmation time
```

### Infrastructure Metrics
```
- CPU usage
- Memory usage
- Disk space
- Network bandwidth
- Container health
```

### Tools
- PM2 for process management
- LogRocket for frontend
- Sentry for error tracking
- New Relic for APM
- Prometheus + Grafana for metrics

## Backup & Recovery

### Database Backups
- Automated daily backups
- Monthly archive storage
- Point-in-time recovery
- Geo-redundant copies

### Smart Contract Upgrades
- Proxy pattern for upgradeable contracts
- Timelock for administrative actions
- Multi-sig governance

## Disaster Recovery Plan

### RTO: 1 hour
### RPO: 1 hour

1. Health check monitoring
2. Automatic failover
3. Data restoration from backups
4. DNS failover to secondary regions

## Performance Optimization

### Frontend
- Code splitting with Vite
- Image optimization with WebP
- Lazy loading components
- CSS-in-JS optimization
- Service worker for offline

### Backend
- Database indexing
- Query optimization
- Caching strategies
- Connection pooling
- Compression middleware

### Blockchain
- Batch transactions
- Event aggregation
- Off-chain signing
- Layer 2 optimization (future)

