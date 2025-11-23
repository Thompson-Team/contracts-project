import { ethers } from "ethers";
import 'dotenv/config';
import * as fs from 'fs';

async function main() {
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  if (!PRIVATE_KEY) throw new Error("PRIVATE_KEY no configurada en .env");

  // URL de la red Saigon o Ronin
  const RPC_URL = process.env.RONIN_RPC_URL || "https://saigon-testnet.roninchain.com/rpc";
  const provider = new ethers.JsonRpcProvider(RPC_URL);

  // Wallet deployer
  const deployer = new ethers.Wallet(PRIVATE_KEY, provider);
  console.log("📍 Deployer:", deployer.address);

  // Balance del deployer
  const deployerBalance = await provider.getBalance(deployer.address);
  console.log("💰 Deployer balance:", ethers.formatEther(deployerBalance));

  // Dirección del contrato deployado (literal)
  const oracleAddress = process.env.PROVER_CONTRACT_ADDRESS || "0x38E457edc317809F135E47697666cFc074397e1B";

  // Leer ABI directamente del artifact
  const artifactPath = "./artifacts/contracts/ReputationOracle.sol/ReputationOracle.json";
  if (!fs.existsSync(artifactPath)) throw new Error("No se encuentra el artifact del contrato.");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));

  // Instanciar contrato con la dirección literal
  const oracle = new ethers.Contract(oracleAddress, artifact.abi, deployer);

  // Balance del contrato
  const oracleBalance = await provider.getBalance(oracleAddress);
  console.log("🏛️ Oracle contract balance:", ethers.formatEther(oracleBalance));
}

main().catch(console.error);
