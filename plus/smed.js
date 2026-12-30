(function(){
"use strict";
/* ===== SMED (Single-Minute Exchange of Die) study =====
   Method (Shingo; Lean practice): changeover time = last good unit of the old run at full speed
   -> first good unit of the new run at full speed. Time every element, classify internal
   (machine stopped) / external (machine running) / waste, convert internal to external,
   streamline what remains (quick fixings, no adjustments, parallel work), standardize, then
   verify with timed changeovers. GMP note: line clearance, cleaning and QA release usually stay
   internal; SOP changes go through change control. */
const FR=()=>!!(window.I18N&&I18N.isFR());
let SHEET=false; /* the SMED sheet, charts and Excel follow the app language */
window.SMED_AR={"1 Observe": "1 لاحظ", "2 Identify": "2 حدّد", "3 Convert": "3 حوّل", "4 Optimize": "4 حسّن", "5 Standardize (after)": "5 ثبّت (بعد)", "4 screws are screwed manually": "ربط 4 مسامير باليد", "4 screws are unscrewed with manual screwdrivers / Wheels are removed": "فك 4 مسامير بمفك يدوي / فك الكاوتش", "4 wheels changed in parallel (wheel guns)": "تغيير 4 كاوتشات بالتوازي (مسدسات ربط)", "Accelerates until it moves on the track at the racing speed again": "يسرّع لحد ما يرجع للسرعة على الحلبة", "Adjustments / trials (min)": "ضبط وتجارب (دقيقة)", "After (total)": "بعد (الإجمالي)", "After / target": "بعد / المستهدف", "After = timed changeover after improvements.": "بعد = تغيير اتقاس بعد التحسينات.", "After column is a target estimate from the chosen actions; time a real changeover to confirm.": "عمود بعد تقدير مستهدف من الإجراءات المختارة؛ قيس تغيير حقيقي عشان تتأكد.", "After: elements": "بعد: الخطوات", "Before (total)": "قبل (الإجمالي)", "Before: elements": "قبل: الخطوات", "Capacity value per year (EGP)": "قيمة الطاقة في السنة (جنيه)", "Car lifted by quick jacks": "رفع العربية بجاك سريع", "Car lowered": "إنزال العربية", "Change control (GMP)": "Change control (GMP)", "Changeover = last good unit at full speed → first good unit at full speed.": "تغيير المنتج = من آخر عبوة سليمة بالسرعة الكاملة ← لأول عبوة سليمة بالسرعة الكاملة.", "Changeover kit / cart": "شنطة / عربية التغيير", "Changeover type": "نوع التغيير", "Changeovers per month": "عدد التغييرات في الشهر", "Changeovers sampled": "عدد التغييرات اللي اتقاست", "Convert": "تحويل", "Cost of one hour of stop (EGP)": "تكلفة ساعة الوقف (جنيه)", "Crew practises the stop before each race": "الفريق بيتمرن على الوقفة قبل كل سباق", "Definition": "التعريف", "Due (standard)": "ميعاد القفل (المعيار)", "Duration": "المدة", "Duration (min)": "المدة (دقيقة)", "Element": "الخطوة", "Elements": "الخطوات", "Eliminate": "إلغاء", "Entering the pit lane and positioning by technician": "دخول البيت لين والوقوف بتوجيه الفني", "Every stop timed; review after the race": "كل وقفة بتتقاس؛ ومراجعة بعد السباق", "External work (min)": "شغل خارجي (دقيقة)", "Follow-up": "المتابعة", "Formula 1 car": "عربية فورمولا 1", "Formula 1 pit stop: wheel change (SMED practice session)": "Pit stop فورمولا 1: تغيير الكاوتش (تمرين SMED)", "From → To": "من ← إلى", "Hard tyres": "كاوتش هارد", "Historical median from OEE (min)": "الوسيط التاريخي من الـOEE (دقيقة)", "Hours freed per year": "ساعات اتوفرت في السنة", "IDENTIFY": "حدّد", "Improvement idea": "فكرة التحسين", "Improvement ideas": "أفكار التحسين", "Internal (INT) or External (EXT) or Waste (WST)": "داخلي (INT) أو خارجي (EXT) أو هدر (WST)", "Internal work (min)": "شغل داخلي (دقيقة)", "Last good unit at full speed → first good unit at full speed": "آخر عبوة سليمة بالسرعة الكاملة ← أول عبوة سليمة بالسرعة الكاملة", "Launch to racing speed": "الانطلاق لسرعة السباق", "Machine stop (min)": "وقف الماكينة (دقيقة)", "Marked stop box and a lollipop man guide the driver": "مكان وقوف متعلّم وفرد بإشارة بيوجّه السواق", "Mechanic looks for the right tool in the box": "الميكانيكي بيدور على العدة الصح في الصندوق", "Mechanic looks for the toolbox": "الميكانيكي بيدور على صندوق العدة", "Medium tyres": "كاوتش ميديام", "Metric": "المؤشر", "New SOP / checklist": "SOP / checklist جديدة", "New time": "الوقت الجديد", "New time (min)": "الوقت الجديد (دقيقة)", "New time proposition": "الوقت الجديد المقترح", "New wheels mounted": "تركيب الكاوتش الجديد", "New wheels pre-warmed and waiting at each corner": "الكاوتش الجديد متسخّن ومستني عند كل ركن", "Note": "ملاحظة", "OPTIMIZE": "حسّن", "One dedicated wheel gun per wheel (shadow board)": "مسدس ربط مخصوص لكل كاوتش (shadow board)", "Op": "فرد", "Opened": "اتفتح", "Operator": "الفرد", "Optimize": "تحسين", "Parallel": "بالتوازي", "Pit crew": "فريق البيت", "Pit stop choreography: one crew per wheel, fixed positions": "تنظيم الوقفة: فريق لكل كاوتش، وأماكن ثابتة", "Pit-lane launch on the release light, speed limiter": "الانطلاق من البيت لين على لمبة الإذن، مع محدد السرعة", "Positioning in the marked box": "الوقوف في المكان المتعلّم", "Pressures set in the tyre blankets before the stop": "ضبط الضغط في بطانيات التسخين قبل الوقفة", "Quick changeover study": "دراسة تغيير سريع", "Quick-lift front and rear jacks": "جاك أمامي وخلفي سريع", "Quick-release jacks": "جاك بفك سريع", "Ramp-up (min)": "الوصول للسرعة (دقيقة)", "Reduction": "التخفيض", "Run": "القياس", "SMED practice session": "تمرين SMED", "SMED study": "دراسة SMED", "SMED summary": "ملخص SMED", "STANDARDIZE": "ثبّت", "STEPS Description": "وصف الخطوات", "Series changeover time (inside the stop in the middle, prepared outside on both sides; man-minutes)": "وقت التغيير عبر الخطوات (اللي جوه الوقف في النص، واللي بيتجهز بره على الجانبين؛ دقايق-فرد)", "Single centre nut and a pneumatic wheel gun; one crew per wheel": "صامولة واحدة في النص ومسدس هوا؛ فريق لكل كاوتش", "Start (min)": "البداية (دقيقة)", "Start time": "البداية", "Start-up rejects (units)": "رفض بداية التشغيل (عبوة)", "TOTAL": "الإجمالي", "TRANSFER": "انقل", "Target": "المستهدف", "Target (estimate)": "المستهدف (تقدير)", "Team": "الفريق", "The car is lowered down manually": "إنزال العربية باليد", "The car is raised manually": "رفع العربية باليد", "The driver gets back in the car": "السواق بيركب تاني", "The driver gets out of the car": "السواق بينزل من العربية", "The driver stays in the car": "السواق يفضل في العربية", "The tire pressure is tested": "قياس ضغط الكاوتش", "Time (seconds)": "الوقت (ثانية)", "Title": "العنوان", "Tools and wheel guns staged at the box before the car arrives": "العدة ومسدسات الربط جاهزة في المكان قبل ما العربية توصل", "Total changeover (min)": "إجمالي التغيير (دقيقة)", "Training": "التدريب", "Training example from the Servier SMED practice session. Times are illustrative.": "مثال تدريبي من تمرين SMED في Servier. الأوقات للتوضيح.", "Type": "النوع", "Waste": "الهدر", "Waste work (min)": "هدر (دقيقة)", "Wheel gun on the single centre nut, crews in parallel": "مسدس الربط على الصامولة الواحدة، والفرق بالتوازي", "Wheel guns, jacks and 4 pre-warmed wheels staged at the box before the car arrives": "مسدسات الربط والجاكات و4 كاوتشات متسخّنة جاهزين في المكان قبل ما العربية توصل", "Work done while running (share)": "الشغل اللي بيتعمل والماكينة شغالة (النسبة)", "all tasks": "كل المهام", "changeovers/month": "تغيير/شهر", "enter changeovers/month": "اكتب عدد التغييرات/شهر", "external activities": "المهام الخارجية", "historical median": "الوسيط التاريخي", "internal and external tasks": "المهام الداخلية والخارجية", "internal tasks and external tasks": "المهام الداخلية ثم الخارجية", "line-stop cost × hours freed": "تكلفة وقف الخط × الساعات اللي اتوفرت", "min": "د", "ramp-up": "الوصول للسرعة", "sec": "ث", "stop": "وقف", "Summary": "الملخص", "Before": "قبل", "After": "بعد", "Machine": "الماكينة"};
const G=en=>{if(!isEN())return (window.SMED_AR||{})[en]||en;const l=window.I18N&&I18N.lang?I18N.lang():"en";return l==="en"||!I18N.to?en:I18N.to(l,en)};
const L=(ar,en,fr)=>isEN()?(FR()?(fr||en):(window.I18N&&I18N.isDict())?I18N.fr(en):en):ar;
const COL={I:"#5B63B7",E:"#2A9FBF",W:"#F55B41"}; /* validated categorical palette (light surface) */
const TYP={I:["INT داخلي (الماكينة واقفة)","INT Internal (machine stopped)","INT Interne (machine arrêtée)"],E:["EXT خارجي (الماكينة شغالة)","EXT External (machine running)","EXT Externe (machine en marche)"],W:["WST هدر (يتشال)","WST Waste (remove it)","WST Gaspillage (à supprimer)"]};
const CODE={I:"INT",E:"EXT",W:"WST"};
const WST={"":["—","—","—"],search:["تدوير على حاجة","Searching","Recherche"],wait:["انتظار","Waiting","Attente"],walk:["مشي ونقل","Walking / transport","Déplacement / transport"],adj:["ضبط وتجارب","Adjustments / trials","Réglages / essais"],rework:["إعادة شغل / عيوب","Rework / defects","Retouches / défauts"],motion:["حركة زيادة","Extra motion","Mouvements inutiles"],docs:["ورق مكرر","Duplicate paperwork","Papiers en double"]};
/* Servier SMED steps: 3 convert (transfer) -> a ; 4 optimize -> p */
const ACT={in:["يفضل وقت الوقف","Stays inside the stop","Reste pendant l'arrêt"],ext:["يتجهز والماكينة شغالة (EXT)","Prepare while running (EXT)","Préparer en marche (EXT)"],elim:["يتلغى (هدر)","Eliminate (waste)","Supprimer (gaspillage)"]};
const OPT={simp:["أسرع / أبسط","Faster / simpler","Plus rapide / plus simple"],par:["بالتوازي (فرد تاني)","In parallel (second person)","En parallèle (deuxième personne)"]};
const COT={fmt:["تغيير فورمات","Format change","Changement de format"],prod:["تغيير منتج (نفس الفورمات)","Product change (same format)","Changement de produit (même format)"],clean:["تنظيف كامل","Full cleaning","Nettoyage complet"],batch:["تغيير باتش","Batch change","Changement de lot"]};
/* pharma packaging presets: [ar, en, fr, default observed type, waste] */
const PRE=[
 ["تخليص الخط","Line clearance","Vide de ligne","I",""],
 ["توثيق الباتش (BMR)","Batch documentation (BMR)","Documentation du lot (BMR)","I",""],
 ["مطابقة مواد التغليف المطبوعة","Printed material reconciliation","Réconciliation des articles imprimés","I",""],
 ["فك أجزاء الفورمات","Remove format parts","Démonter les pièces de format","I",""],
 ["تنظيف","Cleaning","Nettoyage","I",""],
 ["جيب أجزاء الفورمات الجديدة","Fetch new format parts","Chercher les nouvelles pièces","E","walk"],
 ["جهّز ورق الباتش الجديد","Prepare next batch documents","Préparer les documents du lot suivant","E",""],
 ["اغسل أجزاء الفورمات بره الخط","Clean change parts off-line","Nettoyer les pièces hors ligne","E",""],
 ["تركيب الفورمات","Install format parts","Monter les pièces de format","I",""],
 ["تغيير الفويل / PVC","Change foil / PVC","Changer feuille / PVC","I",""],
 ["تحميل الكرتون والنشرات","Load cartons / leaflets","Charger étuis / notices","I",""],
 ["ضبط الطباعة والكود","Set printer / coding","Régler impression / codage","I",""],
 ["ضبط الكاميرا","Camera / vision setup","Réglage caméra / vision","I","adj"],
 ["ضبط وتجربة","Adjust / trial run","Réglage / essai","W","adj"],
 ["تدوير على عدة","Searching for tools","Recherche d'outils","W","search"],
 ["انتظار (QA / مواد / أفراد)","Waiting (QA / material / people)","Attente (QA / matière / personnes)","W","wait"],
 ["فحص أول عبوة وإفراج QA","First-off checks and QA release","Contrôles premier produit et libération QA","I",""]];
const S3=x=>L(x[0],x[1],x[2]);
const run0=()=>({t0:0,fg:0,fs:0,cur:{},els:[]});
function blank(){return{from:"",to:"",cotype:"",lanes:"1",freq:"",costh:"",target:"",team:"",nobs:"",basemed:"",scrapB:"",scrapA:"",runs:{b:run0(),a:run0()},sop:"",cc:"",kit:"",training:"",audit:""}}
/* ---------- sanitiser (imported files / storage) ---------- */
const str=(v,n)=>typeof v==="string"||typeof v==="number"?String(v).slice(0,n||300):"";
const num=v=>{v=+v;return isFinite(v)&&v>=0&&v<1e13?v:0};
function cleanRun(r){r=r&&typeof r==="object"?r:{};const o=run0();o.t0=num(r.t0);o.fg=num(r.fg);o.fs=num(r.fs);
  if(r.cur&&typeof r.cur==="object")for(const k of ["1","2","3"])if(r.cur[k]!=null&&isFinite(+r.cur[k]))o.cur[k]=+r.cur[k];
  o.els=(Array.isArray(r.els)?r.els:[]).slice(0,200).map(e=>{e=e&&typeof e==="object"?e:{};return{n:str(e.n,200),o:["1","2","3"].includes(String(e.o))?String(e.o):"1",s:num(e.s),d:e.d===-1?-1:num(e.d),
    t:["I","E","W"].includes(e.t)?e.t:"I",w:WST[e.w]?e.w:"",a:ACT[e.a]?e.a:"",p:OPT[e.p]?e.p:OPT[e.a]?e.a:"",i:str(e.i,500),nd:e.nd===""||e.nd==null?"":num(e.nd)}});
  for(const k in o.cur)if(!o.els[o.cur[k]]||o.els[o.cur[k]].d!==-1)delete o.cur[k];
  const live=new Set(Object.values(o.cur));o.els.forEach((e,i)=>{if(e.d===-1&&(!live.has(i)||!o.t0||o.fg))e.d=0});return o}
function clean(d){d=d&&typeof d==="object"?d:{};const b=blank();for(const k in b)if(typeof b[k]==="string")b[k]=str(d[k],8000);
  if(!COT[b.cotype])b.cotype="";if(!["1","2","3"].includes(b.lanes))b.lanes="1";
  const r=d.runs||{};b.runs={b:cleanRun(r.b),a:cleanRun(r.a)};return b}
/* ---------- time helpers ---------- */
const fmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0")};
const mins=s=>Math.round(s/6)/10;
function parseDur(v){v=String(v||"").trim().replace(",",".");if(!/^\d+(\.\d+)?(:\d{1,2}){0,2}$/.test(v))return null;const p=v.split(":").map(Number);
  if(p.length>1&&p.slice(1).some(x=>x>59))return null;
  const s=p.length===1?Math.round(p[0]*60):p.length===2?p[0]*60+p[1]:p[0]*3600+p[1]*60+p[2];return s<=86400?s:null} /* "5" = 5 min, "0:45" = 45 s */
const nowS=r=>(Date.now()-r.t0)/1000;
function reflow(r){if(r.t0)return;const at={};r.els.forEach(e=>{e.s=at[e.o]||0;at[e.o]=(at[e.o]||0)+(e.d===-1?0:e.d)})} /* video / hand entry: each person's steps run back to back */
const elDur=(r,e)=>e.d===-1?Math.max(0,nowS(r)-e.s):e.d;
/* ---------- calculations ---------- */
function calc(r){
  const els=r.els,by={I:0,E:0,W:0};let adj=0;
  els.forEach(e=>{const d=elDur(r,e);by[e.t]+=d;if(e.w==="adj")adj+=d});
  const stop=r.t0&&r.fg?(r.fg-r.t0)/1000:Math.max(0,...els.map(e=>e.s+elDur(r,e)));
  const ramp=r.fg&&r.fs?(r.fs-r.fg)/1000:0;
  const work=by.I+by.E+by.W;
  return{by,stop,ramp,total:stop+ramp,adj,n:els.length,work,pctExt:work?by.E/work:0,timed:!!(r.t0&&r.fg)}}
/* target state from the Before run and the chosen actions (an estimate until the After run is timed) */
function target(d){
  const r=d.runs.b,b=calc(r),by={I:0,E:0,W:0},lb={},lf={};
  r.els.forEach(e=>{const dur=elDur(r,e),t=e.nd===""?dur:e.nd;lb[e.o]=(lb[e.o]||0)+dur;
    if(e.a==="elim")return;if(e.a==="ext"||e.t==="E"){by.E+=t;return} /* external work leaves the stop */
    by[e.t]+=t;lf[e.o]=(lf[e.o]||0)+(e.p==="par"?t/2:t)});
  const mb=Math.max(0,...Object.values(lb)),mf=Math.max(0,...Object.values(lf));const stop=mb?b.stop*mf/mb:0; /* critical lane, scaled to the timed stop */
  return{by,stop,ramp:b.ramp,total:stop+b.ramp,work:by.I+by.E+by.W,pctExt:(by.I+by.E+by.W)?by.E/(by.I+by.E+by.W):0}}
const pos=(v,max)=>{v=parseFloat(String(v||"").replace(/,/g,""));return isFinite(v)&&v>0?Math.min(v,max):0};
function kpis(d){
  const ra=d.runs.a,b=calc(d.runs.b),a=calc(ra),t=target(d),hasA=a.n>0&&(ra.t0?!!(ra.fg&&ra.fs):true),ref=hasA?a:t; /* a half-recorded After run is not a result */
  const f=pos(d.freq,1000),c=pos(d.costh,1e9),saveH=Math.max(0,(b.total-ref.total))/3600*f*12;
  return{b,a,t,hasA,ref,red:b.total?1-ref.total/b.total:0,saveH,saveC:saveH*c,f,c,tgt:pos(d.target,1440)}}

/* ---------- wizard steps ---------- */
function chips(attr,list,cur){return `<div class="chips">${Object.entries(list).filter(([k])=>k!=="").map(([k,v])=>`<button type="button" ${attr}="${k}" class="${cur===k?"on":""}">${esc(S3(v))}</button>`).join("")}</div>`}
function stepHead(c){c.run="b";const d=c.AD.data.smed;
  return c.headHtml()+c.fieldsStep([["smed.from",L("من (المنتج / الفورمات الحالي)","From (current product / format)","De (produit / format actuel)"),"in"],["smed.to",L("لـ (المنتج / الفورمات الجديد)","To (next product / format)","Vers (produit / format suivant)"),"in"]])
   +`<label>${L("نوع التغيير","Changeover type","Type de changement")}</label>`+chips("data-smc",COT,d.cotype)
   +`<label>${L("كام فرد بيشتغل في التغيير؟ (كل فرد ليه خط في الساعة)","How many people do the changeover? (one stopwatch lane each)","Combien de personnes font le changement ? (une ligne de chrono chacune)")}</label>`+chips("data-sml",{"1":["1","1","1"],"2":["2","2","2"],"3":["3","3","3"]},d.lanes)
   +c.fieldsStep([["smed.freq",L("عدد التغييرات في الشهر","Changeovers per month","Changements par mois"),"in"],["smed.costh",L("تكلفة ساعة وقوف الخط (جنيه)","Cost of one hour of line stop (EGP)","Coût d'une heure d'arrêt de ligne (EGP)"),"in"],["smed.target",L("الهدف (دقايق)","Target (minutes)","Objectif (minutes)"),"in"],["smed.nobs",L("عدد التغييرات اللي اتقاست","Changeovers sampled","Changements mesurés"),"in"],["smed.basemed",L("الوسيط التاريخي من الـOEE (دقايق)","Historical median from OEE (min)","Médiane historique OEE (min)"),"in"],["smed.team",L("الفريق","Team","Équipe"),"in"]])
   +`<div class="hint">${L("التعريف: وقت التغيير من آخر عبوة سليمة بالسرعة الكاملة لحد أول عبوة سليمة بالسرعة الكاملة، يعني الضبط والتجارب والـramp-up جوّاه.","Definition: changeover time runs from the last good unit at full speed to the first good unit at full speed, so adjustments, trials and ramp-up are inside it.","Définition : le temps de changement va de la dernière bonne unité à pleine cadence à la première bonne unité à pleine cadence ; réglages, essais et montée en cadence sont inclus.")}</div>`}
function laneSel(d,c){const n=+d.lanes;if(n<2)return "";const cur=c.lane||"1";
  return `<label>${L("الفرد اللي بتسجّله دلوقتي","Person you are timing now","Personne chronométrée")}</label><div class="chips">${Array.from({length:n},(_,i)=>String(i+1)).map(k=>`<button type="button" data-sm-lane="${k}" class="${cur===k?"on":""}">${L("فرد","Op","Op")} ${k}${d.runs[c.run].cur[k]!=null?" ⏱":""}</button>`).join("")}</div>`}
function elRows(d,rk,mode,keep){const r=d.runs[rk];const list=r.els.map((e,i)=>[e,i]).filter(([e])=>!keep||keep(e));
  if(!list.length)return `<div class="muted" style="margin:8px 0">${L("مفيش خطوات هنا","No elements here","Aucun élément ici")}</div>`;
  return `<div class="smels">`+list.map(([e,i])=>{const run=e.d===-1,dur=elDur(r,e);
    let ctl="";
    if(mode==="m")ctl=`<input class="smd" data-nomic="1" data-se="${i}|d" inputmode="numeric" value="${run?"":fmt(e.d)}" ${run?"disabled":""} aria-label="mm:ss" placeholder="mm:ss" title="5 = 5 min · 0:45 = 45 s">`+(+d.lanes>1?`<select data-se="${i}|o">${Array.from({length:+d.lanes},(_,k)=>`<option ${e.o===String(k+1)?"selected":""}>${k+1}</option>`).join("")}</select>`:"")+`<button type="button" class="smx" data-se-del="${i}" aria-label="delete">✕</button>`;
    if(mode==="s")ctl=`<div class="chips">${["I","E","W"].map(k=>`<button type="button" data-se-t="${i}|${k}" class="${e.t===k?"on":""}" style="border-inline-start:5px solid ${COL[k]};${e.t===k?`background:${COL[k]};border-color:${COL[k]};color:#fff`:""}">${esc(S3(TYP[k]).split(" (")[0])}</button>`).join("")}</div><select data-se="${i}|w">${Object.entries(WST).map(([k,v])=>`<option value="${k}" ${e.w===k?"selected":""}>${esc(S3(v))}</option>`).join("")}</select>`;
    if(mode==="t")ctl=`<div class="chips">${Object.entries(ACT).map(([k,v])=>`<button type="button" data-se-a="${i}|${k}" class="${e.a===k?"on":""}">${esc(S3(v))}</button>`).join("")}</div>`;
    if(mode==="o")ctl=`<div class="chips">${Object.entries(OPT).map(([k,v])=>`<button type="button" data-se-p="${i}|${k}" class="${e.p===k?"on":""}">${esc(S3(v))}</button>`).join("")}</div><input data-se="${i}|i" type="text" dir="auto" placeholder="${esc(L("فكرة التحسين: إزاي؟","Improvement idea: how?","Idée d'amélioration : comment ?"))}" value="${esc(e.i)}"><label class="muted" style="font-size:12px">${L("الوقت الجديد المقترح (دقايق:ثواني)","New time proposition (mm:ss)","Nouveau temps proposé (mm:ss)")}</label><input class="smd" data-nomic="1" data-se="${i}|nd" inputmode="numeric" value="${e.nd===""?"":fmt(e.nd)}" placeholder="${fmt(dur)}">`;
    return `<div class="smel" style="border-inline-start:6px solid ${COL[e.t]}"><div class="smel1"><b>${i+1}</b><input data-se="${i}|n" type="text" dir="auto" value="${esc(e.n)}" placeholder="${esc(L("اسم الخطوة","Element name","Nom de l'élément"))}"><span class="smdur">${run?"⏱ ":""}${fmt(dur)} · ${CODE[e.t]}${+d.lanes>1?` · ${L("فرد","Op","Op")} ${e.o}`:""}</span></div>${ctl}</div>`}).join("")+`</div>`}
const ask=(ar,en,fr)=>`<div class="smask">❓ ${L(ar,en,fr)}</div>`;
function tiles(list){return `<div class="smtiles">${list.map(([l,v,s])=>`<div class="smtile"><span>${esc(l)}</span><b>${esc(v)}</b>${s?`<small>${esc(s)}</small>`:""}</div>`).join("")}</div>`}
function stepTimer(c,rk){const d=c.AD.data.smed,r=d.runs[rk];c.run=rk;const k=calc(r);
  let h=(rk==="b"?ask("إيه اللي بيحصل النهارده؟","What happens today?","Que se passe-t-il aujourd'hui ?"):ask("هل التحسين ثبت؟","Did the improvement hold?","L'amélioration tient-elle ?"))+`<div class="hint">${rk==="b"?L("اتفرّج على تغيير حقيقي (ويُفضّل تصوّره). دوس «ابدأ» مع آخر عبوة سليمة، وبعدين دوس اسم كل خطوة لحظة ما تبدأ. ولو بتحلل فيديو، زوّد الخطوات بالإيد واكتب مدتها.","Watch a real changeover (film it if you can). Tap Start at the last good unit, then tap each step's name the moment it starts. Analysing a video instead? Add elements by hand with their durations.","Observez un vrai changement (filmez-le si possible). Touchez Démarrer à la dernière bonne unité, puis le nom de chaque étape au moment où elle commence. Vous analysez une vidéo ? Ajoutez les éléments à la main avec leur durée."):L("قيس تغيير بعد التحسين بنفس الطريقة. للتأكيد قيس 3 تغييرات على الأقل وخد الوسيط.","Time a changeover after the improvements the same way. To confirm, time at least 3 changeovers and use the median.","Chronométrez un changement après amélioration de la même façon. Pour confirmer, mesurez au moins 3 changements et prenez la médiane.")}</div>`;
  h+=`<div class="smclockbox"><div class="smclock" id="smClock" data-run="${rk}">${r.t0?fmt(((r.fs||r.fg||Date.now())-r.t0)/1000):"0:00"}</div><div class="smstate">${!r.t0?L("ما بدأش","Not started","Non démarré"):!r.fg?L("الماكينة واقفة: بنسجّل","Machine stopped: timing","Machine arrêtée : chrono en cours"):!r.fs?L("أول عبوة سليمة: مستنيين السرعة الكاملة","First good unit: waiting for full speed","Première bonne unité : attente de la pleine cadence"):L("خلص","Finished","Terminé")}</div></div>`;
  if(!r.t0)h+=`<button type="button" class="btn main block smbig" data-sm="start">▶ ${L("ابدأ: آخر عبوة سليمة والماكينة وقفت","Start: last good unit, machine stops","Démarrer : dernière bonne unité, arrêt machine")}</button>`;
  else if(!r.fg){h+=laneSel(d,c)+`<label>${L("دوس الخطوة اللي بدأت دلوقتي","Tap the step that starts now","Touchez l'étape qui commence")}</label><div class="smpre">${PRE.map((p,i)=>`<button type="button" data-sm-pre="${i}">${esc(L(p[0],p[1],p[2]))}</button>`).join("")}</div>
    <div class="row2"><button type="button" class="btn ghost block" data-sm="next">⏭ ${L("خطوة تانية","Other step","Autre étape")}</button><button type="button" class="btn ghost block" data-sm="lstop">⏸ ${L("الفرد ده خلّص","This person is done","Cette personne a fini")}</button></div>
    <button type="button" class="btn main block smbig" data-sm="fg">✅ ${L("أول عبوة سليمة","First good unit","Première bonne unité")}</button>`}
  else if(!r.fs)h+=`<button type="button" class="btn main block smbig" data-sm="fs">🏁 ${L("وصلت للسرعة الكاملة","Full speed reached","Pleine cadence atteinte")}</button><button type="button" class="btn ghost block" data-sm="ufg">↩ ${L("رجّع: لسه ما طلعتش أول عبوة سليمة","Undo: first good unit not yet","Annuler : pas encore de bonne unité")}</button>`;
  h+=tiles([[L("وقف الماكينة","Machine stop","Arrêt machine"),fmt(k.stop)],[L("Ramp-up","Ramp-up","Montée en cadence"),fmt(k.ramp)],[L("إجمالي التغيير","Total changeover","Changement total"),fmt(k.total)],[L("خطوات","Elements","Éléments"),String(k.n)]]);
  h+=c.fieldsStep([["smed.scrap"+(rk==="b"?"B":"A"),L("مرفوضات بداية التشغيل (عبوات)","Start-up rejects (units)","Rebuts au redémarrage (unités)"),"in"]]);
  h+=elRows(d,rk,"m")+(rk==="a"&&r.els.length?`<div class="smct" style="margin-top:10px">${L("صنّف خطوات القياس ده","Classify this timing's elements","Classer les éléments de ce chrono")}</div>`+elRows(d,"a","s"):"")+`<div class="row2" style="margin-top:8px"><button type="button" class="btn ghost block" data-sm="add">+ ${L("زوّد خطوة بالإيد","Add element by hand","Ajouter un élément")}</button><button type="button" class="btn ghost block" data-sm="reset">↺ ${L("امسح القياس ده","Clear this timing","Effacer ce chrono")}</button></div>`;
  return h}
function stepSep(c){c.run="b";const d=c.AD.data.smed,k=calc(d.runs.b);
  return ask("إيه اللي محتاج الماكينة تكون واقفة؟","What requires the machine stopped?","Qu'est-ce qui exige l'arrêt de la machine ?")
   +`<div class="hint">${L("لكل خطوة: INT لو لازم الماكينة تكون واقفة، EXT لو ممكن تتعمل وهي شغالة، WST لو هدر (تدوير، انتظار، تجارب). في الـGMP: تخليص الخط والتنظيف وإفراج الـQA غالباً INT.","For each element: INT if the machine must be stopped, EXT if it can be done while running, WST if it is waste (searching, waiting, trials). Under GMP, line clearance, cleaning and QA release are usually INT.","Pour chaque élément : INT si la machine doit être arrêtée, EXT si cela peut se faire en marche, WST si c'est du gaspillage (recherche, attente, essais). En GMP, vide de ligne, nettoyage et libération QA sont en général INT.")}</div>`
   +chart(d,"mix")+tiles([["INT",mins(k.by.I)+" "+G("min")],["EXT",mins(k.by.E)+" "+G("min")],["WST",mins(k.by.W)+" "+G("min")],[L("ضبط وتجارب","Adjustments / trials","Réglages / essais"),mins(k.adj)+" "+G("min")]])+elRows(d,"b","s")}
function convTiles(d){const t=target(d),b=calc(d.runs.b);
  return tiles([[L("الوقف قبل","Stop before","Arrêt avant"),fmt(b.stop)],[L("الوقف المتوقع","Expected stop","Arrêt prévu"),fmt(t.stop),L("تقدير","estimate","estimation")],[L("تقليل الوقف","Stop reduction","Réduction de l'arrêt"),b.stop?Math.round((1-t.stop/b.stop)*100)+"%":"—"]])}
function stepConv(c){c.run="b";const d=c.AD.data.smed;
  return ask("إيه اللي ممكن نجهّزه والماكينة شغالة؟","What can we prepare while running?","Que peut-on préparer pendant que la machine tourne ?")
   +`<div class="hint">${L("لكل خطوة INT أو WST: ينفع تتجهز قبل الوقف (عدة، أجزاء، ورق، تسخين، عربية تغيير)؟ يبقى EXT. ولو هدر يتلغى. الـEXT اللي اتعرفت في الخطوة اللي فاتت بتطلع بره الوقف لوحدها.","For each INT or WST element: can it be prepared before the stop (tools, parts, documents, pre-heating, changeover cart)? Then it is EXT. Waste is eliminated. EXT elements found in the previous step move outside the stop automatically.","Pour chaque élément INT ou WST : peut-il être préparé avant l'arrêt (outils, pièces, documents, préchauffage, chariot) ? Alors il devient EXT. Le gaspillage est supprimé. Les éléments EXT de l'étape précédente sortent de l'arrêt automatiquement.")}</div>`
   +convTiles(d)+elRows(d,"b","t",e=>e.t!=="E")}
function stepOpt(c){c.run="b";const d=c.AD.data.smed,on=e=>e.a!=="elim";
  return ask("إزاي نعملها أسرع أو أبسط؟","How can we do it faster / simpler?","Comment le faire plus vite / plus simplement ?")
   +`<div class="hint">${L("الأول قلّل الشغل الداخلي (ربط سريع بدل المسامير، علامات ثابتة بدل الضبط، شغل بالتوازي)، وبعدين الخارجي. اكتب فكرة التحسين والوقت الجديد المقترح.","First reduce internal work (quick fixings instead of bolts, fixed marks instead of adjustment, parallel work), then external work. Write the improvement idea and the new time proposition.","Réduisez d'abord le travail interne (fixations rapides au lieu de vis, repères fixes au lieu de réglages, travail en parallèle), puis l'externe. Notez l'idée d'amélioration et le nouveau temps proposé.")}</div>`
   +convTiles(d)+`<div class="smct">${L("الشغل الداخلي (وقت الوقف)","Internal work (during the stop)","Travail interne (pendant l'arrêt)")}</div>`+elRows(d,"b","o",e=>on(e)&&e.t!=="E"&&e.a!=="ext")
   +`<div class="smct" style="margin-top:10px">${L("الشغل الخارجي (والماكينة شغالة)","External work (while running)","Travail externe (machine en marche)")}</div>`+elRows(d,"b","o",e=>on(e)&&(e.t==="E"||e.a==="ext"))}
function stepStd(c){c.run="b";const d=c.AD.data.smed,ext=d.runs.b.els.filter(e=>e.a==="ext"||(e.t==="E"&&e.a!=="elim"));
  return ask("إزاي نخليها تتكرر بنفس الطريقة ونمنع الرجوع؟","How do we make it repeatable and prevent drift?","Comment la rendre répétable et éviter la dérive ?")+`<label>${L("الشغل اللي يتعمل قبل الوقف (checklist التجهيز)","Work to do before the stop (preparation checklist)","Travail à faire avant l'arrêt (check-list de préparation)")}</label><ol class="stdms">${ext.length?ext.map(e=>`<li>${esc(e.n||"—")}${e.i?` <small class="muted">(${esc(e.i)})</small>`:""}</li>`).join(""):`<li class="muted">${L("مفيش لسه. علّم خطوات «يتعمل وهي شغالة» في الخطوة اللي فاتت.","None yet. Mark elements “Make external” in the previous step.","Aucun pour l'instant. Marquez des éléments « Rendre externe » à l'étape précédente.")}</li>`}</ol>`
   +c.fieldsStep([["smed.kit",L("عربية / كيت التغيير: إيه اللي فيها وتتجهز إمتى","Changeover cart / kit: what is in it and when it is prepared","Chariot / kit de changement : contenu et moment de préparation"),"ta",2],["smed.sop",L("الـSOP أو الـchecklist الجديد (رقمه)","New SOP or checklist (number)","Nouvelle SOP ou check-list (numéro)"),"in"],["smed.cc",L("رقم الـchange control (GMP)","Change control number (GMP)","Numéro de maîtrise des changements (GMP)"),"in"],["smed.training",L("التدريب: مين اتدرب وإمتى","Training: who and when","Formation : qui et quand"),"in"],["smed.audit",L("المتابعة: مين يراجع أوقات التغيير وكل قد إيه","Follow-up: who reviews changeover times and how often","Suivi : qui revoit les temps de changement et à quelle fréquence"),"in"]])}
/* Servier SMED process steps (1-5) + verification */
function steps(c){const T=(k,f,t)=>()=>chev(k)+f()+(t?tpl(c.AD.data.smed,L("جدول الـSMED","SMED table","Tableau SMED")):"");return[
  [()=>L("بيانات التغيير","Changeover details","Détails du changement"),()=>stepHead(c)],
  [()=>L("A · IDENTIFY: لاحظ وقيس كل خطوة","A · IDENTIFY: observe and time every task","A · IDENTIFY : observer et chronométrer chaque tâche"),T(0,()=>stepTimer(c,"b"))],
  [()=>L("A · IDENTIFY: داخلي / خارجي / هدر","A · IDENTIFY: internal / external / waste","A · IDENTIFY : interne / externe / gaspillage"),T(0,()=>stepSep(c),1)],
  [()=>L("A · TRANSFER: انقل الخارجي بره الوقف","A · TRANSFER external activities","A · TRANSFER : sortir les activités externes"),T(1,()=>stepConv(c),1)],
  [()=>L("B · OPTIMIZE: حسّن الداخلي والخارجي","B · OPTIMIZE internal and external tasks","B · OPTIMIZE : tâches internes et externes"),T(2,()=>stepOpt(c),1)],
  [()=>L("B · STANDARDIZE: ثبّت كل الخطوات","B · STANDARDIZE all tasks","B · STANDARDIZE : toutes les tâches"),T(3,()=>stepStd(c),1)],
  [()=>L("اتأكد: قيس التغيير الجديد","Check: time the new changeover","Vérifier : chronométrer le nouveau changement"),T(4,()=>stepTimer(c,"a"))]]}

/* ---------- binding ---------- */
let tick=null;
function bind(root,c){
  const d=c.AD.data.smed,save=()=>c.save(),re=()=>c.rerender(),rk=c.run||"b",r=d.runs[rk],q=s=>root.querySelectorAll(s);
  q("[data-smc]").forEach(b=>b.onclick=()=>{d.cotype=d.cotype===b.dataset.smc?"":b.dataset.smc;re()});
  q("[data-sml]").forEach(b=>b.onclick=()=>{d.lanes=b.dataset.sml;re()});
  q("[data-sm-lane]").forEach(b=>b.onclick=()=>{c.lane=b.dataset.smLane;re()});
  const lane=()=>String(Math.min(+d.lanes,+(c.lane||1)));
  const close=(rr,k)=>{const i=rr.cur[k];if(i==null)return;const e=rr.els[i];if(e&&e.d===-1)e.d=Math.max(0,Math.round(nowS(rr)-e.s));delete rr.cur[k]};
  const open=(rr,k,p)=>{const ci=rr.cur[k],ce=ci!=null&&rr.els[ci];
    if(ce&&ce.d===-1&&!ce.n&&nowS(rr)-ce.s<3){rr.els.splice(ci,1);delete rr.cur[k];for(const j in rr.cur)if(rr.cur[j]>ci)rr.cur[j]--} /* an unnamed step tapped over at once: drop it */
    close(rr,k);if(rr.els.length>=200){toast(L("وصلت لأقصى عدد خطوات","Element limit reached","Limite d'éléments atteinte"));return}
    rr.els.push({n:p?L(p[0],p[1],p[2]):"",o:k,s:Math.round(nowS(rr)),d:-1,t:p?p[3]:"I",w:p?p[4]:"",a:"",i:"",nd:""});rr.cur[k]=rr.els.length-1};
  q("[data-sm]").forEach(b=>b.onclick=()=>{const a=b.dataset.sm;
    if(a==="start"){r.t0=Date.now();r.fg=0;r.fs=0;r.cur={};if(navigator.vibrate)navigator.vibrate(30)}
    else if(a==="next")open(r,lane(),null);
    else if(a==="lstop")close(r,lane());
    else if(a==="fg"){Object.keys(r.cur).forEach(k=>close(r,k));r.fg=Date.now()}
    else if(a==="fs")r.fs=Date.now();
    else if(a==="ufg")r.fg=0;
    else if(a==="add"){if(r.els.length>=200){toast(L("وصلت لأقصى عدد خطوات","Element limit reached","Limite d'éléments atteinte"));return}
      const last=r.t0?r.els.reduce((m,e)=>Math.max(m,e.s+(e.d===-1?0:e.d)),0):0;r.els.push({n:"",o:lane(),s:last,d:60,t:"I",w:"",a:"",i:"",nd:"",p:""});reflow(r)}
    else if(a==="reset"){if(!confirm(L("تمسح كل خطوات القياس ده؟","Clear every element of this timing?","Effacer tous les éléments de ce chrono ?")))return;d.runs[rk]=run0()}
    save();re()});
  q("[data-sm-pre]").forEach(b=>b.onclick=()=>{if(!r.t0)return;open(r,lane(),PRE[+b.dataset.smPre]);if(navigator.vibrate)navigator.vibrate(20);save();re()});
  q("[data-se]").forEach(el=>{const [i,f]=el.dataset.se.split("|"),R=()=>d.runs[el.closest("[data-rk]")?el.closest("[data-rk]").dataset.rk:rk];
    const h=()=>{const e=R().els[+i];if(!e)return;
      if(f==="d"||f==="nd"){const v=parseDur(el.value);if(v===null&&el.value.trim()){el.style.borderColor="#B3261E";return}el.style.borderColor="";if(f==="d"){if(v!==null){e.d=v;reflow(R());const k=calc(R());root.querySelectorAll(".smtile b").forEach((x,j)=>{if(j<3)x.textContent=fmt([k.stop,k.ramp,k.total][j])})}}else e.nd=v===null?"":v}
      else{e[f]=el.value.slice(0,f==="i"?500:200);if(f==="o")reflow(R())}save()};
    if(el.tagName==="SELECT")el.onchange=()=>{h();re()};else{el.oninput=f==="d"||f==="nd"?null:h;el.onchange=h}});
  q("[data-se-del]").forEach(b=>b.onclick=()=>{const i=+b.dataset.seDel;if(!confirm(L("تمسح الخطوة دي؟","Delete this element?","Supprimer cet élément ?")))return;
    const rr=d.runs[rk];for(const k in rr.cur){if(rr.cur[k]===i)delete rr.cur[k];else if(rr.cur[k]>i)rr.cur[k]--}rr.els.splice(i,1);reflow(rr);save();re()});
  q("[data-se-t]").forEach(b=>b.onclick=()=>{const [i,t]=b.dataset.seT.split("|"),e=d.runs[rk].els[+i];if(e){e.t=t;save();re()}});
  q("[data-se-a]").forEach(b=>b.onclick=()=>{const [i,a]=b.dataset.seA.split("|"),e=d.runs.b.els[+i],was=e.a;e.a=e.a===a?"":a;if(e.a==="elim")e.nd=0;else if(was==="elim"&&e.nd===0)e.nd="";save();re()});
  q("[data-se-p]").forEach(b=>b.onclick=()=>{const [i,p]=b.dataset.seP.split("|"),e=d.runs.b.els[+i];e.p=e.p===p?"":p;save();re()});
  /* live clock while a timing is running */
  clearInterval(tick);tick=null;const ck=root.querySelector("#smClock");if(!ck)wake(false);
  if(ck){const rr=d.runs[ck.dataset.run];if(rr.t0&&!rr.fs){wake(true);tick=setInterval(()=>{if(!ck.isConnected){clearInterval(tick);wake(false);return}
    ck.textContent=fmt(((rr.fs||rr.fg||Date.now())-rr.t0)/1000);root.querySelectorAll(".smel").forEach((row,i)=>{const e=rr.els[i];if(e&&e.d===-1){const s=row.querySelector(".smdur");if(s)s.textContent="⏱ "+fmt(elDur(rr,e))+" · "+CODE[e.t]+(+d.lanes>1?` · ${L("فرد","Op","Op")} ${e.o}`:"")}})},1000)}else wake(false)}
}
let lock=null,want=false;
async function wake(on){want=on;try{if(on){if(lock&&lock.released)lock=null;if(!lock&&navigator.wakeLock&&document.visibilityState==="visible"){const l=await navigator.wakeLock.request("screen");if(!want){l.release();return}lock=l;l.addEventListener("release",()=>{if(lock===l)lock=null})}}
  else if(lock){const l=lock;lock=null;await l.release()}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&want&&tick)wake(true)});
const wizClose=document.getElementById("anWizClose");if(wizClose)wizClose.addEventListener("click",()=>{clearInterval(tick);tick=null;wake(false)});

/* ---------- charts (SVG, hover titles; colour never alone: legend + labels + table) ---------- */
function legend(){return `<div class="smleg">${["I","E","W"].map(k=>`<span><i style="background:${COL[k]}"></i>${esc(S3(TYP[k]).split(" (")[0])}</span>`).join("")}</div>`}
function chart(d,kind){
  const K=kpis(d);
  if(kind==="mix"){/* stacked work content by type: Before / Target / After */
    const rows=[[L("قبل","Before","Avant"),K.b.by]];if(d.runs.b.els.some(e=>e.a))rows.push([L("المستهدف (تقدير)","Target (estimate)","Cible (estimation)"),K.t.by]);if(K.hasA)rows.push([L("بعد","After","Après"),K.a.by]);
    const max=Math.max(1,...rows.map(r=>r[1].I+r[1].E+r[1].W)),W=600,lw=130,bw=W-lw-60;
    const svg=rows.map(([n,by],i)=>{let x=lw;const y=10+i*40;const seg=["I","W","E"].map(k=>{const w=by[k]/max*bw;if(w<=0)return "";const g=`<rect x="${x}" y="${y}" width="${Math.max(0,w-2)}" height="24" rx="3" fill="${COL[k]}"><title>${esc(n)} · ${esc(S3(TYP[k]))}: ${mins(by[k])} ${G("min")}</title></rect>`;x+=w;return g}).join("");
      return `<text x="${lw-8}" y="${y+16}" text-anchor="end" class="smtx">${esc(n)}</text>${seg}<text x="${x+6}" y="${y+16}" class="smtx">${mins(by.I+by.E+by.W)} ${G("min")}</text>`}).join("");
    return `<div class="smchart"><div class="smct">${L("محتوى الشغل حسب النوع (دقايق-فرد)","Work content by type (man-minutes)","Contenu de travail par type (minutes-personne)")}</div>${legend()}<svg viewBox="0 0 ${W} ${rows.length*40+14}" role="img" aria-label="${esc(G("SMED"))}">${svg}</svg></div>`}
  if(kind==="pareto"){const r=d.runs.b,els=r.els.map(e=>({e,d:elDur(r,e)})).sort((a,b)=>b.d-a.d).slice(0,10);if(!els.length)return "";
    const max=Math.max(1,els[0].d),W=600,lw=210,bw=W-lw-70;
    return `<div class="smchart"><div class="smct">${L("أطول 10 خطوات (قبل)","Ten longest elements (before)","Les dix éléments les plus longs (avant)")}</div>${legend()}<svg viewBox="0 0 ${W} ${els.length*26+8}" role="img" aria-label="${esc(G("SMED"))}">${els.map(({e,d:v},i)=>{const y=4+i*26,w=Math.max(2,v/max*bw);
      return `<text x="${lw-8}" y="${y+14}" text-anchor="end" class="smtx">${esc((e.n||"—").length>30?(e.n||"").slice(0,29)+"…":(e.n||"—"))}</text><rect x="${lw}" y="${y}" width="${w}" height="18" rx="3" fill="${COL[e.t]}"><title>${esc(e.n)}: ${fmt(v)} · ${esc(S3(TYP[e.t]))}</title></rect><text x="${lw+w+6}" y="${y+14}" class="smtx">${fmt(v)}</text>`}).join("")}</svg></div>`}
  if(kind==="gantt"){const r=d.runs.b;if(!r.els.length)return "";const n=+d.lanes,end=Math.max(1,...r.els.map(e=>e.s+elDur(r,e)),r.t0&&r.fg?(r.fg-r.t0)/1000:0),W=600,lw=60,bw=W-lw-10;
    const sx=s=>lw+s/end*bw;let g="";for(let k=1;k<=n;k++){const y=8+(k-1)*30;g+=`<text x="${lw-6}" y="${y+15}" text-anchor="end" class="smtx">${L("فرد","Op","Op")} ${k}</text><line x1="${lw}" x2="${W-10}" y1="${y+22}" y2="${y+22}" stroke="#E7E6E6"/>`;
      r.els.filter(e=>+e.o===k).forEach(e=>{const w=Math.max(2,elDur(r,e)/end*bw-2);g+=`<rect x="${sx(e.s)}" y="${y}" width="${w}" height="20" rx="3" fill="${COL[e.t]}"><title>${esc(e.n)}: ${fmt(e.s)} → ${fmt(e.s+elDur(r,e))}</title></rect>`})}
    if(r.t0&&r.fg){const x=sx((r.fg-r.t0)/1000);g+=`<line x1="${x}" x2="${x}" y1="2" y2="${n*30+8}" stroke="#242269" stroke-dasharray="4 3"/><text x="${x-4}" y="${n*30+20}" text-anchor="end" class="smtx">${L("أول عبوة سليمة","First good unit","Première bonne unité")} ${fmt((r.fg-r.t0)/1000)}</text>`}
    return `<div class="smchart"><div class="smct">${L("مين عمل إيه وإمتى (قبل)","Who did what, when (before)","Qui fait quoi, quand (avant)")}</div>${legend()}<svg viewBox="0 0 ${W} ${n*30+26}" role="img" aria-label="${esc(G("SMED"))}">${g}</svg></div>`}
  return ""}

/* ---------- sheet view ---------- */
function table(d,rk){const r=d.runs[rk];if(!r.els.length)return "";
  const ln=+d.lanes>1,cw=rk==="b"?[4,20].concat(ln?[4]:[],[7,7,7,9,11,11,ln?13:17,7]):[5,ln?45:51].concat(ln?[6]:[],[12,12,10,10]);
  return `<table class="gsb smtab" style="table-layout:fixed"><colgroup>${cw.map(w=>`<col style="width:${w}%">`).join("")}</colgroup><tr><th>#</th><th>${G("Element")}</th>${+d.lanes>1?`<th>${G("Op")}</th>`:""}<th>${G("Start time")}</th><th>${G("Duration")}</th><th>${G("Type")}</th><th>${G("Waste")}</th>${rk==="b"?`<th>${G("Convert")}</th><th>${G("Optimize")}</th><th>${G("Improvement idea")}</th><th>${G("New time")}</th>`:""}</tr>`
   +r.els.map((e,i)=>`<tr><td>${i+1}</td><td dir="auto">${esc(e.n)}</td>${+d.lanes>1?`<td>${e.o}</td>`:""}<td>${fmt(e.s)}</td><td>${fmt(elDur(r,e))}</td><td><span class="smdot" style="background:${COL[e.t]}"></span>${CODE[e.t]}</td><td>${e.w?esc(S3(WST[e.w])):""}</td>${rk==="b"?`<td>${e.a?esc(S3(ACT[e.a])):""}</td><td>${e.p?esc(S3(OPT[e.p])):""}</td><td dir="auto">${esc(e.i)}</td><td>${e.a==="elim"?"0:00":e.nd===""?"":fmt(e.nd)}</td>`:""}</tr>`).join("")+`</table>`}
const newT=(r,e)=>e.a==="elim"?0:e.nd===""?elDur(r,e):e.nd;
const idea=e=>{const tag=e.a==="elim"?G("Eliminate"):e.a==="ext"?"→ EXT":e.p==="par"?G("Parallel"):"";return tag&&e.i?tag+": "+e.i:tag||e.i};
const newStop=(r,e)=>e.a==="ext"||e.t==="E"?0:newT(r,e); /* template row: time left inside the stop (prepared outside = 0) */
/* the Servier SMED template: steps as columns */
/* Servier "SMED practice session" sheet: IDENTIFY -> TRANSFER (A), OPTIMIZE -> STANDARDIZE (B); steps as columns */
const PH=()=>[["IDENTIFY","internal and external tasks"],["TRANSFER","external activities"],["OPTIMIZE","internal tasks and external tasks"],["STANDARDIZE","all tasks"]].map(p=>p.map(G));
function chev(on){return `<div class="smchw"><div class="smchev">${PH().map((p,k)=>`<div class="smcv${on===k?" on":""}${on>k?" done":""}"><b>${p[0]}</b><span>${p[1]}</span></div>`).join("")}</div>
  <div class="smab"><div class="smabl"><i></i><em>A</em><i></i></div><div class="smabl"><i></i><em>B</em><i></i></div></div></div>`}
function tpl(d,title){const r=d.runs.b,E=r.els,sec=v=>Math.round(v);
  const tot=E.reduce((s,e)=>s+elDur(r,e),0),nt=E.reduce((s,e)=>s+newStop(r,e),0);
  const row=(h,cells,last)=>`<tr><th>${h}</th>${cells.join("")}<td class="smtot">${last}</td></tr>`;
  return `<div class="smps"><div class="smpsh"><div class="smpst">${esc(title||G("SMED practice session"))}</div>${chev(-1)}</div>
  <div class="smtpl"><table><tr class="smhd"><th>${G("STEPS Description")}</th>${E.map(e=>`<th dir="auto">${esc(e.n||"—")}</th>`).join("")}<th>${G("TOTAL")}</th></tr>`
   +row(G("Time (seconds)"),E.map(e=>`<td>${sec(elDur(r,e))}</td>`),E.length?sec(tot)+" "+G("sec"):"")
   +row(G("Internal (INT) or External (EXT) or Waste (WST)"),E.map(e=>`<td><b style="color:${COL[e.t]}">${CODE[e.t]}</b></td>`),"")
   +row(G("Improvement ideas"),E.map(e=>`<td dir="auto">${esc(idea(e))}</td>`),"")
   +row(G("New time proposition"),E.map(e=>`<td>${sec(newStop(r,e))}${e.a==="ext"||e.t==="E"?'<br><small>EXT</small>':""}</td>`),E.length?sec(nt)+" "+G("sec"):"")+`</table></div></div>`}
/* "Series changeover time": how each SMED step shrinks the stop (work content, man-minutes) */
function series(d){const r=d.runs.b;if(!r.els.length)return "";const K=kpis(d),b=K.b.by,t=K.t.by;
  const conv={I:0,E:0,W:0};r.els.forEach(e=>{const v=elDur(r,e);if(e.a==="elim")return;if(e.a==="ext"||e.t==="E")conv.E+=v;else conv[e.t]+=v});
  const rows=[[G("1 Observe"),null],[G("2 Identify"),b],[G("3 Convert"),conv],[G("4 Optimize"),t]];if(K.hasA)rows.push([G("5 Standardize (after)"),K.a.by]);
  const tot0=b.I+b.E+b.W,max=Math.max(1,tot0),W=600,lw=190,bw=W-lw-70,cx=lw+bw/2;let g="";
  rows.forEach(([n,by],k)=>{const y=6+k*32;g+=`<text x="${lw-8}" y="${y+16}" text-anchor="end" class="smtx">${esc(String(n).slice(0,28))}</text>`;
    if(!by){g+=`<rect x="${cx-tot0/max*bw/2}" y="${y}" width="${tot0/max*bw}" height="22" rx="3" fill="#C9CEE6"><title>${mins(tot0)} ${G("min")}</title></rect>`;return}
    const inn=(by.I+by.W)/max*bw,ex=by.E/max*bw/2;
    if(ex>0){g+=`<rect x="${cx-inn/2-ex}" y="${y}" width="${Math.max(0,ex-2)}" height="22" rx="3" fill="${COL.E}"><title>EXT ${mins(by.E)} ${G("min")}</title></rect><rect x="${cx+inn/2+2}" y="${y}" width="${Math.max(0,ex-2)}" height="22" rx="3" fill="${COL.E}"><title>EXT ${mins(by.E)} ${G("min")}</title></rect>`}
    g+=`<rect x="${cx-inn/2}" y="${y}" width="${Math.max(2,inn*(by.I/(by.I+by.W||1)))}" height="22" fill="${COL.I}"><title>INT ${mins(by.I)} ${G("min")}</title></rect>`;
    if(by.W>0)g+=`<rect x="${cx-inn/2+inn*(by.I/(by.I+by.W))}" y="${y}" width="${inn*(by.W/(by.I+by.W))}" height="22" fill="${COL.W}"><title>WST ${mins(by.W)} ${G("min")}</title></rect>`;
    const lab=`${mins(by.I+by.W)} ${G("min")}`;g+=inn>=58?`<text x="${cx}" y="${y+15}" text-anchor="middle" class="smtx" style="fill:#fff;font-weight:700">${lab}</text>`:`<text x="${cx+inn/2+ex+6}" y="${y+15}" class="smtx" style="font-weight:700">${lab}</text>`});
  return `<div class="smchart"><div class="smct">${G("Series changeover time (inside the stop in the middle, prepared outside on both sides; man-minutes)")}</div>${legend()}<svg viewBox="0 0 ${W} ${rows.length*32+10}" role="img" aria-label="${esc(G("SMED"))}">${g}</svg></div>`}
const STEPS5=["1. Observe and measure current process","2. Identify internal and external activities","3. Convert internal activities to external activities","4. Optimize and reduce internal and then external work","5. Standardize the process"];
function sheet(A){SHEET=true;try{return sheet0(A)}finally{SHEET=false}}
function sheet0(A){const d=A.data.smed,K=kpis(d),p=window.METH?METH.plan(A):{};const pct=v=>Math.round(v*100)+"%";
  const tg=K.tgt?(K.ref.total/60<=K.tgt?"✓ ":"")+K.tgt+" "+G("min"):"—";
  return `<div class="gs smsheet shx"><div class="gst"><b>SMED</b><span>${G("Quick changeover study")} · ${esc(d.cotype?S3(COT[d.cotype]):"")}</span><img src="logo.png" alt="Servier"></div>
  <table class="gsh"><tr><th>${G("Title")}</th><td dir="auto">${esc(A.title)}</td><th>${G("Machine")}</th><td dir="auto">${esc(A.machine)}</td></tr><tr><th>${G("From → To")}</th><td dir="auto">${esc(d.from)} → ${esc(d.to)}</td><th>${G("Team")}</th><td dir="auto">${esc(d.team)}</td></tr>
  <tr><th>${G("Opened")}</th><td>${esc(p.opened||"")}</td><th>${G("Due (standard)")}</th><td>${esc(p.due||"")}</td></tr></table>
  ${tpl(d,G("SMED practice session"))}
  <div class="gsn" style="color:#242269">${G("Changeover = last good unit at full speed → first good unit at full speed.")}</div>
  ${tiles([[G("Before (total)"),fmt(K.b.total),G("stop")+" "+fmt(K.b.stop)+" · "+G("ramp-up")+" "+fmt(K.b.ramp)],[K.hasA?G("After (total)"):G("Target (estimate)"),fmt(K.ref.total),G("stop")+" "+fmt(K.ref.stop)],[G("Reduction"),K.b.total?pct(K.red):"—"],[G("Target"),tg],[G("Work done while running (share)"),pct(K.b.pctExt)+" → "+pct(K.ref.pctExt)],[G("Adjustments / trials (min)"),mins(K.b.adj)+(K.hasA?" → "+mins(K.a.adj):"")],[G("Start-up rejects (units)"),(d.scrapB||"—")+(d.scrapA?" → "+d.scrapA:"")],[G("Changeovers sampled"),d.nobs||"1",d.basemed?G("historical median")+" "+d.basemed+" "+G("min"):""],[G("Hours freed per year"),K.f?String(Math.round(K.saveH*10)/10):"—",K.f?K.f+" "+G("changeovers/month"):G("enter changeovers/month")],[G("Capacity value per year (EGP)"),K.f&&K.c?Math.round(K.saveC).toLocaleString("en-US"):"—",G("line-stop cost × hours freed")]])}
  ${series(d)}${chart(d,"pareto")}${chart(d,"gantt")}
  <div class="smct" style="margin-top:10px">${G("Before: elements")}</div>${table(d,"b")||'<div class="muted">—</div>'}
  ${K.hasA?`<div class="smct" style="margin-top:10px">${G("After: elements")}</div>${table(d,"a")}`:""}
  <table class="gsb" style="margin-top:10px"><tr><th>${G("Changeover kit / cart")}</th><td dir="auto">${esc(d.kit)}</td></tr><tr><th>${G("New SOP / checklist")}</th><td dir="auto">${esc(d.sop)}</td></tr><tr><th>${G("Change control (GMP)")}</th><td dir="auto">${esc(d.cc)}</td></tr><tr><th>${G("Training")}</th><td dir="auto">${esc(d.training)}</td></tr><tr><th>${G("Follow-up")}</th><td dir="auto">${esc(d.audit)}</td></tr></table></div>`}

/* ---------- Excel export: Elements + Summary (live formulas) ---------- */
function xlsx(A){
  const d=A.data.smed,K=kpis(d),q=s=>String(s).replace(/"/g,'""');
  const sn=x=>String(x).replace(/[\[\]:*?\/\\]/g," ").slice(0,31),SN={sum:sn(G("Summary")),tpl:sn(G("SMED practice session")),el:sn(G("Elements"))},EL="'"+SN.el.replace(/'/g,"''")+"'",BEF=G("Before"),AFT=G("After");
  const fc=(r,c,f,s)=>`<c r="${colL(c)}${r}"${s?` s="${s}"`:""}><f>${xesc(f)}</f></c>`;
  /* Elements */
  const H=["Run","#","Element","Operator","Start (min)","Duration (min)","Type","Waste","Convert","Optimize","Improvement idea","New time (min)"].map(G);
  let rows=[`<row r="1" ht="26" customHeight="1">${cell(1,0,G("SMED study")+" | "+(A.title||"")+" | "+(A.machine||""),2)}</row>`,`<row r="2" ht="30" customHeight="1">${H.map((h,i)=>cell(2,i,h,1)).join("")}</row>`];let rn=3;
  ["b","a"].forEach(rk=>{const r=d.runs[rk];r.els.forEach((e,i)=>{const v=[rk==="b"?BEF:AFT,i+1,e.n,+e.o,mins(e.s),mins(elDur(r,e)),CODE[e.t],e.w?S3(WST[e.w]):"",rk==="b"&&e.a?S3(ACT[e.a]):"",rk==="b"&&e.p?S3(OPT[e.p]):"",rk==="b"?e.i:"",rk==="b"&&(e.nd!==""||e.a==="elim")?mins(newT(r,e)):""];
    rows.push(`<row r="${rn}">${v.map((x,c)=>cell(rn,c,x,[0,4,3,4,4,4,3,3,3,3,3,4][c]||3)).join("")}</row>`);rn++})});
  const last=Math.max(3,rn-1);
  const sh1=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${[9,5,40,10,11,13,9,22,24,22,40,13].map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A2:L${last}"/></worksheet>`;
  /* Summary */
  const R=`${EL}!$A$3:$A$${last}`,D=`${EL}!$F$3:$F$${last}`,T=`${EL}!$G$3:$G$${last}`;
  /* SMED practice session sheet (Servier layout): title, IDENTIFY > TRANSFER (A) > OPTIMIZE > STANDARDIZE (B), steps as columns */
  const rb=d.runs.b,E=rb.els,n=E.length,tc=n+1;
  let tp=[`<row r="1" ht="30" customHeight="1">${cell(1,0,G("SMED practice session"),2)}${cell(1,1,(A.title||"")+(A.machine?" | "+A.machine:""),0)}</row>`];
  const m=Math.max(n,4),bd=[0,1,2,3,4].map(k=>Math.round(k*m/4)),mg=[];let r2="";
  PH().forEach((p,k)=>{const c0=bd[k]+1,c1=bd[k+1];r2+=cell(2,c0,p[0]+"\n"+p[1],1);for(let c=c0+1;c<=c1;c++)r2+=cell(2,c,"",1);if(c1>c0)mg.push(`${colL(c0)}2:${colL(c1)}2`)});
  const r3=cell(3,1,"A",8)+cell(3,bd[2]+1,"B",8);if(bd[2]>1)mg.push(`B3:${colL(bd[2])}3`);if(m>bd[2]+1)mg.push(`${colL(bd[2]+1)}3:${colL(m)}3`);
  tp.push(`<row r="2" ht="36" customHeight="1">${r2}</row>`,`<row r="3">${r3}</row>`);
  tp.push(`<row r="5" ht="60" customHeight="1">${cell(5,0,G("STEPS Description"),1)}${E.map((e,k)=>cell(5,k+1,e.n||"—",1)).join("")}${cell(5,tc,G("TOTAL"),1)}</row>`);
  tp.push(`<row r="6" ht="30" customHeight="1">${cell(6,0,G("Time (seconds)"),9)}${E.map((e,k)=>cell(6,k+1,Math.round(elDur(rb,e)),10)).join("")}${n?fc(6,tc,`SUM(B6:${colL(n)}6)`,10):cell(6,tc,0,10)}</row>`);
  tp.push(`<row r="7" ht="42" customHeight="1">${cell(7,0,G("Internal (INT) or External (EXT) or Waste (WST)"),9)}${E.map((e,k)=>cell(7,k+1,CODE[e.t],10)).join("")}${cell(7,tc,"",10)}</row>`);
  tp.push(`<row r="8" ht="60" customHeight="1">${cell(8,0,G("Improvement ideas"),9)}${E.map((e,k)=>cell(8,k+1,idea(e),10)).join("")}${cell(8,tc,"",10)}</row>`);
  tp.push(`<row r="9" ht="30" customHeight="1">${cell(9,0,G("New time proposition"),9)}${E.map((e,k)=>cell(9,k+1,Math.round(newStop(rb,e)),10)).join("")}${n?fc(9,tc,`SUM(B9:${colL(n)}9)`,10):cell(9,tc,0,10)}</row>`);
  const sh3=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane xSplit="1" topLeftCell="B1" activePane="topRight" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="26" customWidth="1"/><col min="2" max="${Math.max(n,4)+1}" width="15" customWidth="1"/></cols><sheetData>${tp.join("")}</sheetData><mergeCells count="${mg.length}">${mg.map(m=>`<mergeCell ref="${m}"/>`).join("")}</mergeCells><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  const s=[];let r=1;const put=(l,v,st,f)=>{s.push(`<row r="${r}">${cell(r,0,l,5)}${f?fc(r,1,v,st):cell(r,1,v,st)}</row>`);r++};
  s.push(`<row r="${r}" ht="26" customHeight="1">${cell(r,0,G("SMED summary"),2)}</row>`);r++;
  put(G("Machine"),A.machine||"",3);put(G("From → To"),(d.from||"")+" → "+(d.to||""),3);put(G("Changeover type"),d.cotype?S3(COT[d.cotype]):"",3);
  put(G("Definition"),G("Last good unit at full speed → first good unit at full speed"),3);
  s.push(`<row r="${r}">${[G("Metric"),BEF,G("After / target")].map((h,i)=>cell(r,i,h,1)).join("")}</row>`);r++;
  const two=(l,a,b,st)=>{s.push(`<row r="${r}">${cell(r,0,l,5)}${cell(r,1,a,st)}${cell(r,2,b,st)}</row>`);r++};
  two(G("Machine stop (min)"),mins(K.b.stop),mins(K.ref.stop),4);const rStop=r-1;
  two(G("Ramp-up (min)"),mins(K.b.ramp),mins(K.ref.ramp),4);
  s.push(`<row r="${r}">${cell(r,0,G("Total changeover (min)"),5)}${fc(r,1,`B${rStop}+B${rStop+1}`,4)}${fc(r,2,`C${rStop}+C${rStop+1}`,4)}</row>`);const rTot=r;r++;
  [["Internal","I"],["External","E"],["Waste","W"]].forEach(([t,k])=>{s.push(`<row r="${r}">${cell(r,0,G(t+" work (min)"),5)}${fc(r,1,`SUMIFS(${D},${R},"${q(BEF)}",${T},"${CODE[k]}")`,4)}${K.hasA?fc(r,2,`SUMIFS(${D},${R},"${q(AFT)}",${T},"${CODE[k]}")`,4):cell(r,2,mins(K.t.by[k]),4)}</row>`);r++});
  s.push(`<row r="${r}">${cell(r,0,G("Reduction"),5)}${cell(r,1,"",6)}${fc(r,2,`IF(B${rTot}=0,"",1-C${rTot}/B${rTot})`,6)}</row>`);r++;
  put(G("Changeovers per month"),K.f,4);const rF=r-1;put(G("Cost of one hour of stop (EGP)"),K.c,7);const rC=r-1;
  put(G("Hours freed per year"),`MAX(0,B${rTot}-C${rTot})/60*B${rF}*12`,4,1);const rH=r-1;put(G("Capacity value per year (EGP)"),`B${rH}*B${rC}`,7,1);
  two(G("Start-up rejects (units)"),pos(d.scrapB,1e7)||"",pos(d.scrapA,1e7)||"",4);put(G("Changeovers sampled"),pos(d.nobs,1e4)||1,4);put(G("Historical median from OEE (min)"),pos(d.basemed,1e4)||"",4);
  put(G("Note"),K.hasA?G("After = timed changeover after improvements."):G("After column is a target estimate from the chosen actions; time a real changeover to confirm."),3);
  const sh2=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="3" width="22" customWidth="1"/></cols><sheetData>${s.join("")}</sheetData></worksheet>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="0.0"/><numFmt numFmtId="165" formatCode="#,##0"/></numFmts><fonts count="4"><font><sz val="10"/><name val="Century Gothic"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Century Gothic"/></font><font><b/><sz val="14"/><color rgb="FF242269"/><name val="Century Gothic"/></font><font><b/><sz val="10"/><color rgb="FF242269"/><name val="Century Gothic"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF242269"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD3DEF2"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FF9FB0D6"/></left><right style="thin"><color rgb="FF9FB0D6"/></right><top style="thin"><color rgb="FF9FB0D6"/></top><bottom style="thin"><color rgb="FF9FB0D6"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="11"><xf/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" wrapText="1" vertical="center"/></xf><xf fontId="2" applyFont="1"/><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="164" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf fontId="3" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1"/></xf><xf numFmtId="9" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="165" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf fontId="3" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf><xf borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf></cellXfs></styleSheet>`;
  const X=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  return makeZip([
    {name:"[Content_Types].xml",data:X+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`},
    {name:"_rels/.rels",data:X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
    {name:"xl/workbook.xml",data:X+`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xesc(SN.sum)}" sheetId="1" r:id="rId2"/><sheet name="${xesc(SN.tpl)}" sheetId="3" r:id="rId4"/><sheet name="${xesc(SN.el)}" sheetId="2" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="2" hidden="1">${xesc(EL)}!$A$2:$L$${last}</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`},
    {name:"xl/_rels/workbook.xml.rels",data:X+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/></Relationships>`},
    {name:"xl/styles.xml",data:styles},{name:"xl/worksheets/sheet1.xml",data:sh1},{name:"xl/worksheets/sheet2.xml",data:sh2},{name:"xl/worksheets/sheet3.xml",data:sh3}]);
}
/* ---------- training example: Formula 1 pit stop (Servier SMED practice session) ---------- */
function example(){
  const E=(n,d,t,a,p,i,nd)=>({n:G(n),o:"1",s:0,d,t,w:t==="W"?(/look/i.test(n)?"search":/driver/i.test(n)?"motion":""):"",a,p,i:G(i),nd});
  const b=[E("Entering the pit lane and positioning by technician",60,"I","in","simp","Marked stop box and a lollipop man guide the driver",5),
    E("The driver gets out of the car",30,"W","elim","","The driver stays in the car",0),
    E("The car is raised manually",120,"I","in","simp","Quick-lift front and rear jacks",2),
    E("Mechanic looks for the toolbox",90,"W","elim","","Tools and wheel guns staged at the box before the car arrives",0),
    E("Mechanic looks for the right tool in the box",60,"W","elim","","One dedicated wheel gun per wheel (shadow board)",0),
    E("4 screws are unscrewed with manual screwdrivers / Wheels are removed",240,"I","in","par","Single centre nut and a pneumatic wheel gun; one crew per wheel",3),
    E("New wheels mounted",120,"I","in","par","New wheels pre-warmed and waiting at each corner",2),
    E("4 screws are screwed manually",200,"I","in","par","Wheel gun on the single centre nut, crews in parallel",2),
    E("The tire pressure is tested",60,"I","ext","","Pressures set in the tyre blankets before the stop",""),
    E("The car is lowered down manually",60,"I","in","simp","Quick-release jacks",1),
    E("The driver gets back in the car",30,"W","elim","","The driver stays in the car",0),
    E("Accelerates until it moves on the track at the racing speed again",30,"I","in","simp","Pit-lane launch on the release light, speed limiter",10)];
  let at=0;b.forEach(e=>{e.s=at;at+=e.d});
  const a=[["Positioning in the marked box",4],["Car lifted by quick jacks",2],["4 wheels changed in parallel (wheel guns)",3],["Car lowered",1],["Launch to racing speed",10]].map(([n,d])=>({n:G(n),o:"1",s:0,d,t:"I",w:"",a:"",p:"",i:"",nd:""}));
  at=0;a.forEach(e=>{e.s=at;at+=e.d});
  return{id:"EX-SMED-F1",type:"SMED",example:true,status:"done",date:"2026-12-09",opened:"2026-12-09",title:G("Formula 1 pit stop: wheel change (SMED practice session)"),title_ar:"Pit stop فورمولا 1: تغيير الكاوتش (تمرين SMED)",
    machine:G("Formula 1 car"),note:G("Training example from the Servier SMED practice session. Times are illustrative."),qa:{},iv:{},cz:{},
    data:{smed:clean({from:G("Medium tyres"),to:G("Hard tyres"),cotype:"fmt",lanes:"1",freq:"2",costh:"",target:"1",team:G("Pit crew"),nobs:"1",basemed:"",scrapB:"",scrapA:"",
      runs:{b:{t0:0,fg:0,fs:0,cur:{},els:b},a:{t0:0,fg:0,fs:0,cur:{},els:a}},kit:G("Wheel guns, jacks and 4 pre-warmed wheels staged at the box before the car arrives"),sop:G("Pit stop choreography: one crew per wheel, fixed positions"),cc:"",training:G("Crew practises the stop before each race"),audit:G("Every stop timed; review after the race")})}}}
window.SMED={blank,clean,steps,bind,sheet,xlsx,kpis,calc,fmt,parseDur,example};
})();
