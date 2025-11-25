const hre = require("hardhat");
const { formatEther } = require("viem"); // 引入格式化工具

async function main() {
    // =========================================================
    // 1. 配置区域
    // =========================================================
    
    // 请将此处替换为你刚才部署成功的合约地址 (在窗口2的输出里找)
    const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; 

    console.log("正在连接合约:", contractAddress);

    // =========================================================
    // 2. 获取合约实例 (使用 Viem 语法)
    // =========================================================
    // "Lock" 对应 Solidity 里的 contract Lock
    const lock = await hre.viem.getContractAt("Lock", contractAddress);

    // =========================================================
    // 3. 读取数据 (Read)
    // Viem 的特点：读取函数都在 .read 下面
    // =========================================================
    
    // 读取解锁时间
    const unlockTime = await lock.read.unlockTime();
    console.log(`解锁时间戳: ${unlockTime}`);

    // 读取合约拥有者
    const owner = await lock.read.owner();
    console.log(`合约拥有者: ${owner}`);

    // 读取合约里的余额 (通过 publicClient)
    const publicClient = await hre.viem.getPublicClient();
    const balance = await publicClient.getBalance({ address: contractAddress });
    console.log(`合约当前余额: ${formatEther(balance)} ETH`);

    // =========================================================
    // 4. 写入数据 (Write) - 尝试取款
    // Viem 的特点：写入函数都在 .write 下面
    // =========================================================
    console.log("\n尝试提款...");

    // 这一步是作弊：把本地区块链时间往后调 1 年 + 1 秒
    const timeHelper = require("@nomicfoundation/hardhat-toolbox-viem/network-helpers");
    // 注意：要在文件头部 const 引入 timeHelper，或者直接用下面的硬编码方式：
    await hre.network.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]);
    await hre.network.provider.send("evm_mine"); // 挖个新块确认时间
    console.log(">>> 上帝模式：时间已快进 1 年");

    try {
        // 注意：如果时间没到，这里会报错，这是符合预期的
        const tx = await lock.write.withdraw();
        console.log("提款交易发送成功，交易哈希:", tx);
        
        // 等待交易确认
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        console.log("提款成功！区块高度:", receipt.blockNumber);

    } catch (error) {
        // 捕获错误信息 (比如 "You can't withdraw yet")
        console.log("提款失败 (这是正常的，如果时间还没到):");
        console.log("错误原因:", error.details || error.message);
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });