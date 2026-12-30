"use strict";
/* ===== Photo attachments for log entries =====
   Photos are shrunk on the phone (longest side 1600 px, JPEG) and kept in IndexedDB "wlPhotos",
   never in localStorage. An entry only holds the photo ids in e.photos. Backup files carry the photos
   as data URLs so a restore on another phone brings them back. */
(function(){
const DB="wlPhotos",ST="p",MAX=6,ID=/^ph-[a-z0-9-]{4,40}$/;
let dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise((ok,no)=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(ST))r.result.createObjectStore(ST)};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});return dbp}
function tx(mode,fn){return db().then(d=>new Promise((ok,no)=>{const t=d.transaction(ST,mode),s=t.objectStore(ST);let out;try{out=fn(s)}catch(e){no(e);return}t.oncomplete=()=>ok(out&&"result"in out?out.result:out);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)}))}
const put=(id,blob)=>tx("readwrite",s=>{s.put(blob,id)});
const get=id=>tx("readonly",s=>s.get(id));
const del=ids=>{ids=(ids||[]).filter(x=>ID.test(x));return ids.length?tx("readwrite",s=>{ids.forEach(i=>s.delete(i))}).catch(()=>{}):Promise.resolve()};
const clear=()=>tx("readwrite",s=>{s.clear()}).catch(()=>{});
const newId=()=>"ph-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7);
const T=s=>window.I18N?I18N.tr(s):s;
const say=s=>{if(typeof toast==="function")toast(s)};

/* shrink a picked/taken picture */
function shrink(file){return new Promise((ok,no)=>{
  const url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{try{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);URL.revokeObjectURL(url);
    c.toBlob(b=>b?ok(b):no(new Error("encode")),"image/jpeg",0.78)}catch(e){URL.revokeObjectURL(url);no(e)}};
  im.onerror=()=>{URL.revokeObjectURL(url);no(new Error("decode"))};im.src=url})}
const toData=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const fromData=d=>{const m=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(d||"");if(!m)return null;const bin=atob(m[2]),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m[1]})};

/* ---------- form: attach / remove ---------- */
let cur=[],removed=[],keep=[];  // cur: [{id,url,isNew}]; keep: ids of the entry whose picture could not be read (yet): never dropped
const box=()=>document.getElementById("fPhotos");
function draw(){
  const b=box();if(!b)return;
  const th=b.querySelector(".ph-thumbs");
  th.innerHTML=cur.map((p,i)=>`<div class="ph-t"><img src="${p.url}" alt="" data-i="${i}"><button type="button" class="ph-x" data-i="${i}" aria-label="${T("شيل الصورة")}">×</button></div>`).join("");
  th.querySelectorAll(".ph-x").forEach(x=>x.onclick=()=>{const p=cur.splice(+x.dataset.i,1)[0];if(p){URL.revokeObjectURL(p.url);if(p.isNew)del([p.id]);else removed.push(p.id)}draw()});
  th.querySelectorAll("img").forEach(x=>x.onclick=()=>view(cur.map(p=>p.id),+x.dataset.i));
  b.querySelector(".ph-n").textContent=cur.length?cur.length+" / "+MAX:"";
  b.querySelectorAll(".ph-add").forEach(x=>x.disabled=cur.length>=MAX);
}
async function addFiles(files){
  files=[...(files||[])].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|heic|heif|webp)$/i.test(f.name||""));
  if(!files.length)return;
  if(cur.length+files.length>MAX){say("أقصى حاجة 6 صور للشغلانة");files=files.slice(0,MAX-cur.length)}
  for(const f of files){
    try{const blob=await shrink(f),id=newId();await put(id,blob);cur.push({id,url:URL.createObjectURL(blob),isNew:true});draw()}
    catch(e){say("الصورة دي مش مقروءة. جرب صورة تانية")}
  }
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
}
function formInit(){
  const b=box();if(!b||b.dataset.ready)return;b.dataset.ready="1";
  b.innerHTML=`<label><span>صور (اختياري)</span> <span class="ph-n muted"></span></label>
  <div class="row2"><button type="button" class="btn ghost ph-add" data-k="cam"><span aria-hidden="true">📷</span> <span>صوّر</span></button><button type="button" class="btn ghost ph-add" data-k="gal"><span aria-hidden="true">🖼️</span> <span>من المعرض</span></button></div>
  <input type="file" accept="image/*" capture="environment" class="ph-in" data-k="cam" hidden><input type="file" accept="image/*" multiple class="ph-in" data-k="gal" hidden>
  <div class="ph-thumbs"></div>`;
  b.querySelectorAll(".ph-add").forEach(x=>x.onclick=()=>b.querySelector('.ph-in[data-k="'+x.dataset.k+'"]').click());
  b.querySelectorAll(".ph-in").forEach(x=>x.onchange=()=>{const f=x.files;addFiles(f).finally(()=>{x.value=""})});
}
function formLoad(ids){
  formInit();
  if(ids===undefined){cur=cur.filter(p=>p.isNew||(URL.revokeObjectURL(p.url),false));removed=[];keep=[];draw();return}  // a new entry: keep what was just attached, not the photos of an entry that was open for editing
  formReset(true);
  ids=(ids||[]).filter(x=>ID.test(x));const want=keep=ids.slice();
  Promise.all(ids.map(id=>get(id).then(bl=>bl?{id,url:URL.createObjectURL(bl),isNew:false}:null).catch(()=>null))).then(a=>{if(keep!==want)return;cur=a.filter(Boolean).concat(cur);keep=ids.filter((id,i)=>!a[i]);draw()});
  draw();
}
/* on save: the ids to keep; photos removed in the form are deleted now */
const formIds=()=>[...new Set(keep.concat(cur.map(p=>p.id)))];
function formCommit(){const ids=formIds();keep=[];del(removed);cur.forEach(p=>URL.revokeObjectURL(p.url));cur=[];removed=[];draw();return ids}
/* on cancel: photos added in this form are thrown away */
function formReset(drop=true){if(drop)del(cur.filter(p=>p.isNew).map(p=>p.id));cur.forEach(p=>URL.revokeObjectURL(p.url));cur=[];removed=[];keep=[];draw()}

/* ---------- detail + full-screen viewer ---------- */
function detail(e){
  const el=document.getElementById("dPhotos");if(!el)return;el.innerHTML="";
  const ids=(e&&e.photos||[]).filter(x=>ID.test(x));if(!ids.length)return;
  el.innerHTML=`<div class="dPh-h">الصور</div><div class="ph-thumbs"></div>`;const th=el.querySelector(".ph-thumbs");
  ids.forEach((id,i)=>get(id).then(bl=>{if(!bl)return;const d=document.createElement("div");d.className="ph-t";const im=document.createElement("img");im.src=URL.createObjectURL(bl);im.alt="";im.onclick=()=>view(ids,i);d.appendChild(im);th.appendChild(d)}).catch(()=>{}));
}
let vIds=[],vI=0,vUrl=null;
function view(ids,i){vIds=ids;vI=i;show()}
async function show(){
  const m=document.getElementById("phView");if(!m)return;
  const bl=await get(vIds[vI]).catch(()=>null);if(!bl){say("الصورة مش موجودة على الموبايل ده");return}
  if(vUrl)URL.revokeObjectURL(vUrl);vUrl=URL.createObjectURL(bl);
  m.querySelector("img").src=vUrl;m.querySelector(".ph-c").textContent=(vI+1)+" / "+vIds.length;
  m.querySelectorAll(".ph-nav").forEach(b=>b.style.visibility=vIds.length>1?"visible":"hidden");
  m.classList.add("show");
}
function viewerInit(){
  const m=document.getElementById("phView");if(!m)return;
  m.querySelector(".ph-close").onclick=()=>{m.classList.remove("show");if(vUrl){URL.revokeObjectURL(vUrl);vUrl=null}};
  m.querySelector(".ph-prev").onclick=()=>{vI=(vI-1+vIds.length)%vIds.length;show()};
  m.querySelector(".ph-next").onclick=()=>{vI=(vI+1)%vIds.length;show()};
  m.querySelector(".ph-share").onclick=async()=>{const bl=await get(vIds[vI]).catch(()=>null);if(!bl)return;const name=vIds[vI]+".jpg";
    if(typeof shareBlob==="function")await shareBlob(bl,name,T("صورة"));else{const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=name;a.click()}};
}

/* ---------- backup / restore ---------- */
async function backup(entries){
  const ids=[...new Set((entries||[]).flatMap(e=>(e.photos||[]).filter(x=>ID.test(x))))],out={};
  for(const id of ids){const bl=await get(id).catch(()=>null);if(bl)out[id]=await toData(bl)}
  return out;
}
async function restore(photos){
  let n=0;if(!photos||typeof photos!=="object")return n;
  for(const id of Object.keys(photos).slice(0,2000)){if(!ID.test(id))continue;const d=photos[id];if(typeof d!=="string"||d.length>4e6)continue;const bl=fromData(d);if(!bl)continue;
    const have=await get(id).catch(()=>null);if(!have){await put(id,bl).catch(()=>{});n++}}
  return n;
}
const clean=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&ID.test(x)).slice(0,MAX):[];
/* a picture handed over as a data URL (CILT abnormality photo) -> stored like any other photo, returns its id */
async function addData(d){if(typeof d!=="string"||d.length>4e6)return null;const bl=fromData(d);if(!bl)return null;const id=newId();try{await put(id,bl);return id}catch(e){return null}}
const urls={};
function url(id){if(!ID.test(id||""))return Promise.resolve("");if(urls[id])return Promise.resolve(urls[id]);return get(id).then(bl=>bl?(urls[id]=URL.createObjectURL(bl)):"").catch(()=>"")}

window.WLP={formInit,formLoad,formIds,formCommit,formReset,detail,del,clear,backup,restore,clean,addData,url,view,MAX};
document.addEventListener("DOMContentLoaded",()=>{formInit();viewerInit()});
if(document.readyState!=="loading"){formInit();viewerInit()}
})();
