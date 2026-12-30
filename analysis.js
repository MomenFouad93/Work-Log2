(function(){
"use strict";
/* ===== شغلي | تحليل المشاكل: A3 (مشاكل كبيرة) و 3C (مشاكل صغيرة) ===== */
/* globals from index.html: S, save, toast, $, $$, esc, today, fmt, machines, AI, catAr, CATS, showSuggest */

const ISSUE_CATS=["Breakdown Fixed","Safety","GMP / Quality","Energy & Utilities","Spare Parts Needed","Warehouse Issue","Changeover"];
const isIssue=e=>!!e&&ISSUE_CATS.includes(e.category);
const suggestType=e=>e&&/Kaizen|Cost Saving/.test(e.category)?"Kaizen":((+e.dt||0)>=4||(+e.sav||0)>=20000)?"A3":"3C";
const KZ_CATS=["Kaizen / Improvement","Cost Saving"];
const T2=(ar,en)=>isEN()?(window.I18N&&I18N.isDict()?I18N.fr(en):en):ar;
const TYPES=["JDI","3C","A3","Kaizen","DMAIC","SMED"],COACHED=["3C","A3","Kaizen"],TCOL={JDI:"#FDC300","3C":"#47BFD9",A3:"#F55B41",Kaizen:"#91C361",DMAIC:"#9B7DCD",SMED:"#5B63B7"};
const coached=()=>COACHED.includes(AD.type);
const KZ_KIND={quick:"Quick Kaizen",event:"Kaizen Event",standard:"Standard Kaizen"};
const KZ_STD=[["sop","SOP updated"],["opl","OPL / one-point lesson"],["pm","PM checklist updated"],["training","Team trained"],["visual","Visual control"]];
const A3_IMPACT=[["Q","جودة"],["C","تكلفة"],["D","تسليم"],["S","سلامة"],["CSR","CSR"],["E","بيئة"]];
const FISH=[["materials","MATERIALS","خامات"],["methods","METHODS (PROCESSES)","طرق"],["man","MAN (PEOPLE)","ناس"],["machines","MACHINES (EQUIPMENT)","ماكينات"],["nature","MOTHER NATURE (ENV.)","بيئة"],["measurement","MEASUREMENTS","قياس"]];
const TYPICAL={
 materials:["جودة الخامة أو المواصفات","تشغيلة أو مورد مختلف","قطعة غيار مش أصلية","تأخر توريد القطعة"],
 methods:["مفيش SOP أو مش واضح","خطوات الضبط مش متتبعة","تغيير منتج من غير checklist","الـPM مش بيغطي النقطة دي"],
 man:["تدريب غير كافي","اختلاف بين الورديات","ضغط وقت","المسؤولية مش واضحة"],
 machines:["تآكل","نقص تزييت","ضبط غير صحيح","اهتزاز أو خلوص","سخان أو حساس متدهور"],
 nature:["حرارة أو رطوبة","تراب أو تلوث","تذبذب كهرباء","ضغط هواء أو بخار غير ثابت"],
 measurement:["معايرة منتهية","حساس مش دقيق","مفيش مؤشر يكشف بدري","طريقة قياس مختلفة"]
};
const STD_Q=["std","إيه المفروض يكون عليه الوضع؟ (المعيار أو المتوقع)","مثال: الخط يشتغل 40 شريط/دقيقة من غير توقف"];
const QSETS={
 "Breakdown Fixed":[STD_Q,["dur","العطل وقّف الماكينة قد إيه؟ (ساعات)","مثال: 3"],["rep","ده اتكرر قبل كده؟ كام مرة في آخر 3 شهور؟","مثال: 4 مرات"],["chg","إيه اللي اتغير قبل العطل؟ (قطعة، منتج، صيانة، وردية، ضبط)",""],["sym","إيه العرض أو الإنذار اللي ظهر؟ وإزاي عرفت؟",""],["fix","اتصلّح إزاي دلوقتي؟ وإيه القطعة اللي اتغيرت؟",""],["cost","التكلفة التقريبية (قطع وإنتاج ضايع) بالجنيه؟","مثال: 12000"]],
 "Changeover":[["std","الوقت المعياري لتغيير المنتج؟ (ساعات)","مثال: 3"],["dur","الوقت الفعلي؟ (ساعات)","مثال: 5"],["late","إيه اللي اتأخر؟ (أجزاء ناقصة، تنضيف، فحص جودة، ضبط)",""],["rep","ده بيتكرر في كل تغيير منتج؟","مثال: آخر 3 مرات"],["fix","عملتوا إيه عشان تلحقوا؟",""],["cost","الخسارة التقريبية بالجنيه؟","مثال: 8000"]],
 "GMP / Quality":[STD_Q,["dev","إيه الانحراف بالظبط؟ وكام % أو كام وحدة خارج المعيار؟",""],["lot","المنتج ورقم التشغيلة (Batch)؟",""],["rep","ظهر قبل كده؟ كام مرة؟",""],["chg","إيه اللي اتغير قبل ما يظهر؟",""],["fix","اتعمل إيه فوراً؟ (حجز، فحص، إعادة)",""],["cost","التكلفة أو الكمية المرفوضة؟",""]],
 "Safety":[["std","إيه إجراء الأمان المفروض يتتبع؟","مثال: LOTO قبل أي تدخل"],["inj","كان فيه إصابة أو قرب إصابة؟ إيه الخطر؟",""],["bar","إيه حاجز الحماية اللي فشل أو ما كانش موجود؟",""],["rep","شفته قبل كده؟",""],["fix","اتعمل إيه فوراً؟",""]],
 "Energy & Utilities":[["std","الاستهلاك الطبيعي؟","مثال: 120 kWh لكل ساعة"],["dur","الاستهلاك الفعلي، ومن إمتى؟",""],["loc","فين التسريب أو الهدر؟",""],["fix","اتعمل إيه مؤقتاً؟",""],["cost","التكلفة التقريبية في الشهر؟","مثال: 15000"]],
 "Spare Parts Needed":[["part","القطعة وكودها وعددها؟",""],["stock","المتاح في المخزن؟ ومدة التوريد؟",""],["imp","لو القطعة مش موجودة إيه اللي هيقف؟",""],["rep","القطعة دي خلصت قبل كده؟",""],["fix","بديل مؤقت؟",""],["cost","سعر القطعة وتكلفة التوقف؟",""]],
 "Warehouse Issue":[["part","القطعة وكودها؟",""],["what","إيه اللي حصل في الصرف أو المخزن؟ (قطعة غلط، ناقص، تأخير)",""],["rep","ده بيتكرر؟",""],["imp","إيه الأثر على الشغل؟",""],["fix","اتعمل إيه فوراً؟",""]],
 "default":[STD_Q,["dur","المشكلة أثرت على الشغل قد إيه؟ (ساعات)",""],["rep","اتكررت قبل كده؟ كام مرة؟",""],["chg","إيه اللي اتغير قبلها؟",""],["fix","اتعمل إيه فوراً؟",""],["cost","التكلفة التقريبية بالجنيه؟",""]]
};
const qsetOf=c=>QSETS[c]||QSETS.default;
const uid=()=>"AN-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const getP=(o,p)=>p.split(".").reduce((a,k)=>a==null?a:a[k],o);
function setP(o,p,v){const ks=p.split(".");let a=o;for(let i=0;i<ks.length-1;i++){const k=ks[i];if(a[k]==null)a[k]=/^\d+$/.test(ks[i+1])?[]:{};a=a[k]}a[ks[ks.length-1]]=v}
const arr=(n,f)=>Array.from({length:n},f);
const blankRows=n=>arr(n,()=>({activity:"",who:"",start:"",due:"",status:""}));
const dmy=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");return m?`${m[3]}/${m[2]}/${m[1]}`:(s||"")};

function blankData(type){
  if(type==="SMED")return{smed:SMED.blank()};
  if(type==="JDI")return{jdi:{problem:"",gemba:"",action:"",owner:"",due:"",pdca:"",effective:"",evidence:""}};
  if(type==="DMAIC")return{dm:{problem:"",goal:"",scope:"",ctq:"",business:"",sponsor:"",lead:"",belt:"",team:"",metric:"",unit:"",baseline:"",target:"",data_plan:"",msa:"",
    sipoc:"",voc:"",risk:"",causes:"",verified:"",solutions:"",pilot:"",result:"",control_plan:"",owner:"",sop:"",sustain:"",gates:{D:"",M:"",A:"",I:"",C:""}}};
  if(type==="Kaizen")return{kz:{no:"",title:"",area:"",machine:"",leader:"",team:"",start:today(),end:"",kind:"quick",loss:[],impact:[],before:"",target:"",whys:["","","",""],root_cause:"",improvement:"",after:"",
    results:arr(4,()=>({kpi:"",unit:"",before:"",after:""})),benefit_egp:"",benefit_h:"",intangible:"",std:[],std_note:"",horizontal:"",prepared:"",prepared_date:"",checked:"",checked_date:"",approved:"",approved_date:""}};
  if(type==="3C")return{c3:{initials:"",date:today(),concern:"",cause:"",containment:"",countermeasure:"",observations:""}};
  return{a3:{originator:"",scope:"",process:"",opened:today(),closed:"",impact:[],what:"",who:"",where:"",when_date:"",when_time:"",how_know:"",how_much:"",redefined:"",
    fishbone:{materials:[],methods:[],man:[],machines:[],nature:[],measurement:[]},plausible:"",whys:["","","","",""],root_cause:"",ideas:arr(9,()=>({text:"",impact:"",effort:""})),solution:"",
    actions:blankRows(8),metrics:arr(3,()=>({name:"",baseline:"",goal:"",current:""})),comments:"",followups:blankRows(4)}};
}
function setOwner(A,p){const d=A.data;if(d.c3)d.c3.initials=initials(p.name);else if(d.a3)d.a3.originator=p.name||"";else if(d.kz)d.kz.leader=p.name||"";
  else if(d.jdi){d.jdi.owner=p.name||"";d.jdi.due=METH.addDays(A.opened||today(),METH.days("JDI"))}else if(d.dm)d.dm.lead=p.name||"";else if(d.smed)d.smed.team=p.name||""}
/* text carried up when a problem is escalated (JDI -> 3C -> A3 -> DMAIC) */
function srcText(s){const t=srcText0(s),iv=s.iv&&s.iv.sym&&s.iv.sym.t||"";return t&&t!==s.title?t:(iv||t)}
function srcText0(s){const d=s.data||{};
  if(d.jdi)return [d.jdi.problem,d.jdi.action?"JDI tried: "+d.jdi.action+" (problem not gone)":"",d.jdi.evidence].filter(Boolean).join("\n");
  if(d.c3)return [d.c3.concern,d.c3.cause?"Cause (3C): "+d.c3.cause:"",d.c3.countermeasure?"Countermeasure tried: "+d.c3.countermeasure+" (problem not gone)":""].filter(Boolean).join("\n");
  if(d.a3)return [d.a3.redefined||d.a3.what,d.a3.root_cause?"Root cause (A3): "+d.a3.root_cause:"",d.a3.solution?"Solution tried: "+d.a3.solution+" (problem not gone)":""].filter(Boolean).join("\n");
  return s.title||""}
function initials(n){return String(n||"").trim().split(/\s+/).map(w=>w[0]||"").join("").toUpperCase().slice(0,3)}

/* ---------- storage ---------- */
const ANS=()=>(S.analyses=S.analyses||[]);
function anSave(){const i=ANS().findIndex(x=>x.id===AD.id);AD.updated=new Date().toISOString();if(i>=0)ANS()[i]=AD;else ANS().push(AD);save();if(AD.cilt)ciltLinksSync()}
function anOf(entryId){return ANS().filter(a=>a.entryId===entryId)}
function cleanAnalysis(a){const o=cleanAnalysis0(a);if(!o)return o;const d=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:"";
  o.opened=d(a.opened)||o.date;o.closedOn=d(a.closedOn);if(TYPES.includes(a.esc))o.esc=a.esc;o.d6=Array.isArray(a.d6)?a.d6.filter(k=>METH.D6.includes(k)).slice(0,6):[];if(a.from&&/^AN-[\w-]{1,40}$/.test(String(a.from)))o.from=String(a.from);const ci=cleanCilt(a.cilt);if(ci)o.cilt=ci;const ph=cleanPh(a.photos);if(ph.length)o.photos=ph;return o}
function cleanAnalysis0(a){
  if(!a||typeof a!=="object"||!/^AN-/.test(String(a.id||""))||!TYPES.includes(a.type))return null;
  const b=blankData(a.type),d=a.data||{};
  const merge=(t,s)=>{if(Array.isArray(t)){if(!Array.isArray(s))return t;return t.map((x,i)=>i in s?merge(x,s[i]):x).concat(s.length>t.length&&typeof t[0]!=="object"?s.slice(t.length).map(String).slice(0,60):[])}
    if(t&&typeof t==="object"){const o={};for(const k in t)o[k]=merge(t[k],s&&typeof s==="object"?s[k]:undefined);return o}
    return typeof s==="string"||typeof s==="number"?String(s).slice(0,8000):t};
  return{id:String(a.id),entryId:a.entryId?String(a.entryId):null,type:a.type,title:String(a.title||"").slice(0,120),machine:String(a.machine||"").slice(0,200),date:/^\d{4}-\d{2}-\d{2}$/.test(a.date)?a.date:today(),
    data:a.type==="SMED"?{smed:SMED.clean(d.smed)}:merge(b,d),qa:a.qa&&typeof a.qa==="object"?Object.fromEntries(Object.entries(a.qa).slice(0,20).map(([k,v])=>[k.slice(0,20),String(v).slice(0,500)])):{},updated:String(a.updated||""),status:a.status==="done"?"done":"draft",cat:typeof a.cat==="string"?a.cat.slice(0,40):"",iv:legacyIv(a),cz:cleanCz(a.cz),tri:a.tri&&typeof a.tri==="object"?Object.fromEntries(Object.entries(a.tri).filter(([k,v])=>/^tr_[a-z]{1,10}$/.test(k)&&typeof v==="string").map(([k,v])=>[k,v.slice(0,20)])):undefined};
}

function legacyIv(a){const iv=cleanIv(a.iv);if(Object.keys(iv).length||!a.qa||typeof a.qa!=="object")return iv;const q=a.qa,t=k=>typeof q[k]==="string"&&q[k].trim()?q[k].trim().slice(0,500):"";
  if(t("std"))iv.std={t:t("std")};if(t("fix"))iv.fix={t:t("fix")};if(t("sym"))iv.sym={t:t("sym")};if(t("chg"))iv.chg={t:t("chg")};if(t("rep"))iv.rep={t:t("rep")};if(t("dur")&&!isNaN(parseFloat(t("dur"))))iv.dur={v:String(parseFloat(t("dur")))};if(t("cost")&&!isNaN(parseFloat(t("cost"))))iv.cost={v:String(parseFloat(t("cost")))};return iv}
const okv=z=>typeof z==="string"||typeof z==="number";
function cleanIv(v){const o={};if(!v||typeof v!=="object")return o;for(const [k,x] of Object.entries(v).slice(0,40)){if(!/^[a-z0-9_]{1,24}$/.test(k)||/^(__proto__|constructor|prototype)$/.test(k)||!x||typeof x!=="object")continue;const y={};
  if(Array.isArray(x.v))y.v=x.v.filter(okv).slice(0,20).map(z=>String(z).slice(0,40));else if(okv(x.v))y.v=String(x.v).slice(0,40);if(typeof x.t==="string")y.t=x.t.slice(0,8000);o[k]=y}return o}
function cleanCz(z){if(!z||typeof z!=="object")return{};let j;try{j=JSON.stringify(z)}catch(e){return{}}if(j.length>200000)return{};const o=JSON.parse(j),out={};
  const ids=l=>Array.isArray(l)?l.filter(x=>typeof x==="string"&&/^[a-z0-9_]{1,40}$/.test(x)).slice(0,30):undefined;
  if(o.st&&typeof o.st==="object"){out.st={};for(const [k,v] of Object.entries(o.st))if(/^[a-z0-9_]{1,40}$/.test(k)&&(v==="ok"||v==="no"))out.st[k]=v}
  if(ids(o.pc))out.pc=ids(o.pc);if(ids(o.pk))out.pk=ids(o.pk);
  if(Array.isArray(o.cc))out.cc=o.cc.slice(0,12).filter(x=>x&&typeof x.text==="string").map(x=>({text:x.text.slice(0,140),fish:["materials","methods","man","machines","nature","measurement"].includes(x.fish)?x.fish:"methods",st:x.st==="ok"?"ok":""}));
  if(Array.isArray(o.cm))out.cm=o.cm.filter(x=>typeof x==="string").slice(0,10).map(x=>x.slice(0,160));
  if(typeof o.ps==="string")out.ps=o.ps.slice(0,8000);if(o.lang==="ar"||o.lang==="en")out.lang=o.lang;
  if(o.ai&&typeof o.ai==="object"&&window.COACH){const n=COACH.normAi(o.ai);if(n)out.ai=n}
  const qa=l=>Array.isArray(l)?l.filter(x=>x&&typeof x==="object").slice(-12).map(x=>({q:String(x.q||"").slice(0,200),a:String(x.a||"").slice(0,500)})):undefined;
  if(qa(o.aiHist))out.aiHist=qa(o.aiHist);if(qa(o.aiqa))out.aiqa=qa(o.aiqa);
  if(o.ev&&typeof o.ev==="object"){out.ev={};for(const [k,v] of Object.entries(o.ev).slice(0,40))if(/^[a-z0-9_]{1,40}$/.test(k)&&v&&typeof v==="object")out.ev[k]={k:["measured","seen","trend","swap"].includes(v.k)?v.k:"",t:String(v.t||"").slice(0,300)}}
  for(const f of["pcAuto","pcUser","psEd"])if(o[f])out[f]=1;for(const f of["dn","dm"])if(typeof o[f]==="string")out[f]=o[f].slice(0,300);
  return out}
/* ---------- start / wizard ---------- */
let AD=null,anStep=0,anFrom=null;
function startAnalysis(type,entry,tri,src){
  const e=entry||null,ex=e&&anOf(e.id).find(a=>a.type===type);
  if(ex){openWizard(ex,0);return}
  AD={id:uid(),entryId:e?e.id:null,type,title:e?e.title:"",machine:e?e.machine:"",date:e?e.date:today(),opened:today(),data:blankData(type),qa:{},iv:{},cz:{},cat:e?e.category:"",updated:"",status:"draft"};
  if(tri&&Object.keys(tri).length)AD.tri=Object.assign({},tri);
  AD.d6=tri&&Array.isArray(tri.d6)?tri.d6.slice():(e&&METH.CAT6[e.category]?[METH.CAT6[e.category]]:[]);
  if(tri){if(tri.tr_rep&&type!=="Kaizen")AD.iv.rep={v:tri.tr_rep};if(!e&&tri.tr_crit==="gmp")AD.cat="GMP / Quality";if(!e&&tri.tr_crit==="safety")AD.cat="Safety";if(type==="Kaizen"&&tri.tr_size)AD.iv.kz_kind={v:tri.tr_size==="small"?"quick":"event"}}
  if(e){const d=String(e.desc||e.title||"").slice(0,500);if(type==="Kaizen")AD.iv.kz_before={t:d};else{AD.iv.sym={t:d};if(+e.dt)AD.iv.dur={v:String(e.dt)}}}
  const p=S.profile||{};setOwner(AD,p);
  if(e&&AD.data.jdi)AD.data.jdi.problem=String(e.desc||e.title||"").slice(0,800);
  if(e&&AD.data.dm)AD.data.dm.problem=String(e.desc||e.title||"").slice(0,800);
  if(src){AD.from=src.id;AD.title=src.title;AD.machine=src.machine;AD.cat=src.cat||AD.cat;if(src.cilt){AD.cilt=Object.assign({},src.cilt,{linked:new Date().toISOString()});if(src.photos)AD.photos=src.photos.slice()}const tx=srcText(src).slice(0,1200);
    if(type==="DMAIC"){AD.data.dm.problem=tx;if(src.data&&src.data.a3)AD.data.dm.causes=src.data.a3.root_cause||""}else if(tx)AD.iv.sym={t:tx.slice(0,800)}}
  openWizard(AD,0);
}
let anStart="";/* the sheet as it was when the wizard opened */
function openWizard(a,step){AD=a;anStart=JSON.stringify(a.data);anStep=step||0;$("#anWiz").classList.add("show");renderStep()}
const IVW=[()=>T2("أسئلة سريعة (اختيارات)","Quick questions (tap)"),stepIv],COA=[()=>T2("المساعد: راجع وفكّر معايا","Coach: review and think it through"),stepCoach];
function headHtml(){
  if(AD.entryId)return `<div class="hint" style="background:#E8EEFB;color:#242269" dir="auto">${esc(AD.title)} · ${esc(AD.machine)}</div>`;
  return `<label>${T2("العنوان","Title")}</label><input id="gTitle" dir="auto" maxlength="120" value="${esc(AD.title||"")}"><label>${T2("الماكينة","Machine")}</label><select id="gMach"><option value="">${T2("اختار","Choose")}</option>${machines().map(m=>`<option ${m.name===AD.machine?"selected":""}>${esc(m.name)}</option>`).join("")}</select>`}
const chipsOf=(attr,list,cur)=>`<div class="chips">${list.map(([v,n])=>`<button type="button" ${attr}="${v}" class="${cur===v?"on":""}">${n}</button>`).join("")}</div>`;
function stepJdiAct(){const j=AD.data.jdi;
  return fieldsStep([["jdi.action",T2("الإجراء اللي هتعمله دلوقتي","The action you will do now"),"ta",4],["jdi.owner",T2("مين هيعمله","Owner"),"in"],["jdi.due",T2("الميعاد (المعيار: خلال يومين)","Due (standard: within 2 days)"),"date"]])
   +`<label>${T2("الحالة (PDCA)","Status (PDCA)")}</label>`+chipsOf("data-pdca",[["P","Plan"],["D","Do"],["C","Check"],["A","Act"]],j.pdca)}
function stepJdiChk(){const j=AD.data.jdi;
  return `<label>${T2("المشكلة اختفت تماماً؟","Did the problem fully disappear?")}</label>`+chipsOf("data-eff",[["yes",T2("أيوه","Yes")],["no",T2("لأ","No")]],j.effective)
   +fieldsStep([["jdi.evidence",T2("الدليل: شفت إيه أو قست إيه بعد الإجراء؟","Evidence: what did you see or measure after the action?"),"ta",3]])
   +(j.effective==="no"?`<div class="hint">${T2("ما تقفلهاش. حسب شجرة القرار اطلع لـ 3C: احتواء، سبب في الـGemba، وحل دائم.","Do not close it. Per the decision tree, go up to a 3C: containment, cause at the Gemba, permanent fix.")}</div><button type="button" class="btn main block" id="escBtn">${T2("صعّدها لـ 3C","Escalate to 3C")}</button>`:"")}
function gate(k,i){const g=AD.data.dm.gates[k],p=METH.plan(AD),m=p.ms[i];
  return `<div class="hint" style="background:#F1ECFA;color:#4B2E83">${T2("ميعاد المرحلة حسب المعيار","Phase due per standard")}: <b>${m?esc(dmy(m.date)):""}</b></div><div class="chips"><button type="button" data-gate="${k}" class="${g?"on":""}">${g?T2("الـSponsor وافق على المرحلة ","Tollgate approved ")+esc(dmy(g)):T2("الـSponsor وافق على المرحلة (Tollgate)","Tollgate approved by the sponsor")}</button></div>`}
function dmStep(k,i,list,extra){return ()=>(k==="D"?headHtml():"")+fieldsStep(list)+(extra?extra():"")+gate(k,i)}
const smCtx={get AD(){return AD},save:()=>anSave(),rerender:()=>renderStep(),fieldsStep:l=>fieldsStep(l),headHtml:()=>headHtml(),run:"b",lane:"1"};
function stepsOf(){
  if(AD.type==="SMED")return SMED.steps(smCtx);
  if(AD.type==="JDI")return[[()=>T2("المشكلة والـGemba","Problem and Gemba"),()=>headHtml()+fieldsStep([["jdi.problem",T2("إيه المشكلة؟ وإيه المفروض يكون (المعيار)؟","What is the problem? What should it be (standard)?"),"ta",4],["jdi.gemba",T2("شفت إيه في الـGemba؟","What did you see at the Gemba?"),"ta",3]])],
    [()=>T2("الإجراء (Just do it)","Action (just do it)"),stepJdiAct],[()=>T2("اتأكد من الفعالية","Check effectiveness"),stepJdiChk]];
  if(AD.type==="DMAIC")return[
    [()=>"Define",dmStep("D",0,[["dm.problem","Problem statement","ta",3],["dm.goal",T2("الهدف (SMART: رقم وميعاد)","Goal (SMART: number and date)"),"ta",2],["dm.scope","Scope (in / out)","ta",2],["dm.sipoc","SIPOC (Suppliers, Inputs, Process, Outputs, Customers)","ta",3],["dm.voc",T2("صوت العميل (VOC) ← CTQ","Voice of the customer (VOC) → CTQ"),"ta",2],["dm.ctq","CTQ (Critical to Quality)","in"],["dm.business","Business case","ta",2],["dm.sponsor","Sponsor / Champion","in"],["dm.lead",T2("قائد المشروع","Project lead"),"in"],["dm.team",T2("الفريق","Team"),"in"]],
      ()=>`<label>${T2("مستوى قائد المشروع","Lead belt level")}</label>`+chipsOf("data-belt",[["GB","Green Belt"],["BB","Black Belt"]],AD.data.dm.belt))],
    [()=>"Measure",dmStep("M",1,[["dm.metric",T2("المؤشر (Y) وتعريفه التشغيلي","Metric (Y) and its operational definition"),"ta",2],["dm.unit",T2("الوحدة","Unit"),"in"],["dm.data_plan",T2("خطة جمع البيانات (إيه، منين، كام عينة، مين)","Data collection plan (what, where, sample size, who)"),"ta",3],["dm.msa",T2("نظام القياس اتأكد قبل الـbaseline؟ (MSA / Gage R&R)","Measurement system proven before the baseline? (MSA / Gage R&R)"),"ta",2],["dm.baseline",T2("الـBaseline والـcapability (Cpk أو DPMO)","Baseline and capability (Cpk or DPMO)"),"ta",2]])],
    [()=>"Analyze",dmStep("A",2,[["dm.causes",T2("الأسباب الجذرية المحتملة (Xs)","Potential root causes (Xs)"),"ta",4],["dm.verified",T2("اتأكدت إزاي بالبيانات؟ (Pareto، hypothesis test، regression)","How verified with data? (Pareto, hypothesis test, regression)"),"ta",3]])],
    [()=>"Improve",dmStep("I",3,[["dm.solutions",T2("الحلول المختارة","Selected solutions"),"ta",3],["dm.risk",T2("تقييم مخاطر الحل (FMEA) و change control وموافقة الـQA","Solution risk (FMEA), GMP change control and QA approval"),"ta",2],["dm.pilot",T2("التجربة (Pilot): فين وإمتى","Pilot: where and when"),"ta",2],["dm.result",T2("النتيجة مقابل الـbaseline","Result vs baseline"),"ta",2]])],
    [()=>"Control",dmStep("C",4,[["dm.control_plan","Control plan (SPC / checks / reaction plan)","ta",3],["dm.owner",T2("صاحب العملية بعد التسليم","Process owner after handover"),"in"],["dm.sop",T2("الـSOP اللي اتعدلت","SOPs updated"),"in"],["dm.sustain",T2("متابعة بعد القفل: المؤشر بعد 3 شهور","Post-closure check: metric after 3 months"),"ta",2]])]];
  if(AD.type==="3C")return[IVW,COA,[()=>"1. Concern",()=>fieldsStep([["c3.concern",T2("إيه المشكلة أو الانحراف؟ وإيه المعيار المتوقع؟","What is the problem/deviation? What is the standard?"),"ta",6]])],
   [()=>"3A. Containment",()=>fieldsStep([["c3.containment",T2("اتصرف فوراً: حل مؤقت يوقف الأعراض ويحمي المنتج والعميل. هل بيمنع المشكلة تنتشر؟","Act immediately: a temporary fix that stops the symptom and protects product and customer. Does it stop the problem spreading?"),"ta",6]])],[()=>"2. Cause",stepCause],
   [()=>"3B. Countermeasure",()=>fieldsStep([["c3.countermeasure",T2("حل دائم يشيل السبب الجذري. كل إجراء ومين هيعمله وإمتى","Permanent fix for the root cause: each action, who and when"),"ta",7]])],
   [()=>T2("ملاحظات وتأكيد","Observations and sign-off"),()=>fieldsStep([["c3.observations",T2("فحوصات اتعملت، ملاحظات، معلومات جديدة","Checks done, observations, new insights"),"ta",4],["c3.initials",T2("الحروف الأولى","Initials"),"in"],["c3.date",T2("التاريخ","Date"),"date"]])]];
  if(AD.type==="Kaizen")return[IVW,COA,[()=>T2("بيانات الـKaizen","Kaizen details"),stepKzHead],[()=>T2("1-2. الوضع الحالي والهدف","1-2. Before and target"),()=>fieldsStep([["kz.before",T2("الوضع الحالي بالأرقام (Before)","Current situation with numbers (Before)"),"ta",6],["kz.target",T2("الهدف بالأرقام","Target with numbers"),"ta",3]])],
   [()=>T2("3. السبب الجذري (ليه-ليه)","3. Root cause (why-why)"),()=>[0,1,2,3].map(i=>`<label>Why ${i+1}?</label><input data-p="kz.whys.${i}" dir="auto" value="${val("kz.whys."+i)}">`).join("")+fieldsStep([["kz.root_cause","Root cause","ta",2]])],
   [()=>T2("4-5. التحسين والوضع بعده","4-5. Improvement and after"),()=>fieldsStep([["kz.improvement",T2("التحسين اللي اتعمل وإزاي","What was changed and how"),"ta",6],["kz.after",T2("الوضع بعد التحسين بالأرقام","Situation after, with numbers"),"ta",4]])],
   [()=>T2("6. النتائج","6. Results"),stepKzRes],[()=>T2("7-8. التثبيت والتوقيع","7-8. Standardize and sign-off"),stepKzStd]];
  return[IVW,COA,[()=>T2("البيانات الأساسية","Basic data"),stepHead],[()=>T2("وصف المشكلة 5W2H","Problem description 5W2H"),stepProb],[()=>T2("أسباب محتملة (Fishbone)","Potential causes (Fishbone)"),stepFish],[()=>"5 Whys",stepWhys],[()=>T2("أفكار الحلول","Solution ideas"),stepIdeas],[()=>T2("خطة التنفيذ","Action plan"),()=>rowsStep("a3.actions","Action Plan",8)],[()=>T2("التقييم والمتابعة","Assessment and follow-up"),stepAssess]];
}
function stepIv(){return window.COACH?COACH.interviewHtml(AD):'<div class="hint">coach.js missing</div>'}
function stepCoach(){if(AD.qa&&Object.keys(AD.qa).length&&!Object.keys(AD.iv||{}).length)seedFromQA();return window.COACH?COACH.coachHtml(AD):""}
function switchTool(t){if(!TYPES.includes(t)||t===AD.type)return;const filled=JSON.stringify(AD.data).replace(/"(date|opened|start|kind)":"[^"]*"/g,"").match(/"[^"]{3,}"(?=[,}\]])/g);if(filled&&filled.length>6&&!confirm(T2("النموذج فيه كلام. التحويل هيبدأ نموذج جديد بنفس الإجابات. تمام؟","The sheet has content. Switching starts a new sheet from the same answers. OK?")))return;
  AD.type=t;AD.data=blankData(t);const p=S.profile||{};setOwner(AD,p);delete AD.cz.pc;delete AD.cz.pk;anSave();anStep=0;renderStep();toast(T2("اتحوّل لـ","Switched to ")+t+T2(". كمّل الأسئلة",". Complete the questions"))}
function renderStep(){
  if(window.COACH&&renderStep.last!==AD.id+"|"+anStep)COACH.stopMic(); /* same step redrawn (an option tapped): the mic keeps going */
  const st=stepsOf();anStep=Math.max(0,Math.min(anStep,st.length-1));
  $("#anWizTitle").textContent=AD.type+" | "+(AD.title||T2("تحليل جديد","New analysis"));
  $("#anProg").innerHTML=st.map((s,i)=>`<i class="${i<anStep?"d":i===anStep?"c":""}"></i>`).join("");
  $("#anStepName").textContent=T2(`خطوة ${anStep+1} من ${st.length}: `,`Step ${anStep+1} of ${st.length}: `)+st[anStep][0]();
  const keep=$("#anBody").scrollTop,same=renderStep.last===AD.id+"|"+anStep;renderStep.last=AD.id+"|"+anStep;
  const d6row=anStep===0?`<div class="d6row"><span>${T2("الفجوة في الـ6D:","6D gap:")}</span>${METH.D6.map(k=>`<button type="button" data-d6="${k}" class="${(AD.d6||[]).includes(k)?"on":""}" style="--c:${METH.D6C[k]}">${esc(METH.d6name(k))}</button>`).join("")}</div>`:"";
  $("#anBody").innerHTML=ciltBanner(AD)+(window.METH?METH.banner(AD):"")+d6row+st[anStep][1]();bindBody();bindCilt($("#anBody"),AD);
  $$("#anBody [data-d6]").forEach(b=>b.onclick=()=>{const l=AD.d6=AD.d6||[],k=b.dataset.d6,i=l.indexOf(k);if(i<0)l.push(k);else l.splice(i,1);b.classList.toggle("on")});
  const rr=()=>{renderStep()};
  if(anStep===0&&window.COACH&&coached())COACH.bindInterview($("#anBody"),AD,rr);
  else if(anStep===1&&window.COACH&&coached())COACH.bindCoach($("#anBody"),AD,rr,switchTool,()=>{anSave();anStep=2;renderStep();toast(T2("النموذج اتملى. راجع كل خطوة وعدّل","Sheet filled. Review each step and edit"))});
  else if(window.COACH)COACH.addMics($("#anBody"));
  $("#anBack").style.visibility=anStep?"visible":"hidden";
  $("#anNext").textContent=anStep===st.length-1?T2("خلّص وشوف النموذج","Finish and view the sheet"):anStep===1&&coached()?T2("ارسم النموذج وكمّل","Build sheet and continue"):T2("التالي","Next");
  $("#anBody").scrollTop=same?keep:0;
}
function bindBody(){
  $$("#anBody [data-p]").forEach(el=>{el.oninput=()=>{setP(AD.data,el.dataset.p,el.value)}});
  $$("#anBody [data-q]").forEach(el=>{el.oninput=()=>{AD.qa[el.dataset.q]=el.value}});
  $$("#anBody [data-chip]").forEach(b=>b.onclick=()=>{const [k,t]=b.dataset.chip.split("|"),a=AD.data.a3.fishbone[k];if(!a.includes(t)&&a.length<6){a.push(t);renderStep()}});
  $$("#anBody [data-imp]").forEach(b=>b.onclick=()=>{const l=AD.data.a3.impact,k=b.dataset.imp,i=l.indexOf(k);if(i<0)l.push(k);else l.splice(i,1);b.classList.toggle("on")});
  const tg=(l,v)=>{const i=l.indexOf(v);if(i<0)l.push(v);else l.splice(i,1)};
  $$("#anBody [data-kzk]").forEach(b=>b.onclick=()=>{AD.data.kz.kind=b.dataset.kzk;$$("#anBody [data-kzk]").forEach(x=>x.classList.toggle("on",x===b))});
  $$("#anBody [data-kzi]").forEach(b=>b.onclick=()=>{tg(AD.data.kz.impact,b.dataset.kzi);b.classList.toggle("on")});
  $$("#anBody [data-kzl]").forEach(b=>b.onclick=()=>{tg(AD.data.kz.loss,b.dataset.kzl);b.classList.toggle("on")});
  $$("#anBody [data-kzs]").forEach(b=>b.onclick=()=>{tg(AD.data.kz.std,b.dataset.kzs);b.classList.toggle("on")});
  if(AD.type==="SMED")SMED.bind($("#anBody"),smCtx);
  const gt=$("#gTitle");if(gt)gt.oninput=()=>{AD.title=gt.value.trim()};const gm=$("#gMach");if(gm)gm.onchange=()=>{AD.machine=gm.value};
  $$("#anBody [data-pdca]").forEach(b=>b.onclick=()=>{AD.data.jdi.pdca=AD.data.jdi.pdca===b.dataset.pdca?"":b.dataset.pdca;renderStep()});
  $$("#anBody [data-eff]").forEach(b=>b.onclick=()=>{AD.data.jdi.effective=AD.data.jdi.effective===b.dataset.eff?"":b.dataset.eff;renderStep()});
  $$("#anBody [data-belt]").forEach(b=>b.onclick=()=>{AD.data.dm.belt=AD.data.dm.belt===b.dataset.belt?"":b.dataset.belt;renderStep()});
  $$("#anBody [data-gate]").forEach(b=>b.onclick=()=>{const d=AD.data.dm,g=d.gates,k=b.dataset.gate,ks="DMAIC",i=ks.indexOf(k);
    if(g[k]){if(ks.slice(i+1).split("").some(x=>g[x])){toast(T2("فيه مرحلة بعدها اتوافق عليها. الغيها الأول","A later phase is already approved. Undo it first"));return}g[k]="";anSave();renderStep();return}
    if(i>0&&!g[ks[i-1]]){toast(T2("لازم المرحلة اللي قبلها تتوافق الأول","The previous phase must be approved first"));return}
    const need={D:["problem","goal","scope","ctq","sponsor"],M:["data_plan","msa","baseline"],A:["verified"],I:["pilot","result"],C:["control_plan","owner"]}[k].filter(f=>!String(d[f]||"").trim());
    const NMA={goal:"الهدف",data_plan:"خطة جمع البيانات",baseline:"الـBaseline",verified:"اتأكدت إزاي بالبيانات",pilot:"التجربة (Pilot)",result:"النتيجة",owner:"صاحب العملية"};
    const NM={problem:"Problem statement",goal:"Goal",scope:"Scope",ctq:"CTQ",sponsor:"Sponsor",data_plan:"Data plan",msa:"MSA",baseline:"Baseline",verified:"Verified by data",pilot:"Pilot",result:"Result",control_plan:"Control plan",owner:"Process owner"};
    if(need.length){toast(T2("كمّل الأول: ","Fill in first: ")+need.map(f=>T2(NMA[f]||NM[f]||f,NM[f]||f)).join(!isEN()?"، ":window.I18N&&I18N.lang()==="zh"?"、":", "));return}
    g[k]=today();anSave();renderStep()});
  const eb=$("#escBtn");if(eb)eb.onclick=()=>{const src=AD;src.closedOn=today();src.esc=METH.NEXT[src.type];anSave();$("#anWiz").classList.remove("show");startAnalysis(METH.NEXT[src.type],src.entryId?S.entries.find(x=>x.id===src.entryId):null,null,src)};
  $$("#anBody [data-fish]").forEach(el=>{el.oninput=()=>{AD.data.a3.fishbone[el.dataset.fish]=el.value.split("\n").map(x=>x.trim()).filter(Boolean).slice(0,6)}});
  const sg=$("#anSolSug");if(sg)sg.onclick=()=>{const l=AD.data.a3.ideas.map((x,i)=>[x,i+1]).filter(([x])=>x.text&&x.impact==="H"&&x.effort==="L");AD.data.a3.solution=l.length?T2("حلول سريعة: ","Quick win(s): ")+l.map(([x,i])=>i+". "+x.text).join("; "):AD.data.a3.solution;renderStep()};
}
const val=p=>esc(getP(AD.data,p)||"");
function fieldsStep(list){return list.map(([p,l,t,r])=>`<label>${l}</label>`+(t==="ta"?`<textarea data-p="${p}" dir="auto" rows="${r||3}" style="min-height:${(r||3)*26}px">${val(p)}</textarea>`:`<input data-p="${p}" dir="auto" ${t==="date"?'type="date"':""} value="${val(p)}">`)).join("")}
function entryOf(){return AD.entryId?S.entries.find(x=>x.id===AD.entryId)||null:null}
function entryCat(){const e=entryOf();return e?e.category:"default"}
function stepHead(){const l=A3_IMPACT.map(([k,n])=>`<button type="button" data-imp="${k}" class="${AD.data.a3.impact.includes(k)?"on":""}">${k} <small>${n}</small></button>`).join("");
  return fieldsStep([["a3.originator","Originator (صاحب التحليل)","in"],["a3.scope","Scope (المنطقة، الخط، القسم)","in"],["a3.process","Process Name","in"],["a3.opened","تاريخ الفتح","date"],["a3.closed","تاريخ الإغلاق (لو اتقفل)","date"]])+`<label>6D impact (اتأثر إيه؟)</label><div class="chips">${l}</div>`}
function stepProb(){return fieldsStep([["a3.what","What happened? إيه اللي حصل","ta",3],["a3.who","Who? مين اكتشفها","in"],["a3.where","Where? حصلت فين","in"],["a3.when_date","When? التاريخ","date"],["a3.when_time","Time / Shift","in"],["a3.how_know","How do we know? إزاي عرفنا","in"],["a3.how_much","How much? (KPI، خسائر، وقت، جنيه)","ta",2],["a3.redefined","Redefine problem statement: المعيار، الفعلي، الفجوة بالأرقام","ta",2]])}
function stepFish(){
  return '<div class="muted" style="margin-bottom:8px">اكتب كل سبب محتمل في سطر (حد أقصى 6). اضغط على اقتراح عشان يتضاف.</div>'+FISH.map(([k,en,ar])=>{const cur=AD.data.a3.fishbone[k]||[];
    return `<label>${en}${isEN()?"":` <small class="muted">${ar}</small>`}</label><textarea data-fish="${k}" dir="auto" rows="2">${esc(cur.join("\n"))}</textarea><div class="chips" style="margin-top:4px">${TYPICAL[k].map(t=>isEN()&&window.I18N?I18N.tr(t):t).filter(t=>!cur.includes(t)).map(t=>`<button type="button" class="gl" data-chip="${k}|${esc(t)}">+ ${esc(t)}</button>`).join("")}</div>`}).join("")
   +fieldsStep([["a3.plausible","أرجح سبب أساسي (More plausible primary cause)","ta",2]]);
}
function stepWhys(){
  const w=AD.data.a3.whys,pre=["ليه حصلت المشكلة؟","ليه الإجابة اللي فاتت حصلت؟","ليه؟","ليه؟","ليه؟ (المفروض توصل لسبب في النظام مش في شخص)"];
  return '<div class="muted" style="margin-bottom:8px">كل إجابة هي سبب اللي قبلها. ما توقفش عند "الفني غلط": اسأل ليه النظام سمح بكده.</div>'+w.map((x,i)=>`<label>Why ${i+1}? ${pre[i]}</label><input data-p="a3.whys.${i}" dir="auto" value="${esc(x)}">`).join("")+fieldsStep([["a3.root_cause","Selected Root Cause: السبب الجذري المختار","ta",2]]);
}
function stepIdeas(){
  const ideas=AD.data.a3.ideas;
  return '<div class="muted" style="margin-bottom:8px">اكتب كل الأفكار من غير حكم (حد أقصى 9)، وبعدين حدد لكل فكرة الأثر (Impact) والمجهود (Effort).</div>'+ideas.map((x,i)=>`<div class="idea"><b>${i+1}.</b><input data-p="a3.ideas.${i}.text" dir="auto" placeholder="فكرة" value="${esc(x.text)}"><select data-p="a3.ideas.${i}.impact"><option value="">أثر</option><option value="H"${x.impact==="H"?" selected":""}>أثر عالي</option><option value="L"${x.impact==="L"?" selected":""}>أثر قليل</option></select><select data-p="a3.ideas.${i}.effort"><option value="">مجهود</option><option value="H"${x.effort==="H"?" selected":""}>مجهود عالي</option><option value="L"${x.effort==="L"?" selected":""}>مجهود قليل</option></select></div>`).join("")
   +'<button type="button" class="btn ghost block" id="anSolSug" style="margin:8px 0">اقترح الحل (أثر عالي ومجهود قليل)</button>'+fieldsStep([["a3.solution","وصف الحل المختار بعد المصفوفة","ta",3]]);
}
function rowsStep(path,title,n){
  const rows=getP(AD.data,path);
  return `<div class="muted" style="margin-bottom:8px">${title}: النشاط، مين، البداية، الموعد، الحالة.</div>`+rows.map((r,i)=>`<div class="rowbox"><b>${i+1}</b><input data-p="${path}.${i}.activity" dir="auto" placeholder="النشاط" value="${esc(r.activity)}"><div class="row2"><input data-p="${path}.${i}.who" dir="auto" placeholder="مين" value="${esc(r.who)}"><select data-p="${path}.${i}.status"><option value="">الحالة</option>${["Planned","In progress","Done"].map(s=>`<option value="${s}"${r.status===s?" selected":""}>${s}</option>`).join("")}</select></div><div class="row2"><input type="date" data-p="${path}.${i}.start" value="${esc(r.start)}"><input type="date" data-p="${path}.${i}.due" value="${esc(r.due)}"></div></div>`).join("");
}
function stepAssess(){
  const m=AD.data.a3.metrics;
  return '<div class="muted" style="margin-bottom:6px">Metrics: مؤشرات تقيس نجاح الحل.</div>'+m.map((x,i)=>`<div class="rowbox"><b>${i+1}</b><input data-p="a3.metrics.${i}.name" dir="auto" placeholder="المؤشر (مثال: رفض %)" value="${esc(x.name)}"><div class="row3"><input data-p="a3.metrics.${i}.baseline" dir="auto" placeholder="Baseline" value="${esc(x.baseline)}"><input data-p="a3.metrics.${i}.goal" dir="auto" placeholder="Goal" value="${esc(x.goal)}"><input data-p="a3.metrics.${i}.current" dir="auto" placeholder="Current" value="${esc(x.current)}"></div></div>`).join("")
   +fieldsStep([["a3.comments","تعليق على كفاءة الحلول","ta",3]])+'<div class="muted" style="margin:10px 0 6px">Follow-up: إجراءات للاستدامة، وضع ضوابط، وتعميم على ماكينات تانية.</div>'+rowsStep("a3.followups","Follow-up Actions",4);
}
function stepKzHead(){const k=AD.data.kz;
  const kinds=Object.entries(KZ_KIND).map(([id,n])=>`<button type="button" data-kzk="${id}" class="${k.kind===id?"on":""}">${n}</button>`).join("");
  const imp=A3_IMPACT.map(([x,n])=>`<button type="button" data-kzi="${x}" class="${k.impact.includes(x)?"on":""}">${x} <small>${n}</small></button>`).join("");
  const losses=((window.KB_OPEX||{}).kaizen||{}).losses||[];
  const ls=losses.map(o=>{const t=o.en;return `<button type="button" data-kzl="${esc(t)}" class="${k.loss.includes(t)||k.loss.includes(o.ar)?"on":""}">${esc(isEN()?o.en:o.ar)}</button>`}).join("");
  return fieldsStep([["kz.no","Kaizen No.","in"],["kz.title",T2("العنوان","Title"),"in"],["kz.area",T2("المنطقة","Area"),"in"],["kz.machine",T2("الماكينة","Machine"),"in"],["kz.leader",T2("قائد الـKaizen","Leader"),"in"],["kz.team",T2("الفريق","Team"),"in"],["kz.start",T2("البداية","Start date"),"date"],["kz.end",T2("النهاية","End date"),"date"]])
   +`<label>${T2("نوع الـKaizen","Kaizen type")}</label><div class="chips">${kinds}</div><label>${T2("نوع الهدر / الفاقد","Loss / waste type")}</label><div class="chips">${ls}</div><label>6D impact</label><div class="chips">${imp}</div>`}
function stepKzRes(){const k=AD.data.kz;
  return `<div class="muted" style="margin-bottom:6px">${T2("قيس قبل وبعد بنفس الطريقة.","Measure before and after the same way.")}</div>`+k.results.map((x,i)=>`<div class="rowbox"><b>${i+1}</b><input data-p="kz.results.${i}.kpi" dir="auto" placeholder="KPI" value="${esc(x.kpi)}"><div class="row3"><input data-p="kz.results.${i}.unit" dir="auto" placeholder="Unit" value="${esc(x.unit)}"><input data-p="kz.results.${i}.before" dir="auto" placeholder="Before" value="${esc(x.before)}"><input data-p="kz.results.${i}.after" dir="auto" placeholder="After" value="${esc(x.after)}"></div></div>`).join("")
   +fieldsStep([["kz.benefit_egp",T2("التوفير في السنة (جنيه)","Yearly saving (EGP)"),"in"],["kz.benefit_h",T2("ساعات اتوفرت في السنة","Hours saved / year"),"in"],["kz.intangible",T2("فوايد مش بالأرقام","Intangible benefits"),"ta",2]])}
function stepKzStd(){const k=AD.data.kz;
  return `<label>${T2("التثبيت (Standardization)","Standardization")}</label><div class="chips">${KZ_STD.map(([id,n])=>`<button type="button" data-kzs="${id}" class="${k.std.includes(id)?"on":""}">${n}</button>`).join("")}</div>`
   +fieldsStep([["kz.std_note",T2("ملاحظة التثبيت (رقم SOP / OPL)","Standardization note (SOP / OPL no.)"),"ta",2],["kz.horizontal",T2("هيتعمم فين تاني؟","Horizontal deployment"),"ta",2],["kz.prepared","Prepared by","in"],["kz.prepared_date","Date","date"],["kz.checked","Checked by","in"],["kz.checked_date","Date","date"],["kz.approved","Approved by","in"],["kz.approved_date","Date","date"]])}
function stepCause(){
  return `<div class="hint" style="background:#E8EEFB;color:#242269">Go and see: روح مكان المشكلة وشوف بنفسك. اكتب مين، إيه، فين، ليه، إمتى، إزاي، كام.</div>`+fieldsStep([["c3.cause","السبب الجذري وإزاي وصلنا له","ta",9]])+`<div class="muted" style="margin-top:6px">نصيحة: اسأل "ليه" 3 مرات على الأقل واكتبها: Why1 → Why2 → Why3 → Root cause.</div>`;
}

/* turn quick answers into field text (fills only empty fields) */
function seedFromQA(){
  const q=AD.qa,e=entryOf(),d=AD.data,set=(p,v)=>{if(v&&!getP(d,p))setP(d,p,v)};
  if(!AD.entryId){const t=($("#anTitle")||{}).value,m=($("#anMach")||{}).value;if(t!=null)AD.title=t.trim();if(m!=null)AD.machine=m}
  const mach=AD.machine||"",mm=machines().find(x=>x.name===mach)||{building:"",area:""};
  const lines=[["dur","Duration"],["late","Delayed"],["rep","Repeats"],["chg","Changed before"],["sym","Symptom / how detected"],["dev","Deviation"],["lot","Product / lot"],["inj","Hazard"],["bar","Failed barrier"],["loc","Where"],["part","Part"],["stock","Stock / lead time"],["what","What happened"],["imp","Impact"],["cost","Cost"]]
    .filter(([k])=>q[k]).map(([k,l])=>`${l}: ${q[k]}`);
  if(AD.type==="3C"){
    set("c3.concern",[`Problem: ${AD.title}${e&&e.desc&&e.desc!==AD.title?"\n"+e.desc:""}`,q.std?`Standard / expectation: ${q.std}`:""].filter(Boolean).join("\n"));
    set("c3.cause",`Where: ${mach}   When: ${dmy(AD.date)}\n`+lines.join("\n"));
    set("c3.containment",q.fix||"");
    if(e&&!d.c3.initials)d.c3.initials=initials((S.profile||{}).name);
  }else{
    const a=d.a3;
    set("a3.scope",[mm.building,mm.area].filter(Boolean).join(" / "));set("a3.process",mm.area||mach);
    set("a3.what",`${AD.title}${e&&e.desc&&e.desc!==AD.title?". "+e.desc:""}`);set("a3.who",(S.profile||{}).name||"");set("a3.where",[mach,mm.area].filter(Boolean).join(", "));
    set("a3.when_date",AD.date);set("a3.how_know",q.sym||(e?e.evidence:"")||"");
    set("a3.how_much",[q.dur?`Duration ${q.dur} h`:"",q.rep?`Repeats ${q.rep}`:"",q.cost?`Cost ${q.cost} EGP`:"",e&&e.dt?`Downtime ${e.dt} h`:"",e&&e.sav?`Savings/Loss ${e.sav} EGP`:""].filter(Boolean).join("; "));
    set("a3.redefined",q.std?`Standard: ${q.std}. Actual: ${AD.title}.`:"");
    if(!a.impact.length){const c=AD.entryId?entryCat():"";const imp=new Set();if(+q.dur||(e&&+e.dt))imp.add("D");if(+q.cost||(e&&+e.sav))imp.add("C");if(c==="Safety")imp.add("S");if(c==="GMP / Quality")imp.add("Q");if(c==="Energy & Utilities"){imp.add("E");imp.add("C")}a.impact=[...imp]}
    if(q.fix)a.actions[0]=Object.assign(a.actions[0],a.actions[0].activity?{}:{activity:"Containment: "+q.fix,who:"Maintenance",status:"Done",start:AD.date,due:AD.date});
  }
}
function autoTitle(){
  if(!AD.title)AD.title=(AD.data.a3&&AD.data.a3.what||AD.data.c3&&AD.data.c3.concern||AD.data.kz&&AD.data.kz.before||AD.data.jdi&&AD.data.jdi.problem||AD.data.dm&&AD.data.dm.problem||AD.data.smed&&[AD.data.smed.from,AD.data.smed.to].filter(Boolean).join(" → ")||"").split(/[.\n]/)[0].slice(0,80)||T2("تحليل","Analysis");
}
function wizNext(){
  const st=stepsOf();
  if(anStep===0&&!AD.machine&&!AD.entryId){toast(T2("اختار الماكينة الأول","Choose the machine first"));return}
  if(anStep===1&&window.COACH&&coached())COACH.build(AD,false);
  autoTitle();
  anSave();
  if(anStep>=st.length-1){$("#anWiz").classList.remove("show");AD.status="done";anSave();openView(AD);renderAn();return}
  anStep++;renderStep();
}
$("#anNext").onclick=wizNext;
$("#anBack").onclick=()=>{if(anStep===0)return;anStep--;renderStep()};
$("#anWizClose").onclick=()=>{if(window.COACH)COACH.stopMic();if(AD&&(AD.title||Object.keys(AD.iv||{}).length||Object.keys(AD.qa||{}).length||JSON.stringify(AD.data)!==anStart)){autoTitle();anSave();toast(T2("اتحفظت كمسودة","Saved as a draft"))}$("#anWiz").classList.remove("show");renderAn()};

/* ---------- sheet renderers (look like the Servier templates) ---------- */
const nl=s=>esc(s||"").replace(/\n/g,"<br>");
function fishSvg(a){
  const W=540,H=330,top=[[60,"materials"],[200,"methods"],[340,"man"]],bot=[[60,"machines"],[200,"nature"],[340,"measurement"]];
  const nm=Object.fromEntries(FISH.map(f=>[f[0],f[1]])),trunc=(t,n)=>t.length>n?t.slice(0,n-1)+"…":t;
  let s=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font-family:Century Gothic,Arial,sans-serif"><rect width="${W}" height="${H}" fill="#fff"/><line x1="12" y1="165" x2="440" y2="165" stroke="#95B3D7" stroke-width="4"/>`;
  const bone=(x,k,up)=>{const y0=up?44:286,x2=x+95,xs=x+38,L=(a.fishbone[k]||[]);
    let o=`<line x1="${x+10}" y1="${y0}" x2="${x2}" y2="165" stroke="#95B3D7" stroke-width="3"/><rect x="${x-14}" y="${up?8:292}" width="118" height="30" rx="7" fill="#DCE6F2" stroke="#95B3D7"/><text x="${x+45}" y="${up?27:311}" font-size="8.5" font-weight="700" fill="#17375E" text-anchor="middle">${esc(nm[k])}</text>`;
    L.slice(0,5).forEach((t,i)=>{const yy=up?66+i*17:274-i*17,bx=up?x+10+(yy-44)*(85/121):x+10+(286-yy)*(85/121);o+=`<line x1="${bx.toFixed(1)}" y1="${yy}" x2="${(bx-24).toFixed(1)}" y2="${yy}" stroke="#95B3D7" stroke-width="1"/><text x="${(bx-27).toFixed(1)}" y="${yy+3}" font-size="8.2" text-anchor="end" fill="#222">${esc(trunc(t,26))}</text>`});return o};
  top.forEach(([x,k])=>s+=bone(x+60,k,true));bot.forEach(([x,k])=>s+=bone(x+60,k,false));
  const eff=a.redefined||a.what||"";
  s+=`<rect x="440" y="125" width="96" height="80" rx="8" fill="#fff" stroke="#95B3D7" stroke-width="1.5"/>`;
  esc(trunc(eff,90)).match(/.{1,17}(\s|$)|\S+/g)?.slice(0,5).forEach((ln,i)=>{s+=`<text x="488" y="${142+i*13}" font-size="8" text-anchor="middle" fill="#222">${ln.trim()}</text>`});
  return s+"</svg>";
}
function matrixHtml(a){
  const q={HL:[],HH:[],LL:[],LH:[]};a.ideas.forEach((x,i)=>{if(x.text&&x.impact&&x.effort)q[x.impact+x.effort].push(i+1)});
  const cell=(k,bg)=>`<div class="mq" style="background:${bg}">${q[k].join(", ")}</div>`;
  return `<div class="mx"><div class="my">Impact</div><div class="mg">${cell("HL","#EBF1DE")}${cell("HH","#F5F8EE")}${cell("LL","#F5F8EE")}${cell("LH","#F5F8EE")}</div><div class="ml"><span>High</span><span>Low</span></div><div class="mb"><span>Low</span><b>Effort</b><span>High</span></div></div>`;
}
function tbl(rows){return `<table class="at"><tr><th>Activity</th><th>Who</th><th>Start</th><th>Due</th><th>Status</th></tr>${rows.map(r=>`<tr><td dir="auto">${esc(r.activity)}</td><td>${esc(r.who)}</td><td>${esc(dmy(r.start))}</td><td>${esc(dmy(r.due))}</td><td>${esc(r.status)}</td></tr>`).join("")}</table>`}
function a3Html(A){
  const a=A.data.a3,lab=(t,v,cls)=>`<div class="r ${cls||""}"><div class="l">${t}</div><div class="v" dir="auto">${v}</div></div>`;
  const imp=A3_IMPACT.map(([k])=>`<td class="${a.impact.includes(k)?"on":""}">${k}</td>`).join("");
  const idea=a.ideas.map((x,i)=>`<div>${i+1}. ${esc(x.text)}${x.text&&x.impact?` <small>[${x.impact==="H"?"High":"Low"} impact / ${x.effort==="H"?"High":"Low"} effort]</small>`:""}</div>`).join("");
  const w=a.whys.map(x=>`<div class="r"><div class="l w">Why?</div><div class="v" dir="auto">${esc(x)}</div></div>`).join("");
  const pad=(l,n)=>l.concat(blankRows(Math.max(0,n-l.length)));
  return `<div class="a3 shx"><div class="top"><div class="tt"><b>A3</b> Problem Solving</div><table class="hd"><tr><th>Originator</th><td>${esc(a.originator)}</td><th>Scope</th><td colspan="7" dir="auto">${esc(a.scope)}</td></tr><tr><th>Opening Date</th><td>${esc(dmy(a.opened))}</td><th>Process Name</th><td colspan="7" dir="auto">${esc(a.process)}</td></tr><tr><th>Closing Date</th><td>${esc(dmy(a.closed))}</td><th>6D impact</th><td></td>${imp}</tr></table></div>
  <div class="cols"><div class="col"><div class="sbar b1">IDENTIFY</div><div class="sub s1">Problem description - 5W2H</div>
  ${lab("What happened?",nl(a.what))}<div class="r2">${lab("Who? (detect it)",esc(a.who))}${lab("Where did it occur?",esc(a.where))}</div><div class="r2">${lab("When?",esc(dmy(a.when_date))+" "+esc(a.when_time))}${lab("How do we know?",esc(a.how_know))}</div>${lab("How much? (KPI, Losses, Time, EGP)",nl(a.how_much))}${lab("Redefine problem statement",nl(a.redefined))}
  <div class="sub s1">Potential primary causes analysis - Fishbone Diagram</div>${fishSvg(a)}${lab("More plausible primary cause",nl(a.plausible))}<div class="sub s1">Root Cause Analysis - 5 Why's</div>${w}${lab("Selected Root Cause",nl(a.root_cause))}</div>
  <div class="col"><div class="sbar b2">DEVELOP</div><div class="sub s2">Divergent Thinking - Brainstorming, Reverse Brainstorming</div><div class="pills"><span>Maximize <b>QUANTITY</b></span><span>No <b>JUDGMENT</b></span><span>Be <b>CREATIVE</b></span><span>Be <b>ORIGINAL</b></span><span>Be <b>INNOVATIVE</b></span><span>Think <b>OUTSIDE</b> the BOX</span></div><div class="sub s2">Convergent Thinking - Prioritization Matrix</div><div class="pills"><span><b>COMBINE</b> ideas</span><span><b>ENRICH</b> ideas</span><span>Make ideas <b>REALISTIC</b></span><span>Judge <b>OBJECTIVELY</b></span><span><b>CHOOSE</b> 1 solution</span></div>
  <div class="mrow">${matrixHtml(a)}<div class="ideas"><div class="sub s2" style="text-align:start">Ideas for solutions prioritization</div>${idea}<div class="sub s2" style="text-align:start">Description of the solution selected after Prioritization Matrix</div><div class="sol" dir="auto">${nl(a.solution)}</div></div></div>
  <div class="sbar b3">EXECUTE</div><div class="sub s3">Action Plan</div>${tbl(pad(a.actions,8))}
  <div class="sbar b4">ASSESS</div><div class="asm"><div><div class="sub s4">Solutions efficiency assessment</div><table class="at m"><tr><th>Metrics / Indicators</th><th>Baseline</th><th>Goal</th><th>Current</th></tr>${a.metrics.map(m=>`<tr><td dir="auto">${esc(m.name)}</td><td>${esc(m.baseline)}</td><td>${esc(m.goal)}</td><td>${esc(m.current)}</td></tr>`).join("")}</table></div><div><div class="sub s4">Comments</div><div class="cm" dir="auto">${nl(a.comments)}</div></div></div>
  <div class="sub s4">Follow-up Actions (sustaining actions, controls, generalization)</div>${tbl(pad(a.followups,4))}</div></div></div>`;
}
function c3Html(A){
  const c=A.data.c3;
  return `<div class="c3 shx"><div class="c3h"><div class="c3i"><div>Initials: <u>${esc(c.initials)}</u></div><div>Date: <u>${esc(dmy(c.date))}</u></div></div><div class="c3t">3C Card</div><img src="logo.png" alt="Servier" class="c3l"></div>
  <div class="c3g"><div class="c3b"><div class="c3bar">1. Concern</div><div class="c3q">What is the problem/deviation?<br>What is the standard/expectation?</div><div class="c3v" dir="auto">${nl(c.concern)}</div></div>
  <div class="c3b"><div class="c3bar">2. Cause</div><div class="c3q">Go and see to understand the problem.<br>Who, What, Where, Why, When, How, How much?</div><div class="c3v" dir="auto">${nl(c.cause)}</div></div>
  <div class="c3b"><div class="c3bar">3A. Containment</div><div class="c3q">Temporary solution to fix the symptom.<br>Would the actions prevent the problem from spreading/escalating?</div><div class="c3v half" dir="auto">${nl(c.containment)}</div><div class="c3bar">3B. Countermeasure</div><div class="c3q">Permanent solution to fix the root cause.<br>Would the actions prevent the problem from reocurring?</div><div class="c3v half" dir="auto">${nl(c.countermeasure)}</div></div></div>
  <div class="c3o"><b>Observations, checks, new insights:</b><div dir="auto">${nl(c.observations)}</div></div></div>`;
}
function kzHtml(A){
  const k=A.data.kz,box=(n,t,v,cls)=>`<div class="kb ${cls||""}"><div class="kbh"><span>${n}</span>${t}</div><div class="kbv" dir="auto">${v}</div></div>`;
  const hd=(l,v)=>`<th>${l}</th><td dir="auto">${esc(v)}</td>`;
  const res=k.results.map(r=>`<tr><td dir="auto">${esc(r.kpi)}</td><td>${esc(r.unit)}</td><td>${esc(r.before)}</td><td>${esc(r.after)}</td></tr>`).join("");
  const why=k.whys.map((w,i)=>`<tr><th>Why ${i+1}</th><td dir="auto">${esc(w)}</td></tr>`).join("");
  const std=KZ_STD.map(([id,n])=>`<div>${k.std.includes(id)?"&#9745;":"&#9744;"} ${n}</div>`).join("");
  return `<div class="kz shx"><div class="kzt"><b>KAIZEN</b><span>Continuous improvement sheet | Servier Egypt | Cairo site</span><img src="logo.png" alt="Servier"></div>
  <table class="kzh"><tr>${hd("Kaizen No.",k.no)}${hd("Title",k.title)}${hd("Type",KZ_KIND[k.kind]||"")}</tr><tr>${hd("Area",k.area)}${hd("Machine",k.machine)}${hd("Start date",dmy(k.start))}</tr><tr>${hd("Leader",k.leader)}${hd("Team",k.team)}${hd("End date",dmy(k.end))}</tr><tr>${hd("Loss type",k.loss.join(", "))}${hd("Impact (Q, C, D, S, CSR, E)",k.impact.join(", "))}<th></th><td></td></tr></table>
  <div class="kzc"><div>${box(1,"Current situation (Before)",nl(k.before),"tall")}${box(2,"Target",nl(k.target))}<div class="kb"><div class="kbh"><span>3</span>Root cause (Why-Why)</div><table class="kzw">${why}<tr><th class="rc">Root cause</th><td dir="auto">${nl(k.root_cause)}</td></tr></table></div></div>
  <div>${box(4,"Improvement / Countermeasure",nl(k.improvement),"tall")}${box(5,"Situation after",nl(k.after))}<div class="kb"><div class="kbh"><span>6</span>Results</div><table class="kzr"><tr><th>KPI</th><th>Unit</th><th>Before</th><th>After</th></tr>${res}<tr><th colspan="2">Yearly saving (EGP)</th><td>${esc(k.benefit_egp)}</td><td>${esc(k.benefit_h)} h/yr</td></tr></table><div class="kbv sm" dir="auto"><b>Intangible:</b> ${nl(k.intangible)}</div></div></div></div>
  <div class="kzc"><div class="kb"><div class="kbh"><span>7</span>Standardization &amp; sustain</div><div class="kzs"><div>${std}</div><div dir="auto"><b>Note:</b> ${nl(k.std_note)}<br><b>Horizontal deployment:</b> ${nl(k.horizontal)}</div></div></div>
  <div class="kb"><div class="kbh"><span>8</span>Sign-off</div><table class="kzr"><tr><th>Prepared by</th><th>Checked by</th><th>Approved by</th></tr><tr><td dir="auto">${esc(k.prepared)}</td><td dir="auto">${esc(k.checked)}</td><td dir="auto">${esc(k.approved)}</td></tr><tr><td>${esc(dmy(k.prepared_date))}</td><td>${esc(dmy(k.checked_date))}</td><td>${esc(dmy(k.approved_date))}</td></tr></table></div></div></div>`;
}
function gsRow(l,v){return `<tr><th>${l}</th><td dir="auto">${nl(v)}</td></tr>`}
function gsHead(t,sub,A){return `<div class="gst"><b>${t}</b><span>${sub}</span><img src="logo.png" alt="Servier"></div><table class="gsh"><tr><th>Title</th><td dir="auto">${esc(A.title)}</td><th>Machine</th><td dir="auto">${esc(A.machine)}</td></tr><tr><th>Opened</th><td>${esc(dmy(A.opened||A.date))}</td><th>Due (standard)</th><td>${esc(dmy(METH.plan(A).due))}</td></tr></table>`}
function jdiHtml(A){const j=A.data.jdi,pd=["P","D","C","A"].map(x=>`<span class="pd ${j.pdca&&"PDCA".indexOf(x)<="PDCA".indexOf(j.pdca)?"on":""}">${x}</span>`).join("");
  return `<div class="gs shx">${gsHead("JDI","Just Do It · action tracker",A)}<table class="gsb">${gsRow("Problem / standard",j.problem)}${gsRow("Gemba observation",j.gemba)}${gsRow("Action",j.action)}
  <tr><th>Owner</th><td dir="auto">${esc(j.owner)}</td></tr><tr><th>Date</th><td>${esc(dmy(j.due))}</td></tr><tr><th>Status (PDCA)</th><td><div class="pds">${pd}</div></td></tr>
  <tr><th>Problem fully disappeared?</th><td>${j.effective==="yes"?"Yes":j.effective==="no"?"No: escalate to 3C":""}</td></tr>${gsRow("Evidence",j.evidence)}</table>
  <div class="gsn">Only close the action when the effectiveness was confirmed.</div></div>`}
function dmHtml(A){const d=A.data.dm,g=d.gates,ph=(k,n,rows)=>`<div class="dmp"><div class="dmh">${n}${g[k]?` <small>✓ ${esc(dmy(g[k]))}</small>`:""}</div><table class="gsb">${rows}</table></div>`;
  return `<div class="gs dm shx">${gsHead("DMAIC","Six Sigma project storyboard"+(d.belt?" · "+(d.belt==="BB"?"Black Belt":"Green Belt")+" led":""),A)}<div class="dmg">
  ${ph("D","Define",gsRow("Problem statement",d.problem)+gsRow("Goal (SMART)",d.goal)+gsRow("Scope",d.scope)+gsRow("SIPOC",d.sipoc)+gsRow("VOC → CTQ",d.voc)+gsRow("CTQ",d.ctq)+gsRow("Business case",d.business)+gsRow("Sponsor",d.sponsor)+gsRow("Lead",d.lead)+gsRow("Team",d.team))}
  ${ph("M","Measure",gsRow("Metric (Y)",d.metric+(d.unit?" ("+d.unit+")":""))+gsRow("Data plan",d.data_plan)+gsRow("MSA",d.msa)+gsRow("Baseline / capability",d.baseline))}
  ${ph("A","Analyze",gsRow("Root causes (Xs)",d.causes)+gsRow("Verified by",d.verified))}
  ${ph("I","Improve",gsRow("Solutions",d.solutions)+gsRow("Risk / change control",d.risk)+gsRow("Pilot",d.pilot)+gsRow("Result vs baseline",d.result))}
  ${ph("C","Control",gsRow("Control plan",d.control_plan)+gsRow("Process owner",d.owner)+gsRow("SOPs",d.sop)+gsRow("Post-closure check",d.sustain))}</div></div>`}
const sheetHtml=A=>A.type==="SMED"?SMED.sheet(A):A.type==="JDI"?jdiHtml(A):A.type==="DMAIC"?dmHtml(A):A.type==="3C"?c3Html(A):A.type==="Kaizen"?kzHtml(A):a3Html(A);

/* ---------- viewer ---------- */
let VA=null,vz=1;
function openView(A,readonly){VA=A;openView.ro=readonly;const meta=A.example?`<div class="hint" style="margin:0;font-size:12px;padding:6px 10px">${esc(A.note||"")}</div>`:"";
  $("#anVTitle").textContent=A.type+" | "+(A.title||"");
  const nx=METH.NEXT[A.type],ctl=A.example?"":A.closedOn?`<div class="chips" style="margin:6px 0"><button type="button" id="anVReopen">${T2("افتحه تاني","Reopen")}</button></div>`
    :`<div class="chips" style="margin:6px 0"><button type="button" id="anVOk">${T2("✓ المشكلة اختفت: اقفل","✓ Problem gone: close")}</button>${nx?`<button type="button" id="anVEsc">${T2("ما اختفتش: صعّد لـ ","Not gone: escalate to ")+(nx==="DMAIC"?T2("DMAIC أو Project management","DMAIC or project management"):nx)}</button>`:""}</div>`;
  $("#anVMeta").innerHTML=meta+ciltBanner(A,true)+(A.example?"":METH.banner(A,true))+ctl;bindVMeta(A);bindCilt($("#anVMeta"),A,true);
  $("#anVXlsx").style.display=A.type==="JDI"||A.type==="DMAIC"?"none":"";
  $("#anVEdit").style.display=A.example?"none":"";$("#anVCopy").style.display=A.example?"":"none";$("#anVDel").style.display=A.example?"none":"";
  const sh=$("#anSheet");if(A.example)sh.setAttribute("data-tr","1");else sh.removeAttribute("data-tr");sh.innerHTML=sheetHtml(A);$("#anView").classList.add("show");vz=fitZ();applyZoom();if(window.plusQC)try{plusQC(A)}catch(e){console.error(e)}}
/* fit the 1000 px sheet to the width the viewer has (laptop, iPad either way, phone) */
function fitZ(){const sc=$("#anScroll"),w=(sc&&sc.clientWidth||window.innerWidth)-16;return Math.max(0.3,Math.min(1.25,Math.floor(w/1000*1000)/1000))}
window.addEventListener("resize",()=>{if($("#anView").classList.contains("show")){vz=fitZ();applyZoom()}});
function putAn(A){A.updated=new Date().toISOString();const i=ANS().findIndex(x=>x.id===A.id);if(i>=0)ANS()[i]=A;save();if(A.cilt)ciltLinksSync();renderAn()}
function bindVMeta(A){
  const ok=$("#anVOk"),es=$("#anVEsc"),ro=$("#anVReopen");
  if(ok)ok.onclick=()=>{if(A.type==="JDI"&&A.data.jdi.effective==="no"){toast(T2("انت كاتب إن المشكلة ما اختفتش. صعّدها لـ 3C","You noted the problem is not gone. Escalate to 3C"));return}
    if(!confirm(T2("المشكلة اختفت تماماً والحل اتأكدت فعاليته؟","Did the problem fully disappear, with the fix confirmed effective?")))return;A.closedOn=today();A.status="done";putAn(A);openView(A);toast(T2("اتقفل","Closed"))};
  if(es)es.onclick=()=>{const t=METH.NEXT[A.type];if(!confirm(T2("نفتح التحليل اللي بعده للمشكلة دي؟ اللي اتكتب هيتنقل معاك.","Open the next-level analysis for this problem? What was written is carried over.")+" ("+t+")"))return;
    A.closedOn=today();A.esc=t;putAn(A);$("#anView").classList.remove("show");startAnalysis(t,A.entryId?S.entries.find(x=>x.id===A.entryId):null,null,A)};
  if(ro)ro.onclick=()=>{A.closedOn="";delete A.esc;putAn(A);openView(A)};
}
function applyZoom(){const s=$("#anSheet");s.style.zoom=vz;}
$("#anZin").onclick=()=>{vz=Math.min(1.6,vz+0.15);applyZoom()};$("#anZout").onclick=()=>{vz=Math.max(0.25,vz-0.15);applyZoom()};
$("#anVClose").onclick=()=>$("#anView").classList.remove("show");
/* Chrome and Edge follow the page size in the style sheet: fill the A3 page (it used less than half of it). Safari ignores it and keeps the size that fits A4 */
$("#anVPrint").onclick=()=>{const sh=$("#anSheet"),z=sh.style.zoom,rs=document.documentElement.style,vw=$("#anView");sh.style.zoom=1;
  if(/Chrome\//.test(navigator.userAgent)){const h=Math.max(1,sh.scrollHeight),LW=1510,SW=1045,land=Math.min(LW/1004,SW/h),port=Math.min(SW/1004,LW/h);let p=Math.max(land,port);const long=p<.7;if(long)p=SW/1004;
    rs.setProperty("--pz",(Math.floor(p*100)/100).toFixed(2));vw.classList.toggle("pport",long||port>land);
    window.addEventListener("afterprint",()=>{rs.removeProperty("--pz");vw.classList.remove("pport")},{once:true})}
  window.print();sh.style.zoom=z};
$("#anVEdit").onclick=()=>{$("#anView").classList.remove("show");openWizard(VA,AD&&AD.id===VA.id&&anStep>1?anStep:VA.type==="SMED"?1:2)};
$("#anVDel").onclick=()=>{if(!confirm(tr("تمسح التحليل ده؟")))return;S.analyses=ANS().filter(x=>x.id!==VA.id);save();if(VA.cilt)ciltLinksSync();
  const keep=new Set(ANS().concat(S.entries||[]).flatMap(x=>x.photos||[])),gone=(VA.photos||[]).filter(x=>!keep.has(x));if(gone.length&&window.WLP)WLP.del(gone); /* photo blobs no other record uses */
  $("#anView").classList.remove("show");renderAn();toast("اتمسح")};
$("#anVCopy").onclick=()=>{const c=JSON.parse(JSON.stringify(VA));delete c.example;c.id=uid();c.entryId=null;c.status="draft";c.note=undefined;c.opened=today();c.closedOn="";c.title=VA.title+" (copy)";const k=cleanAnalysis(c);if(!k)return toast("تعذّر النسخ");AD=k;anSave();$("#anView").classList.remove("show");openWizard(AD,2);toast("اتنسخ لتحليلاتي. عدّل عليه")};
$("#anVXlsx").onclick=async()=>{try{toast("بجهّز ملف Excel...");const b=await exportAnalysisXlsx(VA);await shareBlob(b,`${VA.type}_${(VA.title||"analysis").replace(/[^\p{L}\p{N}]+/gu,"_").replace(/^_+|_+$/g,"").slice(0,30)}_${today()}.xlsx`,"تحليل "+VA.type)}catch(e){console.error(e);toast("ملف Excel ماطلعش. ممكن تعمل طباعة PDF بدله")}};

/* ---------- Excel export: patch the ORIGINAL Servier templates ---------- */
const b64u8=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
async function inflateRaw(u8){const ds=new DecompressionStream("deflate-raw"),w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
async function unzipAll(buf){
  const u=new Uint8Array(buf),dv=new DataView(u.buffer);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw new Error("zip");const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];
  for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl2=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+nl2));
    const lnl=dv.getUint16(off+26,true),lxl=dv.getUint16(off+28,true),ds=off+30+lnl+lxl,raw=u.subarray(ds,ds+cs);
    out.push({name,data:meth===0?raw.slice():await inflateRaw(raw)});p+=46+nl2+xl+cl}
  return out;
}
const xesc2=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const colN=r=>{let n=0;for(const ch of r.replace(/\d/g,""))n=n*26+ch.charCodeAt(0)-64;return n};
function attr(s,k){const m=new RegExp("\\s"+k+'="([^"]*)"').exec(s);return m?m[1]:null}
const splitRef=r=>{const m=/^([A-Z]+)(\d+)$/.exec(r);return[colN(m[1]),+m[2]]};
function geom(xml){
  const fm=/<sheetFormatPr[^>]*>/.exec(xml),fmt=fm?fm[0]:"",dcw=+attr(fmt,"defaultColWidth")||8.43,drh=+attr(fmt,"defaultRowHeight")||15,cw={},rh={},merges={};
  for(const m of xml.matchAll(/<col\b[^>]*>/g)){const a=m[0],mn=+attr(a,"min"),mx=Math.min(+attr(a,"max"),60),w=+attr(a,"width");if(w)for(let i=mn;i<=mx;i++)cw[i]=w}
  for(const m of xml.matchAll(/<row\b[^>]*>/g)){const a=m[0],h=attr(a,"ht");if(h)rh[+attr(a,"r")]=+h}
  for(const m of xml.matchAll(/<mergeCell ref="([A-Z]+\d+):([A-Z]+\d+)"/g))merges[m[1]]=m[2];
  return{dcw,drh,cw,rh,merges};
}
function areaOf(g,ref){const end=g.merges[ref]||ref,[c1,r1]=splitRef(ref),[c2,r2]=splitRef(end);let w=0,h=0;for(let c=c1;c<=c2;c++)w+=g.cw[c]||g.dcw;for(let r=r1;r<=r2;r++)h+=g.rh[r]||g.drh;return{w,h}}
function pickSize(text,ar,max){
  for(const sz of[11,10,9,8,7.5,7,6.5,6,5.5,5]){if(sz>max)continue;const cpl=Math.max(4,Math.floor(ar.w*11/sz*1.0)),lines=Math.floor((ar.h-1)/(sz*1.3));let need=0;for(const p of String(text).split("\n"))need+=Math.max(1,Math.ceil(p.length*1.1/cpl));if(need<=lines)return sz}
  return 5;
}
function styleCtx(x){
  const fm=/<fonts\b[^>]*>([\s\S]*?)<\/fonts>/.exec(x),xm=/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(x);if(!fm||!xm)return null;
  return{x,fonts:[...fm[1].matchAll(/<font\b[^>]*\/>|<font\b[^>]*>[\s\S]*?<\/font>/g)].map(m=>m[0]),xfs:[...xm[1].matchAll(/<xf\b[^>]*\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g)].map(m=>m[0]),cache:{}};
}
function styleFor(ctx,s,sz,horiz,vert){
  const key=[s,sz,horiz,vert].join("|");if(ctx.cache[key]!=null)return ctx.cache[key];
  const xf=ctx.xfs[s]||ctx.xfs[0]||"<xf/>",fid=+((/fontId="(\d+)"/.exec(xf)||[0,0])[1]);
  let font=ctx.fonts[fid]||"<font/>";
  font=/<sz /.test(font)?font.replace(/<sz val="[^"]*"\/>/,'<sz val="'+sz+'"/>'):/\/>$/.test(font)&&!/<\/font>/.test(font)?'<font><sz val="'+sz+'"/></font>':font.replace(/<font\b([^>]*)>/,'<font$1><sz val="'+sz+'"/>');
  ctx.fonts.push(font);const nf=ctx.fonts.length-1;
  const al='<alignment horizontal="'+horiz+'" vertical="'+vert+'" wrapText="1"/>',setA=(t,k,v)=>t.replace(/^<xf\b([^>]*?)(\/?)>/,(m,a,sl)=>"<xf"+a.replace(new RegExp("\\s"+k+'="[^"]*"'),"")+" "+k+'="'+v+'"'+sl+">");
  let n=xf.replace(/^<xf\b([^>]*?)\/>$/,"<xf$1></xf>");
  n=/<alignment[^>]*\/>/.test(n)?n.replace(/<alignment[^>]*\/>/,al):n.replace("</xf>",al+"</xf>");
  n=setA(setA(setA(n,"fontId",nf),"applyFont","1"),"applyAlignment","1");
  ctx.xfs.push(n);return ctx.cache[key]=ctx.xfs.length-1;
}
function flushStyles(ctx){
  let x=ctx.x;x=x.replace(/(<fonts\b[^>]*?)count="\d+"([^>]*>)[\s\S]*?(<\/fonts>)/,(m,a,b,c)=>a+'count="'+ctx.fonts.length+'"'+b+ctx.fonts.join("")+c);
  return x.replace(/(<cellXfs\b[^>]*?)count="\d+"([^>]*>)[\s\S]*?(<\/cellXfs>)/,(m,a,b,c)=>a+'count="'+ctx.xfs.length+'"'+b+ctx.xfs.join("")+c);
}
/* put text into a cell (template style kept, or restyled by styleFn(oldStyleIndex)) */
function setCell(xml,ref,text,styleFn){
  if(text==null||text==="")return xml;
  const body='<is><t xml:space="preserve">'+xesc2(text)+"</t></is>",re=new RegExp('<c r="'+ref+'"([^>]*?)(?:/>|>[\\s\\S]*?</c>)'),m=re.exec(xml);
  const stAttr=old=>{const o=old==null?1:+old,s=styleFn?styleFn(o):o;return s?' s="'+s+'"':""};
  if(m){const at=m[1].replace(/\s+t="[^"]*"/,""),so=(/\ss="(\d+)"/.exec(at)||[])[1],at2=styleFn?at.replace(/\s+s="\d+"/,"")+stAttr(so):at;return xml.replace(re,()=>'<c r="'+ref+'"'+at2+' t="inlineStr">'+body+"</c>")}
  const rn=ref.match(/\d+/)[0],rre=new RegExp('(<row r="'+rn+'"[^>]*?)(/>|>([\\s\\S]*?)</row>)'),rm=rre.exec(xml);if(!rm)return xml;
  const cell='<c r="'+ref+'"'+stAttr(null)+' t="inlineStr">'+body+"</c>";
  if(rm[2]==="/>")return xml.replace(rre,()=>rm[1]+">"+cell+"</row>");
  const inner=rm[3],cells=[...inner.matchAll(/<c r="([A-Z]+)\d+"/g)];let idx=inner.length;
  for(const c of cells){if(colN(c[1])>colN(ref)){idx=c.index;break}}
  return xml.replace(rre,()=>rm[1]+">"+inner.slice(0,idx)+cell+inner.slice(idx)+"</row>");
}
function addMerges(xml,list){
  list=list.filter(r=>!new RegExp('<mergeCell ref="'+r.split(":")[0]+'[:"]').test(xml));if(!list.length)return xml;
  const add=list.map(r=>'<mergeCell ref="'+r+'"/>').join("");
  if(/<mergeCells\b/.test(xml))return xml.replace(/<mergeCells count="(\d+)"/,(m,n)=>'<mergeCells count="'+(+n+list.length)+'"').replace("</mergeCells>",add+"</mergeCells>");
  return xml.replace("</sheetData>","</sheetData><mergeCells count=\""+list.length+'">'+add+"</mergeCells>");
}
/* fill many cells, auto-fitting font size and wrap to each (merged) cell area */
function fillCells(sheetXml,stylesXml,cells,extraMerges){
  let xml=addMerges(sheetXml,extraMerges||[]);const g=geom(xml),ctx=styleCtx(stylesXml);
  for(const ref in cells){
    const t=String(cells[ref]);
    let fn=null;
    if(ctx&&t.length>6){const ar=areaOf(g,ref);
      fn=old=>{const xf=ctx.xfs[old]||"",fid=+((/fontId="(\d+)"/.exec(xf)||[0,0])[1]),mx=+((/<sz val="([\d.]+)"/.exec(ctx.fonts[fid]||"")||[0,11])[1])||11,sz=pickSize(t,ar,Object.values(FISH_SPOT).includes(ref)?Math.min(mx,7):mx),long=t.length>40||t.includes("\n"),hz=long?"left":((/horizontal="(\w+)"/.exec(xf)||[0,"center"])[1]);return styleFor(ctx,old,sz,hz,long?"top":"center")};
    }
    xml=setCell(xml,ref,t,fn);
  }
  return{sheet:xml,styles:ctx?flushStyles(ctx):stylesXml};
}
function setShapeText(xml,shapeName,text){
  const i=xml.indexOf('name="'+shapeName+'"');if(i<0||!text)return xml;const j=xml.indexOf("<a:endParaRPr",i);if(j<0)return xml;
  return xml.slice(0,j)+'<a:r><a:rPr lang="en-US" sz="1000" b="1"><a:solidFill><a:srgbClr val="4F6228"/></a:solidFill></a:rPr><a:t>'+xesc2(text)+"</a:t></a:r>"+xml.slice(j);
}
async function loadTpl(){
  if(!window.TPL)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="templates.js";s.onload=ok;s.onerror=()=>no(new Error("templates.js missing"));document.head.appendChild(s)});
  return window.TPL;
}
const FISH_SPOT={materials:"A32",methods:"D36",man:"E32",machines:"A43",nature:"D43",measurement:"E46"};
const A3_MERGES=["A32:B40","D36:D40","E32:E36","A43:B49","D43:D47","E46:E50"].concat([22,23,24,25,26,27,28,29].map(r=>"M"+r+":T"+r));
function a3Cells(A){
  const a=A.data.a3,c={},put=(r,v)=>{if(v!=null&&v!=="")c[r]=v};
  put("K1",a.originator);put("O1",a.scope);put("K2",dmy(a.opened));put("O2",a.process);put("K3",dmy(a.closed));put("N3",A3_IMPACT.filter(([k])=>a.impact.includes(k)).map(x=>x[0]).join(", "));
  put("C9",a.what);put("C13",a.who);put("F13",a.where);put("C16",dmy(a.when_date));put("D16",a.when_time);put("F15",a.how_know);put("C18",a.how_much);put("C21",a.redefined);
  put("C59",a.plausible);["B64","B67","B70","B73","B76"].forEach((r,i)=>put(r,a.whys[i]));put("C79",a.root_cause);
  a.ideas.forEach((x,i)=>{if(x.text)put("M"+(21+i),`${i+1}. ${x.text}${x.impact?`  [${x.impact==="H"?"High":"Low"} impact / ${x.effort==="H"?"High":"Low"} effort]`:""}`)});
  put("M32",a.solution);
  a.actions.slice(0,9).forEach((r,i)=>{const n=41+i*2;put("I"+n,r.activity);put("N"+n,r.who);put("O"+n,dmy(r.start));put("Q"+n,dmy(r.due));put("S"+n,r.status)});
  a.metrics.forEach((m,i)=>{const n=64+i*2;put("I"+n,m.name);put("K"+n,m.baseline);put("L"+n,m.goal);put("M"+n,m.current)});put("N62",a.comments);
  a.followups.forEach((r,i)=>{const n=74+i*2;put("I"+n,r.activity);put("N"+n,r.who);put("O"+n,dmy(r.start));put("Q"+n,dmy(r.due));put("S"+n,r.status)});
  /* fishbone causes go in cells beside each bone (the bones themselves are drawing shapes) */
  for(const [k,ref] of Object.entries(FISH_SPOT)){const l=(a.fishbone[k]||[]).slice(0,6);if(l.length)put(ref,l.map(t=>"• "+t).join("\n"))}
  return c;
}
const KZ_MAP={no:"D4",title:"F4",kind:"M4",area:"D5",machine:"G5",start:"M5",leader:"D6",team:"G6",end:"M6",loss:"D7",impact:"K7",before:"B10",improvement:"I10",target:"B13",after:"I13",root_cause:"D20",benefit_egp:"L21",benefit_h:"N21",intangible:"K22",std_note:"E27",horizontal:"E30",prepared:"I27",prepared_date:"J29",checked:"K27",checked_date:"L29",approved:"M27",approved_date:"N29"};
function kzCells(A){const k=A.data.kz,c={},put=(r,v)=>{if(v!=null&&v!=="")c[r]=v};
  for(const [f,ref] of Object.entries(KZ_MAP)){let v=k[f];if(f==="kind")v=KZ_KIND[v]||"";else if(Array.isArray(v))v=v.join(", ");else if(/date$|^start$|^end$/.test(f))v=dmy(v);put(ref,v)}
  ["D16","D17","D18","D19"].forEach((r,i)=>put(r,k.whys[i]));
  k.results.forEach((x,i)=>{const n=17+i;put("I"+n,x.kpi);put("L"+n,x.unit);put("M"+n,x.before);put("N"+n,x.after)});
  ["sop","opl","pm","training","visual"].forEach((id,i)=>{c["B"+(26+i)]=k.std.includes(id)?"\u2611":"\u2610"});
  return c}
async function exportAnalysisXlsx(A){
  if(A.type==="SMED")return SMED.xlsx(A);
  const T=await loadTpl(),parts=await unzipAll(b64u8(A.type==="3C"?T.c3:A.type==="Kaizen"?T.kz:T.a3).buffer),dec=new TextDecoder(),enc=new TextEncoder();
  const find=n=>parts.find(p=>p.name===n);
  const sh=find("xl/worksheets/sheet1.xml");let xml=dec.decode(sh.data);
  if(A.type==="Kaizen"){
    const r=fillCells(xml,dec.decode(find("xl/styles.xml").data),kzCells(A));xml=r.sheet;find("xl/styles.xml").data=enc.encode(r.styles);
  }else if(A.type==="3C"){
    const c=A.data.c3;
    const lab={A7:"What is the problem/deviation?\nWhat is the standard/expectation?",E7:"Go and see to understand the problem.\nWho, What, Where, Why, When, How, How much?",I7:"Temprorary solution to fix the symptom.\nWould the actions prevent the problem from spreading/escalating?",I20:"Permanent solution to fix the root cause\nWould the actions prevent the problem from reocurring?",A31:"Observations, checks, new insights:"};
    const m={A7:c.concern,E7:c.cause,I7:c.containment,I20:c.countermeasure,A31:c.observations};
    const cells={};for(const k in m)if(m[k])cells[k]=lab[k]+"\n\n"+m[k];if(c.initials)cells.B3=c.initials;if(c.date)cells.B4=dmy(c.date);
    const r=fillCells(xml,dec.decode(find("xl/styles.xml").data),cells);xml=r.sheet;find("xl/styles.xml").data=enc.encode(r.styles);
    xml=xml.replace(/^(<\?xml[^>]*\?>\s*<worksheet\b[^>]*>)/,"$1<sheetPr><pageSetUpPr fitToPage=\"1\"/></sheetPr>").replace(/<pageMargins[^>]*\/>/,x=>x+'<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="1"/>');
  }else{
    const r=fillCells(xml,dec.decode(find("xl/styles.xml").data),a3Cells(A),A3_MERGES);xml=r.sheet;find("xl/styles.xml").data=enc.encode(r.styles);
    const dr=find("xl/drawings/drawing1.xml");if(dr){let dx=dec.decode(dr.data);const q={HL:[],HH:[],LL:[],LH:[]};A.data.a3.ideas.forEach((x,i)=>{if(x.text&&x.impact&&x.effort)q[x.impact+x.effort].push(i+1)});
      dx=setShapeText(dx,"Rectángulo 4",q.HL.join(", "));dx=setShapeText(dx,"Rectángulo 15",q.HH.join(", "));dx=setShapeText(dx,"Rectángulo 13",q.LL.join(", "));dx=setShapeText(dx,"Rectángulo 14",q.LH.join(", "));dr.data=enc.encode(dx)}
  }
  sh.data=enc.encode(xml);
  return makeZip(parts.map(p=>({name:p.name,data:p.data})));
}

/* ---------- list tab ---------- */
function anCard(a){
  return `<div class="item" data-an="${esc(a.id)}" style="border-inline-start-color:${TCOL[a.type]||"#F55B41"}"><div class="top"><span>${esc(a.date||"")}</span><span>${a.cilt?'<i class="cb-tag">CILT</i> ':""}<b>${a.type}</b>${a.example?" · مثال":""}${a.status==="draft"?" · مسودة":""}</span></div>${a.example?"":`<div style="margin:2px 0">${METH.badge(a)} ${METH.d6dots(a)}</div>`}<div class="ti" dir="auto">${esc((!isEN()&&a.title_ar)||(window.I18N&&I18N.isDict()?I18N.fr(a.title||""):a.title)||a.title_ar||"")}</div><div><span class="chip">${esc(a.machine||"")}</span></div></div>`;
}
/* ---------- filter and sort my analyses ---------- */
const FK="wl.anF";let FLT={};try{FLT=JSON.parse(localStorage.getItem(FK)||"{}")||{}}catch(e){FLT={}}
(()=>{if(typeof FLT!=="object"||Array.isArray(FLT))FLT={};["d6","m"].forEach(k=>{if(!Array.isArray(FLT[k]))FLT[k]=[];FLT[k]=FLT[k].filter(x=>typeof x==="string")});["q","st","mach","sort"].forEach(k=>{if(FLT[k]!=null&&typeof FLT[k]!=="string")delete FLT[k]});FLT.mon=FLT.mon?1:0})();
const fsave=()=>{try{localStorage.setItem(FK,JSON.stringify(FLT))}catch(e){}};
const ST_=[["open",["مفتوحة","Open"]],["over",["متأخرة","Overdue"]],["due7",["ميعادها خلال 7 أيام","Due within 7 days"]],["closed",["اتقفلت","Closed"]],["esc",["اتصعّدت","Escalated"]],["draft",["مسودة","Draft"]]];
const SO_=[["urgent",["الأكثر إلحاحاً","Most urgent"]],["new",["الأحدث","Newest"]],["old",["الأقدم","Oldest"]],["due",["ميعاد القفل","Due date"]],["type",["الطريقة","Method"]],["mach",["الماكينة","Machine"]]];
const PRE_=[["q",["عرض الجودة","Quality view"],{d6:["Q"]}],["s",["عرض السلامة","Safety view"],{d6:["S"]}],["late",["المتأخر","Overdue"],{st:"over"}],["mon",["الشهر ده","This month"],{mon:1}]];
function fmatch(a){const p=METH.plan(a),dm=METH.dims(a),q=(FLT.q||"").trim().toLowerCase();
  if(q&&!((a.title||"")+" "+(a.machine||"")+" "+a.type).toLowerCase().includes(q))return false;
  if(FLT.d6&&FLT.d6.length&&!FLT.d6.some(k=>dm.includes(k)))return false;
  if(FLT.m&&FLT.m.length&&!FLT.m.includes(a.type))return false;
  if(FLT.mach&&a.machine!==FLT.mach)return false;
  if(FLT.mon&&String(a.opened||a.date||"").slice(0,7)!==METH.todayIso().slice(0,7))return false;
  const s=FLT.st;if(s==="open"&&a.closedOn)return false;if(s==="over"&&p.state!=="over")return false;if(s==="due7"&&(a.closedOn||p.left<0||p.left>7))return false;
  if(s==="closed"&&(!a.closedOn||a.esc))return false;if(s==="esc"&&!a.esc)return false;if(s==="draft"&&a.status!=="draft")return false;return true}
function fsort(l){const k=FLT.sort||"urgent",P=a=>METH.plan(a);
  return l.sort((x,y)=>k==="new"?String(y.opened||y.date).localeCompare(String(x.opened||x.date)):k==="old"?String(x.opened||x.date).localeCompare(String(y.opened||y.date)):k==="due"?String(P(x).due).localeCompare(String(P(y).due)):k==="type"?TYPES.indexOf(x.type)-TYPES.indexOf(y.type):k==="mach"?String(x.machine).localeCompare(String(y.machine)):((x.closedOn?1:0)-(y.closedOn?1:0))||(P(x).left-P(y).left))}
function filterBar(all){const mach=[...new Set(all.map(a=>a.machine).filter(Boolean))].sort(),cnt=f=>all.filter(f).length,on=(c)=>c?"on":"";
  const n=(FLT.q?1:0)+(FLT.d6||[]).length+(FLT.m||[]).length+(FLT.st?1:0)+(FLT.mach?1:0)+(FLT.mon?1:0);
  return `<div class="anflt"><div class="anf1"><input id="anfQ" type="search" placeholder="${esc(T2("دوّر بالعنوان أو الماكينة","Search title or machine"))}" value="${esc(FLT.q||"")}"><select id="anfSort" aria-label="sort">${SO_.map(([k,t])=>`<option value="${k}" ${FLT.sort===k||(!FLT.sort&&k==="urgent")?"selected":""}>${esc(T2(t[0],t[1]))}</option>`).join("")}</select></div>
   <div class="anfpre">${PRE_.map(([k,t])=>`<button type="button" data-fpre="${k}">${esc(T2(t[0],t[1]))}</button>`).join("")}</div>
   <details class="anfmore" ${n?"open":""}><summary>${T2("فلتر","Filter")}${n?` (${n})`:""}</summary>
   <div class="anfg"><span>6D</span><div class="chips">${METH.D6.map(k=>`<button type="button" data-f6="${k}" class="${on((FLT.d6||[]).includes(k))}" style="border-inline-start:5px solid ${METH.D6C[k]}">${esc(METH.d6name(k))} <small>${cnt(a=>METH.dims(a).includes(k))}</small></button>`).join("")}</div></div>
   <div class="anfg"><span>${T2("الطريقة","Method")}</span><div class="chips">${TYPES.map(t=>`<button type="button" data-fm="${t}" class="${on((FLT.m||[]).includes(t))}" style="border-inline-start:5px solid ${TCOL[t]}">${t} <small>${cnt(a=>a.type===t)}</small></button>`).join("")}</div></div>
   <div class="anfg"><span>${T2("الحالة","Status")}</span><div class="chips">${ST_.map(([k,t])=>`<button type="button" data-fs="${k}" class="${on(FLT.st===k)}">${esc(T2(t[0],t[1]))}</button>`).join("")}</div></div>
   ${mach.length?`<div class="anfg"><span>${T2("الماكينة","Machine")}</span><select id="anfM"><option value="">${T2("كل الماكينات","All machines")}</option>${mach.map(m=>`<option ${FLT.mach===m?"selected":""}>${esc(m)}</option>`).join("")}</select></div>`:""}
   </details><div class="anfres"><span id="anfN"></span>${n?`<button type="button" class="btn ghost" id="anfClr">${T2("امسح الفلتر","Clear filters")}</button>`:""}</div></div>`}
function bindFilter(){const re=()=>{fsave();renderAn()};
  const q=$("#anfQ");if(q)q.oninput=()=>{FLT.q=q.value;fsave();renderList()};
  const so=$("#anfSort");if(so)so.onchange=()=>{FLT.sort=so.value;re()};
  const mm=$("#anfM");if(mm)mm.onchange=()=>{FLT.mach=mm.value;re()};
  const tg=(k,v)=>{const l=FLT[k]=FLT[k]||[],i=l.indexOf(v);if(i<0)l.push(v);else l.splice(i,1)};
  $$("[data-f6]").forEach(b=>b.onclick=()=>{tg("d6",b.dataset.f6);re()});$$("[data-fm]").forEach(b=>b.onclick=()=>{tg("m",b.dataset.fm);re()});
  $$("[data-fs]").forEach(b=>b.onclick=()=>{FLT.st=FLT.st===b.dataset.fs?"":b.dataset.fs;re()});
  $$("[data-fpre]").forEach(b=>b.onclick=()=>{const p=PRE_.find(x=>x[0]===b.dataset.fpre);FLT=Object.assign({sort:FLT.sort},p[2]);re()});
  const c=$("#anfClr");if(c)c.onclick=()=>{FLT={sort:FLT.sort};re()}}
function renderList(){const all=ANS(),l=fsort(all.filter(fmatch));
  $("#anMine").innerHTML=l.map(anCard).join("")||(all.length?`<div class="card center muted">${T2("مفيش تحليل بالفلتر ده.","No analysis matches these filters.")}</div>`:'<div class="card center muted">لسه معملتش تحليل. اضغط على "تحليل جديد" أو سجّل عطل وهيعرض عليك.</div>');
  const nn=$("#anfN");if(nn)nn.textContent=`${l.length} / ${all.length}`;
  $$("#anMine .item").forEach(el=>el.onclick=()=>{const a=ANS().find(x=>x.id===el.dataset.an);if(a)openView(a)})}
function renderAn(){
  const mine=ANS().slice().sort((x,y)=>String(y.updated).localeCompare(String(x.updated)));
  const kzx=(((window.KB_OPEX||{}).kaizen||{}).examples||[]).filter(x=>x&&x.data&&x.data.kz).map(x=>Object.assign({},x,{data:{kz:Object.assign(blankData("Kaizen").kz,x.data.kz)}}));
  const ex=(window.SMED?[SMED.example()]:[]).concat(window.AN_EX||[],kzx);
  renderAn.ex=ex;
  if(!$("#anMine"))return;
  const fb=$("#anFilt");if(fb){fb.innerHTML=mine.length?filterBar(mine):"";bindFilter()}
  renderList();
  $("#anEx").innerHTML=ex.length?ex.map(anCard).join(""):'<div class="muted">الأمثلة مش متحمّلة (examples.js)</div>';
  $$("#anEx .item").forEach(el=>el.onclick=()=>{const a=ex.find(x=>x.id===el.dataset.an);if(a)openView(a)});
}
let TRI={},ASS={};
function chooseType(entry){
  chooseType.last=entry;
  const ar=METH.assess(ASS),sug=ar&&ar.m?ar.m:entry?suggestType(entry):"";
  $("#anChooseBody").innerHTML=(entry?`<div class="hint" style="background:#E8EEFB;color:#242269" dir="auto">${esc(entry.title)} · ${esc(entry.machine)}</div>`:"")
   +METH.assessHtml(ASS)
   +METH.treeHtml()
   +`<div class="muted" style="margin:10px 0 8px">${T2("أو اختار الطريقة بنفسك:","Or choose the method yourself:")}</div>`
   +TYPES.map(t=>METH.typeCard(t,sug===t)).join("")
   +`<button class="btn ghost block" id="anCi" style="margin-bottom:10px">${T2("فكرة تحسين صغيرة؟ كارت CI في صندوق الاقتراحات","Small improvement idea? CI card in the suggestion box")}</button>`
   +(window.COACH?COACH.toolsGuideHtml():"");
  const go=t=>{$("#anChoose").classList.remove("show");const tri=METH.assessTri(ASS),r=METH.assess(ASS);if(r&&r.kz)tri.tr_size=r.kz==="event"?"big":"small";ASS={};startAnalysis(t,entry,tri)};
  $$("#anChooseBody [data-t]").forEach(b=>b.onclick=()=>go(b.dataset.t));
  $$("#anChooseBody [data-as-go]").forEach(b=>b.onclick=()=>go(b.dataset.asGo));
  $$("#anChooseBody [data-as]").forEach(b=>b.onclick=()=>{const [q,o]=b.dataset.as.split("|");
    if(q==="d6"){const l=ASS.d6=ASS.d6||[],i=l.indexOf(o);if(i<0)l.push(o);else l.splice(i,1)}else ASS[q]=String(ASS[q])===o?undefined:o;
    if(ASS[q]===undefined)delete ASS[q];const y=$("#anChooseBody").scrollTop;chooseType(entry);$("#anChooseBody").scrollTop=y});
  const ci=$("#anCi");if(ci)ci.onclick=()=>{$("#anChoose").classList.remove("show");if(typeof switchTab==="function")switchTab("add");setTimeout(()=>{const c=$("#sgChip");if(c)c.click()},150)};
  $$("#anChooseBody [data-tr]").forEach(b=>b.onclick=()=>{const [q,o]=b.dataset.tr.split("|");TRI[q]=TRI[q]===o?undefined:o;if(!TRI[q])delete TRI[q];const y=$("#anChooseBody").scrollTop;chooseType(entry);$("#anChooseBody").scrollTop=y});
  $("#anChoose").classList.add("show");
}
$("#anChooseClose").onclick=()=>$("#anChoose").classList.remove("show");
$("#anNew").onclick=()=>{ASS={};chooseType(null)};
/* ---------- CILT link: operator detects (CILT) -> team analyses (here) -> standard updated ----------
   CILT (cilt/ next to this page) leaves a one-shot record in localStorage "wl.handoff" and opens index.html#handoff. It is read once,
   removed, ignored when older than 10 minutes, validated, and turned into a prefilled 3C / A3 with the photo.
   Back-link: localStorage "cilt.links" lists {abnId, analysisId, type, status, at}; CILT only reads it. CILT's own database is never touched here. */
const HK="wl.handoff",LK="cilt.links",H_AGE=10*60e3,SEVS=["Low","Medium","High","Critical"],ACATS=["Mechanical","Electrical","Pneumatic","Lubrication","Cleaning","Safety","Instrumentation","Operational","Other"],WHYK=["sev","rep","gate_s","gate_q","low"];
const cs=(v,n)=>typeof v==="string"?v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g," ").trim().slice(0,n):"";
const cleanPh=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&/^ph-[a-z0-9-]{4,40}$/.test(x)).slice(0,6):[];
function cleanCilt(c){if(!c||typeof c!=="object"||!/^ABN-\d{4}-\d{1,6}$/.test(String(c.abn||"")))return null;const iso=v=>/^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/.test(String(v||""))?String(v):"";
  return{abn:String(c.abn),machine:cs(c.machine,80),machId:cs(c.machId,40),zone:cs(c.zone,120),point:cs(c.point,160),cat:["C","I","L","T"].includes(c.cat)?c.cat:"",category:ACATS.includes(c.category)?c.category:"Other",
    sev:SEVS.includes(c.sev)?c.sev:"Medium",op:cs(c.op,60),shift:cs(c.shift,30),at:iso(c.at),sug:["3C","A3"].includes(c.sug)?c.sug:"3C",why:Array.isArray(c.why)?[...new Set(c.why.filter(x=>WHYK.includes(x)))]:[],
    same:Math.max(0,Math.min(99,parseInt(c.same,10)||0)),gate:["safety","gmp"].includes(c.gate)?c.gate:"",linked:iso(c.linked)}}
const dateOf=v=>{const d=new Date(v);if(isNaN(d))return /^\d{4}-\d{2}-\d{2}/.test(String(v||""))?String(v).slice(0,10):"";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())};
const SEV_T={Low:"قليلة",Medium:"متوسطة",High:"عالية",Critical:"حرجة"};
const CAT_T={Mechanical:"ميكانيكا",Electrical:"كهرباء",Pneumatic:"هوا مضغوط",Lubrication:"تزييت",Cleaning:"تنضيف",Safety:"سلامة",Instrumentation:"أجهزة قياس",Operational:"تشغيل",Other:"حاجة تانية"};
const CHK={C:["التنضيف","cleaning"],I:["الفحص","inspection"],L:["التزييت","lubrication"],T:["الربط","tightening"]};
const WHY_T={sev:["الخطورة عالية أو حرجة","High or critical severity"],rep:["اتسجلت قبل كده على نفس النقطة","Already reported at the same checkpoint"],
  gate_s:["فيها أثر على السلامة: أمّن المكان وبلّغ Event الأول (EHS)","Safety impact: make it safe and report the Event first (EHS)"],
  gate_q:["فيها أثر GMP: افتح DRF واتبع الـQuality process الأول","GMP impact: open a DRF and follow the Quality process first"],
  low:["خطورة قليلة أو متوسطة وأول مرة: 3C سريع يكفي","Low or medium severity, first time: a quick 3C is enough"]};
const CO=()=>{const l=window.I18N&&I18N.lang();return l==="fr"?" : ":l==="zh"?"：":": "};
function ciltBanner(A,view){const c=A&&A.cilt;if(!c)return "";const ph=(A.photos||[])[0];
  const meth=["3C","A3"].includes(A.type)&&!view?`<div class="cb-m"><span>${T2("الطريقة","Method")}${CO().trimEnd()}</span>${["3C","A3"].map(t=>`<button type="button" data-cm="${t}" class="${A.type===t?"on":""}">${c.sug===t?T2(t+" (مقترح)",t+" (suggested)"):t}</button>`).join("")}</div>`:"";
  return `<div class="cilt-b"><div class="cb-h"><i class="cb-tag">CILT</i><b>${T2("جاية من ملاحظة CILT","From CILT abnormality")}</b><bdi class="noTr" dir="ltr">${esc(c.abn)}</bdi><a class="cb-link" href="cilt/#abn=${encodeURIComponent(c.abn)}">${T2("افتحها في CILT","Open in CILT")} ↗</a></div>
    <div class="cb-row">${ph?`<button type="button" class="cb-phb" data-cph="${esc(ph)}" aria-label="${T2("صورة","Photo")}"><img alt=""></button>`:""}<div class="cb-txt">
      <div class="noTr" dir="auto"><b>${esc(c.machine)}</b>${c.zone?" · "+esc(c.zone):""}${c.point?" · "+esc(c.point):""}</div>
      <div><span class="cb-sev s-${c.sev}">${T2("الخطورة: "+SEV_T[c.sev],"Severity: "+c.sev)}</span> · <span>${T2("النوع: "+CAT_T[c.category],"Type: "+c.category)}</span>${c.cat?` · <span>${T2("اتلقت أثناء "+CHK[c.cat][0],"Found during "+CHK[c.cat][1])}</span>`:""}</div>
      <div><span>${T2("اكتشفها","Detected by")}</span>${CO()}<span class="noTr" dir="auto">${esc(c.op)}</span>${c.at?` · <bdi dir="ltr">${esc(dmy(dateOf(c.at)))}</bdi>`:""}</div></div></div>
    ${meth}${c.why.length?`<ul class="cb-why">${c.why.map(k=>`<li class="${/^gate/.test(k)?"gate":""}">${T2(WHY_T[k][0],WHY_T[k][1])}${k==="rep"&&c.same?` <bdi dir="ltr">(×${c.same+1})</bdi>`:""}</li>`).join("")}</ul>`:""}</div>`}
function bindCilt(root,A,view){if(!root||!A||!A.cilt)return;
  $$("[data-cph]",root).forEach(b=>{const id=b.dataset.cph;if(window.WLP)WLP.url(id).then(u=>{const im=b.querySelector("img");if(u&&im)im.src=u;else b.remove()});b.onclick=()=>{if(window.WLP)WLP.view([id],0)}});
  if(view)return;
  $$("[data-cm]",root).forEach(b=>b.onclick=()=>{const t=b.dataset.cm;if(t===AD.type)return;
    if(anStep>1){switchTool(t);if(AD.type===t){fillFromCilt(AD);anSave();renderStep()}return}
    if(window.COACH)COACH.stopMic();AD.type=t;AD.data=blankData(t);setOwner(AD,S.profile||{});if(AD.cz){delete AD.cz.pc;delete AD.cz.pk}fillFromCilt(AD);anSave();anStep=0;renderStep();toast(T2("اتحوّل لـ","Switched to ")+t)})}
/* the sheet fields the CILT record already answers (only empty ones) */
function fillFromCilt(A){const c=A.cilt;if(!c)return;const d=A.data,iv=A.iv||{},desc=(iv.sym&&iv.sym.t)||A.title||"",fix=(iv.fix&&iv.fix.t)||"",en=isEN();
  const where=[c.machine,c.zone,c.point].filter(Boolean).join(", "),det=en?`CILT ${CHK[c.cat]?CHK[c.cat][1]+" ":""}check: ${c.op} (${c.abn})`:`CILT${CHK[c.cat]?" ("+CHK[c.cat][0]+")":""}: ${c.op} (${c.abn})`;
  const set=(o,k,v)=>{if(o&&v&&!String(o[k]||"").trim())o[k]=v};
  if(d.a3){set(d.a3,"what",desc);set(d.a3,"who",c.op);set(d.a3,"where",where);set(d.a3,"when_date",dateOf(c.at));set(d.a3,"when_time",c.shift);set(d.a3,"how_know",det);if(!d.a3.impact.length)d.a3.impact=[c.gate==="safety"?"S":"Q"]}
  if(d.c3){set(d.c3,"concern",desc+(where?"\n"+(en?"Where: ":"فين: ")+where:""));set(d.c3,"containment",fix)}
  if(d.jdi){set(d.jdi,"problem",desc);set(d.jdi,"gemba",where)}
  if(d.dm)set(d.dm,"problem",desc)}
/* CILT machine name -> the Work Log machine list (exact name, else the machine sharing 2+ name words with no tie), else free text */
function matchMachine(name,id){const N=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),STOP=new Set(["line","machine","the","and","with"]);
  const ms=machines(),src=N(name+" "+id),toks=new Set(src.split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!STOP.has(w)));
  const ex=ms.find(m=>N(m.name)===N(name));if(ex)return ex.name;
  let best=null,bs=0,tie=false;
  for(const m of ms){const hit=N(m.name).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!STOP.has(w)&&toks.has(w)).length;if(hit<2)continue;if(hit>bs){bs=hit;best=m;tie=false}else if(hit===bs)tie=true}
  return best&&!tie?best.name:""}
function ciltLinksSync(){try{const l=ANS().filter(a=>a.cilt).map(a=>({abnId:a.cilt.abn,analysisId:a.id,type:a.type,status:a.closedOn?(a.esc?"done":"closed"):a.status==="done"?"done":"draft",at:a.cilt.linked||""}));
  const cur=localStorage.getItem(LK),nx=JSON.stringify(l);if((l.length||cur)&&cur!==nx)localStorage.setItem(LK,nx)}catch(e){}}
function readHandoff(){let raw=null;try{raw=localStorage.getItem(HK);localStorage.removeItem(HK)}catch(e){}if(!raw)return null;let h;try{h=JSON.parse(raw)}catch(e){return{bad:1}}
  if(!h||typeof h!=="object"||h.src!=="cilt"||!h.abn||typeof h.abn!=="object")return{bad:1};
  const age=Date.now()-(+h.at||0);if(!(age>=-60e3&&age<=H_AGE))return{stale:1};
  const a=h.abn,c=cleanCilt({abn:a.id,machine:a.machine,machId:a.machineId,zone:[a.zoneId,a.zone].map(x=>cs(x,80)).filter(Boolean).join(" "),point:[a.pointId,a.point].map(x=>cs(x,120)).filter(Boolean).join(" "),cat:a.cat,category:a.category,
    sev:a.severity,op:a.operator,shift:a.shift,at:a.at,sug:h.method,why:h.why,same:h.same,gate:h.gate,linked:new Date().toISOString()});
  const desc=cs(a.desc,1500);if(!c||!desc)return{bad:1};
  const photo=typeof h.photo==="string"&&h.photo.length<4e6&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(h.photo)?h.photo:"";
  return{c,desc,fix:cs(a.immediate,500),photo,lang:h.lang==="ar"||h.lang==="en"?h.lang:""}}
/* The hand-over comes in the language the CILT user works in (en / ar). No language chosen here yet: take it.
   A chosen language of the other script (Arabic vs Latin): follow CILT for this visit only, the saved choice is kept.
   A chosen Latin language (fr, es...) with CILT in English: keep it. */
function followLang(l){if(!l||!window.I18N)return;const cur=I18N.lang();if(cur===l||(l==="en"&&cur!=="ar"))return;
  let saved=null;try{saved=localStorage.getItem("wl.lang")}catch(e){}
  I18N.setLang(l);if(saved!==null){try{localStorage.setItem("wl.lang",saved)}catch(e){}}}
async function runHandoff(){const r=readHandoff();if(!r)return;
  if(r.stale){toast(T2("النقل من CILT أقدم من 10 دقايق فاتلغى. اضغط الزرار في CILT تاني.","The hand-over from CILT is older than 10 minutes and was ignored. Tap the button in CILT again."));return}
  if(r.bad){toast(T2("بيانات CILT مش سليمة. افتحها تاني من CILT.","The CILT data could not be read. Open it again from CILT."));return}
  const c=r.c;followLang(r.lang);if(typeof switchTab==="function")switchTab("an");$$(".modal.show").forEach(m=>{if(m.id!=="gate")m.classList.remove("show")});
  const ex=ANS().filter(a=>a.cilt&&a.cilt.abn===c.abn),ex1=ex.filter(a=>!a.closedOn).pop()||ex.pop();
  if(ex1){openView(ex1);toast(T2("الملاحظة دي ليها تحليل بالفعل. ده هو.","This abnormality already has an analysis. Here it is."));return}
  const pid=r.photo&&window.WLP?await WLP.addData(r.photo):null;
  startAnalysis(c.sug,null,{tr_kind:"problem",tr_rep:c.same?(c.same>=3?"r4plus":"r2_3"):"first",tr_crit:c.gate||"none",d6:[c.gate==="safety"?"S":"Q"]});
  AD.cilt=c;AD.title=r.desc.split(/[.;\n]/)[0].trim().slice(0,80)||c.abn;AD.machine=matchMachine(c.machine,c.machId)||c.machine;AD.date=dateOf(c.at)||today();
  AD.iv.sym={t:r.desc.slice(0,800)};if(r.fix)AD.iv.fix={t:r.fix};if(pid)AD.photos=[pid];
  fillFromCilt(AD);anSave();renderStep();
  toast(T2("اتملت من CILT. راجع وكمّل","Filled in from CILT. Check it and continue"))}
let waitGate=false;
function ciltHash(){const h=decodeURIComponent(location.hash||""),an=/^#an=(AN-[\w-]{1,40})$/.exec(h);
  if(h==="#handoff"||an){
    if(!S.profile){if(!waitGate){waitGate=true;const g=$("#gGo");if(g)g.addEventListener("click",()=>setTimeout(()=>{if(S.profile)ciltHash()},60))}return}
    try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
    if(an){const a=ANS().find(x=>x.id===an[1]);if(typeof switchTab==="function")switchTab("an");if(a)openView(a);else toast(T2("التحليل ده مش موجود على الجهاز ده","This analysis is not on this device"));return}
    runHandoff().catch(e=>{console.error(e);toast(T2("بيانات CILT مش سليمة. افتحها تاني من CILT.","The CILT data could not be read. Open it again from CILT."))});return}
  try{const raw=localStorage.getItem(HK);if(raw){let x=null;try{x=JSON.parse(raw)}catch(e){}if(!x||!(Date.now()-(+x.at||0)<=H_AGE))localStorage.removeItem(HK)}}catch(e){} /* never opened and stale: drop it */
}
window.addEventListener("hashchange",ciltHash);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ciltHash);else setTimeout(ciltHash,0);
/* hooks used by index.html */
window.anAfterSave=function(entry){if((isIssue(entry)||KZ_CATS.includes(entry.category))&&!anOf(entry.id).length){$("#toast").classList.remove("show");$("#anAsk").dataset.id=entry.id;const sg=suggestType(entry);$("#anAskTxt").textContent=sg==="Kaizen"?T2(`اتسجّل. تحب توثّق "${entry.title}" كـKaizen؟`,`Logged. Document "${entry.title}" as a Kaizen?`):T2(`اتسجّل. تحب نحلل "${entry.title}"؟ ${sg==="A3"?"المشكلة كبيرة، يفضّل A3.":"3C سريع يكفي."}`,`Logged. Analyse "${entry.title}"? ${sg==="A3"?"The problem is big, A3 is recommended.":"A quick 3C is enough."}`);$("#anAsk").classList.add("show")}};
$("#anAskYes").onclick=()=>{const e=S.entries.find(x=>x.id===$("#anAsk").dataset.id);$("#anAsk").classList.remove("show");if(e)chooseType(e)};
$("#anAskNo").onclick=()=>$("#anAsk").classList.remove("show");
window.anForEntry=function(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const ex=anOf(id);if(ex.length)openView(ex[0]);else chooseType(e)};
window.renderAnalyses=renderAn;
/* hooks used by plus.js */
window.anStart=startAnalysis;window.anOpenView=openView;window.anList=()=>ANS();
/* language switched from the suite bar while a sheet is open: draw that sheet again in the new language */
window.anRelang=function(){
  const on=id=>$(id).classList.contains("show"),keep=(sel,f)=>{const el=$(sel),y=el?el.scrollTop:0;f();if(el)el.scrollTop=y};
  try{if(on("#anWiz")&&AD)keep("#anBody",renderStep)}catch(e){console.error(e)}
  try{if(on("#anChoose"))keep("#anChooseBody",()=>chooseType(chooseType.last||null))}catch(e){console.error(e)}
  try{if(on("#anView")&&VA){const n=VA.example&&(renderAn.ex||[]).find(x=>x.id===VA.id);keep("#anScroll",()=>openView(n||VA,openView.ro))}}catch(e){console.error(e)}
};
window.anRestore=function(list){let n=0,ow=null;if(!Array.isArray(list))return 0;/* ow: may the file replace analyses that are already here (asked once) */
 const ask=()=>ow===null?ow=confirm(T2("في الملف نسخة أحدث من تحليلات موجودة عندك. تستبدلها بنسخة الملف؟","The file has newer versions of analyses you already have. Replace them with the file's version?")):ow;
 for(const x of list){const c=cleanAnalysis(x);if(!c)continue;const i=ANS().findIndex(y=>y.id===c.id);if(i<0){ANS().push(c);n++}else if(String(c.updated)>String(ANS()[i].updated)&&ask()){ANS()[i]=c;n++}}if(n)ciltLinksSync();return n};
window.anClean=l=>(Array.isArray(l)?l:[]).map(cleanAnalysis).filter(Boolean);
S.analyses=anClean(ANS());
ciltLinksSync();
renderAn();
})();
