// scripts/verify-offline.js — kompatibel dgn kontrak lama (getRecord(bytes32 key))
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const Web3Lib = require('web3');
const Web3 = Web3Lib.Web3 || Web3Lib; // v4 & v1 compatible
const { of } = require('ipfs-only-hash');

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
  // Argumen: <NIM> <DiplomaID> <path-ke-file.pdf>
  const [nim, diplomaId, filePath] = process.argv.slice(2);
  if (!nim || !diplomaId || !filePath) {
    console.log('Pemakaian: node scripts/verify-offline.js <NIM> <DiplomaID> <path-ke-file.pdf>');
    process.exit(1);
  }

  const RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:7545';
  const artifact = loadArtifact();
  const contractAddress = resolveAddress(artifact);

  const web3 = new Web3(RPC_URL);
  const c = new web3.eth.Contract(artifact.abi, contractAddress);

  // key = keccak256(abi.encodePacked(nim, diplomaId)) — sama seperti makeKey di kontrak
  const key = web3.utils.soliditySha3(
    { type: 'string', value: nim },
    { type: 'string', value: diplomaId }
  );

  // ambil record on-chain
  const rec = await c.methods.getRecord(key).call();

  // hitung CID lokal (CID v1 agar match dgn upload-pinata kita)
  const buf = fs.readFileSync(filePath);
  const localCidV1 = await of(buf, { cidVersion: 1, rawLeaves: true });

  console.log('On-chain CID:', rec.cid);
  console.log('File CID   :', localCidV1);
  console.log(rec.cid === localCidV1 ? '✅ VALID' : '❌ TIDAK SAMA');
})();
