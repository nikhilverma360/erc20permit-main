# ERC20 Permit Signature API

A Node.js/Express backend API for generating ERC20 permit signatures with v, r, s values. This API implements the EIP-712 standard for typed data signing and provides endpoints to generate permit signatures and retrieve token information.

## Features

- 🔐 Generate ERC20 permit signatures (v, r, s values)
- 📊 Get token information (name, nonce, decimals, symbol)
- 🛡️ Built-in security features (helmet, CORS, rate limiting)
- ✅ Input validation and error handling
- 🌐 Support for multiple blockchain networks
- 📝 Comprehensive API documentation

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd erc20permit
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### 1. Health Check
```
GET /health
```
Returns server status and timestamp.

### 2. Generate Permit Signature
```
POST /api/generate-permit
```

**Request Body:**
```json
{
  "privateKey": "0x1234567890abcdef...",
  "tokenAddress": "0xA0b86a33E6C6c89c6CCa35A1f00d7BF63f51d9eB",
  "owner": "0x742d35Cc6E98C3E7c5A5c0a8b6a4E10A99D87D8A",
  "spender": "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
  "value": "100000000",
  "deadline": 1672531200,
  "tokenName": "USDT",
  "chainId": "1",
  "nonce": "0"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "v": 27,
    "r": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    "s": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    "signature": "0x...",
    "message": { ... },
    "domain": { ... }
  }
}
```

### 3. Get Token Information
```
POST /api/token-info
```

**Request Body:**
```json
{
  "tokenAddress": "0xA0b86a33E6C6c89c6CCa35A1f00d7BF63f51d9eB",
  "ownerAddress": "0x742d35Cc6E98C3E7c5A5c0a8b6a4E10A99D87D8A",
  "rpcUrl": "https://mainnet.infura.io/v3/YOUR_PROJECT_ID"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "Tether USD",
    "nonce": "5",
    "decimals": 6,
    "symbol": "USDT"
  }
}
```

## Usage Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

// Generate permit signature
async function generatePermit() {
  try {
    const response = await axios.post('http://localhost:3000/api/generate-permit', {
      privateKey: 'your-private-key',
      tokenAddress: '0xA0b86a33E6C6c89c6CCa35A1f00d7BF63f51d9eB',
      owner: '0x742d35Cc6E98C3E7c5A5c0a8b6a4E10A99D87D8A',
      spender: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
      value: '100000000',
      deadline: Math.floor(Date.now() / 1000) + 3600,
      tokenName: 'USDT',
      chainId: '1',
      nonce: '0'
    });

    const { v, r, s } = response.data.data;
    console.log('v:', v);
    console.log('r:', r);
    console.log('s:', s);
    
    return { v, r, s };
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

// Get token info
async function getTokenInfo() {
  try {
    const response = await axios.post('http://localhost:3000/api/token-info', {
      tokenAddress: '0xA0b86a33E6C6c89c6CCa35A1f00d7BF63f51d9eB',
      ownerAddress: '0x742d35Cc6E98C3E7c5A5c0a8b6a4E10A99D87D8A'
    });

    console.log('Token Info:', response.data.data);
    return response.data.data;
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}
```

### cURL

```bash
# Generate permit signature
curl -X POST http://localhost:3000/api/generate-permit \
  -H "Content-Type: application/json" \
  -d '{
    "privateKey": "your-private-key",
    "tokenAddress": "0xA0b86a33E6C6c89c6CCa35A1f00d7BF63f51d9eB",
    "owner": "0x742d35Cc6E98C3E7c5A5c0a8b6a4E10A99D87D8A",
    "spender": "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
    "value": "100000000",
    "deadline": 1672531200,
    "tokenName": "USDT",
    "chainId": "1",
    "nonce": "0"
  }'

# Get token info
curl -X POST http://localhost:3000/api/token-info \
  -H "Content-Type: application/json" \
  -d '{
    "tokenAddress": "0xA0b86a33E6C6c89c6CCa35A1f00d7BF63f51d9eB",
    "ownerAddress": "0x742d35Cc6E98C3E7c5A5c0a8b6a4E10A99D87D8A"
  }'
```

## Security Features

- **Helmet**: Security headers for Express
- **CORS**: Configurable cross-origin resource sharing
- **Rate Limiting**: Prevents abuse with configurable limits
- **Input Validation**: Comprehensive validation of all inputs
- **Error Handling**: Secure error messages without exposing internals

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `DEFAULT_MAINNET_RPC` | Default mainnet RPC URL | - |
| `DEFAULT_POLYGON_RPC` | Default Polygon RPC URL | - |
| `DEFAULT_GOERLI_RPC` | Default Goerli RPC URL | - |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "missingFields": ["field1", "field2"] // Only for validation errors
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Bad Request (validation errors)
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

## Testing

Test the API endpoints using the provided examples or tools like:
- [Postman](https://www.postman.com/)
- [Insomnia](https://insomnia.rest/)
- [cURL](https://curl.se/)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the existing issues
2. Create a new issue with detailed information
3. Include error messages and request/response examples

## Disclaimer

⚠️ **Security Warning**: This API handles private keys. Never expose this API publicly without proper authentication and authorization. Always use HTTPS in production and implement proper access controls. 