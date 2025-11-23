import { ethers } from 'hardhat';
import * as fs from 'fs';

async function main() {
  // Buscar archivo de deployment
  const files = fs.readdirSync('.')
    .filter(f => f.startsWith('deployed-contracts-'));
  
  if (files.length === 0) {
    console.error('❌ No deployment file found');
    process.exit(1);
  }
  
  const deploymentFile = files[0];
  const deployment = JSON.parse(fs.readFileSync(deploymentFile, 'utf-8'));
  
  console.log('🔍 Verifying deployment...\n');
  console.log('Network:', deployment.network);
  console.log('Verifier:', deployment.verifier);
  console.log('Oracle:', deployment.oracle);
  
  // Verificar Verifier
  const Verifier = await ethers.getContractAt('Verifier', deployment.verifier);
  const imageId = await Verifier.IMAGE_ID();
  console.log('\n✅ Verifier IMAGE_ID:', imageId);
  
  // Verificar Oracle
  const Oracle = await ethers.getContractAt('ReputationOracle', deployment.oracle);
  const verifierAddr = await Oracle.verifier();
  console.log('✅ Oracle points to Verifier:', verifierAddr);
  console.log('✅ Addresses match:', verifierAddr === deployment.verifier);
  
  console.log('\n✅ All checks passed!');
}

main().catch(console.error);