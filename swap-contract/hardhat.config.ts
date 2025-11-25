import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox-viem";
import "@nomicfoundation/hardhat-verify";
import "hardhat-gas-reporter"

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  defaultNetwork: "hardhat",
  networks: {
    hardhat: {
    },
    sepolia: {
      url: "https://sepolia.infura.io/v3/850f32c43b254c28a1a3b608dce06d75",
      accounts: ["0xb525ffe69ebf7a8d8841e666209f99f6dc8345e23a68f46a11b2b4f371fb4430"], // 替换为你的钱包私钥
    },
  },
  etherscan: {
    apiKey: {
      sepolia: "",
    },
  },
};

module.exports = {
  default: config,
  gasReporter: {
    enable : true,
    currency: '$'
  }
}
