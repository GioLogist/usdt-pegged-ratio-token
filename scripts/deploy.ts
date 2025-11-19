import { config as loadEnv } from "dotenv";
import { ethers } from "hardhat";

loadEnv();

async function main() {
  const name = process.env.TOKEN_NAME;
  const symbol = process.env.TOKEN_SYMBOL;
  const usdtAddress = process.env.USDT_ADDRESS;
  const pricePerToken = process.env.PRICE_PER_TOKEN;
  const treasury = process.env.TREASURY_ADDRESS;

  if (!name || !symbol || !usdtAddress || !pricePerToken || !treasury) {
    throw new Error(
      "TOKEN_NAME, TOKEN_SYMBOL, USDT_ADDRESS, PRICE_PER_TOKEN, and TREASURY_ADDRESS must be set in the environment"
    );
  }

  const price = BigInt(pricePerToken);

  const [deployer] = await ethers.getSigners();
  console.log(`Deploying PeggedToken with ${deployer.address}`);

  const PeggedToken = await ethers.getContractFactory("PeggedToken");
  const pegged = await PeggedToken.deploy(name, symbol, usdtAddress, price, treasury);
  await pegged.waitForDeployment();

  console.log(`PeggedToken deployed to ${await pegged.getAddress()}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
