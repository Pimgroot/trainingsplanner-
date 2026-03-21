const fs = require('fs');
const path = require('path');
const { createCanvas } = (() => { try { return require('canvas'); } catch(e) { return {}; } })();

// SVG-based icon for all sizes
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#2e7d32"/>
  <circle cx="256" cy="220" r="130" fill="#fff"/>
  <polygon points="256,90 278,122 256,140 234,122" fill="#1b5e20"/>
  <polygon points="256,350 278,318 256,300 234,318" fill="#1b5e20"/>
  <polygon points="126,220 158,198 158,242" fill="#1b5e20"/>
  <polygon points="386,220 354,198 354,242" fill="#1b5e20"/>
  <circle cx="256" cy="220" r="32" fill="#1b5e20"/>
  <rect x="168" y="120" width="36" height="30" rx="4" fill="#1b5e20" transform="rotate(-30 186 135)"/>
  <rect x="308" y="120" width="36" height="30" rx="4" fill="#1b5e20" transform="rotate(30 326 135)"/>
  <rect x="168" y="280" width="36" height="30" rx="4" fill="#1b5e20" transform="rotate(30 186 295)"/>
  <rect x="308" y="280" width="36" height="30" rx="4" fill="#1b5e20" transform="rotate(-30 326 295)"/>
  <text x="256" y="430" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="56" fill="#fff">LSVV</text>
</svg>`;

// Write SVG
fs.writeFileSync(path.join(__dirname, 'public', 'icon.svg'), svgIcon);
console.log('Created public/icon.svg');

// Create favicon.ico placeholder (use SVG as primary)
fs.copyFileSync(
  path.join(__dirname, 'public', 'icon.svg'),
  path.join(__dirname, 'public', 'favicon.svg')
);
console.log('Created public/favicon.svg');

// For apple-touch-icon, create a simple HTML-based converter
// In the meantime, the SVG icon works for modern browsers
const sizes = [192, 512];

// Try to use canvas if available, otherwise create minimal PNGs
if (createCanvas) {
  // canvas package available
  for (const size of sizes) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Green rounded rect background
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    const r = size * 0.19;
    ctx.moveTo(r, 0); ctx.lineTo(size-r, 0); ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size-r); ctx.quadraticCurveTo(size, size, size-r, size);
    ctx.lineTo(r, size); ctx.quadraticCurveTo(0, size, 0, size-r);
    ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.fill();
    
    // White circle (ball)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(size/2, size*0.43, size*0.25, 0, Math.PI*2);
    ctx.fill();
    
    // Center pentagon
    ctx.fillStyle = '#1b5e20';
    ctx.beginPath();
    ctx.arc(size/2, size*0.43, size*0.06, 0, Math.PI*2);
    ctx.fill();
    
    // Text
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${size*0.11}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('LSVV', size/2, size*0.84);
    
    const buf = canvas.toBuffer('image/png');
    fs.writeFileSync(path.join(__dirname, 'public', `icon-${size}.png`), buf);
    console.log(`Created public/icon-${size}.png (canvas)`);
  }
} else {
  // Fallback: minimal 1x1 green PNGs
  const zlib = require('zlib');
  for (const size of sizes) {
    const sig = Buffer.from([137,80,78,71,13,10,26,10]);
    const ihdrD = Buffer.alloc(13);
    ihdrD.writeUInt32BE(1,0); ihdrD.writeUInt32BE(1,4);
    ihdrD[8]=8; ihdrD[9]=2;
    const ihdr = mkChunk('IHDR', ihdrD);
    const raw = Buffer.from([0, 0x2e, 0x7d, 0x32]);
    const idat = mkChunk('IDAT', zlib.deflateSync(raw));
    const iend = mkChunk('IEND', Buffer.alloc(0));
    fs.writeFileSync(path.join(__dirname, 'public', `icon-${size}.png`), Buffer.concat([sig,ihdr,idat,iend]));
    console.log(`Created public/icon-${size}.png (fallback)`);
  }
}

function mkChunk(type, data) {
  const l = Buffer.alloc(4); l.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const c = Buffer.alloc(4);
  let crc = 0xFFFFFFFF;
  const cd = Buffer.concat([t, data]);
  for (let i=0;i<cd.length;i++){crc^=cd[i];for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xEDB88320:0);}
  c.writeUInt32BE((crc^0xFFFFFFFF)>>>0);
  return Buffer.concat([l,t,data,c]);
}

console.log('\nDone! Update manifest.json with icon entries.');
