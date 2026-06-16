const fs = require('fs');
const path = require('path');

// 使用 sharp 库生成高质量 PNG 图标
// 如果没有 sharp，则使用 SVG + 内置转换

const icons = {
  sparkles: {
    svg: (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L13.063 8.5A2 2 0 0 0 14.5 9.937l6.135 1.582a.5.5 0 0 1 0 .962L14.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>`,
    color: '#8b5a73',
    activeColor: '#ec4899'
  },
  sun: {
    svg: (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M6.34 17.66l-1.41 1.41"/><path d="M19.07 4.93l-1.41 1.41"/></svg>`,
    color: '#b46d86',
    activeColor: '#ec4899'
  },
  heart: {
    svg: (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    color: '#c36c89',
    activeColor: '#ec4899'
  },
  'wand-sparkles': {
    svg: (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0l16.28-16.28a1.21 1.21 0 0 0 0-1.72Z"/><path d="m20 8 4-4"/><path d="m4 16 4-4"/><path d="m8 4 4-4"/><path d="m4 8 4-4"/></svg>`,
    color: '#8b5a73',
    activeColor: '#ec4899'
  },
  user: {
    svg: (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    color: '#8b5a73',
    activeColor: '#ec4899'
  }
};

// 将 SVG 转换为 PNG (使用 sharp 或内置方法)
async function svgToPng(svgContent, size) {
  try {
    // 尝试使用 sharp
    const sharp = require('sharp');
    return await sharp(Buffer.from(svgContent))
      .resize(size, size)
      .png()
      .toBuffer();
  } catch (e) {
    // 如果没有 sharp，使用简单的 PNG 生成
    console.log('  [warn] sharp not found, using fallback PNG generator');
    return generateSimplePng(size, svgContent);
  }
}

// 简单 PNG 生成器 (备用方案)
function generateSimplePng(size, svgHint) {
  // 解析 SVG 中的颜色
  const colorMatch = svgHint.match(/stroke="([^"]+)"/);
  const fillMatch = svgHint.match(/fill="([^"]+)"/);
  const color = (fillMatch && fillMatch[1] !== 'none') ? fillMatch[1] : (colorMatch ? colorMatch[1] : '#000000');

  // 将颜色转换为 RGB
  let r = 0, g = 0, b = 0;
  if (color.startsWith('#')) {
    r = parseInt(color.slice(1, 3), 16);
    g = parseInt(color.slice(3, 5), 16);
    b = parseInt(color.slice(5, 7), 16);
  }

  // 生成简单的图标 (根据 SVG 内容选择形状)
  if (svgHint.includes('circle') && svgHint.includes('path d="M')) {
    // sun 图标
    return generateSunIcon(size, r, g, b);
  } else if (svgHint.includes('M19 14c1.49')) {
    // heart 图标
    return generateHeartIcon(size, r, g, b);
  } else if (svgHint.includes('M9.937 15.5')) {
    // sparkles 图标
    return generateSparklesIcon(size, r, g, b);
  } else if (svgHint.includes('m21.64 3.64')) {
    // wand 图标
    return generateWandIcon(size, r, g, b);
  } else if (svgHint.includes('M19 21v-2')) {
    // user 图标
    return generateUserIcon(size, r, g, b);
  }

  return generateCircleIcon(size, r, g, b);
}

function generateSunIcon(size, r, g, b) {
  const center = size / 2;
  const radius = size * 0.25;
  const lines = 8;

  let png = createPngHeader(size);
  const data = Buffer.alloc(size * size * 4, 0);

  // 画圆
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < radius && dist > radius - size * 0.12) {
        setPixel(data, x, y, size, r, g, b);
      }
    }
  }

  // 画光芒线
  for (let i = 0; i < lines; i++) {
    const angle = (i / lines) * Math.PI * 2;
    const x1 = center + Math.cos(angle) * (radius + size * 0.05);
    const y1 = center + Math.sin(angle) * (radius + size * 0.05);
    const x2 = center + Math.cos(angle) * (radius + size * 0.25);
    const y2 = center + Math.sin(angle) * (radius + size * 0.25);
    drawLine(data, size, x1, y1, x2, y2, r, g, b, size * 0.06);
  }

  return Buffer.concat([png, data, createPngEnd()]);
}

function generateHeartIcon(size, r, g, b) {
  const centerX = size / 2;
  const centerY = size / 2 + size * 0.05;
  const scale = size * 0.04;

  let png = createPngHeader(size);
  const data = Buffer.alloc(size * size * 4, 0);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x - centerX) / scale;
      const ny = -(y - centerY) / scale;

      // 心形方程
      const xv = nx * 1.2;
      const yv = ny * 1.2;
      const heart = Math.pow(xv * xv + yv * yv - 1, 3) - xv * xv * yv * yv * yv;

      if (heart < 0) {
        setPixel(data, x, y, size, r, g, b);
      }
    }
  }

  return Buffer.concat([png, data, createPngEnd()]);
}

function generateSparklesIcon(size, r, g, b) {
  const center = size / 2;
  const outerRadius = size * 0.4;
  const innerRadius = size * 0.15;
  const points = 4;

  let png = createPngHeader(size);
  const data = Buffer.alloc(size * size * 4, 0);

  // 画四角星
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const angle = Math.atan2(y - center, x - center);
      const dist = Math.sqrt((x - center) ** 2 + (y - center) ** 2);

      const starAngle = (angle % (Math.PI * 2 / points));
      const radius = outerRadius * Math.abs(Math.cos(starAngle)) + innerRadius * Math.abs(Math.sin(starAngle));
      const normalizedRadius = radius / (outerRadius + innerRadius) * (outerRadius);

      if (dist < normalizedRadius && dist > normalizedRadius - size * 0.12) {
        setPixel(data, x, y, size, r, g, b);
      }
    }
  }

  // 小火花
  const sparks = [[size * 0.2, size * 0.2], [size * 0.8, size * 0.3], [size * 0.7, size * 0.8]];
  for (const [sx, sy] of sparks) {
    for (let dy = -size * 0.05; dy < size * 0.05; dy++) {
      for (let dx = -size * 0.05; dx < size * 0.05; dx++) {
        const px = Math.floor(sx + dx);
        const py = Math.floor(sy + dy);
        if (px >= 0 && px < size && py >= 0 && py < size) {
          setPixel(data, px, py, size, r, g, b);
        }
      }
    }
  }

  return Buffer.concat([png, data, createPngEnd()]);
}

function generateWandIcon(size, r, g, b) {
  const center = size / 2;

  let png = createPngHeader(size);
  const data = Buffer.alloc(size * size * 4, 0);

  // 画魔杖 (斜线)
  const x1 = size * 0.3;
  const y1 = size * 0.7;
  const x2 = size * 0.7;
  const y2 = size * 0.3;
  drawLine(data, size, x1, y1, x2, y2, r, g, b, size * 0.08);

  // 画星星
  const starPositions = [[size * 0.2, size * 0.2], [size * 0.8, size * 0.5], [size * 0.5, size * 0.8]];
  for (const [sx, sy] of starPositions) {
    for (let dy = -size * 0.06; dy < size * 0.06; dy++) {
      for (let dx = -size * 0.06; dx < size * 0.06; dx++) {
        const px = Math.floor(sx + dx);
        const py = Math.floor(sy + dy);
        if (px >= 0 && px < size && py >= 0 && py < size) {
          setPixel(data, px, py, size, r, g, b);
        }
      }
    }
  }

  return Buffer.concat([png, data, createPngEnd()]);
}

function generateUserIcon(size, r, g, b) {
  const center = size / 2;
  const headRadius = size * 0.18;
  const bodyTop = center + headRadius + size * 0.05;
  const bodyRadius = size * 0.3;

  let png = createPngHeader(size);
  const data = Buffer.alloc(size * size * 4, 0);

  // 画头
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - (center - headRadius);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < headRadius && dist > headRadius - size * 0.1) {
        setPixel(data, x, y, size, r, g, b);
      }
    }
  }

  // 画身体
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - bodyTop;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bodyRadius && y > bodyTop && y < size * 0.85) {
        const lineWidth = size * 0.1;
        if (dist > bodyRadius - lineWidth) {
          setPixel(data, x, y, size, r, g, b);
        }
      }
    }
  }

  return Buffer.concat([png, data, createPngEnd()]);
}

function generateCircleIcon(size, r, g, b) {
  const center = size / 2;
  const radius = size * 0.35;

  let png = createPngHeader(size);
  const data = Buffer.alloc(size * size * 4, 0);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < radius && dist > radius - size * 0.1) {
        setPixel(data, x, y, size, r, g, b);
      }
    }
  }

  return Buffer.concat([png, data, createPngEnd()]);
}

// PNG 辅助函数
function createPngHeader(size) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0);
  ihdr.write('IHDR', 4);
  ihdr.writeUInt32BE(size, 8);
  ihdr.writeUInt32BE(size, 12);
  ihdr[16] = 8; // bit depth
  ihdr[17] = 6; // color type (RGBA)
  ihdr[18] = 0; // compression
  ihdr[19] = 0; // filter
  ihdr[20] = 0; // interlace

  const ihdrCrc = crc32(ihdr.slice(4, 21));
  ihdr.writeInt32BE(ihdrCrc, 21);

  return Buffer.concat([signature, ihdr]);
}

function createPngEnd() {
  const end = Buffer.alloc(12);
  end.writeUInt32BE(0, 0);
  end.write('IEND', 4);
  const endCrc = crc32(end.slice(4, 8));
  end.writeInt32BE(endCrc, 8);
  return end;
}

function setPixel(data, x, y, size, r, g, b) {
  if (x < 0 || x >= size || y < 0 || y >= size) return;
  const idx = (y * size + x) * 4;
  // 抗锯齿
  const current = data[idx + 3];
  if (current === 0) {
    data[idx] = r;
    data[idx + 1] = g;
    data[idx + 2] = b;
    data[idx + 3] = 255;
  }
}

function drawLine(data, size, x1, y1, x2, y2, r, g, b, thickness) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1) * 2;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x1 + dx * t;
    const cy = y1 + dy * t;

    for (let oy = -thickness; oy <= thickness; oy += 0.5) {
      for (let ox = -thickness; ox <= thickness; ox += 0.5) {
        if (ox * ox + oy * oy <= thickness * thickness) {
          const px = Math.floor(cx + ox);
          const py = Math.floor(cy + oy);
          setPixel(data, px, py, size, r, g, b);
        }
      }
    }
  }
}

// CRC32 计算
function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) | 0;
}

// 主函数
async function main() {
  const srcDir = path.join(__dirname, '../src/assets/tabbar');
  const distDir = path.join(__dirname, '../dist/assets/tabbar');

  if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir, { recursive: true });
  if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

  for (const [name, config] of Object.entries(icons)) {
    // 生成普通状态图标
    const normalSvg = config.svg(config.color);
    const normalPng = await svgToPng(normalSvg, 81);
    fs.writeFileSync(path.join(srcDir, `${name}.png`), normalPng);
    fs.writeFileSync(path.join(distDir, `${name}.png`), normalPng);
    console.log(`✓ ${name}.png (${normalPng.length} bytes, ${config.color})`);

    // 生成激活状态图标
    const activeSvg = config.svg(config.activeColor);
    const activePng = await svgToPng(activeSvg, 81);
    fs.writeFileSync(path.join(srcDir, `${name}-active.png`), activePng);
    fs.writeFileSync(path.join(distDir, `${name}-active.png`), activePng);
    console.log(`✓ ${name}-active.png (${activePng.length} bytes, ${config.activeColor})`);
  }

  console.log('\n10 icons generated successfully');
}

main().catch(console.error);
