# USDT Pegged Ratio Token

EVM-first implementation of a USDT-pegged ERC20 with a fixed purchase ratio. The repository includes a Solidity contract, Hardhat tests and scripts, and a Wagmi-powered Next.js client that buys directly from the contract using USDT.

## What is included
- **Solidity contract** enforcing a fixed USDT price per token, with owner-controlled price/treasury updates.
- **Hardhat tests** covering minting at the configured ratio and admin controls.
- **Node.js script** to approve USDT and purchase tokens using on-chain transactions.
- **Next.js (Wagmi) client** that connects directly to the contract (no API layer) and walks users through approving USDT and buying tokens.

## Environment
Copy `.env.example` to `.env` and set values for your network.

```
TOKEN_NAME=Pegged Ratio Token
TOKEN_SYMBOL=PRT
RPC_URL=...            # JSON-RPC endpoint (default scripts + Hardhat network override)
CHAIN_ID=11155111      # target chain (e.g., Sepolia)
PRIVATE_KEY=0x...
PEGGED_TOKEN_ADDRESS=0xYourPeggedToken
USDT_ADDRESS=0xYourUSDT
TREASURY_ADDRESS=0xTreasuryRecipient
PRICE_PER_TOKEN=4000000 # 4 USDT with 6 decimals
USDT_AMOUNT=10          # default purchase for script

NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_PEGGED_TOKEN_ADDRESS=0xYourPeggedToken
NEXT_PUBLIC_USDT_ADDRESS=0xYourUSDT
NEXT_PUBLIC_PRICE_PER_TOKEN=4000000
```

## Development

Install dependencies and run the Hardhat test suite:

```
npm install
npm run test
```

Compile the contract:

```
npm run compile
```

### Purchase script

After deployment, set `RPC_URL`, `PRIVATE_KEY`, `PEGGED_TOKEN_ADDRESS`, and `USDT_ADDRESS` in `.env`, then run:

```
npx hardhat run scripts/purchase.ts --network custom
```

### Deployment

Configure `TOKEN_NAME`, `TOKEN_SYMBOL`, `USDT_ADDRESS`, `TREASURY_ADDRESS`, and `PRICE_PER_TOKEN` in `.env`, then deploy the PeggedToken contract using your configured account:

```
npx hardhat run scripts/deploy.ts --network custom
```

The script prints the deployed PeggedToken address so you can feed it back into `.env` for the purchase script and web client.

### Next.js client

Configure the `NEXT_PUBLIC_*` variables and start the dev server:

```
npm run dev:web
```

The UI connects to the configured chain using Wagmi and MetaMask/Injected provider to approve USDT and call `buy` directly.
