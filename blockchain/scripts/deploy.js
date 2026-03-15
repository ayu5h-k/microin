
// const hre = require('hardhat');

// async function main() {
//   console.log(' Deploying contracts...');

//   const SkillNFT = await hre.ethers.getContractFactory('SkillNFT');
//   const skillNft = await SkillNFT.deploy();
//   await skillNft.waitForDeployment();
//   console.log('SkillNFT deployed at:', await skillNft.getAddress());

//   const TaskManager = await hre.ethers.getContractFactory('TaskManager');
//   const taskManager = await TaskManager.deploy(await skillNft.getAddress());
//   await taskManager.waitForDeployment();
//   console.log('TaskManager deployed at:', await taskManager.getAddress());
// }

// main().catch((error) => {
//   console.error(error);
//   process.exitCode = 1;
// });

const hre = require("hardhat");

async function main() {
  console.log("--- Starting Deployment ---");

  // 1. Get the contract factory
  // Ensure the name "MicroInternship" matches your .sol file name exactly
  const MicroIn = await hre.ethers.getContractFactory("MicroProtocol");

  console.log("Deploying MicroInternship...");

  // 2. Deploy the contract
  const contract = await MicroIn.deploy();

  // 3. Wait for deployment to finish
  await contract.waitForDeployment();

  // 4. Log the result
  const address = await contract.getAddress();
  console.log("-----------------------------------------");
  console.log(`✅ Success! Contract deployed to: ${address}`);
  console.log("-----------------------------------------");
  console.log("COPY THIS ADDRESS AND PASTE IT INTO App.tsx");
}

// Proper error handling
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

