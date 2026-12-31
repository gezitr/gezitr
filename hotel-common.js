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
function renderProfile(root,b,d){
 root.replaceChildren();const pics=(d.photos||[]).map(x=>imageUrl(x,root.id==='previewBody')).filter(Boolean);if(pics.length){let cover=node('div',null,'cover'+(pics.length<2?' single':''));const picture=(u)=>{let i=node('img');i.src=u;i.alt=b.name+' fotoğrafı';return i};cover.append(picture(pics[0]));if(pics.length>1){let side=node('div');pics.slice(1,3).forEach(u=>side.append(picture(u)));cover.append(side)}root.append(cover);if(pics.length>3){let extra=node('div',null,'gallery');for(let u of pics.slice(3)){let a=link('',''+u,'photo');a.append(picture(u));extra.append(a)}root.append(extra)}}
 root.append(node('div',d.hotel_type||'Otel','muted'),node('h1',b.name));
 const addr=d.address||[b.locations?.district,b.locations?.province].filter(Boolean).join(', ');if(addr)root.append(node('p','📍 '+addr,'muted'));
 if(b.tourism_certificate)root.append(node('p','Turizm belge no: '+b.tourism_certificate,'muted'));
 let contacts=node('div',null,'contact');const phone=(d.phone||'').replace(/[^+0-9]/g,''),wa=(d.whatsapp||'').replace(/\D/g,'');if(phone)contacts.append(link('Oteli ara','tel:'+phone,'button'));if(wa)contacts.append(link('WhatsApp','https://wa.me/'+wa));if(safeUrl(d.website))contacts.append(link('Web sitesi',safeUrl(d.website)));if(d.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))contacts.append(link('E-posta','mailto:'+d.email));if(addr)contacts.append(link('Yol tarifi','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(b.name+' '+addr)));root.append(contacts);
 const messageLink=link('İşletmeye mesaj gönder','../business-message.html?id='+encodeURIComponent(b.id),'button primary');contacts.append(messageLink);
 const tabs=node('nav',null,'tabs');[['Genel bakış','about'],['Odalar','rooms'],['Kampanyalar','campaigns'],['Tesis kuralları','rules']].forEach(([label,id])=>tabs.append(link(label,'#'+root.id+'-'+id,'')));root.append(tabs);
 const section=(title,id)=>{let s=node('section',null,'panel');s.id=root.id+'-'+id;s.append(node('h2',title));root.append(s);return s};
 let info=section('Otel hakkında','about');info.append(node('p',d.description||'Tanıtım bilgisi henüz eklenmedi.'));if(d.features?.length){info.append(node('h3','Olanaklar'));let f=node('div',null,'features');d.features.forEach(x=>f.append(node('span',String(x))));info.append(f)}
 let rooms=section('Odalar','rooms');let grid=node('div',null,'rooms');for(let r of d.rooms||[]){let a=node('article');a.append(node('h3',String(r.name||'Oda')),node('p',String(r.capacity||'')+(r.capacity?' kişi':''),'muted'));if(r.description)a.append(node('p',String(r.description)));if(r.price)a.append(node('strong',Number(r.price).toLocaleString('tr-TR')+' TL / gece · Bilgi amaçlı'));grid.append(a)}rooms.append(grid);if(!grid.children.length)rooms.append(node('p','Oda bilgileri henüz eklenmedi.','muted'));
 let campaigns=section('Kampanyalar','campaigns');let today=new Date().toISOString().slice(0,10);let visible=(d.campaigns||[]).filter(c=>(!c.start_date&&!c.start|| (c.start_date||c.start)<=today)&&(!(c.end_date||c.end)||(c.end_date||c.end)>=today));for(let c of visible){let x=node('article',null,'repeat');x.append(node('h3',String(c.title||'Kampanya')),node('p',String(c.description||'')));if(c.end_date||c.end)x.append(node('small','Son tarih: '+(c.end_date||c.end)));campaigns.append(x)}if(!visible.length)campaigns.append(node('p','Aktif kampanya bulunmuyor.','muted'));
 let rules=section('Tesis kuralları','rules');rules.append(node('p','Giriş: '+d.check_in+'  ·  Çıkış: '+d.check_out),node('p',d.rules||'Ayrıntılar için tesis ile iletişime geçiniz.'));root.append(node('p','Rezervasyon ve ödeme işlemleri doğrudan işletme ile yapılır.','muted'))
}
