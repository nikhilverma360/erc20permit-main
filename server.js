const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { ethers } = require('ethers');
require('dotenv').config();

const { generatePermitSignature, getTokenInfo } = require('./utils/permitUtils');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Generate permit signature endpoint
app.post('/api/generate-permit', async (req, res) => {
  try {
    const {
      privateKey,
      tokenAddress,
      owner,
      spender,
      value,
      deadline,
      tokenName,
      chainId,
      nonce,
      rpcUrl
    } = req.body;

    // Validate required fields
    const requiredFields = ['privateKey', 'tokenAddress', 'owner', 'spender', 'value', 'deadline'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        error: 'Missing required fields',
        missingFields,
        requiredFields
      });
    }

    // Validate addresses
    if (!ethers.utils.isAddress(tokenAddress) || 
        !ethers.utils.isAddress(owner) || 
        !ethers.utils.isAddress(spender)) {
      return res.status(400).json({
        error: 'Invalid address format',
        message: 'tokenAddress, owner, and spender must be valid Ethereum addresses'
      });
    }

    // Generate permit signature
    const result = await generatePermitSignature({
      privateKey,
      tokenAddress,
      owner,
      spender,
      value,
      deadline,
      tokenName,
      chainId,
      nonce
    });

    res.json({
      success: true,
      data: {
        v: result.v,
        r: result.r,
        s: result.s,
        signature: result.signature,
        message: result.message,
        domain: result.domain
      }
    });

  } catch (error) {
    console.error('Error generating permit signature:', error);
    res.status(500).json({
      error: 'Failed to generate permit signature',
      message: error.message
    });
  }
});

// Get token info endpoint
app.post('/api/token-info', async (req, res) => {
  try {
    const { tokenAddress, ownerAddress, rpcUrl } = req.body;

    // Validate required fields
    if (!tokenAddress || !ownerAddress) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'tokenAddress and ownerAddress are required'
      });
    }

    // Validate addresses
    if (!ethers.utils.isAddress(tokenAddress) || !ethers.utils.isAddress(ownerAddress)) {
      return res.status(400).json({
        error: 'Invalid address format',
        message: 'tokenAddress and ownerAddress must be valid Ethereum addresses'
      });
    }

    // Get token info
    const tokenInfo = await getTokenInfo(tokenAddress, ownerAddress, rpcUrl);

    res.json({
      success: true,
      data: tokenInfo
    });

  } catch (error) {
    console.error('Error getting token info:', error);
    res.status(500).json({
      error: 'Failed to get token info',
      message: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: 'The requested endpoint does not exist'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 ERC20 Permit API server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Generate permit: POST http://localhost:${PORT}/api/generate-permit`);
  console.log(`ℹ️  Get token info: POST http://localhost:${PORT}/api/token-info`);
}); 