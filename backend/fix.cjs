const fs = require('fs');
const path = require('path');
function walk(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.ts')) {
      let content = fs.readFileSync(full, 'utf8');
      content = content.replace(/from\s+['"](\.[^'"]+)['"]/g, (match, p1) => {
        if (p1.endsWith('.js') || p1.endsWith('.ts')) return match;
        return `from '${p1}.js'`;
      });
      content = content.replace(/import\s+['"](\.[^'"]+)['"]/g, (match, p1) => {
        if (p1.endsWith('.js') || p1.endsWith('.ts')) return match;
        return `import '${p1}.js'`;
      });
      fs.writeFileSync(full, content);
    }
  }
}
walk('src');
