// Kurulum sihirbazı görsellerini (BMP) üretir
const sharp = require('sharp'); const fs = require('fs');
const logo = fs.readFileSync(__dirname + '/../assets/logo.svg', 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
function bmp(raw, w, h) {
  const row = Math.ceil(w * 3 / 4) * 4, size = 54 + row * h, b = Buffer.alloc(size);
  b.write('BM'); b.writeUInt32LE(size, 2); b.writeUInt32LE(54, 10); b.writeUInt32LE(40, 14);
  b.writeInt32LE(w, 18); b.writeInt32LE(h, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(24, 28); b.writeUInt32LE(row * h, 34);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = ((h - 1 - y) * w + x) * 3, d = 54 + y * row + x * 3;
    b[d] = raw[s + 2]; b[d + 1] = raw[s + 1]; b[d + 2] = raw[s];
  }
  return b;
}
async function make(svg, w, h, out) {
  const raw = await sharp(Buffer.from(svg)).resize(w, h).removeAlpha().raw().toBuffer();
  fs.writeFileSync(__dirname + '/' + out, bmp(raw, w, h));
}
(async () => {
  await make(`<svg xmlns="http://www.w3.org/2000/svg" width="164" height="314" viewBox="0 0 164 314">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#0f3d56"/><stop offset="1" stop-color="#1b8a8f"/></linearGradient></defs>
    <rect width="164" height="314" fill="url(#g)"/>
    <path d="M0 250 C 50 230, 100 280, 164 250 L164 314 L0 314 Z" fill="#d9a441" fill-opacity="0.25"/>
    <svg x="22" y="50" width="120" height="120" viewBox="0 0 512 512">${logo}</svg>
    <text x="82" y="205" font-family="Arial" font-weight="700" font-size="17" fill="#fff" text-anchor="middle">Ofis Günlüğü</text>
    <rect x="62" y="216" width="48" height="22" rx="6" fill="#d9a441"/><text x="86" y="232" font-family="Arial" font-weight="800" font-size="15" fill="#0f3d56" text-anchor="middle">v14</text>
  </svg>`, 164, 314, 'wizard.bmp');
  await make(`<svg xmlns="http://www.w3.org/2000/svg" width="150" height="57" viewBox="0 0 150 57">
    <rect width="150" height="57" fill="#ffffff"/>
    <svg x="96" y="5" width="47" height="47" viewBox="0 0 512 512">${logo}</svg>
  </svg>`, 150, 57, 'header.bmp');
  console.log('bmp ok');
})();
