// Shared paths for the page build. Intermediate files go to a work folder (default: the system temp dir).
const fs = require('fs'), path = require('path'), os = require('os');
const D = __dirname;                 // this folder (build/)
const W = process.env.ORRERY_WORK || path.join(os.tmpdir(), 'orrery-build');
fs.mkdirSync(W, { recursive: true });
module.exports = { fs, path, D, W, OUT: path.join(D, '..', 'orrery.html') };
