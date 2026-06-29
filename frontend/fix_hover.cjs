const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(file => {
    let fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath, callback);
    } else {
      callback(fullPath);
    }
  });
}

walk(directoryPath, (filePath) => {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Fix the dark mode hover bug on table rows and cards
    content = content.replace(/hover:bg-slate-100 dark:bg-white\/5/g, 'hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10');
    // For Reports.tsx which has group-hover
    content = content.replace(/group-hover:bg-slate-100 dark:bg-white\/5/g, 'group-hover:bg-slate-100 dark:bg-white/5 dark:group-hover:bg-white/10');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Fixed hover bug in: ${path.basename(filePath)}`);
    }
  }
});
