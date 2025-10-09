const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying SDToken to Push Testnet...");

  const [deployer] = await ethers.getSigners();
  console.log("📝 Deployer:", deployer.address);

  const balance = await deployer.getBalance();
  console.log("💰 Balance:", ethers.utils.formatEther(balance), "PC");

  if (balance.lt(ethers.utils.parseEther("0.01"))) {
    console.warn("⚠️ Low balance. You may need more PC for gas.");
  }

  const NAME = process.env.SD_NAME || "Space Defender Token";
  const SYMBOL = process.env.SD_SYMBOL || "SD";
  const DECIMALS = parseInt(process.env.SD_DECIMALS || "18", 10);
  const INITIAL_SUPPLY = parseInt(
    process.env.SD_INITIAL_SUPPLY || "1000000",
    10
  ); // 1M

  const SDToken = await ethers.getContractFactory("SDToken");
  console.log("🔨 Deploying token:", {
    NAME,
    SYMBOL,
    DECIMALS,
    INITIAL_SUPPLY,
  });

  const tx = await SDToken.deploy(NAME, SYMBOL, DECIMALS, INITIAL_SUPPLY);
  console.log("⏳ Waiting for deployment...");
  await tx.deployed();

  console.log("✅ SDToken deployed at:", tx.address);

  // Print helper info
  const tokenInfo = await (
    await ethers.getContractAt("SDToken", tx.address)
  ).getTokenInfo();
  console.log("📋 Token Info:");
  console.log("- Name:", tokenInfo.tokenName);
  console.log("- Symbol:", tokenInfo.tokenSymbol);
  console.log(
    "- Total Supply:",
    ethers.utils.formatEther(tokenInfo.tokenTotalSupply)
  );
  console.log("- Owner:", tokenInfo.tokenOwner);

  console.log("\n🔧 Environment variable to use next:");
  console.log(`SD_TOKEN_ADDRESS=${tx.address}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Token deployment failed:", err);
    process.exit(1);
  });
