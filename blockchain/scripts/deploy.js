
const hre = require('hardhat');

async function main() {
  console.log(' Deploying contracts...');

  const SkillNFT = await hre.ethers.getContractFactory('SkillNFT');
  const skillNft = await SkillNFT.deploy();
  await skillNft.waitForDeployment();
  console.log('SkillNFT deployed at:', await skillNft.getAddress());

  const TaskManager = await hre.ethers.getContractFactory('TaskManager');
  const taskManager = await TaskManager.deploy(await skillNft.getAddress());
  await taskManager.waitForDeployment();
  console.log('TaskManager deployed at:', await taskManager.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

