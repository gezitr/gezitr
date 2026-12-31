(()=>{'use strict';
const URL='https://rycgvqlzsngyhoguqfkh.supabase.co';
const KEY='sb_publishable_evT_gS20ASkjbnBA5EZN6Q_w7heSkdA';
const BUCKET='gezitr-hotel-photos';
const db=window.supabase?.createClient(URL,KEY);
const app=document.getElementById('ownerApp');
const logoutTop=document.getElementById('ownerLogoutTop');
let user=null,business=null,hotel={},active='general';
const params=new URLSearchParams(location.search),requestedId=params.get('id');
const features=['Wi-Fi','Otopark','Kahvaltı','Restoran','Havuz','Klima','Spa','Denize yakın','Aile odası','Evcil hayvan','Asansör','Engelli erişimi','24 saat resepsiyon','Oda servisi','Bahçe','Plaj','Ücretsiz Wi-Fi','Klimalı oda','Deniz manzarası','Çocuk oyun alanı'];
const types=['Otel','Butik otel','Pansiyon','Apart','Bungalov','Kamping','Tatil köyü'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const appUrl='./?view=hotels&v=7';
const publicUrl=id=>'otel/?id='+encodeURIComponent(id)+'&v=7';
function message(text,ok=false){let el=document.createElement('div');el.className=ok?'owner-success':'owner-error';el.textContent=text;let target=app.querySelector('.owner-main')||app;target.prepend(el);setTimeout(()=>el.remove(),6500)}
function field(label,name,value,type='text',extra=''){return '<div class="owner-field"><label for="f-'+name+'">'+label+'</label><input id="f-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>'}
function area(label,name,value,extra=''){return '<div class="owner-field owner-span"><label for="f-'+name+'">'+label+'</label><textarea id="f-'+name+'" name="'+name+'" '+extra+'>'+esc(value)+'</textarea></div>'}
function select(label,name,value,items){return '<div class="owner-field"><label for="f-'+name+'">'+label+'</label><select id="f-'+name+'" name="'+name+'">'+items.map(x=>'<option value="'+esc(x)+'" '+(x===value?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div>'}
function login(){
 logoutTop.hidden=true;
 app.innerHTML='<div class="owner-login"><section class="owner-card"><h1>Otel yönetimine giriş</h1><p>İşletmenizin GeziTR hesabıyla giriş yapın. Yönetim paneli yalnızca yetkilendirilmiş işletme hesaplarına açıktır.</p><form id="ownerLogin"><div class="owner-field"><label>E-posta adresi</label><input type="email" name="email" autocomplete="username" required></div><div class="owner-field"><label>Şifre</label><input type="password" name="password" autocomplete="current-password" required></div><button class="owner-primary" style="width:100%">Giriş yap</button></form><div id="loginMsg"></div><p style="font-size:12px">Şifrenizi unuttuysanız GeziTR yöneticisiyle iletişime geçin.</p></section></div>';
 app.querySelector('#ownerLogin').onsubmit=async e=>{e.preventDefault();let b=e.currentTarget.querySelector('button');b.disabled=true;b.textContent='Giriş yapılıyor…';let f=new FormData(e.currentTarget);try{let r=await db.auth.signInWithPassword({email:String(f.get('email')).trim().toLowerCase(),password:String(f.get('password'))});if(r.error)throw r.error;user=r.data.user;await loadOwner()}catch(err){app.querySelector('#loginMsg').innerHTML='<div class="owner-error">'+esc(err.message||'Giriş yapılamadı.')+'</div>';b.disabled=false;b.textContent='Giriş yap'}};
}
async function loadOwner(){
 if(!user){login();return}
 logoutTop.hidden=false;
 const mr=await db.from('business_members').select('business_id').eq('user_id',user.id);
 if(mr.error)throw mr.error;
 let ids=(mr.data||[]).map(x=>x.business_id);
 if(requestedId){if(!ids.includes(requestedId))throw Error('Bu oteli yönetme yetkiniz bulunmuyor.');ids=[requestedId]}
 if(!ids.length)throw Error('Hesabınıza henüz bir otel tanımlanmamış. GeziTR yöneticisiyle iletişime geçin.');
 let q=await db.from('businesses').select('id,name,slug,status,category_id,tourism_certificate,address,description,phone,whatsapp,email,website,latitude,longitude').in('id',ids);
 if(q.error)throw q.error;
 let hotels=(q.data||[]).filter(x=>Number(x.category_id)===1);
 if(!hotels.length)throw Error('Bu hesapta yönetilebilecek otel kaydı bulunamadı.');
 business=hotels[0];
 if(requestedId)business=hotels.find(x=>x.id===requestedId)||business;
 let hq=await db.from('hotel_content').select('*').eq('business_id',business.id).maybeSingle();
 if(hq.error)throw hq.error;
 hotel=hq.data||{business_id:business.id,hotel_type:'Otel',features:[],photos:[],rooms:[],campaigns:[],nearby:[],check_in:'14:00',check_out:'12:00',rules:''};
 renderShell(hotels);
 renderTab('general');
}
function renderShell(hotels){
 app.innerHTML='<div class="owner-layout"><aside class="owner-side"><section class="owner-hotel"><strong>'+esc(business.name)+'</strong><span class="owner-state">'+(business.status==='published'?'Yayında':'Yayın kontrolünde')+'</span></section><nav class="owner-menu" id="ownerMenu"><button data-tab="general"><span>⌂</span>Genel bilgiler</button><button data-tab="photos"><span>▧</span>Fotoğraflar</button><button data-tab="features"><span>✓</span>Olanaklar</button><button data-tab="rooms"><span>▤</span>Odalar ve fiyatlar</button><button data-tab="campaigns"><span>◇</span>Kampanyalar</button><button data-tab="rules"><span>◷</span>Tesis kuralları</button></nav><a class="owner-published" href="'+publicUrl(business.id)+'" target="_blank" rel="noopener">Yayındaki sayfayı aç ↗</a></aside><section class="owner-main"><div class="owner-heading"><div><h1 id="ownerTitle">Genel bilgiler</h1><p id="ownerSubtitle">Otelin adı, açıklaması ve iletişim bilgileri.</p></div><a class="owner-preview" href="'+publicUrl(business.id)+'" target="_blank" rel="noopener">Önizle</a></div><div id="ownerContent"></div></section></div>';
 app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>renderTab(b.dataset.tab));
 logoutTop.onclick=signOut;
}
function renderTab(tab){
 active=tab;app.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 const titles={general:['Genel bilgiler','Otelin adı, açıklaması ve iletişim bilgileri.'],photos:['Fotoğraflar','Misafirlerin otelinizi tanıması için fotoğraflarınızı ekleyin.'],features:['Olanaklar','Tesisinizde bulunan hizmetleri seçin.'],rooms:['Odalar ve fiyatlar','Oda tiplerini, kapasiteyi ve gecelik fiyatları yönetin.'],campaigns:['Kampanyalar','Misafirlerinize sunduğunuz fırsatları paylaşın.'],rules:['Tesis kuralları','Giriş, çıkış ve konaklama koşullarını belirtin.']};
 document.getElementById('ownerTitle').textContent=titles[tab][0];document.getElementById('ownerSubtitle').textContent=titles[tab][1];
 const c=document.getElementById('ownerContent');
 if(tab==='general')general(c);if(tab==='photos')photos(c);if(tab==='features')amenities(c);if(tab==='rooms')rooms(c);if(tab==='campaigns')campaigns(c);if(tab==='rules')rules(c);
}
function saveBar(note,handler){return '<div class="owner-savebar"><small>'+note+'</small><button type="button" class="owner-primary" id="ownerSave">Değişiklikleri kaydet</button></div>'}
function wireSave(handler){const b=document.getElementById('ownerSave');if(b)b.onclick=async()=>{b.disabled=true;b.textContent='Kaydediliyor…';try{await handler();message('Değişiklikler kaydedildi.',true)}catch(e){message(e.message||'Kaydetme başarısız oldu.')}finally{b.disabled=false;b.textContent='Değişiklikleri kaydet'}}}
function general(c){
 c.innerHTML='<section class="owner-card"><h2>İşletme bilgileri</h2><p class="hint">Otel adı ve belge numarası GeziTR tarafından yönetilir.</p><div class="owner-grid">'+field('Otel adı','name',business.name,'text','readonly')+field('Turizm belge numarası','certificate',business.tourism_certificate||'','text','readonly')+select('Tesis türü','hotel_type',hotel.hotel_type||'Otel',types)+field('Adres','address',hotel.address||business.address||'')+area('Otel tanıtımı','description',hotel.description||business.description||'')+'</div></section><section class="owner-card"><h2>İletişim</h2><p class="hint">Misafirlerin doğrudan size ulaşması için.</p><div class="owner-grid">'+field('Telefon','phone',hotel.phone||business.phone||'','tel')+field('WhatsApp (ülke koduyla)','whatsapp',hotel.whatsapp||business.whatsapp||'')+field('E-posta','email',hotel.email||business.email||'','email')+field('Web sitesi','website',hotel.website||business.website||'','url')+'</div></section>'+saveBar('Değişiklikler henüz kaydedilmedi.',null);
 wireSave(async()=>{const v=n=>c.querySelector('[name="'+n+'"]').value.trim();let patch={hotel_type:v('hotel_type'),address:v('address'),description:v('description'),phone:v('phone'),whatsapp:v('whatsapp'),email:v('email'),website:v('website')};let br=await db.from('businesses').update({address:patch.address||null,description:patch.description||null,phone:patch.phone||null,whatsapp:patch.whatsapp||null,email:patch.email||null,website:patch.website||null}).eq('id',business.id);if(br.error)throw br.error;let hr=await db.from('hotel_content').upsert({...hotel,...patch,business_id:business.id,updated_at:new Date().toISOString()});if(hr.error)throw hr.error;Object.assign(business,patch);Object.assign(hotel,patch)});
}
function photos(c){
 const arr=Array.isArray(hotel.photos)?hotel.photos:[];
 c.innerHTML='<section class="owner-card"><h2>Otel fotoğrafları</h2><p class="hint">JPG, PNG veya WEBP · fotoğraf başına en fazla 5 MB · en fazla 15 fotoğraf.</p><div class="owner-field"><label>Bilgisayarınızdan fotoğraf seçin</label><input id="ownerPhotoFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple></div><div class="owner-photo-grid" id="ownerPhotoGrid">'+arr.map((u,i)=>'<div class="owner-photo"><img src="'+esc(u)+'" alt="Otel fotoğrafı"><button class="owner-danger" type="button" data-remove-photo="'+i+'">Fotoğrafı kaldır</button></div>').join('')+'</div><p class="hint" id="photoCount">'+arr.length+' / 15 fotoğraf</p><div class="owner-savebar"><small>Seçtiğiniz fotoğraflar doğrudan otel galerisine yüklenir.</small><button class="owner-primary" type="button" id="ownerUpload">Fotoğrafları yükle</button></div></section>';
 c.querySelectorAll('[data-remove-photo]').forEach(b=>b.onclick=async()=>{let ix=Number(b.dataset.removePhoto),url=arr[ix];try{let u=new URL(url),marker='/gezitr-hotel-photos/';let path=u.pathname.split(marker)[1];if(path){let rm=await db.storage.from(BUCKET).remove([decodeURIComponent(path)]);if(rm.error)throw rm.error}arr.splice(ix,1);await saveHotel({photos:arr});hotel.photos=arr;photos(c);message('Fotoğraf kaldırıldı.',true)}catch(e){message(e.message)}});
 c.querySelector('#ownerUpload').onclick=async()=>{let files=[...c.querySelector('#ownerPhotoFiles').files];if(!files.length){message('Önce fotoğraf seçin.');return}if(arr.length+files.length>15){message('Toplam fotoğraf sayısı 15’i geçemez.');return}let btn=c.querySelector('#ownerUpload');btn.disabled=true;try{for(const f of files){if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5242880)throw Error('Yalnızca JPG, PNG, WEBP ve 5 MB altı dosyalar yüklenebilir.');let ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg';let path=business.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;let up=await db.storage.from(BUCKET).upload(path,f,{contentType:f.type,upsert:false});if(up.error)throw up.error;arr.push(db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl)}await saveHotel({photos:arr});hotel.photos=arr;photos(c);message('Fotoğraflar yüklendi.',true)}catch(e){message(e.message)}finally{btn.disabled=false}};
}
async function saveHotel(patch){let r=await db.from('hotel_content').upsert({...hotel,...patch,business_id:business.id,updated_at:new Date().toISOString()});if(r.error)throw r.error}
function amenities(c){
 let selected=Array.isArray(hotel.features)?hotel.features:[];
 c.innerHTML='<section class="owner-card"><h2>Tesis olanakları</h2><p class="hint">Sadece tesisinizde gerçekten bulunan olanakları işaretleyin. Seçimler otel sayfanızda gösterilir.</p><div class="owner-checks">'+features.map(x=>'<label class="owner-check"><input type="checkbox" value="'+esc(x)+'" '+(selected.includes(x)?'checked':'')+'> '+esc(x)+'</label>').join('')+'</div>'+saveBar('Seçtiğiniz olanaklar otel sayfanızda görüntülenir.',null)+'</section>';
 wireSave(async()=>{let values=[...c.querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);await saveHotel({features:values});hotel.features=values});
}
function rooms(c){
 let list=Array.isArray(hotel.rooms)?hotel.rooms:[];
 const card=(x,i)=>'<article class="owner-item" data-room="'+i+'"><div class="owner-item-head"><strong>Oda tipi</strong><button type="button" class="owner-danger" data-remove-room>Sil</button></div><div class="owner-item-grid">'+field('Oda adı','room_name',x.name||'')+field('Kişi kapasitesi','capacity',x.capacity||2,'number','min="1" max="20"')+field('Gecelik başlangıç fiyatı (₺)','price',x.price??'','number','min="0" step="1"')+area('Oda açıklaması','room_desc',x.description||'')+'</div></article>';
 c.innerHTML='<section class="owner-card"><h2>Oda ve fiyat yönetimi</h2><p class="hint">En fazla 20 farklı oda tipi ekleyebilirsiniz.</p><div id="ownerRoomList">'+list.map(card).join('')+'</div><button type="button" class="owner-secondary" id="addRoom">+ Oda ekle</button>'+saveBar('Oda bilgileri kaydedilmeden yayındaki sayfada değişmez.',null)+'</section>';
 const bind=()=>c.querySelectorAll('[data-remove-room]').forEach(b=>b.onclick=()=>b.closest('[data-room]').remove());bind();
 c.querySelector('#addRoom').onclick=()=>{if(c.querySelectorAll('[data-room]').length>=20){message('En fazla 20 oda tipi ekleyebilirsiniz.');return}let wrap=document.createElement('div');wrap.innerHTML=card({name:'',capacity:2,price:'',description:''},Date.now());c.querySelector('#ownerRoomList').append(wrap.firstElementChild);bind()};
 wireSave(async()=>{let values=[...c.querySelectorAll('[data-room]')].map(el=>({name:el.querySelector('[name=room_name]').value.trim(),capacity:Math.max(1,Number(el.querySelector('[name=capacity]').value)||1),price:Math.max(0,Number(el.querySelector('[name=price]').value)||0),description:el.querySelector('[name=room_desc]').value.trim()})).filter(x=>x.name);await saveHotel({rooms:values});hotel.rooms=values;rooms(c)});
}
function campaigns(c){
 let list=Array.isArray(hotel.campaigns)?hotel.campaigns:[];
 const card=(x,i)=>'<article class="owner-item" data-campaign="'+i+'"><div class="owner-item-head"><strong>Kampanya</strong><button type="button" class="owner-danger" data-remove-campaign>Sil</button></div><div class="owner-item-grid">'+field('Kampanya başlığı','campaign_title',x.title||'')+field('İndirim','discount',x.discount||'')+field('Başlangıç tarihi','start_date',x.start_date||'','date')+field('Bitiş tarihi','end_date',x.end_date||'','date')+area('Açıklama','campaign_desc',x.description||'')+'</div></article>';
 c.innerHTML='<section class="owner-card"><h2>Kampanya ve indirimler</h2><p class="hint">En fazla 15 kampanya tanımlayabilirsiniz.</p><div id="ownerCampaignList">'+list.map(card).join('')+'</div><button type="button" class="owner-secondary" id="addCampaign">+ Kampanya ekle</button>'+saveBar('Kampanyalarınız tarih aralığına göre otel sayfanızda gösterilir.',null)+'</section>';
 const bind=()=>c.querySelectorAll('[data-remove-campaign]').forEach(b=>b.onclick=()=>b.closest('[data-campaign]').remove());bind();
 c.querySelector('#addCampaign').onclick=()=>{if(c.querySelectorAll('[data-campaign]').length>=15){message('En fazla 15 kampanya ekleyebilirsiniz.');return}let wrap=document.createElement('div');wrap.innerHTML=card({title:'',discount:'',start_date:'',end_date:'',description:''},Date.now());c.querySelector('#ownerCampaignList').append(wrap.firstElementChild);bind()};
 wireSave(async()=>{let values=[...c.querySelectorAll('[data-campaign]')].map(el=>({title:el.querySelector('[name=campaign_title]').value.trim(),discount:el.querySelector('[name=discount]').value.trim(),start_date:el.querySelector('[name=start_date]').value,end_date:el.querySelector('[name=end_date]').value,description:el.querySelector('[name=campaign_desc]').value.trim()})).filter(x=>x.title);await saveHotel({campaigns:values});hotel.campaigns=values;campaigns(c)});
}
function rules(c){
 c.innerHTML='<section class="owner-card"><h2>Konaklama saatleri</h2><p class="hint">Misafirlerin giriş ve çıkış saatlerini önceden görmesini sağlayın.</p><div class="owner-grid">'+field('Giriş saati','check_in',hotel.check_in||'14:00','time')+field('Çıkış saati','check_out',hotel.check_out||'12:00','time')+'</div></section><section class="owner-card"><h2>Tesis kuralları</h2><p class="hint">İptal, ödeme, çocuk, evcil hayvan ve diğer konaklama koşullarınızı yazın.</p>'+area('Diğer kurallar','rules',hotel.rules||'','rows="7"')+'</section>'+saveBar('Kaydettiğiniz kurallar otel sayfanızdaki “Tesis Kuralları” bölümünde görünür.',null);
 wireSave(async()=>{let patch={check_in:c.querySelector('[name=check_in]').value,check_out:c.querySelector('[name=check_out]').value,rules:c.querySelector('[name=rules]').value.trim()};await saveHotel(patch);Object.assign(hotel,patch)});
}
async function signOut(){await db.auth.signOut();user=null;business=null;hotel={};login()}
logoutTop.onclick=signOut;
(async()=>{try{if(!db)throw Error('Supabase bağlantısı kurulamadı.');let s=await db.auth.getSession();user=s.data.session?.user||null;if(user)await loadOwner();else login()}catch(e){app.innerHTML='<div class="owner-login"><section class="owner-card"><h1>Otel yönetimi açılamadı</h1><div class="owner-error">'+esc(e.message)+'</div><button class="owner-primary" onclick="location.reload()">Tekrar dene</button><button class="owner-secondary" onclick="location.href=\''+appUrl+'\'">GeziTR ana sayfa</button></section></div>'}})();
})();