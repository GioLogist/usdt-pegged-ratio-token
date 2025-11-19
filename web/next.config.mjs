import dotenv from 'dotenv';

dotenv.config();

const config = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_CHAIN_ID: process.env.NEXT_PUBLIC_CHAIN_ID || '11155111',
    NEXT_PUBLIC_PEGGED_TOKEN_ADDRESS: process.env.NEXT_PUBLIC_PEGGED_TOKEN_ADDRESS || '',
    NEXT_PUBLIC_USDT_ADDRESS: process.env.NEXT_PUBLIC_USDT_ADDRESS || '',
    NEXT_PUBLIC_PRICE_PER_TOKEN: process.env.NEXT_PUBLIC_PRICE_PER_TOKEN || '0',
  },
};

export default config;
