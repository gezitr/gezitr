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
 function decorate(){
  const items=document.getElementById('items');if(!items)return;
  let count=0,sample=0;
  for(const card of items.querySelectorAll('.v112hotel')){
   const id=Number(card.querySelector('.g36pick')?.dataset.hotel),x=real(id);
   if(!x){if(!card.hidden)sample++;continue}
   card.dataset.liveHotel=x.businessId;card.classList.add('gt-real-hotel');card.querySelectorAll('.g64video,.gtrBadge').forEach(e=>e.remove());
   if(!card.hidden)count++;
   card.querySelectorAll('.v112slides img').forEach((im,i)=>{im.alt=x.realPhotos?x.n+' · Fotoğraf '+(i+1):'Fotoğraf henüz eklenmedi';});
   const identity=card.querySelector('.g40identity>div')||card.querySelector('.v112info');
   if(identity&&!identity.querySelector('.gt-listed')){const mark=document.createElement('small');mark.className='gt-listed';mark.textContent='GeziTR işletmesi';identity.append(mark)}
   // Keep the native contact, plan and compare actions; use actual contact/details.
   const tour=card.querySelector('.g43tour');if(tour){tour.disabled=true;tour.title='360° çekim henüz eklenmedi'}
  }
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
  const actions=details?.querySelectorAll('button');if(actions?.length>=4){actions[2].onclick=()=>{d.close();g44open([b.id])};actions[3].onclick=()=>{d.close();location.href=url(b)}}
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
 #gtLiveContact::backdrop{background:#0009}#gtLiveContact header{display:flex;align-items:center;justify-content:space-between;gap:8px}#gtLiveContact header h2{font-size:20px;margin:0}
 `;document.head.append(css);
 // Open a direct back link from the detail page in the native hotel list.
 if(new URLSearchParams(location.search).get('view')==='hotels'){try{enterCity(0);history.replaceState(null,'',location.pathname+'?v=7'+location.hash)}catch{}}
 uniformAmenityTicks();load();window.addEventListener('focus',load);setInterval(()=>{if(cat===0&&!document.hidden)load()},30000);
})();
