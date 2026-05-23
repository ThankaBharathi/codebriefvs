const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

async function generateIcon() {
  const SIZE = 256;
  const canvas = createCanvas(SIZE, SIZE);
  const ctx = canvas.getContext('2d');

  // Scale all subsequent drawing from 128 to 256
  ctx.scale(2, 2);

  // Background — deep dark developer color
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, 128, 128);

  // Rounded corner simulation via clip
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(128 - 16, 0);
  ctx.quadraticCurveTo(128, 0, 128, 16);
  ctx.lineTo(128, 128 - 16);
  ctx.quadraticCurveTo(128, 128, 128 - 16, 128);
  ctx.lineTo(16, 128);
  ctx.quadraticCurveTo(0, 128, 0, 128 - 16);
  ctx.lineTo(0, 16);
  ctx.quadraticCurveTo(0, 0, 16, 0);
  ctx.closePath();
  ctx.fillStyle = '#0d1117';
  ctx.fill();

  // Draw < in purple
  ctx.font = 'bold 42px monospace';
  ctx.fillStyle = '#8b5cf6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('<', 28, 58);

  // Draw / in white
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('/', 64, 58);

  // Draw > in cyan
  ctx.fillStyle = '#06b6d4';
  ctx.fillText('>', 100, 58);

  // Divider line
  ctx.fillStyle = '#21262d';
  ctx.fillRect(16, 76, 96, 2);

  // Branding text
  ctx.font = '500 13px monospace';
  ctx.fillStyle = '#6e7681';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('devbrief', 64, 96);

  // Bottom gradient strip — 4px
  const gradient = ctx.createLinearGradient(0, 125, 128, 125);
  gradient.addColorStop(0, '#8b5cf6');
  gradient.addColorStop(1, '#06b6d4');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 124, 128, 4);

  // Ensure resources folder exists
  const resourcesDir = path.join(__dirname, '..', 'resources');
  if (!fs.existsSync(resourcesDir)) {
    fs.mkdirSync(resourcesDir, { recursive: true });
  }

  const outputPath = path.join(resourcesDir, 'icon.png');
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);

  const stats = fs.statSync(outputPath);
  console.log(`Icon generated — ${SIZE}x${SIZE}px, ${stats.size} bytes`);

  if (stats.size < 5000) {
    console.error('ERROR: Icon file is too small — likely corrupt');
    process.exit(1);
  }
}

generateIcon().catch(err => {
  console.error('Icon generation failed:', err.message);
  process.exit(1);
});
