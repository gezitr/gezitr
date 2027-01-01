/* GeziTR V170: desktop-only progressive enhancement. Existing handlers remain authoritative. */
(() => {
  'use strict';
  const media = matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
  const $ = id => document.getElementById(id);
  const categories = [[0,'Otel','Konaklama','1566073771259-6a8506099945'],[1,'Yeme & İçme','Restoran','1517248135467-4c7edcad34c4'],[2,'Tur & Gezi','Deniz manzarası','1500530855697-b586d89ba3ee'],[5,'Araç Kiralama','','1492144534655-ae79c964c9d7']];
  const services = ['Keşfet','Gezenler','SilKazan','Mesajlar','İşletme'];
  const navButton = title => {
    const ids={'Keşfet':'v53nav','Gezenler':'g79nav','SilKazan':'silNav','İşletme':'gtBizNav'};
    const direct=ids[title]&&$(ids[title]);if(direct)return direct;
    return [...document.querySelectorAll('#portalNav>button,#gtrDrawer aside>button')].find(b=>{
      const copy=b.cloneNode(true);copy.querySelectorAll('.navglyph,svg').forEach(n=>n.remove());return copy.textContent.trim()===title;
    });
  };
  function serviceLinks(entry) {
    if ($('gt170services')) return;
    const section=element('section',{id:'gt170services',className:'gt170-added'});
    section.append(element('h2',{},'GeziTR hizmetleri'));
    const row=element('div',{className:'gt170-service-row'});
    for(const title of services){
      const b=element('button',{type:'button'},title);
      b.onclick=()=>{ const original=navButton(title); if(original)original.click(); else if(title==='İşletme')entry.querySelector('.v87join')?.click(); };
      row.append(b);
    }
    section.append(row);entry.querySelector('.v89nationalfoot')?.before(section);
  }
  function pictureFor(entry,index,alt,fallback){
    const native=alt&&[...entry.querySelectorAll('.v94hero img')].find(im=>im.alt===alt&&im.naturalWidth);
    return native?.src||('https://images.unsplash.com/photo-'+fallback+'?w=800&h=440&fit=crop&auto=format&q=82');
  }
  function syncHomeNav(){
    const menu=navButton('Menü');
    if(menu&&menu.parentElement?.id==='portalNav') menu.classList.add('gt170-home-menu');
  }
  let observer, frame = 0, active = false, filterCategory, form;
  const cardState = new WeakMap();
  function element(tag, props = {}, content = '') {
    const el = document.createElement(tag);
    Object.assign(el, props);
    if (content) el.textContent = content;
    return el;
  }
  function selectedCategory() {
    try { return cat; } catch { return -1; }
  }
  function onNationalSubmit() {
    const choice = $('gt170-category-select')?.value;
    if (choice == null || choice === '' || $('v87city')?.value !== 'Çanakkale') return;
    queueMicrotask(() => {
      if (active && !$('turkey')?.classList.contains('v87national') && typeof pickSearchCat === 'function') pickSearchCat(Number(choice));
    });
  }
  function home() {
    const entry = document.querySelector('#turkey .v87entry');
    const nativeForm = entry?.querySelector('form');
    if (!nativeForm) return;
    if (form !== nativeForm) { form?.removeEventListener('submit', onNationalSubmit); form = nativeForm; form.addEventListener('submit', onNationalSubmit); }
    if (!$('gt170category')) {
      const field = element('label', {id:'gt170category', className:'gt170-added'}, 'Kategori');
      const select = element('select', {id:'gt170-category-select'});
      select.add(new Option('Tüm kategoriler', ''));
      for (const [key,label] of categories) select.add(new Option(label,String(key)));
      field.append(select);
      nativeForm.insertBefore(field,nativeForm.querySelector('button[type="submit"]') || nativeForm.querySelector('.primary'));
    }
    if (!$('gt170quick')) {
      const row = element('div', {id:'gt170quick',className:'gt170-added'});
      row.append(element('h2',{},'Ne keşfetmek istersin?'));
      const grid=element('div',{className:'gt170-photo-grid'});
      for (const [index,label,alt,fallback] of categories) {
        const button = element('button',{type:'button',className:'gt170-photo-link'});
        const picture = element('div',{className:'gt170-photo'});
        const image = element('img',{alt:'',loading:'eager',decoding:'async'});
        image.src=pictureFor(entry,index,alt,fallback);
        image.addEventListener('error',()=>{image.hidden=true});
        image.addEventListener('load',()=>{image.hidden=false});
        picture.append(image);
        const icon = $('searchCats')?.querySelector('button[onclick="pickSearchCat('+index+')"] svg');
        const caption=element('span',{className:'gt170-photo-caption'});
        if(icon)caption.append(icon.cloneNode(true));
        caption.append(element('span',{},label),element('span',{className:'gt170-arrow'},'→'));
        button.append(picture,caption);
        button.dataset.category=String(index);
        button.addEventListener('click', () => {
          $('gt170-category-select').value = String(index);
          if ($('v87city')?.value) nativeForm.requestSubmit();
          else $('v87city')?.focus();
        });
        grid.append(button);
      }
      row.append(grid);
      entry.insertBefore(row,entry.querySelector('h3'));
    }
    for(const [index,,alt,fallback] of categories) {
      const card=entry.querySelector('.gt170-photo-link[data-category="'+index+'"] img');
      const photo=pictureFor(entry,index,alt,fallback);
      if(card&&card.src!==photo)card.src=photo;
    }
    syncHomeNav();serviceLinks(entry);
  }
  const pairs = [['gt170-region','regionSelect'],['gt170-type','typeSelect'],['gt170-sort','sort']];
  function syncOptions(force) {
    for (const [target,source] of pairs) {
      const to = $(target), from = $(source);
      if (!to || !from) continue;
      const key = [...from.options].map(o => o.value+'\u001f'+o.text).join('\u001e');
      if (force || to.dataset.options !== key || to.dataset.nativeValue !== from.value) {
        if (to.dataset.options !== key) { to.replaceChildren(...[...from.options].map(o => new Option(o.text,o.value))); to.dataset.options = key; }
        to.value = from.value; to.dataset.nativeValue = from.value;
      }
    }
    const input = $('gt170-search'), source = $('listSearch');
    if (input && source && (force || input.dataset.nativeValue !== source.value)) { input.value = source.value; input.dataset.nativeValue = source.value; }
  }
  function filterApply(clear = false) {
    if (clear) {
      if (typeof clearFilters === 'function') clearFilters();
      $('sort').value = 'default';
      $('listSearch').value = '';
    } else {
      for (const [target,source] of pairs) if ($(source) && $(target)) $(source).value = $(target).value;
      $('listSearch').value = $('gt170-search').value;
    }
    if (typeof applyFilters === 'function') applyFilters();
    syncOptions(true);
  }
  function sidebar(items) {
    if ($('gt170filters')) return;
    const panel = element('aside',{id:'gt170filters',className:'gt170-added'});
    const f = element('form');
    f.append(element('h3',{},'Filtreler'));
    const fields = [['İşletme adı',element('input',{id:'gt170-search',type:'search',placeholder:'İşletme ara…'})],['Bölge',element('select',{id:'gt170-region'})],['Tür',element('select',{id:'gt170-type'})],['Sıralama',element('select',{id:'gt170-sort'})]];
    for (const [name,input] of fields) { const label = element('label',{},name); label.append(input); f.append(label); }
    f.append(element('button',{type:'submit',className:'primary'},'Sonuçları göster'));
    const clear = element('button',{type:'button',className:'gt170-secondary'},'Temizle');
    clear.onclick = () => filterApply(true);
    f.append(clear);
    f.onsubmit = e => { e.preventDefault(); filterApply(); };
    panel.append(f);
    items.before(panel);
  }
  function simplify(card) {
    const info = card.querySelector('.v112info,.g123info,.g154info,.info');
    const photo = card.querySelector('.v112photo,.g108photo,.g125photo,.g154photo,:scope > img');
    const originals = [...new Set([...card.querySelectorAll('.v112actions button,.g42right button,.g111actions button,.g123actions button,.g154actions button,.g129actions button,.actions button')])].filter(b => !b.closest('.gt170-card-actions') && !b.disabled);
    const title = b => (b.textContent.trim() || b.getAttribute('aria-label') || b.title || '').trim();
    const primary = originals.find(b => /^(?:firmayı\s+|oteli\s+|işletmeyi\s+)?incele$/.test(title(b).replace(/^[^\p{L}]+/u,'').toLocaleLowerCase('tr'))) || originals.find(b => b.dataset.act === 'open');
    if (!info || !photo || !primary) return;
    const previous = cardState.get(card);
    if (previous?.primary === primary && previous.bar.isConnected) return;
    previous?.bar.remove();
    const bar = element('div',{className:'gt170-card-actions gt170-added'});
    const more = element('details'), summary = element('summary',{},'Diğer işlemler'), grid = element('div',{className:'gt170-more-grid'});
    for (const old of originals) {
      if (old === primary || !title(old)) continue;
      const btn = element('button',{type:'button'},title(old));
      btn.onclick = e => { e.stopPropagation(); old.click(); };
      grid.append(btn);
    }
    if (grid.childElementCount) { more.append(summary,grid); bar.append(more); }
    const button = element('button',{type:'button',className:'gt170-action-main'},'İncele');
    button.onclick = e => { e.stopPropagation(); primary.click(); };
    bar.append(button); info.append(bar);
    card.classList.add('gt170-card','gt170-has-actions');
    cardState.set(card,{primary,bar});
  }
  function refresh() {
    frame = 0;
    if (!active) return;
    home();
    const main = $('main'), items = $('items'), category = selectedCategory();
    if (!main || !items) return;
    const list = !main.hidden && !$('back')?.hidden && !document.body.classList.contains('turkey-mode') && categories.some(([n])=>n===category);
    main.classList.toggle('gt170-list',list);
    if (!list) { if ($('gt170filters')) $('gt170filters').hidden = true; return; }
    sidebar(items);
    $('gt170filters').hidden = false;
    syncOptions(filterCategory !== category);
    filterCategory = category;
    for (const card of items.querySelectorAll('.v112hotel,.g107food .item,.g123card,.g154firm,.g129card')) simplify(card);
  }
  function schedule() { if (active && !frame) frame = requestAnimationFrame(refresh); }
  function toggle() {
    if (media.matches === active) return;
    active = media.matches;
    document.documentElement.classList.toggle('gt170', active);
    if (active) {
      observer = new MutationObserver(schedule);
      for (const id of ['items','listTop','turkey','main','back','portalNav']) {
        const node = $(id); if (!node) continue;
        const options = {childList:true,subtree:id==='items'||id==='listTop'||id==='turkey'};
        if (id!=='items' && id!=='listTop') { options.attributes=true; options.attributeFilter=['hidden','class']; }
        observer.observe(node, options);
      }
      observer.observe(document.body,{attributes:true,attributeFilter:['class']});
      refresh();
    } else {
      observer?.disconnect(); cancelAnimationFrame(frame); frame=0;
      form?.removeEventListener('submit',onNationalSubmit); form=null;
      document.querySelectorAll('.gt170-added').forEach(e=>e.remove());
      document.querySelectorAll('.gt170-home-menu').forEach(e=>e.classList.remove('gt170-home-menu'));
      document.querySelectorAll('.gt170-card,.gt170-has-actions,.gt170-list').forEach(e=>e.classList.remove('gt170-card','gt170-has-actions','gt170-list'));
      filterCategory=undefined;
    }
  }
  // The desktop Home action always takes the visitor back to the national landing.
  document.addEventListener('click',event=>{
    if(!active)return;
    const control=event.target.closest?.('#portalNav>button');
    const logo=document.querySelector('#turkey .th-top strong');
    if(control&&control===navButton('Ana Sayfa')&&logo){
      event.preventDefault();event.stopImmediatePropagation();logo.click();
    }
  },true);
  media.addEventListener('change',toggle);
  toggle();
})();
