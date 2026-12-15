// Concatenates src/ into ONE self-contained HTML file (no external requests).
const fs = require('fs'), path = require('path');
const root = __dirname, js = path.join(root, 'src', 'js');
const files = fs.readdirSync(js).filter(f => f.endsWith('.js')).sort();
const code = files.map(f => fs.readFileSync(path.join(js, f), 'utf8')).join('\n');
if (/<\/script/i.test(code)) throw new Error('JS contains </script');
const css = fs.readFileSync(path.join(root, 'src', 'style.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'src', 'template.html'), 'utf8').replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => code);
fs.writeFileSync(path.join(root, 'Banking-Arithmetic-Arena.html'), html);
console.log('built', (html.length / 1024).toFixed(0) + ' KB from', files.length, 'script files');
