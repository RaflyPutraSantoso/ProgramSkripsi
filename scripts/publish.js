// scripts/publish.js — kompatibel dgn kontrak lama (publishData)
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const Web3Lib = require('web3');
const Web3 = Web3Lib.Web3 || Web3Lib; // v4 & v1 compatible

function loadArtifact() {
  const p = path.join(__dirname, '..', 'build', 'contracts', 'UniversityDiplomaRecords.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
function resolveAddress(artifact) {
  if (process.env.CONTRACT_ADDRESS && process.env.CONTRACT_ADDRESS.trim() !== '') {
    return process.env.CONTRACT_ADDRESS.trim();
  }
  const nets = artifact.networks || {};
  const first = Object.values(nets)[0];
  if (!first || !first.address) throw new Error('CONTRACT_ADDRESS tidak ada & belum terdeploy. Jalankan truffle migrate.');
  return first.address;
}

(async () => {
  // Argumen: <NIM> <DiplomaID> <CID> [Nama] [Major] [Dept] [Faculty] [Tahun]
  const [nim, diplomaId, cid, nameArg, majorArg, deptArg, facultyArg, yearArg] = process.argv.slice(2);
  if (!nim || !diplomaId || !cid) {
    console.log('Pemakaian: node scripts/publish.js <NIM> <DiplomaID> <CID> [Nama] [Major] [Departemen] [Fakultas] [Tahun]');
    process.exit(1);
  }

  // Default metadata (boleh diubah, atau isi dari argumen opsional)
  const studentName = nameArg || 'Nama Mahasiswa';
  const major = majorArg || 'Ilmu Komputer';
  const department = deptArg || 'Departemen Ilmu Komputer';
  const faculty = facultyArg || 'FPMIPA';
  const graduationYear = parseInt(yearArg || '2024', 10);

  const RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:7545';
  const PRIVATE_KEY = (process.env.PRIVATE_KEY || '').startsWith('0x')
    ? process.env.PRIVATE_KEY
    : '0x' + (process.env.PRIVATE_KEY || '');
  if (!PRIVATE_KEY || PRIVATE_KEY.length < 10) throw new Error('Isi PRIVATE_KEY di .env (copy dari Ganache).');

  const artifact = loadArtifact();
  const contractAddress = resolveAddress(artifact);

  const web3 = new Web3(RPC_URL);
  const account = web3.eth.accounts.privateKeyToAccount(PRIVATE_KEY);
  web3.eth.accounts.wallet.add(account);
  web3.eth.defaultAccount = account.address;

  const c = new web3.eth.Contract(artifact.abi, contractAddress);

  // >>> INI YANG PENTING: panggil publishData (versi lama)
  const tx = c.methods.publishData(
    nim,
    studentName,
    diplomaId,       // internalDiplomaId
    major,
    department,
    faculty,
    graduationYear,
    cid
  );

  const gas = await tx.estimateGas({ from: account.address });
  const receipt = await tx.send({ from: account.address, gas });

  console.log('TX hash:', receipt.transactionHash);
  console.log('Contract:', contractAddress);
})();
