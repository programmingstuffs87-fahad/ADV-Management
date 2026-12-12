const fs = require('fs');
const path = require('path');

const tempReleaseDir = path.join(process.env.APPDATA, '../Local/Temp/release');
const finalReleaseDir = path.join(process.cwd(), 'release');

// Ensure final release dir exists
if (!fs.existsSync(finalReleaseDir)) {
  fs.mkdirSync(finalReleaseDir, { recursive: true });
}

// Clear final release dir
const filesInRelease = fs.readdirSync(finalReleaseDir);
for (const file of filesInRelease) {
  fs.unlinkSync(path.join(finalReleaseDir, file));
}

// Copy ONLY .exe files from temp release dir
if (fs.existsSync(tempReleaseDir)) {
  const tempFiles = fs.readdirSync(tempReleaseDir);
  for (const file of tempFiles) {
    if (file.endsWith('.exe')) {
      const src = path.join(tempReleaseDir, file);
      const dest = path.join(finalReleaseDir, file);
      console.log(`Copying final installer: ${file} to release/`);
      fs.copyFileSync(src, dest);
    }
  }
}

console.log('Release directory cleaned and prepared.');
