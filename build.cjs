const fs = require('node:fs')
const read = file => fs.readFileSync('src/' + file, 'utf8')
const url = (file, type) => 'data:' + type + ';base64,' + fs.readFileSync('src/assets/' + file).toString('base64')
const assets = {}
for (const key of JSON.parse(read('assets/order.json'))) {
  assets[key] = url(key + '.webp', 'image/webp')
}
const scripts = ['sim.js', 'ui.js', 'render.js'].map(read).join('\n')
const credits = JSON.stringify(JSON.parse(read('credits.json')))
const page = read('index.html')
  .replace('LILITAFONT', url('lilita-one.woff2', 'font/woff2'))
  .replace('NUNITOFONT', url('nunito.woff2', 'font/woff2'))
  .replace('/*STYLES*/', () => read('style.css'))
  .replace('/*SCRIPT*/', () => 'const assets=' + JSON.stringify(assets) + ';\n' + scripts)
  .replace('</body>', () => '<script type="application/json" id="credits">' + credits + '</script></body>')
fs.writeFileSync('index.html', page)
