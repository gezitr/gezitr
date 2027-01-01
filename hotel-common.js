'use strict';
const HT_URL='https://rycgvqlzsngyhoguqfkh.supabase.co',HT_KEY='sb_publishable_evT_gS20ASkjbnBA5EZN6Q_w7heSkdA';
const HT_BUCKET='gezitr-hotel-photos';
const ht = window.supabase?.createClient(HT_URL,HT_KEY);
const $ = id=>document.getElementById(id);
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const button=(text,action,cls='secondary')=>{let b=node('button',text,cls);b.type='button';b.onclick=action;return b};
function savedHotelCoords(b){const {latitude:lat,longitude:lon}=b;return lat!=null&&lon!=null&&String(lat).trim()!==''&&String(lon).trim()!==''&&Number.isFinite(Number(lat))&&Number.isFinite(Number(lon))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lon))<=180&&(Number(lat)!==0||Number(lon)!==0)?Number(lat)+','+Number(lon):''}
function safeUrl(v){try{const u=new URL(v);return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}}
function imageUrl(v,allowDemo=false){return safeUrl(v)||(allowDemo&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(v)?v:null)}
function link(text,url,cls='button secondary'){let a=node('a',text,cls);a.href=url;a.rel='noopener noreferrer';if(url.startsWith('http'))a.target='_blank';return a}
async function query(p){const r=await p;if(r.error)throw Error(r.error.message);return r.data}
const features=['Wi-Fi','Otopark','Kahvaltı','Restoran','Havuz','Klima','Spa','Denize yakın','Aile odası','Evcil hayvan','Asansör','Engelli erişimi','24 saat resepsiyon','Oda servisi','Bahçe','Plaj'];
const types=['Otel','Butik otel','Pansiyon','Apart','Bungalov','Kamping','Tatil köyü'];
const featureCategories=[['room','Oda olanakları','❄',/klima|oda|banyo|televizyon|kasa|mini.?bar|saç/i],['food','Yeme içme','♨',/restoran|kahvalt|bar|yemek|kafe/i],['spa','Sağlık ve spa','♧',/sauna|hamam|spa|jakuzi|masaj/i],['children','Çocuk olanakları','♙',/çocuk|aile/i],['sports','Spor ve aktiviteler','⚽',/havuz|yüzme|spor|tenis|bilardo|dart|basket|voley|futbol|plaj|denize/i],['access','Erişilebilirlik','♿',/engelli|erişilebilir/i],['general','Genel olanaklar','✓',/.*/]];
function featureCategory(f,d){const override=d.feature_groups?.[f];return featureCategories.some(c=>c[0]===override)?override:featureCategories.find(c=>c[3].test(f))[0]}
function defaultNearby(b){return (b.locations?.district==='Merkez'&&b.locations?.province==='Çanakkale')||(!b.locations&&/Çanakkale\s+Merkez/i.test(b.address||''))?['Feribot İskelesi','Truva Atı','Çanakkale Havalimanı','Otogar'].map(name=>({name,destination:name+', Çanakkale',note:''})):[]}
function baseContent(b){return {description:b.description||'',phone:b.phone||'',whatsapp:b.whatsapp||'',email:b.email||'',website:b.website||'',address:b.address||'',hotel_type:'Otel',features:[],feature_groups:{},nearby:defaultNearby(b),photos:[],rooms:[],campaigns:[],check_in:'14:00',check_out:'12:00',rules:''}}
async function relatedHotels(b){if(!b.location_id)return [];try{return await query(ht.from('businesses').select('id,name').eq('location_id',b.location_id).eq('category_id',1).eq('status','published').not('tourism_certificate','is',null).neq('tourism_certificate','').neq('id',b.id).order('name').limit(5))}catch{return []}}
/* Original GeziTR v47/v49/v53 menu artwork, shared by all hotel profiles. */
const hotelMenuPaths={
 plan:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2m-3 5v8m-4-4h8"/>',
 offer:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>',
 message:'<path d="M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z"/><path d="M8 10h8m-8 4h5"/>',
 compare:'<path d="M4 7h15l-4-4m4 4-4 4M20 17H5l4-4m-4 4 4 4"/>',
 phone:'<path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2z"/>',
 back:'<path d="m12 5-7 7 7 7M5 12h14"/>',
 map:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
 card:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16h6m3-6h4m-4 4h4"/>'
};
function hotelMenuIcon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(key,value);svg.innerHTML=hotelMenuPaths[name]||'';return svg}
/* Shared visitor template: both the hotel owner preview and public page use this. */
function renderAdvancedProfile(root,b,d,related=[]){
 root.replaceChildren();root.classList.add('hotel-visitor');
 const preview=root.id==='previewBody';
 const add=(tag,text,cls)=>node(tag,text,cls);
 const action=(name,fn,cls='secondary')=>button(name,fn,cls);
 const actionLink=(name,url,cls='secondary')=>link(name,url,'button '+cls);
 const text=(value)=>typeof value==='string'?value.trim():'';
 const photoList=(d.photos||[]).map(u=>imageUrl(u,preview)).filter(Boolean);
 const profiletop=add('div',null,'visitor-profiletop');const back=actionLink('← Listeye dön','../?view=hotels&v=7','visitor-quiet');const share=action('Paylaş ↗',async()=>{if(preview)return;try{if(navigator.share)await navigator.share({title:b.name,url:location.href});else{await navigator.clipboard.writeText(location.href);share.textContent='Bağlantı kopyalandı'}}catch{}},'visitor-quiet');if(preview)share.disabled=true;profiletop.append(back,share);root.append(profiletop);
 const picture=(src,alt)=>{const img=add('img');img.src=src;img.alt=alt;img.loading='lazy';return img};
 const gallery=add('section',null,'visitor-gallery');gallery.setAttribute('aria-label','Otel fotoğrafları');
 if(photoList.length){
   const rail=add('div',null,'visitor-slides');let selected=0;const counter=add('div',null,'visitor-count');const dots=photoList.map((_,i)=>{const dot=action('',()=>go(i),'visitor-dot');dot.setAttribute('aria-label','Fotoğraf '+(i+1));counter.append(dot);return dot});const paintDots=()=>dots.forEach((dot,i)=>dot.classList.toggle('on',i===selected));paintDots();
   photoList.forEach((src,i)=>{const im=picture(src,b.name+' · Fotoğraf '+(i+1));im.loading=i?'lazy':'eager';rail.append(im)});
   function go(i){selected=Math.max(0,Math.min(photoList.length-1,i));rail.scrollTo({left:selected*rail.clientWidth,behavior:'smooth'});paintDots()}
   rail.addEventListener('scroll',()=>{selected=Math.round(rail.scrollLeft/Math.max(1,rail.clientWidth));paintDots()});
   gallery.append(rail,counter);
   if(photoList.length>1){let prev=action('‹',()=>go(selected-1),'visitor-prev'),next=action('›',()=>go(selected+1),'visitor-next');prev.setAttribute('aria-label','Önceki fotoğraf');next.setAttribute('aria-label','Sonraki fotoğraf');gallery.append(prev,next)}
 }else{let empty=add('div',null,'visitor-no-photo');empty.append(add('span','▧'),add('strong','Fotoğraflar henüz eklenmedi'));gallery.append(empty)}
 root.append(gallery);
 const identity=add('section',null,'visitor-identity');const title=add('div');title.append(add('small',(preview?'':'GEZİTR İŞLETMESİ · ')+(d.hotel_type||'Otel'),'visitor-type'),add('h1',b.name));
 const addr=text(d.address)||[b.locations?.district,b.locations?.province].filter(Boolean).join(', ');
 if(addr)title.append(add('p','📍 '+addr,'visitor-address'));
 if(b.tourism_certificate)title.append(add('small','Turizm belge no: '+b.tourism_certificate,'visitor-certificate'));
 identity.append(title);root.append(identity);
 const phone=text(d.phone).replace(/[^+0-9]/g,''),wa=text(d.whatsapp).replace(/\D/g,''),web=safeUrl(d.website);
 const pin=savedHotelCoords(b),mapTarget=pin||[b.name,addr].filter(Boolean).join(' ');const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapTarget);
 const message='../business-message.html?id='+encodeURIComponent(b.id);
 const contact=add('div',null,'visitor-actions');
 const reach=()=>{if(preview)return;location.href=message};
 const catalogueAction=(type)=>{if(!preview)location.href='../?view=hotels&v=7&hotel='+encodeURIComponent(b.id)+'&action='+type};
 const quick=(icon,label,fn,cls)=>{const b=action('',fn,cls);b.append(hotelMenuIcon(icon),add('small',label));return b};contact.append(quick('plan','Planıma Ekle',()=>catalogueAction('plan')),quick('offer','Müsaitlik sor',reach,'primary'),quick('message','Mesaj Gönder',reach),quick('compare','Karşılaştır',()=>catalogueAction('compare')));
 if(preview)contact.querySelectorAll('button').forEach(x=>x.disabled=true);
 root.append(contact);
 const tabs=add('nav',null,'visitor-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Otel bilgileri');
 const tabContent=add('div',null,'visitor-tab-content');root.append(tabs,tabContent);
 const pages=[];
 function page(name){const content=add('section',null,'visitor-section');const id='hotel-'+root.id+'-'+pages.length;content.id=id;content.setAttribute('role','tabpanel');const btn=action(name,()=>select(pages.length),'visitor-tab');const ix=pages.length;btn.onclick=()=>select(ix);btn.setAttribute('role','tab');btn.setAttribute('aria-controls',id);btn.id=id+'-tab';content.setAttribute('aria-labelledby',btn.id);pages.push({btn,content});tabs.append(btn);tabContent.append(content);return content}
 function select(i){pages.forEach(({btn,content},j)=>{btn.setAttribute('aria-selected',String(i===j));btn.classList.toggle('selected',i===j);content.hidden=i!==j});}
 const heading=(p,t)=>p.append(add('h2',t));
 const empty=(p,t)=>p.append(add('p',t,'muted'));
 const para=(p,t)=>{if(text(t))p.append(add('p',text(t),'visitor-copy'))};
 const gen=page('Genel Bakış');heading(gen,'Olanaklar');
 if(d.features?.length){for(const [key,name] of featureCategories){const matched=d.features.filter(v=>typeof v==='string'&&featureCategory(v,d)===key);if(!matched.length)continue;const group=add('section',null,'visitor-feature-group'),tiles=add('div',null,'visitor-features');group.append(add('h3',name,'visitor-subtitle'),tiles);for(const v of matched){const tile=add('div',null,'visitor-feature-tile');const tick=add('i','✓');tick.setAttribute('aria-hidden','true');tile.append(tick,add('span',v));tiles.append(tile)}gen.append(group)}}else empty(gen,'Olanaklar henüz eklenmedi.');
 const prices=(d.rooms||[]).map(r=>Number(r.price)).filter(n=>Number.isFinite(n)&&n>0);
 if(prices.length){const price=add('div',null,'visitor-price');price.append(add('small','Gecelik başlangıç fiyatı'),add('strong',Math.min(...prices).toLocaleString('tr-TR')+' TL'),add('small','Bilgi amaçlı, müsaitlik tesisten öğrenilir.'));gen.append(price)}
 const loc=add('section',null,'visitor-block');heading(loc,'Konum ve yakın çevre');if(addr||pin){const frame=add('iframe',null,'visitor-map');frame.title=b.name+' harita';frame.loading='lazy';frame.src='https://maps.google.com/maps?q='+encodeURIComponent(mapTarget)+'&z=15&output=embed';const wrap=add('div',null,'visitor-map-wrap');wrap.append(frame,actionLink('Haritalarda aç ↗',map,'visitor-map-open'));loc.append(wrap);para(loc,addr);if(!pin)empty(loc,'Harita araması: kesin konum henüz kaydedilmedi.')}else empty(loc,'Adres henüz eklenmedi.');
 for(const n of d.nearby??defaultNearby(b)){if(!text(n.name))continue;const destination=text(n.destination)||[n.name,b.locations?.district,b.locations?.province].filter(Boolean).join(', ');const route='https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(mapTarget)+'&destination='+encodeURIComponent(destination);const row=link('',route,'visitor-nearroute');const info=add('span',n.name);info.append(add('small',text(n.note)||'Mesafe haritada hesaplanır'));row.append(info,add('span','↗'));loc.append(row)}gen.append(loc);
 const similar=add('section',null,'visitor-block');heading(similar,'Benzer oteller');if(related.length){for(const h of related)similar.append(actionLink(h.name+' · İncele ›','../otel/?id='+encodeURIComponent(h.id)+'&v=7','visitor-similar'))}else empty(similar,'Bu bölgede başka yayındaki otel bulunmuyor.');gen.append(similar);
 const exp=add('details',null,'visitor-experiences');exp.append(add('summary','Gezenlerin otel deneyimleri'));const expList=add('div',null,'visitor-experience-list');exp.append(expList);
 const storageKey='gezitr-hotel-experiences-'+b.id;function showExperiences(){expList.replaceChildren();let entries=[];if(!preview)try{entries=JSON.parse(localStorage.getItem(storageKey)||'[]');if(!Array.isArray(entries))entries=[]}catch{}for(const item of entries){const card=add('article',null,'visitor-experience');card.append(add('strong',item.title),add('small',item.rating+' / 5','muted'),add('p',item.body));expList.append(card)}if(!entries.length)empty(expList,'Bu cihazda kayıtlı deneyim bulunmuyor.')}showExperiences();
 const shareExp=action('Deneyimini paylaş',()=>{const form=add('form',null,'visitor-experience-form');let title=add('input'),body=add('textarea'),rating=add('select');title.placeholder='Başlık';title.required=true;title.maxLength=100;body.placeholder='Deneyiminiz';body.required=true;body.maxLength=2000;for(let i=5;i>=1;i--)rating.append(new Option(i+' yıldız',String(i)));const save=add('button','Cihaza kaydet');save.type='submit';form.append(title,body,rating,save,action('Vazgeç',()=>{form.remove();shareExp.hidden=false}));shareExp.hidden=true;exp.append(form);form.onsubmit=e=>{e.preventDefault();try{let items=JSON.parse(localStorage.getItem(storageKey)||'[]');if(!Array.isArray(items))items=[];items.unshift({title:title.value.trim(),body:body.value.trim(),rating:Number(rating.value)});localStorage.setItem(storageKey,JSON.stringify(items.slice(0,50)));showExperiences();form.remove();shareExp.hidden=false}catch{alert('Deneyim kaydedilemedi.')}}},'secondary');shareExp.disabled=preview;exp.append(shareExp,add('p','Paylaşım yalnızca bu cihazda saklanır.','muted'));gen.append(exp);
 const room=page('Odalar');heading(room,'Oda seçenekleri');const grid=add('div',null,'visitor-room-grid');
 for(const r of d.rooms||[]){const card=add('article',null,'visitor-room');const pic=imageUrl(r.photo,preview);if(pic)card.append(picture(pic,r.name||'Oda'));const info=add('div');info.append(add('h3',r.name||'Oda'));if(r.capacity)info.append(add('small',r.capacity+' kişi','muted'));para(info,r.description);if(Number(r.price)>0)info.append(add('strong',Number(r.price).toLocaleString('tr-TR')+' TL / gece','visitor-room-price'));card.append(info);grid.append(card)}
 if(grid.children.length)room.append(grid);else empty(room,'Oda bilgileri henüz eklenmedi.');
 const about=page('Hakkında');heading(about,'Tesis hakkında');if(text(d.description))para(about,d.description);else empty(about,'Tanıtım bilgisi henüz eklenmedi.');
 if(phone||wa||web||text(d.email)){heading(about,'İletişim');const c=add('div',null,'visitor-links');if(phone)c.append(actionLink('Telefon', 'tel:'+phone));if(wa)c.append(actionLink('WhatsApp','https://wa.me/'+wa));if(web)c.append(actionLink('Web sitesi',web));if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(d.email)))c.append(actionLink('E-posta','mailto:'+text(d.email)));about.append(c)}
 const reviews=page('Değerlendirme');heading(reviews,'Misafir değerlendirmeleri');empty(reviews,'Henüz doğrulanmış değerlendirme bulunmuyor.');
 const offers=add('details',null,'visitor-experiences visitor-campaigns');offers.append(add('summary','Kampanyalar'));const today=new Date().toISOString().slice(0,10);let active=(d.campaigns||[]).filter(c=>(!(c.start_date||c.start)||(c.start_date||c.start)<=today)&&(!(c.end_date||c.end)||(c.end_date||c.end)>=today));
 for(const c of active){const row=add('article',null,'visitor-offer');row.append(add('h3',c.title||'Kampanya'));para(row,c.description);if(c.end_date||c.end)row.append(add('small','Son tarih: '+(c.end_date||c.end),'muted'));offers.append(row)}
 if(active.length||preview){if(!active.length)empty(offers,'Aktif kampanya bulunmuyor.');gen.append(offers)}
 const rules=page('Tesis Kuralları');heading(rules,'Konaklama koşulları');for(const [label,value] of [['Giriş saati',d.check_in],['Çıkış saati',d.check_out]]){const row=add('div',null,'visitor-rule');row.append(add('strong',label),add('span',value||'Tesise danışınız'));rules.append(row)};if(text(d.rules))para(rules,d.rules);else empty(rules,'Diğer koşullar için tesis ile iletişime geçiniz.');
 select(0);
 const note=add('p','Rezervasyon ve ödeme doğrudan işletme ile yapılır.','visitor-note');root.append(note);
 const bottom=add('nav',null,'visitor-bottom');bottom.setAttribute('aria-label','Otel iletişim menüsü');
 const item=(icon,label,href)=>{const a=href?link('',href,'visitor-bottom-item'):action('',()=>{},'visitor-bottom-item');if(!href)a.disabled=true;a.append(hotelMenuIcon(icon),add('small',label));return a};
 bottom.append(item('phone','Ara',phone?'tel:'+phone:null),item('message','WhatsApp',wa?'https://wa.me/'+wa:null),item('back','Otellere Dön','../?view=hotels&v=7'),item('map','Yol Tarifi','https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(mapTarget)),(()=>{const card=action('',()=>{},'visitor-bottom-item');card.append(hotelMenuIcon('card'),add('small','Dijital Kart'));card.onclick=()=>{if(preview)return;const dlg=add('dialog',null,'visitor-digital');dlg.append(add('h2',b.name),add('p',addr||''));if(phone)dlg.append(actionLink('Telefon: '+phone,'tel:'+phone));if(wa)dlg.append(actionLink('WhatsApp','https://wa.me/'+wa));dlg.append(actionLink('Mesaj gönder',message),action('Kapat',()=>dlg.close()));dlg.addEventListener('close',()=>dlg.remove());document.body.append(dlg);dlg.showModal()};if(preview)card.disabled=true;return card})());
 root.append(bottom);
}

/* Direct-contact visitor profile. Advanced renderer remains available for future use. */
function renderProfile(root,b,d){
 root.replaceChildren();root.classList.add('hotel-visitor','hotel-simple-profile');
 const preview=root.id==='previewBody',text=x=>typeof x==='string'?x.trim():'';
 const publicValue=k=>text(d[k])||text(b[k]);
 const phoneNumber=value=>{let n=String(value||'').replace(/[^0-9+]/g,'');if(/^00/.test(n))n='+'+n.slice(2);if(/^0[0-9]{10}$/.test(n))n='+90'+n.slice(1);if(/^[0-9]{10}$/.test(n))n='+90'+n;if(/^90[0-9]{10}$/.test(n))n='+'+n;return /^\+?[0-9]{10,15}$/.test(n)?n:''};
 const phone=phoneNumber(publicValue('phone')),wa=phoneNumber(publicValue('whatsapp')),web=safeUrl(publicValue('website'));
 const addr=publicValue('address')||[b.locations?.district,b.locations?.province].filter(Boolean).join(', ');
 const pin=savedHotelCoords(b),dest=pin||[b.name,addr].filter(Boolean).join(', ');
 const route='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest),map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(dest);
 const list='../?view=hotels&v=7';
 const action=(icon,label,href,primary=false)=>{const e=href&&!preview?link('',href,'simple-contact-action'):button('',()=>{},'simple-contact-action');if(!href||preview)e.disabled=true;e.classList.toggle('simple-contact-primary',primary);e.append(hotelMenuIcon(icon),node('span',label));return e};
 const top=node('div',null,'visitor-profiletop');top.append(link('← Otellere dön',list,'button visitor-quiet'));
 const share=button('Paylaş',async()=>{if(preview)return;try{if(navigator.share)await navigator.share({title:b.name,url:location.href});else{await navigator.clipboard.writeText(location.href);share.textContent='Bağlantı kopyalandı'}}catch{}},'visitor-quiet');share.disabled=preview;top.append(share);root.append(top);
 const photos=(d.photos||[]).map(u=>imageUrl(u,preview)).filter(Boolean);
 const gallery=node('section',null,'visitor-gallery');gallery.setAttribute('aria-label','Otel fotoğrafları');
 if(photos.length){
   const rail=node('div',null,'visitor-slides');let selected=0;const count=node('div',null,'visitor-count');
   const paint=()=>count.textContent=(selected+1)+' / '+photos.length;
   const go=i=>{selected=Math.min(photos.length-1,Math.max(0,i));rail.scrollTo({left:selected*rail.clientWidth,behavior:'smooth'});paint()};
   photos.forEach((src,i)=>{const im=node('img');im.src=src;im.alt=b.name+' · Fotoğraf '+(i+1);im.loading=i?'lazy':'eager';rail.append(im)});
   rail.addEventListener('scroll',()=>{selected=Math.round(rail.scrollLeft/Math.max(1,rail.clientWidth));paint()});paint();gallery.append(rail);
   if(photos.length>1){const prev=button('‹',()=>go(selected-1),'visitor-prev'),next=button('›',()=>go(selected+1),'visitor-next');prev.setAttribute('aria-label','Önceki fotoğraf');next.setAttribute('aria-label','Sonraki fotoğraf');gallery.append(prev,next,count)}
 }else{const empty=node('div',null,'visitor-no-photo');empty.append(node('span','▧'),node('strong','Fotoğraflar henüz eklenmedi'));gallery.append(empty)}
 root.append(gallery);
 const identity=node('section',null,'visitor-identity');const title=node('div');title.append(node('small',(preview?'':'GEZİTR İŞLETMESİ · ')+(d.hotel_type||'Otel'),'visitor-type'),node('h1',b.name));
 if(addr)title.append(node('p','📍 '+addr,'visitor-address'));if(b.tourism_certificate)title.append(node('small','Turizm belge no: '+b.tourism_certificate,'visitor-certificate'));identity.append(title);root.append(identity);
 const contact=node('nav',null,'simple-contact-main');contact.setAttribute('aria-label','Doğrudan iletişim');
 contact.append(action('phone','Ara',phone?'tel:'+phone:null,true),action('message','WhatsApp',wa?'https://wa.me/'+wa.replace(/\D/g,''):null,true),action('map','Yol tarifi',route),action('card','Web sitesi',web));
 root.append(contact);
 if(!phone&&!wa)root.append(node('p','Telefon ve WhatsApp bilgisi henüz eklenmedi.','simple-contact-note'));
 const description=publicValue('description');if(description){const about=node('section',null,'simple-profile-section');about.append(node('h2','Otel hakkında'),node('p',description));root.append(about)}
 const amenities=Array.isArray(d.features)?d.features.filter(v=>typeof v==='string'&&v.trim()):[];
 if(amenities.length){const sec=node('section',null,'simple-profile-section'),chips=node('div',null,'simple-feature-chips');sec.append(node('h2','Olanaklar'));for(const f of amenities.slice(0,8))chips.append(node('span','✓ '+f));sec.append(chips);
 if(amenities.length>8){const more=node('details',null,'simple-feature-more'),rest=node('div',null,'simple-feature-chips');more.append(node('summary','Diğer olanaklar ('+(amenities.length-8)+')'));for(const f of amenities.slice(8))rest.append(node('span','✓ '+f));more.append(rest);sec.append(more)}root.append(sec)}
 if(addr||pin){const place=node('section',null,'simple-profile-section');place.append(node('h2','Konum'),node('p',addr||b.name));const links=node('div',null,'simple-profile-links');links.append(link('Haritada gör',map),link('Yol tarifi al',route));place.append(links);const tour=safeUrl(d.virtual_tour_url||d.tour360);if(tour)place.append(link('360° sanal tur',tour));root.append(place)}
 const digital=button('Dijital Kart',()=>{if(preview)return;const dlg=node('dialog',null,'visitor-digital');dlg.append(node('h2',b.name),node('p',addr));if(phone)dlg.append(link('Telefon: '+phone,'tel:'+phone));if(wa)dlg.append(link('WhatsApp','https://wa.me/'+wa.replace(/\D/g,'')));if(web)dlg.append(link('Web sitesi',web));dlg.append(link('Yol tarifi',route),button('Kapat',()=>dlg.close()));dlg.addEventListener('close',()=>dlg.remove());document.body.append(dlg);dlg.showModal()},'secondary');digital.disabled=preview;
 const footer=node('div',null,'simple-profile-footer');footer.append(digital,node('p','Rezervasyon ve ödeme doğrudan işletme ile yapılır.','visitor-note'));root.append(footer);
 const bottom=node('nav',null,'visitor-bottom simple-contact-bottom');bottom.setAttribute('aria-label','Hızlı iletişim');bottom.append(action('phone','Ara',phone?'tel:'+phone:null),action('message','WhatsApp',wa?'https://wa.me/'+wa.replace(/\D/g,''):null),action('map','Yol tarifi',route),action('back','Otellere dön',list));root.append(bottom);
}
