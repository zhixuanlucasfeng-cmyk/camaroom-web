(function () {
  'use strict';

  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (navToggle && nav) {
    nav.id = nav.id || 'page-navigation';
    navToggle.setAttribute('aria-controls', nav.id);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); navToggle.focus();
      }
    });
    nav.addEventListener('click', function (event) {
      if (!event.target.closest('a')) return;
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  var countries = window.RSCountries;
  var resolved = countries && countries.resolveCountrySync ? countries.resolveCountrySync() : null;
  var countryCode = resolved ? resolved.code : 'CM';
  var params = new URLSearchParams(window.location.search);
  var explicit = countries && countries.normalize ? countries.normalize(params.get('country')) : null;
  if (explicit) countryCode = explicit;
  var site = window.RSSite;
  var language = site.preference || countries.COUNTRIES[countryCode].lang;
  var skipLink = document.querySelector('.skip-link');
  if (skipLink) skipLink.textContent = language === 'fr' ? 'Aller aux produits' : language === 'ar' ? 'الانتقال إلى المنتجات' : 'Skip to products';

  var countryLabel = document.querySelector('[data-country-label]');
  var socialWhatsapp = document.getElementById('social-whatsapp');

  function updateCountryUI() {
    document.querySelectorAll('a[data-local-link]').forEach(function (link) {
      var url = new URL(link.getAttribute('href'), window.location.href);
      url.searchParams.set('country', countryCode);
      link.href = url.pathname + url.search + url.hash;
    });

    var country = countries && countries.COUNTRIES[countryCode];
    if (country && country.emails) {
      document.querySelectorAll('.top-contact a[href^="mailto:"], .socials a[href^="mailto:"]').forEach(function (link) {
        link.href = 'mailto:' + country.emails[0];
        if (link.closest('.top-contact')) link.textContent = country.emails[0];
      });
    }
    if (countryLabel && country) countryLabel.textContent = country.flag + ' ' + (country['name_' + language] || country.name);
    if (socialWhatsapp && country) {
      var contact = country.contacts[country.order_contact] || country.contacts[0];
      if (contact && contact.phone) socialWhatsapp.href = 'https://wa.me/' + contact.phone;
    }
    site.update(countryCode, language);
  }
  updateCountryUI();
  if (document.querySelector('.news-excerpt')) {
    document.querySelectorAll('.news-excerpt').forEach(function (excerpt) {
      if (excerpt.dataset[language]) excerpt.textContent = excerpt.dataset[language];
    });
  }

  var productGrid = document.getElementById('product-grid');
  var productFilters = document.getElementById('product-filters');
  var catalogNotice = document.getElementById('catalog-notice');
  var PRODUCT_API_ORIGIN = 'https://solar-agent.powvy.org';
  var catalog = window.RSCatalog;
  var catalogProducts = [];
  var inventory = {};
  var requestedCategory = params.get('category') || 'all';
  var activeCategory = requestedCategory;
  var catalogLoading = false;
  var searchInput = document.getElementById('product-search');
  var productCount = document.getElementById('product-count');
  var searchTerm = '';
  var categoryOrder = ['panel', 'inverter', 'battery', 'controller', 'ess'];
  function matchesCategory(product) {
    var category = displayCategory(product);
    return activeCategory === 'all' || category === activeCategory ||
      (activeCategory === 'components' && (category === 'controller' || category === 'other'));
  }
  function displayCategory(product) { return categoryOrder.indexOf(product.cat) >= 0 ? product.cat : 'other'; }
  var categoryNames = {
    all: 'All Products', panel: 'Solar Panel', battery: 'Solar Battery', inverter: 'Solar Inverter',
    ess: 'ESS', controller: 'Solar Charge Controller', light: 'Solar Street Light',
    fan: 'Solar Fan', fridge: 'Solar Refrigerator', ac: 'Solar Air Conditioner', pump: 'Solar Water Pump',
    kit: 'Other Solar Products', other: 'Other Solar Products'
  };

  function safe(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function productText(key) {
    var lang = language;
    var messages = {
      search: { en: 'Search products', fr: 'Rechercher un produit', ar: 'البحث عن المنتجات' },
      searchHint: { en: 'Model, product or specification', fr: 'Modèle, produit ou caractéristique', ar: 'الموديل أو المنتج أو المواصفات' },
      count: { en: 'products', fr: 'produits', ar: 'منتجات' },
      noMatch: { en: 'No matching products. Try another model or category.', fr: 'Aucun produit correspondant. Essayez un autre modèle ou une autre catégorie.', ar: 'لا توجد منتجات مطابقة. جرّب موديلًا أو فئة أخرى.' },
      inquiry: { en: 'Hello Restar Solar, I would like information about ', fr: 'Bonjour Restar Solar, je souhaite des renseignements sur ', ar: 'مرحبًا ريستار سولار، أود الاستفسار عن ' },
      loading: { en: 'Loading products…', fr: 'Chargement des produits…', ar: 'جارٍ تحميل المنتجات…' },
      empty: { en: 'No products', fr: 'Aucun produit', ar: 'لا توجد منتجات' },
      priceRequest: { en: 'Price on request', fr: 'Prix sur demande', ar: 'السعر عند الطلب' },
      quote: { en: 'Request a quote', fr: 'Demander un devis', ar: 'اطلب عرض سعر' },
      available: { en: 'Available', fr: 'Disponible', ar: 'متوفر' },
      out: { en: 'Out of stock', fr: 'Rupture de stock', ar: 'نفد من المخزون' },
      unavailable: {
        en: 'Product catalog temporarily unavailable. Showing saved products; prices require confirmation.',
        fr: 'Catalogue temporairement indisponible. Produits enregistrés affichés ; les prix doivent être confirmés.',
        ar: 'كتالوج المنتجات غير متاح مؤقتًا. يتم عرض المنتجات المحفوظة؛ الأسعار تحتاج إلى تأكيد.'
      }
    };
    return messages[key][lang] || messages[key].en;
  }

  function visibleProducts() {
    return catalogProducts.filter(function (product) { return !product.hidden; });
  }

  function renderProducts() {
    if (!productGrid) return;
    var rows = visibleProducts().filter(function (product) {
      var searchable = [product.name, product.id, product.model, product.desc && (product.desc[language] || product.desc.en), JSON.stringify(product.specs || {})].join(' ').toLocaleLowerCase();
      return matchesCategory(product) && searchable.includes(searchTerm);
    });
    if (productCount) productCount.textContent = rows.length + ' ' + productText('count');
    productGrid.innerHTML = rows.map(function (product) {
      var spec = product.specs && product.specs.en ? product.specs.en : {};
      var detail = spec.Power || spec.Wattage || spec.Capacity || spec.Voltage || '';
      var imageUrl = catalog.assetUrl(product, product.img);
      var price = typeof product.price === 'number' && Number.isFinite(product.price)
        ? product.price.toLocaleString('fr-FR') + (product.currency || (!product.remote && countries && countries.COUNTRIES[countryCode] && countries.COUNTRIES[countryCode].currency)
          ? ' ' + safe(product.currency || countries.COUNTRIES[countryCode].currency) : '')
        : productText('priceRequest');
      var stock = inventory[product.id];
      var stockStatus = stock === 0 ? productText('out') : typeof stock === 'number' && stock > 0 ? productText('available') : '';
      var market = countries.COUNTRIES[countryCode];
      var rep = market.contacts[market.order_contact] || market.contacts[0];
      var inquiryUrl = 'https://wa.me/' + rep.phone + '?text=' + encodeURIComponent(productText('inquiry') + product.name + ' (' + product.id + ')');
      var colors = {panel:'#2E86C1', battery:'#279E5B', inverter:'#7C5CDB', controller:'#13A1A1', ess:'#6D28D9', light:'#F2A516'};
      return '<article class="card product-card" style="--cat:' + (colors[product.cat] || '#EC6A2C') + '">' +
        '<div class="card-art">' +
        (imageUrl ? '<img class="card-photo" loading="lazy" src="' + catalog.escapeAttr(imageUrl) + '" alt="' + catalog.escapeAttr(product.name) + '">' : '') +
        '</div><div class="card-body"><div class="cat-tag">' + safe(categoryNames[product.cat] || categoryNames.other) + '</div>' +
        '<h3>' + safe(product.name) + '</h3>' +
        (product.desc ? '<p class="product-description">' + safe(product.desc[language] || product.desc.en || '') + '</p>' : '') +
        (detail ? '<p>' + safe(detail) + '</p>' : '') +
        '<p class="product-price">' + price + '</p>' +
        (stockStatus ? '<span class="stock-status' + (stock === 0 ? ' stock-status--out' : '') + '">' + stockStatus + '</span>' : '') +
        '<div class="card-actions"><a class="action btn btn--dark" href="' + catalog.escapeAttr(inquiryUrl) + '">Inquire Now →</a></div></div></article>';
    }).join('') || '<p class="empty">' + productText(searchTerm ? 'noMatch' : 'empty') + '</p>';
    site.translate(productGrid);
    site.update(countryCode, language);
  }

  if (productGrid && productFilters) {
    if (searchInput) {
      searchInput.previousElementSibling.textContent = productText('search');
      searchInput.placeholder = productText('searchHint');
      searchInput.addEventListener('input', function () { searchTerm = searchInput.value.trim().toLocaleLowerCase(); renderProducts(); });
    }
    var loader = catalog.createLoader({
      baseUrl: PRODUCT_API_ORIGIN,
      fetch: window.fetch.bind(window),
      fallbackProducts: typeof PRODUCTS === 'undefined' ? [] : PRODUCTS
    });

    function renderFilters() {
      var present = new Set(visibleProducts().map(displayCategory));
      var categories = ['all'].concat(categoryOrder.concat('other').filter(function (category) { return present.has(category); }));
      if (requestedCategory === 'components' && (present.has('controller') || present.has('other'))) categories.push('components');
      if (categories.indexOf(activeCategory) === -1) activeCategory = 'all';
      productFilters.innerHTML = categories.map(function (category) {
        return '<button type="button" data-category="' + safe(category) + '" aria-pressed="' + (category === activeCategory) + '" class="chip' + (category === activeCategory ? ' active on' : '') + '">' + safe(category === 'components' ? site.text('Controllers & Accessories') : categoryNames[category] || categoryNames.other) + '</button>';
      }).join('');
      site.translate(productFilters);
    }

    productFilters.addEventListener('click', function (event) {
      if (catalogLoading) return;
      var button = event.target.closest('button[data-category]');
      if (!button) return;
      productFilters.querySelectorAll('button').forEach(function (item) { item.classList.remove('active', 'on'); item.setAttribute('aria-pressed', 'false'); });
      button.classList.add('active', 'on');
      button.setAttribute('aria-pressed', 'true');
      activeCategory = button.dataset.category;
      renderProducts();
    });

    function loadProducts() {
      var requestedCountry = countryCode;
      catalogLoading = true;
      catalogProducts = [];
      inventory = {};
      activeCategory = requestedCategory;
      productFilters.innerHTML = '';
      productGrid.innerHTML = '<p class="empty">' + productText('loading') + '</p>';
      if (catalogNotice) catalogNotice.hidden = true;
      function applyCatalog(result) {
        if (result.stale || countryCode !== requestedCountry) return;
        catalogProducts = result.products;
        inventory = result.inventory;
        catalogLoading = false;
        if (catalogNotice) {
          catalogNotice.hidden = result.source !== 'fallback';
          catalogNotice.textContent = result.source === 'fallback' ? productText('unavailable') : '';
        }
        renderFilters();
        renderProducts();
      }
      return loader.load(requestedCountry, applyCatalog).then(applyCatalog);
    }

    window.addEventListener('popstate', function () {
      var nextCountry = countries && countries.normalize && countries.normalize(new URLSearchParams(window.location.search).get('country'));
      if (!nextCountry || nextCountry === countryCode) return;
      countryCode = nextCountry;
      updateCountryUI();
      loadProducts();
    });
    loadProducts();
  }

  var quoteForm = document.getElementById('quote-form');
  if (quoteForm && countries) {
    var isPartner = params.get('partner') === '1';
    var partnerTitle = 'Partnership enquiry';
    var partnerFields = [];
    if (isPartner) {
      var translated = function (en, fr, ar) { return language === 'fr' ? fr : language === 'ar' ? ar : en; };
      partnerTitle = translated('Partnership enquiry', 'Demande de partenariat', 'استفسار عن الشراكة');
      partnerFields = [
        ['company', translated('Company name', 'Nom de l’entreprise', 'اسم الشركة'), 'organization'],
        ['business', translated('Business type', 'Type d’activité', 'نوع النشاط')],
        ['interests', translated('Product interests', 'Produits recherchés', 'المنتجات المطلوبة')],
        ['volume', translated('Estimated purchase volume', 'Volume d’achat estimé', 'حجم الشراء المتوقع')]
      ];
      document.title = partnerTitle + ' | Restar Solar';
      document.querySelector('.page-hero h1').textContent = partnerTitle;
      document.querySelector('.contact-layout .section-head h2').textContent = partnerTitle;
      quoteForm.querySelector('h2').textContent = partnerTitle;
      var partnerBlock = document.getElementById('partner-fields');
      partnerBlock.innerHTML = partnerFields.map(function (field) {
        return '<div class="field"><label for="partner-' + field[0] + '">' + safe(field[1]) + '</label>' +
          '<input id="partner-' + field[0] + '" name="' + field[0] + '"' +
          (field[2] ? ' autocomplete="' + field[2] + '"' : '') + (field[0] !== 'volume' ? ' required' : '') + '></div>';
      }).join('');
      partnerBlock.hidden = false;
      var subjectField = document.getElementById('quote-subject');
      subjectField.value = partnerTitle;
      subjectField.closest('.field').hidden = true;
    }
    var countrySelect = document.getElementById('quote-country');
    var status = document.getElementById('quote-status');
    countrySelect.innerHTML = countries.ORDER.map(function (code) {
      var option = countries.COUNTRIES[code];
      return '<option value="' + code + '"' + (code === countryCode ? ' selected' : '') + '>' + safe(option.flag + ' ' + (option['name_' + language] || option.name)) + '</option>';
    }).join('');

    quoteForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      var code = countrySelect.value;
      var country = countries.COUNTRIES[code] || countries.COUNTRIES.OTHER;
      var fallbackContact = country.contacts[country.order_contact] || country.contacts[0];
      var phone = fallbackContact.phone;
      status.textContent = site.text('Opening WhatsApp…');

      if (country.sales_rep_backend) {
        var session = localStorage.getItem('rs_session_id');
        if (!session) {
          session = 'rs-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
          localStorage.setItem('rs_session_id', session);
        }
        var loader = countries.createSalesRepLoader({ fetch: window.fetch.bind(window) });
        var assigned = await loader.load(country, session, phone, [{ phone: phone, label: fallbackContact.name }]);
        if (!assigned.stale && assigned.phone) phone = assigned.phone;
      }

      var name = document.getElementById('quote-name').value.trim();
      var contact = document.getElementById('quote-contact').value.trim();
      var subject = document.getElementById('quote-subject').value.trim();
      var message = document.getElementById('quote-message').value.trim();
      var details = partnerFields.map(function (field) {
        var value = document.getElementById('partner-' + field[0]).value.trim();
        return value ? field[1] + ': ' + value : '';
      }).filter(Boolean);
      var text = [isPartner ? partnerTitle : site.text('Request a quote'), site.text('Country') + ': ' + country.name,
        site.text('Name') + ': ' + name, site.text('Phone or email') + ': ' + contact,
        ...(isPartner ? details : [site.text('Subject') + ': ' + subject]), '', message].join('\n');
      window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      status.textContent = site.text('WhatsApp opened with your request.');
    });
  }
})();
