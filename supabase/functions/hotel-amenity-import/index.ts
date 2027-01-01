import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
const cors={"Access-Control-Allow-Origin":"https://gezitr.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const response=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const allowed=(u:URL)=>u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&
  /^(?:[a-z0-9-]+\.)*(?:booking\.com|hotels\.com|expedia\.com)$/.test(u.hostname)&&
  (/\/hotel\//i.test(u.pathname)||/\/ho\d+/i.test(u.pathname)||/\/[^/]*hotel[^/]*\.h\d+\.Hotel-Information/i.test(u.pathname));
const entity=(s:string)=>s.replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/gi,m=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&apos;":"'","&nbsp;":" ","&#39;":"'"}[m.toLowerCase()]||m));
function textOf(s:string){return entity(s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim()}
function extract(html:string){
 const result=new Set<string>();
 const add=(s:unknown)=>{if(typeof s==="string"){const t=textOf(s);if(t.length>1&&t.length<=120)result.add(t)}};
 function visit(x:unknown,depth=0){if(depth>25||!x||typeof x!=="object")return;if(Array.isArray(x)){for(const v of x)visit(v,depth+1);return}
  const obj=x as Record<string,unknown>;
  if(obj.amenityFeature){for(const a of Array.isArray(obj.amenityFeature)?obj.amenityFeature:[obj.amenityFeature]){if(a&&typeof a==="object"){const f=a as Record<string,unknown>;if(f.value===true||f.value===1||String(f.value).toLowerCase()==="true"||String(f.value).toLowerCase()==="yes")add(f.name)}}}
  for(const v of Object.values(obj))visit(v,depth+1)
 }
 for(const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{visit(JSON.parse(m[1]))}catch{/* not structured JSON */}}
 // Only list elements inside distinctly identified hotel facility containers.
 for(const m of html.matchAll(/<(div|section|ul)\b[^>]*(?:data-testid|data-stid|id)\s*=\s*["'](?:property-most-popular-facilities-wrapper|property-facilities|amenities-section|hotel-amenities|property-amenities)["'][^>]*>/gi)){
  const start=m.index!+m[0].length, tag=m[1], tags=new RegExp("<(/?)"+tag+"\\b[^>]*>","gi");tags.lastIndex=start;let level=1,end=start;
  for(let t=tags.exec(html);t;t=tags.exec(html)){level+=t[1]?-1:1;if(!level){end=t.index;break}if(t.index-start>150000)break}
  if(end>start)for(const item of html.slice(start,end).matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi))add(item[1]);
 }
 return [...result].slice(0,100);
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return response({error:"Yalnızca POST."},405);
 try{
  const token=req.headers.get("Authorization");if(!token?.startsWith("Bearer "))return response({error:"Yönetici girişi gerekli."},401);
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:token}},auth:{persistSession:false}});
  const {data:{user},error}=await db.auth.getUser();if(error||!user)return response({error:"Yönetici girişi gerekli."},401);
  const admin=await db.rpc("is_admin");if(admin.error||admin.data!==true)return response({error:"Yalnızca GeziTR yöneticileri aktarabilir."},403);
  const raw=await req.text();if(raw.length>4000)return response({error:"Bağlantı çok uzun."},400);
  let u:URL;try{u=new URL(JSON.parse(raw).url)}catch{return response({error:"Geçerli bir HTTPS otel sayfası girin."},400)}
  if(!allowed(u))return response({error:"Otomatik bağlantı aktarımı Booking.com, Hotels.com ve Expedia otel sayfalarını destekler. Diğer sitelerde olanakları kopyalayıp yapıştırın."},400);
  u.search="";u.hash="";
  const signal=AbortSignal.timeout(12000);
  let res:Response|undefined;
  for(let i=0;i<4;i++){
   if(!allowed(u))return response({error:"Kaynak başka bir adrese yönlendirdi. Olanakları kopyalayıp yapıştırın."},422);
   res=await fetch(u,{redirect:"manual",signal,headers:{Accept:"text/html","Accept-Language":"tr,en;q=0.8","User-Agent":"GeziTR-AmenityImport/1.0"}});
   if([301,302,303,307,308].includes(res.status)){const next=res.headers.get("location");await res.body?.cancel();if(!next)return response({error:"Kaynak yönlendirme hatası."},422);u=new URL(next,u);u.search="";u.hash="";continue}break
  }
  if(!res?.ok||!res.headers.get("content-type")?.includes("text/html"))return response({error:"Kaynak sayfa otomatik okumaya izin vermedi. Sayfadaki olanakları kopyalayıp yapıştırın."},422);
  const reader=res.body?.getReader();if(!reader)return response({error:"Kaynak boş."},422);
  const decoder=new TextDecoder();let html="",size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4_000_000)return response({error:"Kaynak sayfa fazla büyük; olanakları kopyalayın."},422);html+=decoder.decode(value,{stream:true})}html+=decoder.decode()}finally{await reader.cancel().catch(()=>{})}
  const items=extract(html);return response({items,source_url:u.href,message:items.length?"Kaynakta bulunan olanaklar. Yayından önce kontrol edin.":"Sayfada okunabilir olanak listesi bulunamadı. Olanakları kopyalayıp yapıştırın."});
 }catch{return response({error:"Kaynak şu anda okunamadı. Sayfayı açıp olanakları kopyalayıp yapıştırabilirsiniz."},422)}
});
