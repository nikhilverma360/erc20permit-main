const { ethers } = require('ethers');

/**
 * Generates v, r, s values for ERC20 permit signature
 * @param {string} privateKey - The private key to sign with
 * @param {string} tokenAddress - The ERC20 token contract address
 * @param {string} owner - The token owner address
 * @param {string} spender - The address being approved to spend
 * @param {string} value - The amount to approve (in token units)
 * @param {number} deadline - Unix timestamp when permit expires
 * @param {string} tokenName - The token name (from token contract)
 * @param {string} chainId - The chain ID
 * @param {string} nonce - The current nonce for the owner (from token contract)
 * @returns {Object} Object containing v, r, s values
 */
async function generatePermitSignature({
  privateKey,
  tokenAddress,
  owner,
  spender,
  value,
  deadline,
  tokenName,
  chainId,
  nonce
}) {
  // Create wallet from private key
  const wallet = new ethers.Wallet(privateKey);
  
  // EIP-712 domain separator
  const domain = {
    name: tokenName,
    version: '1',
    chainId: chainId,
    verifyingContract: tokenAddress
  };
  
  // EIP-712 Permit type definition
  const types = {
    Permit: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
      { name: 'value', type: 'uint256' },
      { name: 'nonce', type: 'uint256' },
      { name: 'deadline', type: 'uint256' }
    ]
  };
  
  // Permit message
  const message = {
    owner: owner,
    spender: spender,
    value: value,
    nonce: nonce,
    deadline: deadline
  };
  
  try {
    // Sign the typed data
    const signature = await wallet._signTypedData(domain, types, message);
    
    // Split signature into v, r, s components
    const splitSig = ethers.utils.splitSignature(signature);
    
    return {
      v: splitSig.v,
      r: splitSig.r,
      s: splitSig.s,
      signature: signature,
      message: message,
      domain: domain
    };
  } catch (error) {
    throw new Error(`Failed to generate permit signature: ${error.message}`);
  }
}

/**
 * Helper function to get token info (name and nonce) from contract
 * @param {string} tokenAddress - The ERC20 token contract address
 * @param {string} ownerAddress - The owner address to get nonce for
 * @param {string} rpcUrl - Optional RPC URL (uses default if not provided)
 * @returns {Object} Token name and owner's current nonce
 */
async function getTokenInfo(tokenAddress, ownerAddress, rpcUrl = null) {
  try {
    // Use provided RPC URL or default to mainnet
    const providerUrl = rpcUrl || 'https://eth.llamarpc.com';
    const provider = new ethers.providers.JsonRpcProvider(providerUrl);
    
    // Wait for provider to be ready
    await provider.ready;
    
    // ERC20 Permit ABI (minimal)
    const permitAbi = [
      'function name() view returns (string)',
      'function nonces(address owner) view returns (uint256)',
      'function decimals() view returns (uint8)',
      'function symbol() view returns (string)'
    ];
    
    const tokenContract = new ethers.Contract(tokenAddress, permitAbi, provider);
    
    const [name, nonce, decimals, symbol] = await Promise.all([
      tokenContract.name(),
      tokenContract.nonces(ownerAddress),
      tokenContract.decimals(),
      tokenContract.symbol()
    ]);
    
    return {
      name: name,
      nonce: nonce.toString(),
      decimals: decimals,
      symbol: symbol
    };
  } catch (error) {
    throw new Error(`Failed to get token info: ${error.message}`);
  }
}

/**
 * Helper function to create a deadline timestamp
 * @param {number} hoursFromNow - Hours from now for the deadline
 * @returns {number} Unix timestamp
 */
function createDeadline(hoursFromNow = 1) {
  return Math.floor(Date.now() / 1000) + (hoursFromNow * 3600);
}

/**
 * Helper function to parse token amount with decimals
 * @param {string} amount - Human readable amount (e.g., "100.5")
 * @param {number} decimals - Token decimals
 * @returns {string} Parsed amount in wei
 */
function parseTokenAmount(amount, decimals) {
  return ethers.utils.parseUnits(amount, decimals).toString();
}

/**
 * Helper function to format token amount from wei
 * @param {string} weiAmount - Amount in wei
 * @param {number} decimals - Token decimals
 * @returns {string} Formatted amount
 */
function formatTokenAmount(weiAmount, decimals) {
  return ethers.utils.formatUnits(weiAmount, decimals);
}

module.exports = {
  generatePermitSignature,
  getTokenInfo,
  createDeadline,
  parseTokenAmount,
  formatTokenAmount
}; 