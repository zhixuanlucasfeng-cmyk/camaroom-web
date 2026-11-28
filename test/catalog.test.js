const test = require('node:test');
const assert = require('node:assert/strict');

test('French product descriptions translate prose without changing model, measurements or commercial data', () => {
  const row = {...API_PRODUCT, model:'RT-B5~16kWh-51.2V', use_cases:'business_ess, home_backup', features:'LiFePO4, Built-in BMS, WiFi Monitoring, IP65'};
  const before = JSON.stringify(row);
  const product = Catalog.adaptProduct(row, 'CM');
  assert.equal(product.desc.fr, 'Stockage d’énergie pour les entreprises, Alimentation de secours pour la maison');
  assert.equal(product.desc.en, 'Business energy storage, Home backup power');
  assert.equal(product.desc.ar, 'تخزين الطاقة للشركات, طاقة احتياطية للمنازل');
  assert.ok(!/_/.test(product.specs.en['Use cases']));
  assert.equal(product.name, row.name);
  assert.equal(product.specs.fr.Modèle, row.model);
  assert.equal(product.specs.fr['Puissance (W)'], row.wattage);
  assert.equal(product.specs.fr.Tension, row.voltage);
  assert.equal(product.specs.fr.Dimensions, row.dimensions);
  assert.equal(product.specs.fr.Caractéristiques, 'LiFePO4, BMS intégré, Suivi par WiFi, IP65');
  assert.equal(product.price, row.price_local);
  assert.equal(product.stock, row.stock);
  assert.equal(JSON.stringify(row), before);
  assert.equal(Catalog.adaptProduct({...row, use_cases:null, features:null, subcategory:'On-Grid Inverter'}, 'CM').desc.fr, 'Onduleur raccordé au réseau');
});

let Catalog = {};
try {
  Catalog = require('../assets/js/catalog.js');
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
}

const API_PRODUCT = {
  id: 91,
  sku: 'SP-API-1',
  country: 'CM',
  name: 'RTM300 300W',
  category: 'solar_panels',
  subcategory: 'monocrystalline',
  model: 'RTM300',
  wattage: '300W',
  power_kw: null,
  capacity_ah: null,
  capacity_kwh: null,
  voltage: '24V',
  dimensions: '1650x990x35mm',
  price_cny: 210,
  price_local: 26000,
  currency: 'XAF',
  price_xaf: 25000,
  stock: 4,
  status: 'active',
  featured: true,
  features: 'TOPCon\nBifacial',
  use_cases: 'Homes\nShops',
  image: 'https://rest-solar-agent-cm.onrender.com/media/10',
  images: [
    'https://rest-solar-agent-cm.onrender.com/media/11',
    'https://rest-solar-agent-cm.onrender.com/media/12',
  ],
  datasheet: 'https://rest-solar-agent-cm.onrender.com/media/13',
};

test('a timed-out feed recovers in the background after showing fallback', async () => {
  let calls = 0;
  let refreshed;
  const loader = Catalog.createLoader({
    timeoutMs: 5, recoveryTimeoutMs: 50,
    fetch: async () => ++calls === 1 ? new Promise(() => {}) : {ok:true,json:async()=>[API_PRODUCT]},
    fallbackProducts: []
  });
  const result = await loader.load('CM', value => { refreshed = value; });
  assert.equal(result.source, 'fallback');
  await new Promise(resolve => setTimeout(resolve, 15));
  assert.equal(refreshed?.source, 'remote');
  assert.equal(refreshed.products[0].id, 'SP-API-1');
});

test('late recovery from a previous market cannot replace the current catalogue', async () => {
  let resolveOld;
  let calls = 0;
  const updates = [];
  const loader = Catalog.createLoader({timeoutMs:5,recoveryTimeoutMs:50,fallbackProducts:[],
    fetch: async () => {
      calls++;
      if(calls===1) throw new Error('offline');
      if(calls===2) return new Promise(resolve=>{resolveOld=resolve;});
      return {ok:true,json:async()=>[]};
    }
  });
  await loader.load('CM', value=>updates.push(value));
  await loader.load('ML', value=>updates.push(value));
  if(resolveOld) resolveOld({ok:true,json:async()=>[API_PRODUCT]});
  await new Promise(resolve=>setTimeout(resolve,10));
  assert.deepEqual(updates,[]);
});

test('a stalled catalog request stops waiting and aborts with a country-safe fallback', async () => {
  let signal;
  const loader = Catalog.createLoader({
    timeoutMs: 20,
    fetch: (_, options) => { signal = options.signal; return new Promise(() => {}); },
    fallbackProducts: []
  });
  const result = await loader.load('ML');
  assert.equal(result.source, 'fallback');
  assert.deepEqual(result.products, []);
  assert.equal(signal.aborted, true);
});

test('public feed products map to the card shape without rewriting remote media URLs', () => {
  assert.equal(typeof Catalog.adaptCatalog, 'function', 'catalog adapter must be loadable in Node');

  const result = Catalog.adaptCatalog([API_PRODUCT], 'CM');
  assert.equal(result.products.length, 1);
  const product = result.products[0];

  assert.equal(product.id, 'SP-API-1');
  assert.equal(product.sku, 'SP-API-1');
  assert.equal(product.backendId, 91);
  assert.equal(product.cat, 'panel');
  assert.equal(product.name, 'RTM300 300W');
  assert.equal(product.price, 26000);
  assert.equal(product.currency, 'XAF');
  assert.equal(product.stock, 4);
  assert.equal(product.remote, true);
  assert.equal(product.img, API_PRODUCT.image);
  assert.deepEqual(product.gallery, [API_PRODUCT.image, ...API_PRODUCT.images]);
  assert.equal(product.datasheet, API_PRODUCT.datasheet);
  assert.deepEqual(product.specs.en, {
    Model: 'RTM300',
    Wattage: '300W',
    Voltage: '24V',
    Dimensions: '1650x990x35mm',
    Features: 'TOPCon, Bifacial',
    'Use cases': 'Homes, Shops',
  });
  assert.equal(Catalog.assetUrl(product, product.img), API_PRODUCT.image);
  assert.deepEqual(result.inventory, { 'SP-API-1': 4 });
});

test('API categories map onto the categories understood by existing cards', () => {
  const cases = {
    solar_panels: 'panel',
    batteries: 'battery',
    inverters: 'inverter',
    charge_controllers: 'controller',
    ess: 'ess',
    solar_lights: 'light',
    water_pumps: 'pump',
    solar_kits: 'kit',
  };
  for (const [category, expected] of Object.entries(cases)) {
    assert.equal(Catalog.mapCategory(category), expected, category);
  }
  assert.equal(Catalog.mapCategory('other', 'refrigerators'), 'fridge');
});

test('API local prices and currencies are used for each country', () => {
  const ng = Catalog.adaptCatalog([{ ...API_PRODUCT, country: 'NG', price_local: 850000, currency: 'NGN', stock: 7 }], 'NG');
  assert.equal(ng.products[0].price, 850000);
  assert.equal(ng.products[0].currency, 'NGN');
  assert.equal(ng.products[0].stock, 7);
  assert.equal(ng.inventory['SP-API-1'], 7);

  const cm = Catalog.adaptCatalog([API_PRODUCT], 'CM');
  assert.equal(cm.products[0].price, 26000);
  assert.equal(cm.products[0].currency, 'XAF');
});

test('legacy XAF price is used only for Cameroon, without inventing prices for shared rows', () => {
  const { price_local, ...legacy } = { ...API_PRODUCT, currency: null };
  assert.equal(Catalog.adaptCatalog([legacy], 'CM').products[0].price, 25000);
  for (const country of ['ML', 'NG', 'SD']) {
    assert.equal(Catalog.adaptCatalog([legacy], country).products[0].price, null, country);
  }
  const shared = { ...legacy, country: null };
  const sharedProduct = Catalog.adaptCatalog([shared], 'NG').products[0];
  assert.equal(sharedProduct.price, null);
  assert.equal(sharedProduct.currency, null);

  const staticProduct = { id: 'SP-LOCAL', price: 60000, img: 'SP-LOCAL.jpg' };
  assert.equal(Catalog.fallbackCatalog([staticProduct], 'CM').products[0].price, 60000);
  assert.equal(Catalog.fallbackCatalog([staticProduct], 'NG').products[0].price, null);
  assert.equal(Catalog.assetUrl(staticProduct, staticProduct.img), 'assets/products/SP-LOCAL.jpg');
});

test('an explicitly cleared local price never falls back to legacy XAF', () => {
  const product = Catalog.adaptProduct({ ...API_PRODUCT, price_local: null }, 'CM');
  assert.equal(product.price, null);
  assert.equal(product.currency, 'XAF');
});

test('shared rows suppress local and legacy prices in every country', () => {
  const { price_local, ...legacy } = API_PRODUCT;
  for (const country of ['CM', 'NG', 'ML', 'SD']) {
    for (const row of [API_PRODUCT, legacy, { ...API_PRODUCT, price_local: null }]) {
      const product = Catalog.adaptProduct({ ...row, country: null }, country);
      assert.equal(product.price, null, country);
      assert.equal(product.currency, null, country);
    }
  }
});

test('only country-owned numeric stock is tracked; shared stock is always untracked', () => {
  const shared = { ...API_PRODUCT, id: 1, sku: 'SHARED-0', country: null, stock: 0 };
  const own = { ...API_PRODUCT, id: 2, sku: 'NG-0', country: 'NG', stock: 0 };
  const sharedTracked = { ...API_PRODUCT, id: 3, sku: 'SHARED-3', country: null, stock: 3 };
  const result = Catalog.adaptCatalog([shared, own, sharedTracked], 'NG');

  assert.equal(Object.hasOwn(result.inventory, 'SHARED-0'), false);
  assert.equal(result.inventory['NG-0'], 0);
  assert.equal(Object.hasOwn(result.inventory, 'SHARED-3'), false);
});

test('a successful empty response is authoritative and never replaced by static products', async () => {
  const loader = Catalog.createLoader({
    baseUrl: 'https://rest-solar-agent-cm.onrender.com',
    fallbackProducts: [{ id: 'STATIC-1', price: 1, img: 'STATIC-1.jpg' }],
    fetch: async () => ({ ok: true, json: async () => [] }),
  });

  const result = await loader.load('CM');
  assert.equal(result.source, 'remote');
  assert.deepEqual(result.products, []);
  assert.deepEqual(result.inventory, {});
});

test('network, non-2xx and malformed responses use the country-safe static fallback', async () => {
  const fallbacks = [
    async () => { throw new Error('offline'); },
    async () => ({ ok: false, status: 503, json: async () => [] }),
    async () => ({ ok: true, json: async () => ({ products: [] }) }),
  ];

  for (const fakeFetch of fallbacks) {
    const loader = Catalog.createLoader({
      baseUrl: 'https://rest-solar-agent-cm.onrender.com',
      fallbackProducts: [{ id: 'STATIC-1', price: 60000, img: 'STATIC-1.jpg' }],
      fetch: fakeFetch,
    });
    const result = await loader.load('ML');
    assert.equal(result.source, 'fallback');
    assert.equal(result.products[0].id, 'STATIC-1');
    assert.equal(result.products[0].price, null);
  }
});

test('a response becomes stale as soon as a newer country load starts', async () => {
  const pending = new Map();
  const loader = Catalog.createLoader({
    baseUrl: 'https://rest-solar-agent-cm.onrender.com',
    fallbackProducts: [],
    fetch: url => new Promise(resolve => pending.set(new URL(url).searchParams.get('country'), resolve)),
  });

  const cm = loader.load('CM');
  const ng = loader.load('NG');
  await Promise.resolve();
  pending.get('NG')({ ok: true, json: async () => [{ ...API_PRODUCT, sku: 'NG-1', country: 'NG' }] });
  const ngResult = await ng;
  pending.get('CM')({ ok: true, json: async () => [{ ...API_PRODUCT, sku: 'CM-1', country: 'CM' }] });
  const cmResult = await cm;

  assert.equal(ngResult.stale, false);
  assert.equal(ngResult.products[0].id, 'NG-1');
  assert.deepEqual(cmResult, { stale: true });
});

test('loader requests the selected country from the central product endpoint', async () => {
  let requested = null;
  const loader = Catalog.createLoader({
    baseUrl: 'https://rest-solar-agent-cm.onrender.com/',
    fallbackProducts: [],
    fetch: async url => {
      requested = url;
      return { ok: true, json: async () => [] };
    },
  });

  await loader.load('SD');
  assert.equal(requested, 'https://rest-solar-agent-cm.onrender.com/api/products?country=SD');
});

test('remote catalog text is escaped before it enters HTML markup', () => {
  assert.equal(typeof Catalog.escapeHTML, 'function', 'catalog renderer needs one text escaping boundary');
  const payload = '<img src=x onerror="alert(1)">&"\'';
  const escaped = Catalog.escapeHTML(payload);

  assert.equal(
    escaped,
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&amp;&quot;&#39;'
  );
  assert.equal(`<h3>${escaped}</h3>`.includes('<img'), false);
});

test('remote catalog attributes cannot break out through quotes', () => {
  assert.equal(typeof Catalog.escapeAttr, 'function', 'catalog renderer needs one attribute escaping boundary');
  const payload = 'SP-1" autofocus onfocus="alert(1)';
  const escaped = Catalog.escapeAttr(payload);

  assert.equal(escaped, 'SP-1&quot; autofocus onfocus=&quot;alert(1)');
  assert.equal(`<button data-sku="${escaped}">`.includes('data-sku="SP-1"'), false);
});

test('remote media accepts HTTP URLs but rejects executable URL schemes', () => {
  assert.equal(
    Catalog.assetUrl({ remote: true }, 'https://rest-solar-agent-cm.onrender.com/media/1'),
    'https://rest-solar-agent-cm.onrender.com/media/1'
  );
  assert.equal(Catalog.assetUrl({ remote: true }, 'javascript:alert(1)'), '');
  assert.equal(Catalog.assetUrl({ remote: true }, 'data:image/svg+xml,<svg onload=alert(1)>'), '');
});
