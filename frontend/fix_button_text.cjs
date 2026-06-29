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

    // Find classNames that have solid dark backgrounds like bg-blue-600 and change text-slate-900 dark:text-white to text-white
    content = content.replace(/className=(["'{`])([^"'{`]*?bg-(blue|emerald|indigo|red|green|amber|slate)-(500|600|700)[^"'{`]*?)text-slate-900 dark:text-white([^"'{`]*?)\1/g, (match, p1, p2, p3, p4, p5) => {
      // Ensure we don't replace if it's like bg-blue-600/10 (which is light), but only solid
      if (p2.match(/bg-(blue|emerald|indigo|red|green|amber|slate)-(500|600|700)\/[0-9]+/)) {
        return match; // keep as is
      }
      return `className=${p1}${p2}text-white${p5}${p1}`;
    });

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Fixed button text in: ${path.basename(filePath)}`);
    }
  }
});
