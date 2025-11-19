import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

const PRICE_PER_TOKEN = 4_000_000; // 4 USDT with 6 decimals

async function deployFixture() {
  const [deployer, buyer, treasury] = await ethers.getSigners();
  const MockUSDT = await ethers.getContractFactory("MockUSDT");
  const usdt = await MockUSDT.deploy();
  await usdt.mint(buyer.address, 1_000_000_000);

  const Pegged = await ethers.getContractFactory("PeggedToken");
  const token = await Pegged.deploy(
    "PeggedToken",
    "PGD",
    await usdt.getAddress(),
    PRICE_PER_TOKEN,
    treasury.address
  );
  return { deployer, buyer, treasury, usdt, token };
}

describe("PeggedToken", () => {
  it("mints tokens for USDT at the configured ratio", async () => {
    const { buyer, treasury, usdt, token } = await loadFixture(deployFixture);
    const spendAmount = 20_000_000; // 20 USDT
    await usdt.connect(buyer).approve(await token.getAddress(), spendAmount);
    await expect(token.connect(buyer).buy(spendAmount)).to.changeTokenBalances(
      usdt,
      [buyer, treasury],
      [-spendAmount, spendAmount]
    );
    const minted = await token.balanceOf(buyer.address);
    // 20 USDT / (4 USDT per token) = 5 tokens -> 5 * 1e18 wei
    expect(minted).to.equal(ethers.parseEther("5"));
  });

  it("allows owner to update price and treasury", async () => {
    const { deployer, token } = await loadFixture(deployFixture);
    await expect(token.connect(deployer).setPricePerToken(5_000_000))
      .to.emit(token, "PriceUpdated")
      .withArgs(5_000_000);
    await expect(token.connect(deployer).setTreasury(deployer.address))
      .to.emit(token, "TreasuryUpdated")
      .withArgs(deployer.address);
  });

  it("reverts for zero price or treasury", async () => {
    const [owner] = await ethers.getSigners();
    const MockUSDT = await ethers.getContractFactory("MockUSDT");
    const usdt = await MockUSDT.deploy();
    const Pegged = await ethers.getContractFactory("PeggedToken");
    await expect(
      Pegged.deploy("Pegged", "PGD", await usdt.getAddress(), 0, owner.address)
    ).to.be.revertedWithCustomError(Pegged, "InvalidParameter");
  });
});
