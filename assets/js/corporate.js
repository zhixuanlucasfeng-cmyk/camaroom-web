(function () {
  'use strict';

  const copy = {
    navProducts: ['Products', 'Produits', 'المنتجات'],
    navSolutions: ['Solutions', 'Solutions', 'الحلول'],
    navCompany: ['Company', 'Entreprise', 'الشركة'],
    navPanels: ['Solar Panels', 'Panneaux solaires', 'الألواح الشمسية'],
    navBatteries: ['Batteries', 'Batteries', 'البطاريات'],
    navInverters: ['Inverters', 'Onduleurs', 'العاكسات'],
    navStorage: ['Energy Storage Systems', 'Systèmes de stockage', 'أنظمة تخزين الطاقة'],
    navComponents: ['Controllers & Accessories', 'Régulateurs et accessoires', 'المنظمات والملحقات'],
    allSolutions: ['All solutions', 'Toutes les solutions', 'جميع الحلول'],
    navResidential: ['Residential Solar', 'Solaire résidentiel', 'الطاقة الشمسية للمنازل'],
    navCommercial: ['Commercial & Industrial', 'Commercial et industriel', 'التجاري والصناعي'],
    navEnergy: ['Energy Storage', 'Stockage d’énergie', 'تخزين الطاقة'],
    navOffGrid: ['Off-grid Solar', 'Solaire hors réseau', 'الطاقة الشمسية خارج الشبكة'],
    navPumping: ['Solar Water Pumping', 'Pompage solaire', 'ضخ المياه بالطاقة الشمسية'],
    navLighting: ['Solar Street Lighting', 'Éclairage public solaire', 'إنارة الشوارع بالطاقة الشمسية'],
    navAbout: ['About Us', 'À propos', 'من نحن'],
    navNews: ['News', 'Actualités', 'الأخبار'],
    navDownloads: ['Downloads', 'Téléchargements', 'التنزيلات'],
    navFAQ: ['FAQ', 'FAQ', 'الأسئلة الشائعة'],
    navContact: ['Contact Us', 'Nous contacter', 'اتصل بنا'],
    solutions: ['Solar & energy storage solutions', 'Solutions solaires et de stockage', 'حلول الطاقة الشمسية وتخزين الطاقة'],
    solutionsIntro: ['Restar Solar supplies solar panels, batteries and inverters for homes, shops and businesses in Cameroon.', 'Restar Solar fournit des panneaux solaires, des batteries et des onduleurs pour les maisons, commerces et entreprises au Cameroun.', 'توفر Restar Solar الألواح الشمسية والبطاريات والعاكسات للمنازل والمتاجر والشركات في الكاميرون.'],
    solutionsSizing: ['For a sizing estimate, tell us your city, which appliances you want to power and how many hours of backup you need.', 'Pour dimensionner votre installation, indiquez votre ville, les appareils à alimenter et l’autonomie souhaitée.', 'لتقدير حجم النظام، أخبرنا بمدينتك والأجهزة التي تريد تشغيلها وعدد ساعات التشغيل الاحتياطي المطلوبة.'],
    quality: ['Quality & certifications', 'Qualité et certifications', 'الجودة والشهادات'],
    support: ['Support', 'Assistance', 'الدعم'],
    featured: ['Featured projects', 'Projets à la une', 'مشاريع مختارة'],
    markets: ['Regional markets', 'Marchés régionaux', 'الأسواق الإقليمية'],
    trending: ['Latest news', 'Dernières actualités', 'آخر الأخبار'],
    partners: ['Become a partner', 'Devenir partenaire', 'كن شريكًا'],
    partnerIntro: ['For distributors, wholesalers, installers, EPC contractors and commercial buyers.', 'Pour les distributeurs, grossistes, installateurs, entreprises EPC et acheteurs professionnels.', 'للموزعين وتجار الجملة والمُركّبين ومقاولي الهندسة والتوريد والإنشاء والمشترين التجاريين.'],
    partnerCTA: ['Discuss a partnership', 'Discuter d’un partenariat', 'ناقش فرص الشراكة'],
    allProducts: ['View all products', 'Voir tous les produits', 'عرض جميع المنتجات'],
    shop: ['Open full catalogue with cart', 'Ouvrir le catalogue complet avec panier', 'فتح الدليل الكامل مع سلة الطلبات'],
    allProjects: ['View all projects', 'Voir tous les projets', 'عرض جميع المشاريع'],
    allNews: ['View all news', 'Voir toutes les actualités', 'عرض جميع الأخبار'],
    equipment: ['Browse equipment', 'Voir les équipements', 'تصفح المعدات'],
    enquire: ['Discuss your project', 'Parler de votre projet', 'ناقش مشروعك'],
    events: ['Events', 'Événements', 'الفعاليات']
  };

  // Keep equipment links on the existing catalogue, where local stock and
  // prices are read from the current market's product feed.
  const solutions = [
    ['residential', 'SP-005', 'category=panel',
      ['Residential solar', 'Solaire résidentiel', 'الطاقة الشمسية للمنازل'],
      ['Size rooftop panels to household consumption and roof space. Combine them with an inverter and, where backup is needed, battery storage.',
       'Dimensionnez les panneaux en fonction de la consommation du foyer et de la surface du toit. Associez-les à un onduleur et, pour le secours, à des batteries.',
       'يُحدَّد حجم الألواح حسب استهلاك المنزل ومساحة السطح. وتُربط الألواح بعاكس وببطاريات عند الحاجة إلى طاقة احتياطية.']],
    ['commercial', 'SP-006', 'category=inverter',
      ['Commercial & industrial solar', 'Solaire commercial et industriel', 'الطاقة الشمسية للقطاعين التجاري والصناعي'],
      ['Use the site’s daytime load and available roof or ground area to size generation. Define critical loads separately when backup is required.',
       'Dimensionnez la production selon la consommation en journée et la surface disponible. Identifiez séparément les charges prioritaires si un secours est nécessaire.',
       'يُحدَّد حجم الإنتاج حسب الأحمال النهارية والمساحة المتاحة. وعند الحاجة إلى نظام احتياطي، تُحدَّد الأحمال الأساسية بشكل منفصل.']],
    ['storage', 'ESS-001', 'category=ess',
      ['Energy storage systems', 'Systèmes de stockage d’énergie', 'أنظمة تخزين الطاقة'],
      ['Use power demand in kW and required backup duration to estimate battery capacity in kWh, then verify inverter and battery compatibility.',
       'Utilisez la puissance demandée en kW et la durée de secours souhaitée pour estimer la capacité en kWh, puis vérifiez la compatibilité entre onduleur et batterie.',
       'استخدم القدرة المطلوبة بالكيلوواط ومدة التشغيل الاحتياطي لتقدير سعة البطارية بالكيلوواط ساعة، ثم تحقّق من توافق العاكس والبطارية.']],
    ['off-grid', 'BAT-061', 'category=battery',
      ['Off-grid solar', 'Solaire hors réseau', 'الطاقة الشمسية خارج الشبكة'],
      ['For sites without a grid connection, size generation and storage to daily demand, seasonal sunlight and the required days of autonomy.',
       'Pour un site isolé, dimensionnez la production et le stockage selon la demande quotidienne, l’ensoleillement saisonnier et les jours d’autonomie nécessaires.',
       'للمواقع غير المتصلة بالشبكة، يُحدَّد حجم الإنتاج والتخزين وفق الاستهلاك اليومي والإشعاع الشمسي الموسمي وأيام الاستقلالية المطلوبة.']],
    ['pumping', 'INV-074', 'sku=INV-074',
      ['Solar water pumping', 'Pompage solaire', 'ضخ المياه بالطاقة الشمسية'],
      ['Select the pump and drive using the required daily water volume, total pumping head and available sunlight.',
       'Choisissez la pompe et son variateur selon le volume d’eau quotidien, la hauteur manométrique totale et l’ensoleillement disponible.',
       'تُختار المضخة ووحدة التحكم وفق حجم المياه المطلوب يوميًا والارتفاع الكلي للضخ والإشعاع الشمسي المتاح.']],
    ['lighting', 'OTH-145', 'sku=OTH-145',
      ['Solar street lighting', 'Éclairage public solaire', 'إنارة الشوارع بالطاقة الشمسية'],
      ['Specify the area to illuminate, mounting height and operating hours before selecting a solar luminaire and its battery capacity.',
       'Indiquez la zone à éclairer, la hauteur de pose et la durée de fonctionnement avant de choisir le luminaire solaire et sa capacité de batterie.',
       'حدّد المساحة المراد إنارتها وارتفاع التركيب وساعات التشغيل قبل اختيار وحدة الإنارة الشمسية وسعة بطاريتها.']]
  ];

  const pageSources = [
    { target: 'featured-cards', section: 'featured', page: 'projects.html' },
    { target: 'news-cards', section: 'trending', page: 'news.html' }
  ];
  const publishedCards = new Map();
  const solutionTeasers = document.getElementById('solution-teasers');
  const solutionDetails = document.getElementById('solution-details');
  const marketCards = document.getElementById('market-cards');
  const locale = () => document.documentElement.lang || 'en';
  const local = translations => translations[{ en: 0, fr: 1, ar: 2 }[locale()] ?? 0];
  const escape = text => String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const selectedCountry = () => window.RS_COUNTRY || (RSCountries.resolveCountrySync() || {}).code || 'OTHER';

  function renderPublished(source) {
    const target = document.getElementById(source.target);
    const entries = publishedCards.get(source.target);
    if (!target || !entries) return;
    target.replaceChildren(...entries.map(entry => {
      const card = document.importNode(entry.node, true);
      card.className = 'corporate-card';
      const heading = card.querySelector('h2');
      const title = document.createElement('h3');
      title.textContent = RSSite.text(heading.textContent);
      if (locale() === 'ar') title.lang = 'en';
      heading.replaceWith(title);
      const image = card.querySelector('img');
      if (image) image.alt = title.textContent;
      const date = card.querySelector('.date');
      if (date) {
        const formatted = new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeZone: 'UTC' }).format(entry.date);
        date.textContent = entry.category === 'events' ? formatted + ' · ' + local(copy.events) : formatted;
      }
      const excerpt = card.querySelector('.news-excerpt');
      if (excerpt && excerpt.dataset[locale()]) excerpt.textContent = excerpt.dataset[locale()];
      const action = card.querySelector('.action');
      if (action) action.textContent = locale() === 'ar'
        ? (source.target === 'news-cards' ? 'اقرأ المزيد' : 'عرض المشروع')
        : RSSite.text(action.textContent);
      return card;
    }));
  }

  function render() {
    document.querySelectorAll('[data-corporate]').forEach(node => {
      node.textContent = local(copy[node.dataset.corporate]);
    });
    const lang = locale();
    const country = selectedCountry();
    const context = new URLSearchParams({ country, lang });
    const enquiry = document.getElementById('solutions-enquiry');
    if (enquiry) enquiry.href = 'contact.html?' + context + '#quote-form';
    const photo = sku => '<img src="assets/products/' + sku + '.jpg" alt="" loading="lazy" decoding="async">';
    if (solutionTeasers) solutionTeasers.innerHTML = solutions.map(([id, sku, , title]) =>
      '<a class="corporate-card solution-card" href="solutions.html?' + escape(context) + '#' + id + '">' +
      photo(sku) + '<h3>' + escape(local(title)) + '</h3></a>'
    ).join('');
    if (solutionDetails) {
      solutionDetails.innerHTML = solutions.map(([id, sku, filter, title, detail]) =>
        '<section class="solution-detail" id="' + id + '">' + photo(sku) + '<div><h2>' + escape(local(title)) +
        '</h2><p>' + escape(local(detail)) + '</p><div class="corporate-actions">' +
        '<a class="corporate-more" href="index.html?catalogue=full&amp;' + filter + '&amp;' + escape(context) + '#products">' + escape(local(copy.equipment)) + '</a>' +
        '<a class="corporate-more" href="contact.html?' + escape(context) + '#quote-form">' + escape(local(copy.enquire)) + '</a>' +
        (['commercial', 'storage'].includes(id) ? '<a class="corporate-more" href="projects.html?' + escape(context) + '">' + escape(local(copy.allProjects)) + '</a>' : '') +
        '</div></div></section>'
      ).join('');
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
    if (marketCards) marketCards.innerHTML = RSCountries.ORDER.filter(code => code !== 'OTHER').map(code => {
      const market = RSCountries.COUNTRIES[code];
      const name = market['name_' + lang] || market.name;
      const marketContext = new URLSearchParams({ country: code, lang });
      return '<a href="index.html?' + escape(marketContext) + '#contact">' +
        RSCountries.flagImg(market.flag) + '<strong>' + escape(name) + '</strong></a>';
    }).join('');
    pageSources.forEach(renderPublished);
  }

  document.addEventListener('restar:context', render);
  render();
  pageSources.forEach(async source => {
    if (!document.getElementById(source.target)) return;
    try {
      const response = await fetch(source.page);
      if (!response.ok) throw new Error('Cannot read published cards');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      let entries = Array.from(page.querySelectorAll('main article.content-card')).map(node => ({
        node, category: node.dataset.newsCategory,
        date: Date.parse(node.querySelector('.date')?.textContent || '')
      }));
      if (source.target === 'news-cards') entries = entries.filter(entry => Number.isFinite(entry.date)).sort((a, b) => b.date - a.date);
      publishedCards.set(source.target, entries.slice(0, 3));
      renderPublished(source);
    } catch {
      // The existing archive link still works when previews cannot load.
    }
  });
})();
