const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000';

// Example: Generate permit signature for USDC
async function exampleUSDC() {
  console.log('🔐 Example: Generating USDC Permit Signature\n');
  
  try {
    // Step 1: Get token info first
    console.log('Step 1: Getting token info...');
    const tokenResponse = await axios.post(`${API_BASE_URL}/api/token-info`, {
      tokenAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC on mainnet
      ownerAddress: '0x415cc8ed3aEBB13E04B6151cFe8f27e3E413126b' // Your address
    });
    
    const tokenInfo = tokenResponse.data.data;
    console.log('✅ Token Info:', tokenInfo);
    
    // Step 2: Generate permit signature
    console.log('\nStep 2: Generating permit signature...');
    const permitResponse = await axios.post(`${API_BASE_URL}/api/generate-permit`, {
      privateKey: '0x07511078550fa2d972c43400966a395141d43eacda357ca30950f1ab1d3836c3', // Your private key
      tokenAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      owner: '0x415cc8ed3aEBB13E04B6151cFe8f27e3E413126b',
      spender: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D', // Uniswap Router
      value: '100000000', // 100 USDC (6 decimals)
      deadline: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
      tokenName: tokenInfo.name,
      chainId: '1', // Ethereum mainnet
      nonce: tokenInfo.nonce
    });
    
    const { v, r, s } = permitResponse.data.data;
    console.log('✅ Permit Signature Generated!');
    console.log('v:', v);
    console.log('r:', r);
    console.log('s:', s);
    
    console.log('\n📝 Use these values in your smart contract:');
    console.log(`permit(${permitResponse.data.data.message.owner}, ${permitResponse.data.data.message.spender}, ${permitResponse.data.data.message.value}, ${permitResponse.data.data.message.deadline}, ${v}, "${r}", "${s}")`);
    
    return { v, r, s };
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    return null;
  }
}

// Example: Get token info for different tokens
async function exampleTokenInfo() {
  console.log('\n📊 Example: Getting Token Information\n');
  
  const tokens = [
    {
      name: 'USDC',
      address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      owner: '0x415cc8ed3aEBB13E04B6151cFe8f27e3E413126b'
    },
    {
      name: 'DAI',
      address: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
      owner: '0x415cc8ed3aEBB13E04B6151cFe8f27e3E413126b'
    }
  ];
  
  for (const token of tokens) {
    try {
      console.log(`Getting info for ${token.name}...`);
      const response = await axios.post(`${API_BASE_URL}/api/token-info`, {
        tokenAddress: token.address,
        ownerAddress: token.owner
      });
      
      console.log(`✅ ${token.name}:`, response.data.data);
    } catch (error) {
      console.error(`❌ ${token.name}:`, error.response?.data || error.message);
    }
  }
}

// Example: Custom deadline and amount
async function exampleCustomPermit() {
  console.log('\n⚙️  Example: Custom Deadline and Amount\n');
  
  try {
    // Custom deadline: 24 hours from now
    const customDeadline = Math.floor(Date.now() / 1000) + (24 * 3600);
    
    // Custom amount: 500 USDC
    const customAmount = '500000000'; // 500 USDC with 6 decimals
    
    console.log('Custom deadline:', new Date(customDeadline * 1000).toISOString());
    console.log('Custom amount: 500 USDC');
    
    // Get token info
    const tokenResponse = await axios.post(`${API_BASE_URL}/api/token-info`, {
      tokenAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      ownerAddress: '0x415cc8ed3aEBB13E04B6151cFe8f27e3E413126b'
    });
    
    const tokenInfo = tokenResponse.data.data;
    
    // Generate permit with custom values
    const permitResponse = await axios.post(`${API_BASE_URL}/api/generate-permit`, {
      privateKey: '0x07511078550fa2d972c43400966a395141d43eacda357ca30950f1ab1d3836c3',
      tokenAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      owner: '0x415cc8ed3aEBB13E04B6151cFe8f27e3E413126b',
      spender: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
      value: customAmount,
      deadline: customDeadline,
      tokenName: tokenInfo.name,
      chainId: '1',
      nonce: tokenInfo.nonce
    });
    
    const { v, r, s } = permitResponse.data.data;
    console.log('✅ Custom permit generated!');
    console.log('v:', v);
    console.log('r:', r);
    console.log('s:', s);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

// Main function
async function main() {
  console.log('🚀 ERC20 Permit API Examples\n');
  console.log('Make sure the API server is running on http://localhost:3000\n');
  
  try {
    // Test health check first
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log('✅ API Server Status:', healthResponse.data.status);
    
    // Run examples
    await exampleUSDC();
    await exampleTokenInfo();
    await exampleCustomPermit();
    
    console.log('\n✨ All examples completed successfully!');
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.error('❌ Cannot connect to API server. Please start the server first with: npm start');
    } else {
      console.error('❌ Error:', error.message);
    }
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  exampleUSDC,
  exampleTokenInfo,
  exampleCustomPermit
}; 