require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pinataSDK = require('@pinata/sdk');

(async () => {
  try {
    const filePath = process.argv[2];
    if (!filePath) throw new Error('Pemakaian: node scripts/upload-pinata.js <path-ke-file.pdf>');

    const { PINATA_API_KEY, PINATA_SECRET_API_KEY } = process.env;
    if (!PINATA_API_KEY || !PINATA_SECRET_API_KEY) throw new Error('Isi PINATA_API_KEY & PINATA_SECRET_API_KEY di .env');

    const pinata = new pinataSDK(PINATA_API_KEY, PINATA_SECRET_API_KEY);

    const stream = fs.createReadStream(filePath);
    const options = {
      pinataMetadata: { name: path.basename(filePath) },
      pinataOptions: { cidVersion: 1 } // gunakan CID v1
    };

    const res = await pinata.pinFileToIPFS(stream, options);
    const cid = res.IpfsHash; // ini CID v1
    console.log('CID:', cid);
    console.log('Gateway URL:', `https://gateway.pinata.cloud/ipfs/${cid}`);
    console.log('URI:', `ipfs://${cid}`);
  } catch (e) {
    console.error(e.message || e);
    process.exit(1);
  }
})();
