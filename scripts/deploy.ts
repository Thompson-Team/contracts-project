import { ethers } from 'hardhat';
import * as fs from 'fs';
import 'dotenv/config'; // para cargar variables de entorno

async function main() {
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  if (!PRIVATE_KEY) throw new Error("PRIVATE_KEY no configurada en .env");

  // Crear provider y deployer
  const provider = ethers.provider;
  const deployer = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log('📍 Deploying with account:', deployer.address);

  const balance = await provider.getBalance(deployer.address);
  console.log('💰 Account balance:', ethers.formatEther(balance), 'RON\n');

  if (balance === 0n) {
    console.error('❌ Error: Account has no RON balance!');
    console.log('Get testnet RON from: https://faucet.roninchain.com/');
    process.exit(1);
  }

  // Get network info
  const network = await provider.getNetwork();
  console.log('🌐 Network:', network.name);
  console.log('🔗 Chain ID:', network.chainId.toString());
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // 1️⃣ Deploy Verifier
  console.log('📝 Step 1: Deploying Verifier contract...');
  const IMAGE_ID = ethers.keccak256(ethers.toUtf8Bytes('reputation-oracle-v1'));
  const Verifier = await ethers.getContractFactory('Verifier', deployer);
  const verifier = await Verifier.deploy(IMAGE_ID);
  await verifier.waitForDeployment();
  const verifierAddress = await verifier.getAddress();
  console.log('✅ Verifier deployed to:', verifierAddress);

  // 2️⃣ Deploy ReputationOracle
  console.log('📝 Step 2: Deploying ReputationOracle contract...');
  const ReputationOracle = await ethers.getContractFactory('ReputationOracle', deployer);
  const oracle = await ReputationOracle.deploy(verifierAddress);
  await oracle.waitForDeployment();
  const oracleAddress = await oracle.getAddress();
  console.log('✅ ReputationOracle deployed to:', oracleAddress);

  // Guardar info de deployment
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    verifier: verifierAddress,
    oracle: oracleAddress,
    imageId: IMAGE_ID,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    blockNumber: await provider.getBlockNumber()
  };
  const fileName = `deployed-contracts-${network.chainId}.json`;
  fs.writeFileSync(fileName, JSON.stringify(deploymentInfo, null, 2));
  console.log('💾 Deployment info saved to:', fileName);
}

main().catch(console.error);
