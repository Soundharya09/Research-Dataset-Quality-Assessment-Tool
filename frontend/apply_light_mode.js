const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    try {
      filelist = walkSync(dirFile, filelist);
    } catch (err) {
      if (err.code === 'ENOTDIR' || err.code === 'EBADF') filelist.push(dirFile);
    }
  });
  return filelist;
};

const files = walkSync('./src');
const tsxFiles = files.filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

tsxFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Safe replacements that don't double up
  const replacements = [
    { from: /bg-\[\#111827\]\/80(?!\s+dark:)/g, to: 'bg-white dark:bg-[#111827]/80' },
    { from: /bg-\[\#0B0F19\]\/80(?!\s+dark:)/g, to: 'bg-slate-50/80 dark:bg-[#0B0F19]/80' },
    { from: /bg-\[\#0B0F19\](?!\/)(?!\s+dark:)/g, to: 'bg-slate-50 dark:bg-[#0B0F19]' },
    { from: /bg-\[\#111827\](?!\/)(?!\s+dark:)/g, to: 'bg-white dark:bg-[#111827]' },
    { from: /text-white(?!\s+dark:)/g, to: 'text-slate-900 dark:text-white' },
    { from: /text-slate-400(?!\s+dark:)/g, to: 'text-slate-600 dark:text-slate-400' },
    { from: /text-slate-300(?!\s+dark:)/g, to: 'text-slate-700 dark:text-slate-300' },
    { from: /border-white\/5(?!\s+dark:)/g, to: 'border-slate-200 dark:border-white/5' },
    { from: /border-white\/10(?!\s+dark:)/g, to: 'border-slate-200 dark:border-white/10' },
    { from: /bg-white\/5(?!\s+dark:)/g, to: 'bg-slate-100 dark:bg-white/5' },
    { from: /hover:bg-white\/5(?!\s+dark:)/g, to: 'hover:bg-slate-200 dark:hover:bg-white/5' },
    { from: /hover:bg-white\/10(?!\s+dark:)/g, to: 'hover:bg-slate-300 dark:hover:bg-white/10' },
    { from: /bg-white\/10(?!\s+dark:)/g, to: 'bg-slate-200 dark:bg-white/10' },
    { from: /shadow-2xl(?!\s+dark:)/g, to: 'shadow-lg dark:shadow-2xl' },
  ];

  let original = content;
  replacements.forEach(r => {
    content = content.replace(r.from, r.to);
  });

  // Fix a specific thing where "text-slate-900 dark:text-white" could be injected inside a string like "text-white" in a console log, but that's unlikely in className.
  if (original !== content) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
