const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      filelist.push(dirFile);
    }
  });
  return filelist;
};

const files = walkSync('./src');
const tsxFiles = files.filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

tsxFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  const replacements = [
    { from: /dark:hover:bg-slate-200 dark:bg-white\/5/g, to: 'dark:hover:bg-white/5' },
    { from: /dark:hover:bg-slate-200 dark:bg-white\/10/g, to: 'dark:hover:bg-white/10' },
    { from: /dark:border-slate-200 dark:border-white\/5/g, to: 'dark:border-white/5' },
    { from: /dark:border-slate-200 dark:border-white\/10/g, to: 'dark:border-white/10' },
  ];

  let original = content;
  replacements.forEach(r => {
    content = content.replace(r.from, r.to);
  });

  if (original !== content) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
});
