/* GeziTR Business Portal - Supabase */
(function(){
'use strict';
const URL='https://rycgvqlzsngyhoguqfkh.supabase.co';
const KEY='sb_publishable_evT_gS20ASkjbnBA5EZN6Q_w7heSkdA';
const css='#gtBiz{position:fixed;inset:0;z-index:2147483000;display:none;overflow:auto;background:#f3f6fa;color:#18334d;font:15px system-ui}#gtBiz.on{display:block}#gtBiz *{box-sizing:border-box}#gtBiz .wrap{max-width:900px;margin:auto;padding:20px 14px 50px}#gtBiz .head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}#gtBiz .brand{font-size:24px;font-weight:850;color:#123d60}#gtBiz .card{background:white;border:1px solid #e0e7ef;border-radius:18px;padding:20px;margin:12px 0}#gtBiz h2{font-size:22px;margin:0 0 8px}#gtBiz .muted{color:#637387;font-size:13px}#gtBiz label{display:block;font-size:13px;font-weight:650;margin:10px 0 5px}#gtBiz input,#gtBiz select,#gtBiz textarea{width:100%;padding:12px;border:1px solid #d6e0ea;border-radius:10px;background:white;color:#18334d;font:inherit}#gtBiz button{font:inherit;border:0;border-radius:10px;padding:10px 14px;background:#e8eef5;color:#18334d;cursor:pointer}#gtBiz .primary{background:#176bbd;color:white}#gtBiz .danger{background:#fff0f0;color:#a52b2b}#gtBiz .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}#gtBiz .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#gtBiz .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:13px 0;border-bottom:1px solid #edf0f4}#gtBiz .tag{font-size:12px;padding:5px 9px;border-radius:20px;background:#edf2f7}#gtBiz .ok{background:#e7f6ed;color:#176b3a}#gtBiz .wait{background:#fff4dc;color:#8b5b00}#gtBiz .feedback{padding:11px;border-radius:10px;margin:10px 0;background:#fff0f0;color:#a52b2b}#gtBiz .success{background:#eaf7ef;color:#176b3a}#gtBiz .tabs{display:flex;gap:8px;margin:12px 0}#gtBiz .tabs button[aria-pressed=true]{background:#176bbd;color:white}@media(max-width:600px){#gtBiz .grid{grid-template-columns:1fr}#gtBiz .card{padding:15px}#gtBiz .row{align-items:flex-start;flex-direction:column}}';
const st=document.createElement('style');st.textContent=css+'#portalNav{grid-template-columns:repeat(6,minmax(0,1fr))!important}';document.head.append(st);
const root=document.createElement('div');root.id='gtBiz';root.innerHTML='<div class="wrap"><div class="head"><div class="brand">GEZİTR <small>İŞLETME MERKEZİ</small></div><button id="gtClose">Kapat ✕</button></div><div id="gtView"></div></div>';document.body.append(root);
const view=root.querySelector('#gtView');let db=null,user=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function show(s){view.innerHTML=s}
function feedback(s,ok){let x=document.createElement('div');x.className='feedback'+(ok?' success':'');x.textContent=s;view.prepend(x)}
function open(){root.classList.add('on');document.body.style.overflow='hidden';start().catch(e=>show('<div class="card">'+esc(e.message)+'</div>'))}
function close(){root.classList.remove('on');document.body.style.overflow=''}
root.querySelector('#gtClose').onclick=close;
async function connect(){if(window.supabase&&window.supabase.createClient){db=window.supabase.createClient(URL,KEY);return}await new Promise((ok,no)=>{let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=ok;s.onerror=no;document.head.append(s)});db=window.supabase.createClient(URL,KEY)}
async function start(){show('<div class="card">Bağlantı kuruluyor…</div>');await connect();let r=await db.auth.getSession();user=r.data.session&&r.data.session.user;if(!user){auth('login');return}await route()}
function auth(mode,info){
 let signup=mode==='signup';
 let html='<div class="card"><h2>'+(signup?'İşletme başvurusu':'İşletme girişi')+'</h2><p class="muted">Hesap oluşturun. İşletme yönetim paneli GeziTR onayından sonra açılır.</p>'+(info||'')+'<form id="gtForm">';
 if(signup)html+='<div class="grid"><div><label>İşletme adı *</label><input name="business_name" required maxlength="180"></div><div><label>Kategori *</label><select name="category_id" id="gtCats" required><option value="">Yükleniyor…</option></select></div><div><label>Yetkili adı soyadı *</label><input name="contact_name" required maxlength="160"></div><div><label>Telefon *</label><input name="phone" required maxlength="40"></div><div><label>İl *</label><input name="province" required value="Çanakkale"></div><div><label>İlçe *</label><input name="district" required></div></div>';
 html+='<label>E-posta *</label><input type="email" name="email" required><label>Şifre (en az 8 karakter) *</label><input type="password" name="password" minlength="8" required><div class="actions"><button class="primary">'+(signup?'Hesap oluştur ve başvur':'Giriş yap')+'</button><button type="button" id="gtSwitch">'+(signup?'Giriş ekranı':'İlk kez mi başvuruyorsunuz?')+'</button></div></form><p class="muted">Başvuru otomatik olarak yayınlanmaz. E-posta doğrulaması ve GeziTR yönetici onayı gerekir.</p></div>';
 show(html);
 if(signup)db.from('categories').select('id,name').eq('active',true).order('sort_order').then(r=>{let el=root.querySelector('#gtCats');if(el)el.innerHTML='<option value="">Kategori seçin</option>'+(r.data||[]).map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join('')});
 root.querySelector('#gtSwitch').onclick=()=>auth(signup?'login':'signup');
 root.querySelector('#gtForm').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.currentTarget),email=String(f.get('email')).trim().toLowerCase(),password=String(f.get('password')),btn=e.currentTarget.querySelector('button');btn.disabled=true;
 try{
  if(signup){
   let draft={business_name:String(f.get('business_name')).trim(),category_id:Number(f.get('category_id')),contact_name:String(f.get('contact_name')).trim(),phone:String(f.get('phone')).trim(),province:String(f.get('province')).trim(),district:String(f.get('district')).trim(),email:email};
   if(!draft.category_id)throw Error('Lütfen kategori seçin.');
   sessionStorage.setItem('gtBizDraft',JSON.stringify(draft));
   let r=await db.auth.signUp({email:email,password:password,options:{emailRedirectTo:location.href,data:{account_type:'business',business_name:draft.business_name}}});if(r.error)throw r.error;
   user=r.data.user;
   if(r.data.session){await saveDraft();await route()}else show('<div class="card"><h2>E-posta doğrulaması</h2><p>Hesabınız oluşturuldu. E-postanıza gelen doğrulama bağlantısına tıklayın. Sonra giriş yaparak başvurunuzu tamamlayın.</p><button class="primary" id="gtLoginBack">Giriş ekranı</button></div>'),root.querySelector('#gtLoginBack').onclick=()=>auth('login');
  }else{let r=await db.auth.signInWithPassword({email:email,password:password});if(r.error)throw r.error;user=r.data.user;await saveDraft();await route()}
 }catch(err){feedback(err.message||'İşlem tamamlanamadı.');btn.disabled=false}
 };
}
async function saveDraft(){
 let raw=sessionStorage.getItem('gtBizDraft');if(!raw||!user)return;let d=JSON.parse(raw);
 let q=await db.from('business_applications').select('id').eq('user_id',user.id).limit(1);if(q.error)throw q.error;if(q.data.length){sessionStorage.removeItem('gtBizDraft');return}
 let r=await db.from('business_applications').insert(Object.assign({},d,{user_id:user.id,status:'pending'}));if(r.error)throw r.error;sessionStorage.removeItem('gtBizDraft');
}
async function route(){
 let a=await db.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();if(a.error)throw a.error;
 if(a.data){await admin('applications');return}
 let apps=await db.from('business_applications').select('id,business_name,status,admin_note,created_at').eq('user_id',user.id).order('created_at',{ascending:false});if(apps.error)throw apps.error;
 if(apps.data.length&&apps.data.some(x=>x.status!=='approved')){show('<div class="card"><h2>Başvuru durumunuz</h2><p class="muted">'+esc(user.email)+'</p>'+apps.data.map(x=>'<div class="row"><div><b>'+esc(x.business_name)+'</b><p class="muted">'+esc(x.admin_note||'')+'</p></div><span class="tag '+(x.status==='approved'?'ok':'wait')+'">'+(x.status==='pending'?'İncelemede':x.status==='approved'?'Onaylandı':'Reddedildi')+'</span></div>').join('')+'<button id="gtLogout">Çıkış yap</button></div>');root.querySelector('#gtLogout').onclick=logout;return}
 let m=await db.from('business_members').select('business_id,businesses(name,slug,status)').eq('user_id',user.id);if(m.error)throw m.error;
 if(m.data.length){await ownerDashboard(m.data);return}
 applicationForm();
}
async function applicationForm(){
 let r=await db.from('categories').select('id,name').eq('active',true).order('sort_order');if(r.error)throw r.error;
 show('<div class="card"><h2>İşletme başvurusu</h2><p class="muted">'+esc(user.email)+' hesabı için başvuru bilgilerini tamamlayın.</p><form id="gtApply"><div class="grid"><div><label>İşletme adı *</label><input name="business_name" required maxlength="180"></div><div><label>Kategori *</label><select name="category_id" required><option value="">Kategori seçin</option>'+r.data.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')+'</select></div><div><label>Yetkili adı soyadı *</label><input name="contact_name" required maxlength="160"></div><div><label>Telefon *</label><input name="phone" required maxlength="40"></div><div><label>İl *</label><input name="province" required value="Çanakkale"></div><div><label>İlçe *</label><input name="district" required></div></div><div class="actions"><button class="primary">Başvuruyu gönder</button><button type="button" id="gtLogout">Çıkış yap</button></div></form></div>');
 root.querySelector('#gtLogout').onclick=logout;
 root.querySelector('#gtApply').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.currentTarget);let payload={user_id:user.id,business_name:String(f.get('business_name')).trim(),category_id:Number(f.get('category_id')),contact_name:String(f.get('contact_name')).trim(),phone:String(f.get('phone')).trim(),province:String(f.get('province')).trim(),district:String(f.get('district')).trim(),email:user.email,status:'pending'};let q=await db.from('business_applications').insert(payload);if(q.error){feedback(q.error.message);return}await route()};
}
async function ownerDashboard(members,selected){
 let id=selected||members[0].business_id;
 let chosen=members.find(x=>x.business_id===id)||members[0];
 let bq=await db.from('businesses').select('id,name,slug,description,phone,whatsapp,email,website,address,tourism_certificate,status,category_id,categories(name)').eq('id',id).single();if(bq.error)throw bq.error;let b=bq.data;
 let h=null;if(Number(b.category_id)===1){let hq=await db.from('hotel_content').select('*').eq('business_id',id).maybeSingle();if(hq.error)throw hq.error;h=hq.data}
 let mq=await db.from('business_messages').select('*').eq('business_id',id).order('created_at',{ascending:false});if(mq.error)throw mq.error;
 let unread=mq.data.filter(x=>x.status==='new').length;
 show('<div class="card"><h2>'+esc(b.name)+'</h2><p class="muted">'+esc(b.categories&&b.categories.name)+' · '+esc(b.status)+' · /'+esc(b.slug)+'</p>'+
 (members.length>1?'<label>İşletme seç</label><select id="gtChoose">'+members.map(x=>'<option value="'+x.business_id+'" '+(x.business_id===id?'selected':'')+'>'+esc(x.businesses.name)+'</option>').join('')+'</select>':'')+
 '<div class="tabs"><button data-owner-tab="profile" aria-pressed="true">İşletme bilgileri</button><button data-owner-tab="messages" aria-pressed="false">Gelen mesajlar ('+unread+')</button></div><div id="gtOwnerBody"></div><div class="actions"><button id="gtLogout">Çıkış yap</button></div></div>');
 if(root.querySelector('#gtChoose'))root.querySelector('#gtChoose').onchange=e=>ownerDashboard(members,e.target.value);
 root.querySelector('#gtLogout').onclick=logout;
 const body=root.querySelector('#gtOwnerBody');
 function profile(){
 body.innerHTML='<form id="gtOwnerForm"><div class="grid"><div><label>İşletme adı</label><input name="name" value="'+esc(b.name)+'" required></div><div><label>Telefon</label><input name="phone" value="'+esc(b.phone||'')+'"></div><div><label>E-posta</label><input name="email" type="email" value="'+esc(b.email||'')+'"></div><div><label>WhatsApp</label><input name="whatsapp" value="'+esc(b.whatsapp||'')+'"></div><div><label>Web sitesi</label><input name="website" value="'+esc(b.website||'')+'"></div><div><label>Adres</label><input name="address" value="'+esc(b.address||'')+'"></div></div><label>İşletme açıklaması</label><textarea name="description">'+esc(b.description||'')+'</textarea>'+
 (h?'<hr><h3>Otel detayları</h3><label>Otel türü</label><select name="hotel_type">'+['Otel','Butik otel','Pansiyon','Apart','Bungalov','Kamping','Tatil köyü'].map(x=>'<option '+(h.hotel_type===x?'selected':'')+'>'+x+'</option>').join('')+'</select><label>Özellikler (virgülle ayırın)</label><input name="features" value="'+esc((h.features||[]).join(', '))+'"><label>Fotoğraf bağlantıları (her satıra bir URL)</label><textarea name="photos">'+esc((h.photos||[]).join('\\n'))+'</textarea><label>Giriş saati</label><input name="check_in" value="'+esc(h.check_in||'14:00')+'"><label>Çıkış saati</label><input name="check_out" value="'+esc(h.check_out||'12:00')+'"><label>Kurallar</label><textarea name="rules">'+esc(h.rules||'')+'</textarea>':'')+
 '<div class="actions"><button class="primary">Bilgileri kaydet</button></div></form>';
 body.querySelector('#gtOwnerForm').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.currentTarget);let patch={name:String(f.get('name')).trim(),phone:String(f.get('phone')).trim()||null,email:String(f.get('email')).trim()||null,whatsapp:String(f.get('whatsapp')).trim()||null,website:String(f.get('website')).trim()||null,address:String(f.get('address')).trim()||null,description:String(f.get('description')).trim()||null};let up=await db.from('businesses').update(patch).eq('id',id);if(up.error){feedback(up.error.message);return}
 if(h){let hp={hotel_type:String(f.get('hotel_type')),features:String(f.get('features')).split(',').map(x=>x.trim()).filter(Boolean).slice(0,30),photos:String(f.get('photos')).split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean).slice(0,15),check_in:String(f.get('check_in')),check_out:String(f.get('check_out')),rules:String(f.get('rules'))};let hu=await db.from('hotel_content').upsert(Object.assign({business_id:id},hp));if(hu.error){feedback(hu.error.message);return}}
 feedback('İşletme bilgileri kaydedildi. GeziTR yayın kontrolü saklıdır.',true);await ownerDashboard(members,id);
 };
 }
 function inbox(){
 body.innerHTML=mq.data.length?mq.data.map(x=>'<div class="row"><div><b>'+esc(x.subject)+'</b><p class="muted">'+esc(x.sender_name)+' · '+esc(x.sender_email)+' · '+esc(x.sender_phone)+'<br>'+esc(new Date(x.created_at).toLocaleString('tr-TR'))+'</p><p>'+esc(x.message)+'</p><span class="tag">'+esc(x.status)+'</span>'+(x.business_reply?'<p class="muted">Yanıtınız: '+esc(x.business_reply)+'</p>':'')+'</div><div><button data-read="'+x.id+'">Okundu</button><button data-reply="'+x.id+'">Yanıtla</button></div></div>').join(''):'<p class="muted">Henüz mesajınız yok.</p>';
 body.querySelectorAll('[data-read]').forEach(btn=>btn.onclick=async()=>{let r=await db.from('business_messages').update({status:'read'}).eq('id',btn.dataset.read);if(r.error){feedback(r.error.message);return}await ownerDashboard(members,id);});
 body.querySelectorAll('[data-reply]').forEach(btn=>btn.onclick=async()=>{let reply=prompt('İşletme yanıtınız:');if(reply===null||!reply.trim())return;let r=await db.from('business_messages').update({business_reply:reply.trim(),status:'replied',replied_at:new Date().toISOString()}).eq('id',btn.dataset.reply);if(r.error){feedback(r.error.message);return}await ownerDashboard(members,id);});
 }
 root.querySelectorAll('[data-owner-tab]').forEach(btn=>btn.onclick=()=>{root.querySelectorAll('[data-owner-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));btn.dataset.ownerTab==='profile'?profile():inbox()});
 profile();
}
async function admin(tab){
 let [ar,br,mr]=await Promise.all([db.from('business_applications').select('id,user_id,business_name,category_id,contact_name,email,phone,province,district,status,admin_note,created_at,categories(name)').order('created_at',{ascending:false}),db.from('businesses').select('id,name,slug,status,category_id,categories(name)').order('created_at',{ascending:false}),db.from('business_messages').select('*,businesses(name,slug)').order('created_at',{ascending:false})]);
 if(ar.error)throw ar.error;if(br.error)throw br.error;if(mr.error)throw mr.error;let apps=ar.data,biz=br.data,messages=mr.data,pending=apps.filter(x=>x.status==='pending').length;
 let html='<div class="card"><h2>GeziTR Genel Yönetim</h2><p class="muted">İşletme başvuruları · '+esc(user.email)+'</p><div class="grid"><div class="card"><b>'+apps.length+'</b><p class="muted">Başvuru</p></div><div class="card"><b>'+pending+'</b><p class="muted">Bekleyen</p></div><div class="card"><b>'+biz.length+'</b><p class="muted">İşletme</p></div><div class="card"><b>'+biz.filter(x=>x.status==='published').length+'</b><p class="muted">Yayında</p></div></div><div class="tabs"><button data-tab="applications" aria-pressed="'+(tab==='applications')+'">Başvurular</button><button data-tab="businesses" aria-pressed="'+(tab==='businesses')+'">İşletmeler</button><button data-tab="messages" aria-pressed="'+(tab==='messages')+'">Mesajlar ('+messages.filter(x=>x.status==='new').length+')</button></div>';
 if(tab==='messages')html+=messages.length?messages.map(x=>'<div class="row"><div><b>'+esc(x.businesses&&x.businesses.name)+' · '+esc(x.subject)+'</b><p class="muted">'+esc(x.sender_name)+' · '+esc(x.sender_email)+'<br>'+esc(new Date(x.created_at).toLocaleString('tr-TR'))+'</p><p>'+esc(x.message)+'</p><span class="tag">'+esc(x.status)+'</span>'+(x.business_reply?'<p class="muted">Yanıt: '+esc(x.business_reply)+'</p>':'')+'</div><div class="actions"><button data-admin-read="'+x.id+'">Okundu</button><button data-admin-reply="'+x.id+'">Yanıtla</button></div></div>').join(''):'<p class="muted">Mesaj bulunmuyor.</p>'; else if(tab==='applications')html+=apps.length?apps.map(x=>'<div class="row"><div><b>'+esc(x.business_name)+'</b><p class="muted">'+esc(x.categories&&x.categories.name)+' · '+esc(x.province)+' / '+esc(x.district)+'<br>'+esc(x.contact_name)+' · '+esc(x.email)+' · '+esc(x.phone)+'</p><span class="tag '+(x.status==='approved'?'ok':'wait')+'">'+esc(x.status)+'</span></div><div class="actions">'+(x.status==='pending'?'<button class="primary" data-approve="'+x.id+'">Onayla</button><button class="danger" data-reject="'+x.id+'">Reddet</button>':'')+'</div></div>').join(''):'<p class="muted">Başvuru bulunmuyor.</p>';
 else html+=biz.length?biz.map(x=>'<div class="row"><div><b>'+esc(x.name)+'</b><p class="muted">'+esc(x.categories&&x.categories.name)+' · /'+esc(x.slug)+' · '+esc(x.status)+'</p></div><div class="actions"><button data-edit="'+x.id+'">Düzenle</button>'+(x.status==='published'?'<button class="danger" data-status="'+x.id+'" data-value="inactive">Pasif yap</button>':'<button class="primary" data-status="'+x.id+'" data-value="published">Yayına al</button>')+'</div></div>').join(''):'<p class="muted">İşletme yok.</p>';
 html+='<div class="actions"><button id="gtLogout">Çıkış yap</button></div></div>';show(html);
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>admin(b.dataset.tab));
 root.querySelector('#gtLogout').onclick=logout;
 root.querySelectorAll('[data-admin-read]').forEach(b=>b.onclick=async()=>{let r=await db.from('business_messages').update({status:'read'}).eq('id',b.dataset.adminRead);if(r.error){feedback(r.error.message);return}await admin('messages')});
 root.querySelectorAll('[data-admin-reply]').forEach(b=>b.onclick=async()=>{let reply=prompt('GeziTR yanıtı:');if(reply===null||!reply.trim())return;let r=await db.from('business_messages').update({business_reply:reply.trim(),status:'replied',replied_at:new Date().toISOString()}).eq('id',b.dataset.adminReply);if(r.error){feedback(r.error.message);return}await admin('messages')});
 root.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>approve(b.dataset.approve));
 root.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>reject(b.dataset.reject));
 root.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>status(b.dataset.status,b.dataset.value));
 root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));
}
function slug(s){return String(s||'isletme').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'isletme'}
async function approve(id){
 if(!confirm('Başvuru onaylansın ve işletme hesabı oluşturulsun mu?'))return;
 try{let q=await db.from('business_applications').select('*').eq('id',id).single();if(q.error)throw q.error;let a=q.data;
 let b=await db.from('businesses').insert({category_id:a.category_id,name:a.business_name,slug:slug(a.business_name)+'-'+id.slice(0,6),phone:a.phone,email:a.email,status:'pending'}).select('id').single();if(b.error)throw b.error;
 let m=await db.from('business_members').insert({business_id:b.data.id,user_id:a.user_id});if(m.error)throw m.error;
 if(Number(a.category_id)===1){let h=await db.from('hotel_content').insert({business_id:b.data.id,phone:a.phone,email:a.email});if(h.error)throw h.error}
 let u=await db.from('business_applications').update({status:'approved',reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',id);if(u.error)throw u.error;
 await admin('applications');feedback('Başvuru onaylandı. İşletme kaydı ve kullanıcı yetkisi oluşturuldu; yayın için ayrıca onay gerekir.',true);
 }catch(e){feedback(e.message||'Onay işlemi başarısız.')}
}
async function reject(id){let n=prompt('Başvuru notu (isteğe bağlı):')||'';let r=await db.from('business_applications').update({status:'rejected',admin_note:n,reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq('id',id);if(r.error){feedback(r.error.message);return}await admin('applications');feedback('Başvuru reddedildi.',true)}
async function status(id,s){let r=await db.from('businesses').update({status:s}).eq('id',id);if(r.error){feedback(r.error.message);return}await admin('businesses');feedback('İşletme durumu güncellendi.',true)}
async function edit(id){let q=await db.from('businesses').select('id,name,slug,email,phone,status,tourism_certificate').eq('id',id).single();if(q.error){feedback(q.error.message);return}let b=q.data;
 show('<div class="card"><h2>İşletme düzenle</h2><form id="gtEdit"><label>İşletme adı</label><input name="name" value="'+esc(b.name)+'" required><label>Adres kısa adı</label><input name="slug" value="'+esc(b.slug)+'" required><label>E-posta</label><input name="email" type="email" value="'+esc(b.email||'')+'"><label>Telefon</label><input name="phone" value="'+esc(b.phone||'')+'"><label>Turizm işletme belgesi (otel)</label><input name="tourism_certificate" value="'+esc(b.tourism_certificate||'')+'"><label>Durum</label><select name="status"><option value="pending">Yayın bekliyor</option><option value="published">Aktif / Yayında</option><option value="inactive">Pasif</option></select><div class="actions"><button class="primary">Kaydet</button><button type="button" id="gtBack">Geri</button></div></form></div>');
 root.querySelector('[name=status]').value=b.status;root.querySelector('#gtBack').onclick=()=>admin('businesses');
 root.querySelector('#gtEdit').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.currentTarget),r=await db.from('businesses').update({name:String(f.get('name')).trim(),slug:slug(f.get('slug')),email:String(f.get('email')).trim()||null,phone:String(f.get('phone')).trim()||null,tourism_certificate:String(f.get('tourism_certificate')).trim()||null,status:f.get('status')}).eq('id',id);if(r.error){feedback(r.error.message);return}await admin('businesses');feedback('İşletme kaydedildi.',true)};
}
async function logout(){await db.auth.signOut();user=null;auth('login')}
function addNav(){let nav=document.getElementById('portalNav');if(!nav||nav.querySelector('#gtBizNav'))return;let b=document.createElement('button');b.id='gtBizNav';b.innerHTML='<span class="navglyph">▣</span>İşletme';b.onclick=open;nav.append(b)}
window.gezitrSendBusinessMessage=async function(payload){await connect();let required=['business_id','sender_name','sender_email','message'];for(let k of required)if(!payload||!String(payload[k]||'').trim())throw Error('Eksik mesaj bilgisi: '+k);let r=await db.from('business_messages').insert({business_id:payload.business_id,sender_name:payload.sender_name,sender_email:payload.sender_email,sender_phone:payload.sender_phone||'',subject:payload.subject||'GeziTR iletişim mesajı',message:payload.message,status:'new'});if(r.error)throw r.error;return true};
addNav();window.addEventListener('load',addNav);setTimeout(addNav,1000);window.gtBusinessPortal={open:open,close:close};
})();