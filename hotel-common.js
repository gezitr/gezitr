'use strict';
const HT_URL='https://rycgvqlzsngyhoguqfkh.supabase.co',HT_KEY='sb_publishable_evT_gS20ASkjbnBA5EZN6Q_w7heSkdA';
const HT_BUCKET='gezitr-hotel-photos';
const ht = window.supabase?.createClient(HT_URL,HT_KEY);
const $ = id=>document.getElementById(id);
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const button=(text,action,cls='secondary')=>{let b=node('button',text,cls);b.type='button';b.onclick=action;return b};
function safeUrl(v){try{const u=new URL(v);return u.protocol==='https:'||u.protocol==='http:'?u.href:null}catch{return null}}
function imageUrl(v,allowDemo=false){return safeUrl(v)||(allowDemo&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(v)?v:null)}
function link(text,url,cls='button secondary'){let a=node('a',text,cls);a.href=url;a.rel='noopener noreferrer';if(url.startsWith('http'))a.target='_blank';return a}
async function query(p){const r=await p;if(r.error)throw Error(r.error.message);return r.data}
const features=['Wi-Fi','Otopark','Kahvaltı','Restoran','Havuz','Klima','Spa','Denize yakın','Aile odası','Evcil hayvan','Asansör','Engelli erişimi','24 saat resepsiyon','Oda servisi','Bahçe','Plaj'];
const types=['Otel','Butik otel','Pansiyon','Apart','Bungalov','Kamping','Tatil köyü'];
function baseContent(b){return {description:b.description||'',phone:b.phone||'',whatsapp:b.whatsapp||'',email:b.email||'',website:b.website||'',address:b.address||'',hotel_type:'Otel',features:[],photos:[],rooms:[],campaigns:[],check_in:'14:00',check_out:'12:00',rules:''}}
/* Shared visitor template: both the hotel owner preview and public page use this. */
function renderProfile(root,b,d){
 root.replaceChildren();root.classList.add('hotel-visitor');
 const preview=root.id==='previewBody';
 const add=(tag,text,cls)=>node(tag,text,cls);
 const action=(name,fn,cls='secondary')=>button(name,fn,cls);
 const actionLink=(name,url,cls='secondary')=>link(name,url,'button '+cls);
 const text=(value)=>typeof value==='string'?value.trim():'';
 const photoList=(d.photos||[]).map(u=>imageUrl(u,preview)).filter(Boolean);
 const picture=(src,alt)=>{const img=add('img');img.src=src;img.alt=alt;img.loading='lazy';return img};
 const gallery=add('section',null,'visitor-gallery');gallery.setAttribute('aria-label','Otel fotoğrafları');
 if(photoList.length){
   const rail=add('div',null,'visitor-slides');let selected=0;const counter=add('span','1 / '+photoList.length,'visitor-count');
   photoList.forEach((src,i)=>{const im=picture(src,b.name+' · Fotoğraf '+(i+1));im.loading=i?'lazy':'eager';rail.append(im)});
   function go(i){selected=Math.max(0,Math.min(photoList.length-1,i));rail.scrollTo({left:selected*rail.clientWidth,behavior:'smooth'});counter.textContent=(selected+1)+' / '+photoList.length}
   rail.addEventListener('scroll',()=>{selected=Math.round(rail.scrollLeft/Math.max(1,rail.clientWidth));counter.textContent=(selected+1)+' / '+photoList.length});
   gallery.append(rail,counter);
   if(photoList.length>1){let prev=action('‹',()=>go(selected-1),'visitor-prev'),next=action('›',()=>go(selected+1),'visitor-next');prev.setAttribute('aria-label','Önceki fotoğraf');next.setAttribute('aria-label','Sonraki fotoğraf');gallery.append(prev,next)}
 }else{let empty=add('div',null,'visitor-no-photo');empty.append(add('span','▧'),add('strong','Fotoğraflar henüz eklenmedi'));gallery.append(empty)}
 root.append(gallery);
 const identity=add('section',null,'visitor-identity');const title=add('div');title.append(add('small',d.hotel_type||'Otel','visitor-type'),add('h1',b.name));
 const addr=text(d.address)||[b.locations?.district,b.locations?.province].filter(Boolean).join(', ');
 if(addr)title.append(add('p','📍 '+addr,'visitor-address'));
 if(b.tourism_certificate)title.append(add('small','Turizm belge no: '+b.tourism_certificate,'visitor-certificate'));
 identity.append(title);root.append(identity);
 const phone=text(d.phone).replace(/[^+0-9]/g,''),wa=text(d.whatsapp).replace(/\D/g,''),web=safeUrl(d.website);
 const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([b.name,addr].filter(Boolean).join(' '));
 const message='../business-message.html?id='+encodeURIComponent(b.id);
 const contact=add('div',null,'visitor-actions');
 const reach=()=>{if(preview)return;location.href=message};
 const catalogueAction=(type)=>{if(!preview)location.href='../?view=hotels&hotel='+encodeURIComponent(b.id)+'&action='+type};
 contact.append(action('Planıma ekle',()=>catalogueAction('plan')),action('Müsaitlik sor',reach,'primary'),action('Karşılaştır',()=>catalogueAction('compare')),action('Mesaj gönder',reach));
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
 if(d.features?.length){const chips=add('div',null,'visitor-features');d.features.forEach(v=>chips.append(add('span','✓ '+v)));gen.append(chips)}else empty(gen,'Olanaklar henüz eklenmedi.');
 const prices=(d.rooms||[]).map(r=>Number(r.price)).filter(n=>Number.isFinite(n)&&n>0);
 if(prices.length){const price=add('div',null,'visitor-price');price.append(add('small','Gecelik başlangıç fiyatı'),add('strong',Math.min(...prices).toLocaleString('tr-TR')+' TL'),add('small','Bilgi amaçlı, müsaitlik tesisten öğrenilir.'));gen.append(price)}
 heading(gen,'Konum');if(addr)para(gen,addr);gen.append(actionLink('Haritada gör',map));
 const room=page('Odalar');heading(room,'Oda seçenekleri');const grid=add('div',null,'visitor-room-grid');
 for(const r of d.rooms||[]){const card=add('article',null,'visitor-room');const pic=imageUrl(r.photo,preview);if(pic)card.append(picture(pic,r.name||'Oda'));const info=add('div');info.append(add('h3',r.name||'Oda'));if(r.capacity)info.append(add('small',r.capacity+' kişi','muted'));para(info,r.description);if(Number(r.price)>0)info.append(add('strong',Number(r.price).toLocaleString('tr-TR')+' TL / gece','visitor-room-price'));card.append(info);grid.append(card)}
 if(grid.children.length)room.append(grid);else empty(room,'Oda bilgileri henüz eklenmedi.');
 const about=page('Hakkında');heading(about,'Tesis hakkında');if(text(d.description))para(about,d.description);else empty(about,'Tanıtım bilgisi henüz eklenmedi.');
 if(phone||wa||web||text(d.email)){heading(about,'İletişim');const c=add('div',null,'visitor-links');if(phone)c.append(actionLink('Telefon', 'tel:'+phone));if(wa)c.append(actionLink('WhatsApp','https://wa.me/'+wa));if(web)c.append(actionLink('Web sitesi',web));if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(d.email)))c.append(actionLink('E-posta','mailto:'+text(d.email)));about.append(c)}
 const reviews=page('Değerlendirme');heading(reviews,'Misafir değerlendirmeleri');empty(reviews,'Henüz doğrulanmış değerlendirme bulunmuyor.');
 const offers=page('Kampanyalar');heading(offers,'Otele özel kampanyalar');const today=new Date().toISOString().slice(0,10);let active=(d.campaigns||[]).filter(c=>(!(c.start_date||c.start)||(c.start_date||c.start)<=today)&&(!(c.end_date||c.end)||(c.end_date||c.end)>=today));
 for(const c of active){const row=add('article',null,'visitor-offer');row.append(add('h3',c.title||'Kampanya'));para(row,c.description);if(c.end_date||c.end)row.append(add('small','Son tarih: '+(c.end_date||c.end),'muted'));offers.append(row)}
 if(!active.length)empty(offers,'Aktif kampanya bulunmuyor.');
 const rules=page('Tesis Kuralları');heading(rules,'Konaklama koşulları');for(const [label,value] of [['Giriş saati',d.check_in],['Çıkış saati',d.check_out]]){const row=add('div',null,'visitor-rule');row.append(add('strong',label),add('span',value||'Tesise danışınız'));rules.append(row)};if(text(d.rules))para(rules,d.rules);else empty(rules,'Diğer koşullar için tesis ile iletişime geçiniz.');
 select(0);
 const note=add('p','Rezervasyon ve ödeme doğrudan işletme ile yapılır.','visitor-note');root.append(note);
 const bottom=add('nav',null,'visitor-bottom');bottom.setAttribute('aria-label','Otel iletişim menüsü');
 const item=(icon,label,href)=>{const a=href?link('',href,'visitor-bottom-item'):action('',()=>{},'visitor-bottom-item');if(!href)a.disabled=true;a.append(add('span',icon),add('small',label));return a};
 bottom.append(item('☎','Ara',phone?'tel:'+phone:null),item('◉','WhatsApp',wa?'https://wa.me/'+wa:null),item('⌂','Otellere dön','../?view=hotels'),item('➤','Yol tarifi','https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([b.name,addr].join(' '))),item('✉','Mesaj',preview?null:message));
 root.append(bottom);
}
