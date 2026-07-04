import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

async function generateIcons() {
  console.log('Generating transparent PNG icons from SVG...');
  
  const svgBuffer = fs.readFileSync('public/logo.svg');

  // Render 1024x1024 transparent PNG
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png()
    .toFile('public/icon.png');

  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile('electron/icon.png');

  console.log('Created transparent PNGs: public/icon.png & electron/icon.png');

  // Generate native macOS .icns file
  const iconsetDir = 'MyIcon.iconset';
  if (!fs.existsSync(iconsetDir)) {
    fs.mkdirSync(iconsetDir, { recursive: true });
  }

  const sizes = [
    { size: 16, name: 'icon_16x16.png' },
    { size: 32, name: 'icon_16x16@2x.png' },
    { size: 32, name: 'icon_32x32.png' },
    { size: 64, name: 'icon_32x32@2x.png' },
    { size: 128, name: 'icon_128x128.png' },
    { size: 256, name: 'icon_128x128@2x.png' },
    { size: 256, name: 'icon_256x256.png' },
    { size: 512, name: 'icon_256x256@2x.png' },
    { size: 512, name: 'icon_512x512.png' },
    { size: 1024, name: 'icon_512x512@2x.png' },
  ];

  for (const s of sizes) {
    await sharp(svgBuffer)
      .resize(s.size, s.size)
      .png()
      .toFile(path.join(iconsetDir, s.name));
  }

  execSync('iconutil -c icns MyIcon.iconset -o public/icon.icns');
  fs.rmSync(iconsetDir, { recursive: true, force: true });
  console.log('Successfully generated transparent public/icon.icns!');
}

generateIcons().catch(console.error);
