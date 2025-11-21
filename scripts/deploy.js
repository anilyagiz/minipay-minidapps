// Deployment script for MiniSave smart contract
// Run with: npx hardhat run scripts/deploy.js --network <network>

const hre = require("hardhat");

async function main() {
    console.log("🚀 Deploying MiniSave contract...\n");

    // Get network
    const network = hre.network.name;
    console.log(`Network: ${network}\n`);

    // cUSD addresses
    const cUSDAddresses = {
        alfajores: "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1",
        celo: "0x765DE816845861e75A25fCA122bb6898B8B1282a",
    };

    const cUSDAddress = cUSDAddresses[network];

    if (!cUSDAddress) {
        console.error("❌ Unsupported network. Use 'alfajores' or 'celo'");
        process.exit(1);
    }

    console.log(`Using cUSD at: ${cUSDAddress}\n`);

    // Get deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log(`Deployer address: ${deployer.address}`);

    const balance = await deployer.getBalance();
    console.log(`Deployer balance: ${hre.ethers.utils.formatEther(balance)} CELO\n`);

    // Deploy MiniSave
    console.log("📝 Deploying MiniSave contract...");
    const MiniSave = await hre.ethers.getContractFactory("MiniSave");
    const miniSave = await MiniSave.deploy(cUSDAddress);

    await miniSave.deployed();

    console.log("\n✅ MiniSave deployed successfully!");
    console.log(`Contract address: ${miniSave.address}`);
    console.log(`Transaction hash: ${miniSave.deployTransaction.hash}\n`);

    // Verify initial state
    console.log("🔍 Verifying contract state...");
    const flexibleAPY = await miniSave.flexibleAPY();
    const lockedAPY = await miniSave.lockedAPY();
    const lockDuration = await miniSave.lockDuration();
    console.log(`Flexible APY: ${flexibleAPY / 100}%`);
    console.log(`Locked APY: ${lockedAPY / 100}%`);
    console.log(`Lock Duration: ${lockDuration / 86400} days\n`);

    // Save deployment info
    const fs = require("fs");
    const deploymentInfo = {
        network: network,
        contractAddress: miniSave.address,
        deployerAddress: deployer.address,
        cUSDAddress: cUSDAddress,
        timestamp: new Date().toISOString(),
        transactionHash: miniSave.deployTransaction.hash,
        config: {
            flexibleAPY: flexibleAPY.toNumber(),
            lockedAPY: lockedAPY.toNumber(),
            lockDuration: lockDuration.toNumber(),
        }
    };

    const filename = `deployment-${network}-${Date.now()}.json`;
    fs.writeFileSync(
        `scripts/${filename}`,
        JSON.stringify(deploymentInfo, null, 2)
    );

    console.log(`📄 Deployment info saved to: scripts/${filename}\n`);

    console.log("⚠️  IMPORTANT: Update the contract address in:");
    console.log("   src/contracts/addresses.ts\n");

    console.log(`export const MINISAVE_ADDRESS = "${miniSave.address}";`);
    console.log("\n🎉 Deployment complete!\n");

    // Optionally verify on CeloScan (if on mainnet)
    if (network === "celo") {
        console.log("To verify on CeloScan, run:");
        console.log(`npx hardhat verify --network celo ${miniSave.address} ${cUSDAddress}\n`);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
