const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Catch missing media in every bundled product, including hidden products and galleries.
test('all bundled product images and gallery images exist', () => {
  const root = path.join(__dirname, '..');
  const products = vm.runInNewContext(
    fs.readFileSync(path.join(root, 'assets/data/products.js'), 'utf8') + '\nPRODUCTS;'
  );
  assert.ok(products.length > 0, 'bundled catalogue must not be empty');
  const missing = [];
  let references = 0;
  for (const product of products) {
    for (const [field, image] of [['img', product.img], ...(product.gallery || []).map(image => ['gallery', image])]) {
      references++;
      if (!image || !fs.existsSync(path.join(root, 'assets/products', image))) {
        missing.push(`${product.id}.${field}: ${image}`);
      }
    }
  }
  assert.equal(missing.length, 0,
    `${products.length} products, ${references} references, ${new Set(missing.map(item => item.split(': ')[1])).size} missing files:\n${missing.join('\n')}`);
});
