/* Study Hub offline mode. Serves only files the user chose to download; everything else goes to the network untouched. */
const C="studyhub-offline";let blobs={};
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("message",e=>{if(e.data==="yenile")blobs={}});
const keyOf=u=>{const x=new URL(u);x.search="";x.hash="";if(x.pathname.endsWith("/"))x.pathname+="index.html";return x.href};
async function hit(k){if(!await caches.has(C))return null;return(await caches.open(C)).match(k)}
async function part(req,k,r){
 const g=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range")||"");
 const h={"content-type":r.headers.get("content-type")||"application/octet-stream","accept-ranges":"bytes","access-control-allow-origin":"*"};
 if(!g){const n=r.headers.get("x-len");if(n)h["content-length"]=n;return new Response(r.body,{status:200,headers:h})}
 const b=blobs[k]||(blobs[k]=await r.blob()),n=b.size;let a=g[1]===""?Math.max(0,n-+g[2]):+g[1],z=g[1]===""||g[2]===""?n-1:Math.min(+g[2],n-1);
 if(a>z)return new Response(null,{status:416,headers:{"content-range":"bytes */"+n}});
 h["content-range"]="bytes "+a+"-"+z+"/"+n;h["content-length"]=String(z-a+1);return new Response(b.slice(a,z+1),{status:206,headers:h})}
async function answer(req,k,page){const r=await hit(k);if(!r)return fetch(req);
 if(!page)return part(req,k,r);
 /* pages: newest version from the network, the downloaded copy if there is no answer in 4 seconds */
 let t;const slow=new Promise(ok=>{t=setTimeout(()=>ok(null),4000)}),net=fetch(req).then(x=>x.ok?x:null).catch(()=>null);
 const x=await Promise.race([net,slow]);clearTimeout(t);return x||part(req,k,r)}
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET"||!/^https?:/.test(q.url))return;
 const u=new URL(q.url);if(u.searchParams.has("indir"))return;const own=u.origin===self.location.origin;if(!own&&!u.pathname.endsWith(".pdf"))return;
 if(/\/(version|cevrimdisi)\.json$/.test(u.pathname)||u.pathname.endsWith("/sw.js"))return;
 const k=keyOf(q.url);e.respondWith(answer(q,k,/\.html$/.test(new URL(k).pathname)))});
