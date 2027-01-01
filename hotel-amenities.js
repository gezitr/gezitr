/* GeziTR amenity normalization and review UI. Nothing is published until Save. */
(function(global){
'use strict';
const normalize=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[-‐‑–—]/g,' ').replace(/\s+/g,' ').trim();
const rules=[
 ['Wi-Fi','general',/^(?:ucretsiz |free |complimentary )?(?:wi ?fi|kablosuz internet|wireless internet|internet access|internet)(?: erisimi| access)?$/],
 ['Otopark','general',/^(?:ucretsiz |free |private |ozel |on site |self )?(?:otopark|parking|arac park yeri|car park)(?: mevcut| available)?$/],
 ['Klima','room',/^(?:air conditioning|air conditioned|klima|klimali odalar|klimali oda)$/],
 ['Televizyon','room',/^(?:televizyon|tv|flat screen tv|duz ekran tv|smart tv|satellite tv|uydu tv)$/],
 ['Minibar','room',/^(?:mini ?bar)$/],['Buzdolabı','room',/^(?:buzdolabi|refrigerator|fridge|mini fridge)$/],
 ['Özel banyo','room',/^(?:ozel banyo|private bathroom|en suite bathroom)$/],
 ['Saç kurutma makinesi','room',/^(?:sac kurutma makinesi|hair ?dryer)$/],['Kasa','room',/^(?:kasa|room safe|in room safe|safety deposit box|safe)$/],
 ['Balkon','room',/^(?:balkon|balcony)$/],['Aile odası','children',/^(?:aile oda(?:si|lari)|family rooms?)$/],
 ['Sigara içilmeyen odalar','room',/^(?:sigara icilmeyen odalar|non smoking rooms?|smoke free rooms?)$/],
 ['Kahvaltı','food',/^(?:kahvalti|breakfast|breakfast available|free breakfast|ucretsiz kahvalti|breakfast included|kahvalti dahil)$/],
 ['Restoran','food',/^(?:restoran|restaurant|restaurants|on site restaurant)$/],['Bar','food',/^(?:bar|lounge bar|bar lounge)$/],['Kafe','food',/^(?:kafe|cafe|coffee shop)$/],
 ['Havuz','sports',/^(?:havuz|yuzme havuzu|swimming pool|pool|outdoor pool|acik havuz|indoor pool|kapali havuz)$/],
 ['Fitness','sports',/^(?:fitness|fitness center|fitness centre|spor salonu|gym)$/],
 ['Spa','spa',/^(?:spa|spa and wellness centre|spa and wellness center|spa ve saglik merkezi)$/],['Sauna','spa',/^(?:sauna)$/],['Hamam','spa',/^(?:hamam|turkish bath)$/],['Masaj','spa',/^(?:masaj|massage)$/],
 ['Plaj','sports',/^(?:plaj|beach|beach access|ozel plaj|private beach)$/],['Denize yakın','sports',/^(?:denize yakin|near beach|beachfront|denize sifir)$/],
 ['Çocuk oyun alanı','children',/^(?:cocuk oyun alani|cocuk parki|children.s playground|playground)$/],
 ['Engelli erişimi','access',/^(?:engelli erisimi|engelli konuklar icin olanaklar|wheelchair accessible|facilities for disabled guests|accessibility)$/],
 ['Asansör','general',/^(?:asansor|elevator|lift)$/],['24 saat resepsiyon','general',/^(?:24 saat resepsiyon|24 saat acik resepsiyon|24 hour front desk|24 hour reception|24 7 reception)$/],
 ['Oda servisi','room',/^(?:oda servisi|room service)$/],['Bahçe','general',/^(?:bahce|garden)$/],['Teras','general',/^(?:teras|terrace)$/],
 ['Evcil hayvan kabul edilir','general',/^(?:evcil hayvan kabul edilir|pets allowed|pet friendly|evcil hayvan dostu)$/],
 ['Çamaşırhane','general',/^(?:camasirhane|laundry|laundry service)$/],['Havalimanı transferi','general',/^(?:havalimani transferi|airport shuttle|airport transfer)$/],
 ['Bagaj muhafazası','general',/^(?:bagaj muhafazasi|luggage storage|baggage storage)$/]
];
// Match common hotel-list sentences as well as short labels. Anchored rules avoid
// interpreting a mention in a review, a heading or an unrelated description as a facility.
const sentenceRules=[
 ['Wi-Fi','general',/^(?:bazi |tum )?(?:genel|ortak) alanlarda (?:ucretsiz )?(?:kablosuz internet|wi ?fi)(?: mevcuttur| mevcut| vardir)?$/],
 ['Otopark','general',/^(?:konaklama yerinde |tesis icinde |tesiste )?(?:ucretsiz )?(?:valesiz )?(?:sinirli )?otopark(?: mevcuttur| mevcut| vardir)?$/],
 ['Havalimanı transferi','general',/^(?:24 saat )?(?:gidis donus )?(?:havaalani|havalimani) transfer(?: servisi| hizmeti)?$/],
 ['Açık büfe kahvaltı','food',/^(?:ucretsiz )?acik bufe kahvalti(?: dahildir| dahil| sunulur| mevcuttur)?$/],
 ['Restoran','food',/^(?:\d+ |konaklama yerinde birden fazla |tesis icinde )?restoran(?:lar)?$/],
 ['Bar','food',/^(?:\d+ )?(?:bar(?:\/oturma salonu)?|bar\/lounge)$/],
 ['Kafe','food',/^(?:\d+ )?(?:kahve dukkan[ıi](?:\/kafe)?|kafe|coffee shops?)$/],
 ['Plaj barı','food',/^(?:bir |\d+ )?plaj bari$/],
 ['Atıştırmalık büfesi','food',/^(?:hafif yemek bufesi(?:\/sarkuteri)?|snack bar(?:\/deli)?)$/],
 ['Ortak alanlarda kahve ve çay','food',/^(?:ortak|genel) alanlarda kahve ve cay$/],
 ['Kapalı havuz','sports',/^(?:konaklama yerinde |tesis icinde )?(?:\d+ )?kapali havuz$/],
 ['Açık havuz','sports',/^(?:konaklama yerinde |tesis icinde )?(?:\d+ )?acik havuz$/],
 ['Çocuk havuzu','children',/^(?:\d+ )?cocuk havuzu$/],
 ['Su kaydırağı','sports',/^(?:su kaydiragi|water slides?)$/],
 ['Havuz şemsiyeleri','sports',/^(?:havuz semsiyeleri|pool umbrellas)$/],
 ['Fitness','sports',/^(?:tesis icinde |konaklama yerinde |tesiste )?fitness salonu$/],
 ['Tenis kortu','sports',/^(?:acik |kapali )?tenis kortu$/],
 ['Oyun odası','children',/^(?:atari salonu(?:\/oyun odasi)?|oyun odasi|arcade(?:\/game room)?)$/],
 ['Basketbol','sports',/^(?:basketbol|basketball)$/],
 ['Kano','sports',/^(?:kanoyla gezme|kurek\/kano sporu|kano|canoeing|kayaking)$/],
 ['Çocuk oyun alanı','children',/^oyun alani$/],
];
const headings=/^(?:olanaklar|tesisin olanaklari|en populer olanaklar|populer olanaklar|amenities|facilities|most popular facilities|property amenities|oda olanaklari|genel olanaklar|yeme icme|spor ve aktiviteler|yiyecek ve icecek|evcil hayvanlar|yapilacak seyler|servis)$/;
const detailLines=/^(?:her gun \d{1,2}[.:]\d{2} \d{1,2}[.:]\d{2} arasinda sunulur|otel restorani(?: \d+)? bu (?:bufe )?restoran .+|ogle yemegi ve aksam yemegi servisi yapmaktadir\.?|kahvalti ve aksam yemegi servisi yapmaktadir\.?)$/;
const labels={room:'Oda olanakları',food:'Yeme içme',spa:'Sağlık ve spa',children:'Çocuk olanakları',sports:'Spor ve aktiviteler',access:'Erişilebilirlik',general:'Genel olanaklar'};
const deny=/\b(?:yok|bulunmamaktadir|bulunmuyor|degil|yasak|kabul edilmez|kabul edilmiyor|not available|not allowed|not permitted|unavailable|no pets|no parking|no wifi|no pool|without)\b/;
function parse(input){
 const out=new Map(),ignored=[],skipped=[];
 const pieces=Array.isArray(input)?input:String(input||'').split(/[\n\r\t,;•·|]+/);
 function add(m,raw,paid,free){
  let name=m[0];if(name==='Açık büfe kahvaltı'&&/dahil/.test(normalize(raw)))name+=' dahil';if(paid)name='Ücretli '+name;else if(free&&['Wi-Fi','Otopark','Kahvaltı','Açık büfe kahvaltı'].includes(name))name='Ücretsiz '+name;
  const key=normalize(name);if(!out.has(key))out.set(key,{name,category:m[1],evidence:raw});
 }
 for(const line of pieces.slice(0,200)){
  const raw=String(line).replace(/^\s*(?:[-*✓✔]+|\d+[.)])\s*/,'').trim();if(!raw)continue;
  let n=normalize(raw).replace(/\s*\/\s*/g,'/').replace(/[.!]+$/,'').trim();
  if(deny.test(n)||headings.test(n)||detailLines.test(n)){skipped.push(raw);continue}
  if(raw.length>250){ignored.push(raw);continue}
  const paid=/\b(?:ucretli|paid|additional charge|surcharge|extra charge)\b/.test(n),free=/\b(?:ucretsiz|free|complimentary)\b/.test(n);
  n=n.replace(/\([^)]*(?:ucretli|paid|additional charge|surcharge|extra charge)[^)]*\)/g,'').replace(/\b(?:ucretli|paid|additional charge|surcharge|extra charge)\b/g,'').replace(/\s+/g,' ').trim();
  const m=[...sentenceRules,...rules].find(r=>r[2].test(n));
  if(m){add(m,raw,paid,free);continue}
  // Only split conjunctions if every resulting piece is a recognized facility.
  const parts=n.replace(/ bulunur$/,'').split(/ ve /);
  const matches=parts.map(p=>[...sentenceRules,...rules].find(r=>r[2].test(p)));
  if(parts.length>1&&matches.every(Boolean)){for(const match of matches)add(match,raw,paid,free);continue}
  ignored.push(raw);
 }
 // Generic parking text does not add another parking facility when a price is explicit.
 if(out.has(normalize('Ücretsiz Otopark'))||out.has(normalize('Ücretli Otopark')))out.delete(normalize('Otopark'));
 if(out.has(normalize('Kapalı havuz'))||out.has(normalize('Açık havuz')))out.delete(normalize('Havuz'));
 return {items:[...out.values()],ignored:[...new Set(ignored)].slice(0,30),skipped:[...new Set(skipped)]};
}
function mount({container,textarea,groups,fetchSource,website}){
 const div=document.createElement('div');div.className='amenity-import';const make=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x};
 const btn=(t,fn)=>{const b=make('button',t);b.type='button';b.onclick=fn;return b};
 div.append(make('h3','Olanakları otomatik aktar'),make('p','Kaynakta yazan olanakları seçin. Mevcut olanaklar korunur; kaydetmeden yayına geçmez.'));
 const url=make('input');url.type='url';url.placeholder='https://… otelin sayfası';url.value=website||'';const urlLabel=make('label','Otel bilgileri bağlantısı');urlLabel.append(url);div.append(urlLabel);
 const pasted=make('textarea');pasted.rows=5;pasted.placeholder='Örn. Ücretsiz Wi-Fi\nKlima\nRestoran\nÜcretli otopark';const pl=make('label','Olanak listesini yapıştır');pl.append(pasted);
 const status=make('p');status.className='amenity-status';status.setAttribute('role','status');const result=make('div');result.className='amenity-results';
 const show=parsed=>{
  result.replaceChildren();status.textContent=parsed.items.length?parsed.items.length+' eşleşen olanak bulundu. Seçip taslağa ekleyin.':'Eşleşen olanak bulunmadı. Kaynakta yazan adları ayrı satırlara yapıştırın.';
  const boxes=[];for(const [key,label] of Object.entries(labels)){const items=parsed.items.filter(x=>x.category===key);if(!items.length)continue;result.append(make('h4',label));const grid=make('div');grid.className='amenity-checks';for(const x of items){const l=make('label'),c=make('input');c.type='checkbox';c.checked=true;const t=make('span',x.name);t.title=x.evidence;l.append(c,t);grid.append(l);boxes.push([c,x])}result.append(grid)}
  if(parsed.skipped?.length)result.append(make('small',parsed.skipped.length+' başlık, açıklama veya olumsuz ifade atlandı.'));
  if(parsed.ignored.length){const details=make('details');details.append(make('summary','Eşleşmeyen '+parsed.ignored.length+' satır (manuel kontrol)'),make('p',parsed.ignored.join(' · ')));result.append(details)}
  if(boxes.length)result.append(btn('Seçilenleri mevcut olanaklara ekle',()=>{const list=textarea.value.split(/[,\n]+/).map(x=>x.trim()).filter(Boolean),seen=new Set(list.map(normalize));let count=0,overflow=0;for(const [c,x] of boxes)if(c.checked){if(!seen.has(normalize(x.name))){if(list.length>=30){overflow++;continue}list.push(x.name);seen.add(normalize(x.name));count++}groups[x.name]=x.category}textarea.value=list.join(', ');status.textContent=count+' yeni olanak taslağa eklendi. '+(overflow?overflow+' olanak 30 kayıt sınırı nedeniyle eklenemedi. Mevcut listeden düzenleyebilirsiniz. ':'')+'Değişiklikleri kaydet düğmesine basın.';result.replaceChildren()}));
 };
 const read=btn('Bağlantıdan olanakları getir',async()=>{try{let u=new URL(url.value);if(u.protocol!=='https:')throw Error('HTTPS otel bağlantısı girin.');read.disabled=true;status.textContent='Kaynak okunuyor…';result.replaceChildren();let data=await fetchSource(u.href);if(data?.error)throw Error(data.error);show(parse(data?.items||[]));if(!data?.items?.length)status.textContent=data?.message||'Kaynak okunamadı; listedeki olanakları kopyalayın.'}catch(e){status.textContent=e.message||'Bağlantı okunamadı. Sayfadaki olanakları kopyalayıp yapıştırın.'}finally{read.disabled=false}});
 const open=btn('Kaynağı aç ↗',()=>{try{let u=new URL(url.value);if(!['https:','http:'].includes(u.protocol))throw Error();window.open(u.href,'_blank','noopener,noreferrer')}catch{status.textContent='Geçerli bir otel bağlantısı girin.'}});open.className='secondary';
 const actions=make('div');actions.className='amenity-actions';actions.append(read,open);div.append(actions,make('small','Bağlantı aktarımı: Booking.com, Hotels.com, Expedia. Sayfa otomatik okunamazsa veya başka bir siteyse, olanak listesini aşağıya yapıştırın.'),pl,btn('Listeyi eşleştir',()=>show(parse(pasted.value))),status,result);
 container.append(div);
}
global.HotelAmenities={parse,mount,normalize};
})(typeof window!=='undefined'?window:globalThis);
