require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");

// Replace with your own private key (use environment variable in production!)
const PRIVATE_KEY = process.env.PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000";

/**
 * @type import('hardhat/config').HardhatUserConfig
 */
module.exports = {
    solidity: {
        version: "0.8.0",
        settings: {
            optimizer: {
                enabled: true,
                runs: 200,
            },
        },
    },
    networks: {
        // Celo Alfajores Testnet
        alfajores: {
            url: "https://alfajores-forno.celo-testnet.org",
            accounts: [PRIVATE_KEY],
            chainId: 44787,
            gas: 8000000,
            gasPrice: 200000000, // 0.2 Gwei
        },
        // Celo Mainnet
        celo: {
            url: "https://forno.celo.org",
            accounts: [PRIVATE_KEY],
            chainId: 42220,
            gas: 8000000,
            gasPrice: 500000000, // 0.5 Gwei
        },
        // Local development
        localhost: {
            url: "http://127.0.0.1:8545",
            chainId: 31337,
        },
    },
    paths: {
        sources: "./contracts",
        tests: "./test",
        cache: "./cache",
        artifacts: "./artifacts",
    },
};
