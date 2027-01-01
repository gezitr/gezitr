/* Published GeziTR hotels enter the existing hotel catalogue, so list/card/compact
   modes, search, district/type filters, favourites, compare and plan all share
   the same records. The database UUID remains the public detail identifier. */
(()=>{'use strict';
 const endpoint='https://rycgvqlzsngyhoguqfkh.supabase.co/rest/v1/businesses';
 const key='sb_publishable_evT_gS20ASkjbnBA5EZN6Q_w7heSkdA';
 const placeholder=new URL('hotel-photo-empty.png',location.href).href;
 const known=new Map(); let fetching=false,last=0; const initial=new URLSearchParams(location.search);let pendingAction=initial.get('action'),pendingHotel=initial.get('hotel');
 // The legacy catalogue contains inline HTML. Keep the adapter's plain strings
 // free of markup delimiters; the detail page uses original values via textContent.
 const clean=v=>String(v??'').replace(/[<>&"'\x00-\x1f]/g,' ').trim();
 const https=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!/[<>"'\x00-\x1f]/.test(u.href)?u.href:''}catch{return ''}};
 const safeId=uuid=>{let h=2166136261;for(const c of uuid){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return 1000000000+(h>>>0)%1000000000};
 const url=b=>'./otel/?id='+encodeURIComponent(b.businessId)+'&v=7';
 const coords=(lat,lon)=>lat!=null&&lon!=null&&String(lat).trim()!==''&&String(lon).trim()!==''&&Number.isFinite(Number(lat))&&Number.isFinite(Number(lon))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lon))<=180&&(Number(lat)!==0||Number(lon)!==0)?Number(lat)+','+Number(lon):'';

 const real=id=>known.get(Number(id));
 function adapter(b){
  const d=(Array.isArray(b.hotel_content)?b.hotel_content[0]:b.hotel_content)||{};
  const photos=(Array.isArray(d.photos)?d.photos:[]).map(https).filter(Boolean);
  const prices=(Array.isArray(d.rooms)?d.rooms:[]).map(r=>Number(r.price)).filter(n=>Number.isFinite(n)&&n>0);
  let id=safeId(b.id);while(data.some(x=>x.id===id&&x.businessId!==b.id))id++;
  return {id,businessId:b.id,liveHotel:true,key:'gezitr:'+b.id,createdAt:'registered',n:clean(b.name),c:0,r:clean(b.locations?.district)||'Merkez',city:clean(b.locations?.province)||'Çanakkale',t:clean(d.hotel_type)||'Otel',p:prices.length?Math.min(...prices):0,
   address:clean(d.address||b.address),description:clean(d.description||b.description),phone:clean(d.phone||b.phone),whatsapp:clean(d.whatsapp||b.whatsapp),email:clean(d.email||b.email),website:https(d.website||b.website),features:(Array.isArray(d.features)?d.features:[]).map(clean).filter(Boolean),gallery:photos.length?photos:[placeholder],realPhotos:photos.length,stars:0,
   rooms:(Array.isArray(d.rooms)?d.rooms:[]).map(r=>({name:clean(r.name),capacity:clean(r.capacity),price:Number(r.price)||0,description:clean(r.description)})),
   rules:clean(d.rules),guestGuide:{checkTimes:[d.check_in,d.check_out].filter(Boolean).map(clean).join(' / ')},offers:(Array.isArray(d.campaigns)?d.campaigns:[]).map(c=>({title:clean(c.title),description:clean(c.description),end:clean(c.end_date||c.end)})),lat:coords(b.latitude,b.longitude)?Number(b.latitude):null,lon:coords(b.latitude,b.longitude)?Number(b.longitude):null,coords:coords(b.latitude,b.longitude),certificate:clean(b.tourism_certificate)};
 }
 // Direct contact: only a number actually supplied by a registered business is actionable.
 const contactNumber=value=>{let n=String(value||'').replace(/[^0-9+]/g,'');if(/^00/.test(n))n='+'+n.slice(2);if(/^0[0-9]{10}$/.test(n))n='+90'+n.slice(1);if(/^[0-9]{10}$/.test(n))n='+90'+n;if(/^90[0-9]{10}$/.test(n))n='+'+n;return /^\+?[0-9]{10,15}$/.test(n)?n:''};
 const labels={phone:'Ara',wa:'WhatsApp',map:'Yol tarifi',detail:'İncele'};
 const paths={phone:'<path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2z"/>',wa:'<path d="M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4ZM8 10h8m-8 4h5"/>',map:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',detail:'<path d="M5 12h14m-6-6 6 6-6 6"/>'};
 function directAction(kind,href,fn){
   const e=document.createElement(href?'a':'button');e.className='gt-simple-action '+(kind==='detail'?'gt-simple-primary':'');
   if(href){e.href=href;if(/^https:/.test(href)){e.target='_blank';e.rel='noopener noreferrer'}}else{e.type='button';if(fn)e.onclick=fn;else{e.disabled=true;e.title='İşletme henüz bu bilgiyi eklemedi.'}}
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');icon.innerHTML=paths[kind];const span=document.createElement('span');span.textContent=labels[kind];e.append(icon,span);return e
 }
 function directCard(card,x){
   const info=card.querySelector('.v112info');if(!info)return;card.classList.add('gt-simple-hotel');
   info.querySelector('.gt-simple-actions')?.remove();info.querySelector('.gt-simple-features')?.remove();
   const features=document.createElement('div');features.className='gt-simple-features';
   const list=x.liveHotel&&Array.isArray(x.features)?x.features.slice(0,3):[];
   for(const f of list){const span=document.createElement('span');span.textContent='✓ '+f;features.append(span)}
   if(list.length)info.append(features);
   const actions=document.createElement('div');actions.className='gt-simple-actions';
   if(x.liveHotel){
     const phone=contactNumber(x.phone),wa=contactNumber(x.whatsapp),destination=x.coords||((x.address||x.n)?[x.n,x.address,x.r,x.city].filter(Boolean).join(', '):'');
     actions.append(directAction('phone',phone?'tel:'+phone:null),directAction('wa',wa?'https://wa.me/'+wa.replace(/\D/g,''):null),directAction('map',destination?'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(destination):null));
   }else{const note=document.createElement('small');note.className='gt-simple-example';note.textContent='Örnek tesis · iletişim yok';actions.append(note)}
   actions.append(directAction('detail',null,()=>openItem(x.id)));info.append(actions);
 }
 let mobileSamples=false;
 function mobileControls(items,realCount,sampleCount){
   let controls=document.getElementById('gt-simple-mobile');
   if(cat!==0||only||!items.classList.contains('v112hotels')){controls?.remove();items.classList.remove('gt-simple-hotel-list','gt-simple-hide-samples');return}
   items.classList.add('gt-simple-hotel-list');items.classList.toggle('gt-simple-hide-samples',!mobileSamples);
   if(!controls){controls=document.createElement('div');controls.id='gt-simple-mobile';
     const label=document.createElement('strong');label.dataset.count='';
     const filter=document.createElement('button');filter.type='button';filter.textContent='Filtrele';filter.onclick=()=>document.getElementById('filters').showModal();
     const toggle=document.createElement('button');toggle.type='button';toggle.dataset.samples='';toggle.onclick=()=>{mobileSamples=!mobileSamples;decorate()};
     controls.append(label,filter,toggle);items.before(controls)}
   controls.querySelector('[data-count]').textContent=realCount+' kayıtlı tesis'+(mobileSamples&&sampleCount?' · '+sampleCount+' örnek':'');
   controls.querySelector('[data-samples]').textContent=mobileSamples?'Örnekleri gizle':'Örnekleri göster';
 }
 function decorate(){
  const items=document.getElementById('items');if(!items)return;
  let count=0,sample=0;
  for(const card of items.querySelectorAll('.v112hotel')){
   const id=Number(card.querySelector('.g36pick')?.dataset.hotel),x=real(id);
   if(!x){if(!card.hidden)sample++;const model=data.find(y=>y.id===id);if(model)directCard(card,model);continue}
   card.dataset.liveHotel=x.businessId;card.classList.add('gt-real-hotel');card.querySelectorAll('.g64video,.gtrBadge').forEach(e=>e.remove());
   if(!card.hidden)count++;
   directCard(card,x);
   card.querySelectorAll('.v112slides img').forEach((im,i)=>{im.alt=x.realPhotos?x.n+' · Fotoğraf '+(i+1):'Fotoğraf henüz eklenmedi';});
   const identity=card.querySelector('.g40identity>div')||card.querySelector('.v112info');
   if(identity&&!identity.querySelector('.gt-listed')){const mark=document.createElement('small');mark.className='gt-listed';mark.textContent='GeziTR işletmesi';identity.append(mark)}
   // Keep the native contact, plan and compare actions; use actual contact/details.
   const tour=card.querySelector('.g43tour');if(tour){tour.disabled=true;tour.title='360° çekim henüz eklenmedi'}
  }
  mobileControls(items,count,sample);
  if(count&&cat===0&&!only){const node=document.getElementById('count');if(node)node.textContent=count+' kayıtlı işletme'+(sample?' · '+sample+' örnek kayıt':'')+' · '+region}
 }
 const oldOpen=openItem;openItem=function(id){const b=real(id);if(b){location.href=url(b);return}return oldOpen.apply(this,arguments)};
 // Use one consistent tick in the legacy hotel profile and amenities popup.
 function uniformAmenityTicks(){for(const icon of document.querySelectorAll('.g55tiles i')){icon.textContent='✓';icon.setAttribute('aria-hidden','true')}}
 const oldFeatures=g40features;g40features=function(){const result=oldFeatures.apply(this,arguments);uniformAmenityTicks();return result};
 const oldProfile=showProfile;showProfile=function(id){const b=real(id);if(b){location.href=url(b);return}const result=oldProfile.apply(this,arguments);uniformAmenityTicks();return result};
 const oldPreview=g34preview;g34preview=function(id,i=0){
  const b=real(id),result=oldPreview.call(this,Number(id),i);
  const d=document.getElementById('g34preview');if(!d)return result;
  d.classList.toggle('gt-live-preview',!!b);d.classList.toggle('gt-no-photo',!!b&&!b.realPhotos);
  if(!b)return result;
  // Native quick preview, including the real placeholder when no photo exists.
  const body=d.querySelector('.g34body'),details=d.querySelector('.g34actions');
  if(b.address){const address=document.createElement('p');address.className='gt-preview-address';address.textContent=b.address;body.querySelector('h2')?.after(address)}
  if(!b.realPhotos){const note=document.createElement('small');note.className='muted gt-preview-note';note.textContent='Tesise ait fotoğraflar henüz eklenmedi.';body.insertBefore(note,details);d.querySelectorAll('.g34track img,.g34thumbs img').forEach(img=>img.alt='Fotoğraflar henüz eklenmedi.')}
  if(details){const phone=contactNumber(b.phone),wa=contactNumber(b.whatsapp),dest=b.coords||[b.n,b.address,b.r,b.city].filter(Boolean).join(', ');details.replaceChildren(directAction('phone',phone?'tel:'+phone:null),directAction('wa',wa?'https://wa.me/'+wa.replace(/\D/g,''):null),directAction('map','https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest)),directAction('detail',null,()=>{d.close();location.href=url(b)}));details.classList.add('gt-simple-actions')}
  body.querySelector('.g35features')?.remove();
  return result
 };
 const oldMap=v130map;v130map=function(id){const result=oldMap.call(this,Number(id));const b=real(id);if(b?.coords){const d=document.getElementById('v137map');for(const p of d?.querySelectorAll('p')||[])if(p.textContent.trim()==='Kayıtlı koordinat')p.remove()}return result};
 const oldContact=g44open;g44open=function(ids){const rows=ids.map(real);if(rows.length&&rows.every(Boolean)){
  const d=v137dialog('gtLiveContact',rows.length===1?'Müsaitlik sor':'Tesislerle iletişim');
  v137note(d,'Rezervasyon ve ödeme doğrudan işletmeyle yapılır.');
  for(const x of rows){const s=document.createElement('section');s.className='g44section';const h=document.createElement('h3');h.textContent=x.n;s.append(h);
   const actions=document.createElement('div');actions.className='g44links';
   const add=(label,fn)=>actions.append(v137button(label,fn));
   add('Mesaj gönder',()=>{location.href='./business-message.html?id='+encodeURIComponent(x.businessId)});
   if(x.phone)add('Telefon',()=>{location.href='tel:'+x.phone.replace(/[^+0-9]/g,'')});
   if(x.whatsapp)add('WhatsApp',()=>{location.href='https://wa.me/'+x.whatsapp.replace(/\D/g,'')});
   add('Otel detayları',()=>{location.href=url(x)});s.append(actions);d.append(s)
  }d.showModal();return
 }return oldContact.apply(this,arguments)};
 const oldRender=render;render=function(){let result=oldRender.apply(this,arguments);decorate();return result};
 const oldView=v112set;v112set=function(){let result=oldView.apply(this,arguments);decorate();return result};
 async function load(){
  if(fetching||Date.now()-last<25000)return;fetching=true;
  try{
   const params=new URLSearchParams({select:'id,name,description,phone,whatsapp,email,website,address,latitude,longitude,tourism_certificate,locations(province,district),hotel_content(*)',category_id:'eq.1',status:'eq.published'});
   const res=await fetch(endpoint+'?'+params,{headers:{apikey:key}});if(!res.ok)throw Error('HTTP '+res.status);const rows=await res.json();if(!Array.isArray(rows))throw Error('Kayıtlar okunamadı');
   const current=rows.filter(b=>typeof b.id==='string'&&b.tourism_certificate);
   const previous=JSON.stringify([...known.values()]);for(let i=data.length-1;i>=0;i--)if(data[i].liveHotel)data.splice(i,1);known.clear();
   for(const b of current){const model=adapter(b);known.set(model.id,model);data.unshift(model)}
   last=Date.now();
   if(previous!==JSON.stringify([...known.values()]))render();
   if(pendingAction&&pendingHotel){const x=[...known.values()].find(h=>h.businessId===pendingHotel);if(x){if(pendingAction==='plan'){if(!plans.some(p=>p.id===x.id))addPlan(x.id);openPlan()}else if(pendingAction==='compare'){if(!g36selected.has(x.id))g36toggle(x.id);g36compare()}}pendingAction=pendingHotel=null;}
  }catch(e){console.warn('GeziTR kayıtlı oteller:',e.message);last=Date.now()}finally{fetching=false}
 }
 const css=document.createElement('style');css.textContent=`
 #toolbar .g57suggest:not([hidden]),.g57suggest:not([hidden]){background:#fff!important;color:#17324b!important;z-index:90;overflow-y:auto;max-height:300px;border-radius:10px}
 #toolbar .g57suggest button,.g57suggest button{color:#17324b!important;background:#fff!important;text-align:left!important;font-weight:600!important}
 #toolbar .g57suggest button:hover,.g57suggest button:hover{background:#e9f2fb!important}
 html.v94dark #toolbar .g57suggest:not([hidden]),html.v94dark .g57suggest:not([hidden]),html.v94dark #toolbar .g57suggest button,html.v94dark .g57suggest button{background:#192b3d!important;color:#eaf4ff!important}
 .v112hotel .gt-listed{font-size:10px!important;color:#176bbd!important;font-weight:700;margin:3px 0!important}
 html.v94dark .v112hotel .gt-listed{color:#a7d6ff!important}
 .gt-real-hotel .g43tour:disabled{opacity:.5;cursor:default}.gt-real-hotel .g64video,.gt-real-hotel .gtrBadge{display:none!important}
 #g34preview.gt-no-photo .g34prev,#g34preview.gt-no-photo .g34next,#g34preview.gt-no-photo .g34count,#g34preview.gt-no-photo .g34thumbs{display:none!important}
 #g34preview.gt-live-preview .gt-preview-address{font-size:12px;color:inherit;margin:4px 0;opacity:.8}
 #g34preview.gt-live-preview .gt-preview-note{display:block;margin:6px 0 12px}
 #gtLiveContact{width:min(94vw,510px);max-height:85dvh;border:0;border-radius:16px;padding:16px;background:var(--card,#fff);color:var(--text,#17324b)}
 #items .gt-simple-hotel .v112actions,#items .gt-simple-hotel .g42right,#items .gt-simple-hotel .gt170-card-actions,#items .gt-simple-hotel .gt171-hotel-extras{display:none!important}
 #items .gt-simple-hotel .g40identity .g40links{display:none!important}
 #items .gt-simple-hotel .gt-simple-features{display:flex;flex-wrap:wrap;gap:5px;margin:3px 0}
 #items .gt-simple-hotel .gt-simple-features span{font-size:11px;color:inherit;background:#8298ad13;border-radius:5px;padding:3px 6px}
 .gt-simple-actions{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:auto;padding-top:7px}
 .gt-simple-actions .gt-simple-action{display:flex!important;flex-direction:row!important;justify-content:center!important;align-items:center!important;gap:5px;min-height:35px!important;min-width:0!important;padding:6px 3px!important;margin:0!important;border:1px solid #176bbd35!important;border-radius:7px!important;background:transparent!important;color:#176bbd!important;font-size:11px!important;text-decoration:none!important;font-weight:650!important;line-height:1.2!important}
 .gt-simple-actions .gt-simple-action svg{width:16px;height:16px;flex:none}
 .gt-simple-actions .gt-simple-action.gt-simple-primary{background:#176bbd!important;color:white!important;border-color:#176bbd!important}
 .gt-simple-actions .gt-simple-action:disabled{opacity:.45!important;cursor:default!important}
 .gt-simple-example{grid-column:1/4;align-self:center;font-size:12px;color:#778694}
 html.v94dark .gt-simple-actions .gt-simple-action:not(.gt-simple-primary){color:#a7d6ff!important;border-color:#52708d!important}
 #gt-simple-mobile{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0 10px}#gt-simple-mobile strong{font-size:12px;margin-right:auto}#gt-simple-mobile button{min-height:32px;padding:6px 9px;font-size:12px}
 html.gt170 #gt-simple-mobile{display:none!important}
 html:not(.gt170) #items.gt-simple-hide-samples .v112hotel:not(.gt-real-hotel),html:not(.gt170) #items.gt-simple-hide-samples .g55ad{display:none!important}
 html:not(.gt170) body:has(#items.gt-simple-hotel-list) #g93assistant,html:not(.gt170) body:has(#items.gt-simple-hotel-list) #g37fixed,html:not(.gt170) body:has(#items.gt-simple-hotel-list) #priceFields{display:none!important}
 @media(max-width:600px){.gt-simple-actions .gt-simple-action{flex-direction:column!important;min-height:44px!important;font-size:10px!important;gap:3px}.gt-simple-actions .gt-simple-action svg{width:17px;height:17px}}
 #gtLiveContact::backdrop{background:#0009}#gtLiveContact header{display:flex;align-items:center;justify-content:space-between;gap:8px}#gtLiveContact header h2{font-size:20px;margin:0}
 `;document.head.append(css);
 // Open a direct back link from the detail page in the native hotel list.
 if(new URLSearchParams(location.search).get('view')==='hotels'){try{enterCity(0);history.replaceState(null,'',location.pathname+'?v=7'+location.hash)}catch{}}
 uniformAmenityTicks();load();window.addEventListener('focus',load);setInterval(()=>{if(cat===0&&!document.hidden)load()},30000);
})();
