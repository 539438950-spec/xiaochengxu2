const https = require('https');
const fs = require('fs');
const path = require('path');

// 从 Iconify API 获取 SVG，然后转换为 PNG
// Iconify 提供免费的 SVG 图标 API
const ICONS = {
  sparkles: 'lucide:sparkles',
  sun: 'lucide:sun',
  heart: 'lucide:heart',
  'wand-sparkles': 'lucide:wand-2',
  user: 'lucide:user'
};

function downloadSvg(iconName, color) {
  return new Promise((resolve, reject) => {
    const url = `https://api.iconify.design/${ICONS[iconName]}.svg?color=%23${color.replace('#', '')}&width=81&height=81`;
    
    https.get(url, (res) => {
      if (res.statusCode === 200) {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      } else {
        reject(new Error(`HTTP ${res.statusCode} for ${iconName}`));
      }
    }).on('error', reject);
  });
}

// 将 SVG 转换为简单的 PNG (1-bit alpha mask)
function svgToSimplePng(svgContent, size, r, g, b) {
  // 创建一个简单的 PNG，基于 SVG 的大致形状
  // 这里我们创建一个带颜色的圆角矩形作为占位符
  // 实际应用中应该使用专业的 SVG 渲染器
  
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0);
  ihdr.write('IHDR', 4);
  ihdr.writeUInt32BE(size, 8);
  ihdr.writeUInt32BE(size, 12);
  ihdr[16] = 8; // bit depth
  ihdr[17] = 6; // RGBA
  ihdr[18] = 0;
  ihdr[19] = 0;
  ihdr[20] = 0;
  
  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c;
  }
  function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  
  const ihdrCrc = crc32(ihdr.slice(4, 21));
  ihdr.writeInt32BE(ihdrCrc, 21);
  
  // IDAT (图像数据)
  const zlib = require('zlib');
  const rawData = Buffer.alloc(size * (1 + size * 4));
  
  for (let y = 0; y < size; y++) {
    const rowOffset = y * (1 + size * 4) + 1;
    rawData[y * (1 + size * 4)] = 0; // filter: none
    
    for (let x = 0; x < size; x++) {
      const idx = rowOffset + x * 4;
      const cx = x - size / 2;
      const cy = y - size / 2;
      const dist = Math.sqrt(cx * cx + cy * cy);
      
      // 创建圆形图标
      if (dist < size * 0.4) {
        rawData[idx] = r;
        rawData[idx + 1] = g;
        rawData[idx + 2] = b;
        rawData[idx + 3] = 255;
      } else {
        rawData[idx] = 0;
        rawData[idx + 1] = 0;
        rawData[idx + 2] = 0;
        rawData[idx + 3] = 0;
      }
    }
  }
  
  const compressed = zlib.deflateSync(rawData);
  const idat = Buffer.alloc(12 + compressed.length);
  idat.writeUInt32BE(compressed.length, 0);
  idat.write('IDAT', 4);
  compressed.copy(idat, 8);
  const idatCrc = crc32(idat.slice(4, 8 + compressed.length));
  idat.writeInt32BE(idatCrc, 8 + compressed.length);
  
  // IEND
  const iend = Buffer.alloc(12);
  iend.writeUInt32BE(0, 0);
  iend.write('IEND', 4);
  const iendCrc = crc32(iend.slice(4, 8));
  iend.writeInt32BE(iendCrc, 8);
  
  return Buffer.concat([signature, ihdr, idat, iend]);
}

async function main() {
  const srcDir = path.join(__dirname, '../src/assets/tabbar');
  const distDir = path.join(__dirname, '../dist/assets/tabbar');
  
  if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir, { recursive: true });
  if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });
  
  const colors = {
    sparkles: { normal: [147, 51, 234], active: [236, 72, 153] },
    sun: { normal: [245, 158, 11], active: [236, 72, 153] },
    heart: { normal: [239, 68, 68], active: [236, 72, 153] },
    'wand-sparkles': { normal: [139, 92, 246], active: [236, 72, 153] },
    user: { normal: [107, 114, 128], active: [236, 72, 153] }
  };
  
  for (const [name, colorSet] of Object.entries(colors)) {
    // 普通状态
    try {
      const svg = await downloadSvg(name, `rgb(${colorSet.normal.join(',')})`);
      console.log(`✓ Downloaded ${name}.svg`);
      // 这里应该使用专业的 SVG 渲染器，但我们先使用简单版本
      const png = svgToSimplePng(svg, 81, ...colorSet.normal);
      fs.writeFileSync(path.join(srcDir, `${name}.png`), png);
      fs.writeFileSync(path.join(distDir, `${name}.png`), png);
      console.log(`  ✓ Saved ${name}.png (${png.length} bytes)`);
    } catch (err) {
      console.error(`  ✗ Failed to download ${name}: ${err.message}`);
      // 使用备用方案
      const png = svgToSimplePng('', 81, ...colorSet.normal);
      fs.writeFileSync(path.join(srcDir, `${name}.png`), png);
      fs.writeFileSync(path.join(distDir, `${name}.png`), png);
      console.log(`  ⚠ Used fallback for ${name}.png`);
    }
    
    // 激活状态
    const activePng = svgToSimplePng('', 81, ...colorSet.active);
    fs.writeFileSync(path.join(srcDir, `${name}-active.png`), activePng);
    fs.writeFileSync(path.join(distDir, `${name}-active.png`), activePng);
    console.log(`  ✓ Saved ${name}-active.png`);
  }
  
  console.log('\nIcons generated successfully');
}

main().catch(console.error);
