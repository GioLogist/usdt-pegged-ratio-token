import { config as loadEnv } from "dotenv";
import { ethers } from "ethers";
import PeggedArtifact from "../artifacts/contracts/PeggedToken.sol/PeggedToken.json";
import USDTArtifact from "../artifacts/contracts/mocks/MockUSDT.sol/MockUSDT.json";

loadEnv();

async function main() {
  const rpcUrl = process.env.RPC_URL;
  const privateKey = process.env.PRIVATE_KEY;
  const peggedTokenAddress = process.env.PEGGED_TOKEN_ADDRESS;
  const usdtAddress = process.env.USDT_ADDRESS;
  const usdtAmount = process.env.USDT_AMOUNT || "10"; // default 10 USDT

  if (!rpcUrl || !privateKey || !peggedTokenAddress || !usdtAddress) {
    throw new Error("RPC_URL, PRIVATE_KEY, PEGGED_TOKEN_ADDRESS, and USDT_ADDRESS are required");
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  const pegged = new ethers.Contract(peggedTokenAddress, PeggedArtifact.abi, wallet);
  const usdt = new ethers.Contract(usdtAddress, USDTArtifact.abi, wallet);

  const decimals = await usdt.decimals();
  const spendAmount = ethers.parseUnits(usdtAmount, decimals);

  console.log(`Approving ${usdtAmount} USDT for spending...`);
  const approveTx = await usdt.approve(peggedTokenAddress, spendAmount);
  await approveTx.wait();
  console.log(`Approved in tx ${approveTx.hash}`);

  console.log("Buying pegged tokens...");
  const buyTx = await pegged.buy(spendAmount);
  const receipt = await buyTx.wait();
  console.log(`Purchased tokens in tx ${receipt?.hash}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
