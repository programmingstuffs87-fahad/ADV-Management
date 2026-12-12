const fs = require('fs');
const path = require('path');

// Copy the generated JPG as PNG for the app (electron-builder can use PNG directly)
const srcJpg = 'C:/Users/Pc/.gemini/antigravity/brain/86208bab-4d20-438d-943e-af8e8cc05d29/ams_icon_1790192634312.jpg';
const destPng = path.join(__dirname, 'build/icon.png');
const destPng2 = path.join(__dirname, 'resources/icon.png');

fs.copyFileSync(srcJpg, destPng);
fs.copyFileSync(srcJpg, destPng2);
console.log('Copied icon to build/ and resources/');

// Try to create .ico using png-to-ico if available
try {
  const pngToIco = require('png-to-ico');
  pngToIco(destPng).then(buf => {
    fs.writeFileSync(path.join(__dirname, 'build/icon.ico'), buf);
    fs.writeFileSync(path.join(__dirname, 'resources/icon.ico'), buf);
    console.log('Created .ico files successfully');
  }).catch(e => {
    console.error('ICO conversion failed (PNG will be used instead):', e.message);
  });
} catch(e) {
  console.log('png-to-ico not available, using PNG only');
}
