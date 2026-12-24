(function(){
"use strict";
/* ===== شغلي بلس | My Work Log Plus =====
   Extra layer on top of the normal app, in its own folder, with its own data (keys wlp.*, photos DB wlpPhotos).
   - Home "Today" card: actions due / overdue from open analyses, repeated breakdowns (suggest A3), spare parts still waiting
   - A3 / 3C quality check when an analysis is opened
   - Summary: spare parts list for the month + Excel for the warehouse
   - Cleaner Log screen (mic first, type and language folded away)
   - Worked example data on first open (ids DEMO-*, AN-DEMO-*), one button removes it; not sent in the master Excel
   - Copy data once from the original app (read only: the original is never changed) */
const LG=()=>{try{return I18N.lang()}catch(e){return "ar"}};
const T=(ar,en)=>LG()==="ar"?ar:((window.I18N&&I18N.isDict&&I18N.isDict())?I18N.fr(en):en);
const E$=(s,r)=>(r||document).querySelector(s);
const ESC=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const TODAY=()=>iso(new Date());
const addD=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)};
const daysTo=s=>Math.round((new Date(s+"T12:00:00")-new Date(TODAY()+"T12:00:00"))/864e5);
const isDemoE=e=>/^DEMO-/.test(e.id||""),isDemoA=a=>/^AN-DEMO-/.test(a.id||"");
const ANS=()=>(window.anList?anList():(S.analyses||[])).filter(a=>!a.example);
const DONE=/^(done|closed|complete|completed|ok|تم|خلص|اتقفل|منتهي)/i;
const PCATS=["Spare Parts Needed","Spare Parts Used","Warehouse Issue"];
const REPCATS=["Breakdown Fixed","GMP / Quality","Safety"];
const ROOT=/(problem solving|root cause)/i;

/* ---------- actions from open analyses ---------- */
function actions(){
  const out=[];
  for(const a of ANS()){
    if(a.closedOn)continue;const d=a.data||{};
    if(d.a3){[["actions","act"],["followups","fu"]].forEach(([k,kind])=>(d.a3[k]||[]).forEach((r,i)=>{if(!r||!String(r.activity||"").trim()||DONE.test(String(r.status||"").trim()))return;
      out.push({a,k,i,kind,txt:r.activity,who:r.who||"",due:/^\d{4}-\d{2}-\d{2}$/.test(r.due||"")?r.due:""})}))}
    else if(d.jdi&&String(d.jdi.action||"").trim()&&!/^yes|نعم|اه/i.test(String(d.jdi.effective||"")))out.push({a,k:"jdi",i:0,kind:"act",txt:d.jdi.action,who:d.jdi.owner||"",due:/^\d{4}-\d{2}-\d{2}$/.test(d.jdi.due||"")?d.jdi.due:""});
  }
  const w=x=>!x.due?3:daysTo(x.due)<0?0:daysTo(x.due)===0?1:daysTo(x.due)<=7?2:3;
  return out.sort((x,y)=>w(x)-w(y)||String(x.due||"9").localeCompare(String(y.due||"9")));
}
function markDone(x){
  if(x.k==="jdi"){x.a.data.jdi.effective="yes"}else{x.a.data.a3[x.k][x.i].status="Done"}
  x.a.updated=new Date().toISOString();save();
}

/* ---------- repeated problems: same machine, 3+ times in 30 days ---------- */
function repeats(){
  const from=addD(TODAY(),-30),g={};
  for(const e of S.entries||[]){if(!REPCATS.includes(e.category)||!e.machine||/General/.test(e.machine)||String(e.date)<from)continue;(g[e.machine]=g[e.machine]||[]).push(e)}
  return Object.entries(g).filter(([,L])=>L.length>=3).map(([m,L])=>{L.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    const open=ANS().find(a=>!a.closedOn&&a.machine===m&&["A3","DMAIC"].includes(a.type));return{m,L,open}}).sort((a,b)=>b.L.length-a.L.length);
}

/* ---------- home: Today card ---------- */
function todayCard(){
  const box=E$("#t-home");if(!box)return;const old=E$("#plToday");if(old)old.remove();
  const A=actions(),R=repeats(),over=A.filter(x=>x.due&&daysTo(x.due)<0),tod=A.filter(x=>x.due&&daysTo(x.due)===0),wk=A.filter(x=>x.due&&daysTo(x.due)>0&&daysTo(x.due)<=7);
  const pend=(S.entries||[]).filter(e=>e.category==="Spare Parts Needed"&&e.status!=="Done");
  const demo=(S.entries||[]).some(isDemoE)||ANS().some(isDemoA);
  const orig=origData(),canImp=orig&&orig.entries&&orig.entries.length&&!localStorage.getItem("wlp.imported");
  const dd=x=>!x.due?T("من غير ميعاد","No date"):daysTo(x.due)<0?T(`متأخر ${-daysTo(x.due)} يوم`,`${-daysTo(x.due)} d late`):daysTo(x.due)===0?T("النهارده","Today"):T(`بعد ${daysTo(x.due)} يوم`,`in ${daysTo(x.due)} d`);
  const c=document.createElement("section");c.id="plToday";c.className="plcard";c.setAttribute("dir",LG()==="ar"?"rtl":"ltr");
  c.innerHTML=`
  ${demo?`<div class="pldemo"><span>${T("دي بيانات مثال علشان تجرّب كل التابات. امسحها لما تبدأ شغلك.","This is example data so you can try every tab. Remove it when you start.")}</span><button type="button" data-pl="clrdemo">${T("امسح المثال","Remove example")}</button></div>`:""}
  ${canImp?`<div class="plimp"><span>${T(`عندك ${orig.entries.length} شغلانة في شغلي الأصلي.`,`You have ${orig.entries.length} entries in the original app.`)}</span><button type="button" data-pl="imp">${T("انقلها هنا","Copy them here")}</button></div>`:""}
  <div class="plhead"><b>${T("النهارده","Today")}</b><span>${ESC(TODAY())}</span></div>
  <div class="plstrip">
    <button type="button" data-pl="acts" class="${over.length?"bad":""}"><b>${over.length}</b><span>${T("أكشنز متأخرة","Overdue actions")}</span></button>
    <button type="button" data-pl="acts" class="${tod.length?"warn":""}"><b>${tod.length+wk.length}</b><span>${T("مستحقة الأسبوع ده","Due this week")}</span></button>
    <button type="button" data-pl="parts" class="${pend.length?"warn":""}"><b>${pend.length}</b><span>${T("قطع غيار مستنياها","Parts waiting")}</span></button>
  </div>
  ${R.map(r=>`<div class="plrep"><div><b>${T(`اتكرر ${r.L.length} مرات في 30 يوم`,`${r.L.length} times in 30 days`)}</b><span dir="auto">${ESC(r.m)}: ${ESC(r.L[0].title)}</span></div>
    ${r.open?`<button type="button" data-pl="openan" data-an="${ESC(r.open.id)}">${T("افتح الـ"+r.open.type,"Open "+r.open.type)}</button>`:`<button type="button" data-pl="a3" data-e="${ESC(r.L[0].id)}">${T("ابدأ A3","Start A3")}</button>`}</div>`).join("")}
  <div class="plsub">${T("الأكشنز اللي عليك","Your actions")}</div>
  ${A.length?A.slice(0,6).map((x,j)=>`<div class="plact ${x.due&&daysTo(x.due)<0?"over":x.due&&daysTo(x.due)===0?"tod":""}">
     <button type="button" class="plopen" data-pl="openan" data-an="${ESC(x.a.id)}"><span class="pltx" dir="auto">${ESC(x.txt)}</span><span class="plmeta" dir="auto">${ESC(x.a.type)} · ${ESC(x.a.title||x.a.machine||"")}${x.who?" · "+ESC(x.who):""}</span><span class="pldue">${dd(x)}</span></button>
     <button type="button" class="pldone" data-pl="done" data-j="${j}" aria-label="${T("تم","Done")}">${T("تم","Done")}</button></div>`).join(""):`<div class="muted">${T("مفيش أكشنز مفتوحة. أكشنز الـA3 والـJDI اللي ليها ميعاد بتظهر هنا.","No open actions. A3 and JDI actions with a due date show here.")}</div>`}
  ${A.length>6?`<div class="muted" style="margin-top:6px">${T(`و${A.length-6} كمان في التحليلات`,`and ${A.length-6} more in the analyses`)}</div>`:""}`;
  const hero=E$(".hmhero",box);if(hero&&hero.nextSibling)box.insertBefore(c,hero.nextSibling);else box.prepend(c);
  c.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{const k=b.dataset.pl;
    if(k==="clrdemo")clearDemo();
    else if(k==="imp")importOrig();
    else if(k==="acts"){if(A[0])openAn(A[0].a.id);else switchTab("an")}
    else if(k==="parts"){switchTab("log");const s=E$("#logCat");if(s){s.value="Spare Parts Needed";if(typeof renderLog==="function")renderLog()}}
    else if(k==="openan")openAn(b.dataset.an);
    else if(k==="a3"){const e=(S.entries||[]).find(x=>x.id===b.dataset.e);if(e&&window.anStart)anStart("A3",e)}
    else if(k==="done"){const x=A[+b.dataset.j];if(x){markDone(x);toast(T("اتعلّم إنه اتعمل","Marked done"));refreshHome()}}});
}
function openAn(id){const a=ANS().find(x=>x.id===id);if(a&&window.anOpenView)anOpenView(a)}
function refreshHome(){try{if(window.renderHome)renderHome()}catch(e){}}

/* ---------- A3 / 3C quality check ---------- */
const has=v=>String(v==null?"":v).trim().length>0;
const hasNum=v=>/\d/.test(String(v||""));
function checks(A){
  const d=A.data||{};
  if(d.a3){const a=d.a3,fb=a.fishbone||{},acts=(a.actions||[]).filter(r=>has(r.activity)),met=(a.metrics||[]).filter(m=>has(m.name)),whys=(a.whys||[]).filter(has);
    return[
      [has(a.what)&&has(a.where)&&has(a.when_date),T("المشكلة موصوفة: إيه، فين، إمتى","Problem described: what, where, when"),T("املا What / Where / When في 4W2H","Fill What / Where / When in 4W2H")],
      [hasNum(a.how_much),T("المشكلة بالأرقام (How much)","Problem in numbers (How much)"),T("حط رقم: ساعات توقف، نسبة رفض، تكلفة","Add a number: downtime hours, reject %, cost")],
      [Object.values(fb).filter(v=>Array.isArray(v)?v.some(has):has(v)).length>=3,T("الـFishbone فيه 3 فروع على الأقل","Fishbone covers at least 3 branches"),T("فكّر في الناس، الطريقة، الماكينة، الخامة، القياس، البيئة","Think man, method, machine, material, measurement, environment")],
      [whys.length>=3,T("5 Whys: 3 مستويات على الأقل","5 Whys: at least 3 levels"),T("كمّل اسأل ليه لحد ما توصل لسبب في النظام","Keep asking why until you reach a system cause")],
      [has(a.root_cause),T("السبب الجذري مكتوب","Root cause written"),T("اكتب السبب الجذري في جملة واحدة","Write the root cause in one sentence")],
      [acts.length>0&&acts.every(r=>has(r.who)&&has(r.due)),T("كل أكشن ليه مسؤول وميعاد","Every action has an owner and a due date"),T(`${acts.filter(r=>!has(r.who)||!has(r.due)).length||"مفيش"} أكشن ناقصه مسؤول أو ميعاد`,`${acts.filter(r=>!has(r.who)||!has(r.due)).length||"No"} actions miss an owner or date`)],
      [met.some(m=>has(m.baseline)&&has(m.goal)),T("مؤشر بقيمة قبل وهدف","A metric with baseline and goal"),T("حط مؤشر واحد على الأقل: قبل، الهدف","Add at least one metric: baseline, goal")],
      [met.some(m=>has(m.current)),T("الفعالية اتقاست (القيمة الحالية)","Effectiveness measured (current value)"),T("سجّل القيمة بعد الحل في الـGemba","Record the value after the fix at the Gemba")],
      [(a.followups||[]).some(r=>has(r.activity)),T("أكشن استدامة (SOP / PM / تدريب / تعميم)","Sustaining action (SOP / PM / training / spread)"),T("ضيف Follow-up يمنع رجوع المشكلة","Add a follow-up that stops it coming back")]]}
  if(d.c3){const c=d.c3;return[
      [hasNum(c.concern)&&/(standard|معيار|المفروض|expected|normal|spec)/i.test(c.concern||""),T("المشكلة: رقم ومعيار","Concern: a number and the standard"),T("قول المفروض كان إيه وحصل إيه بالأرقام","Say what should happen and what happened, in numbers")],
      [has(c.cause)&&String(c.cause).length>40&&/(why|ليه|root|جذري|because|علشان|عشان)/i.test(c.cause),T("السبب: Go and see + ليه","Cause: go and see + why"),T("اكتب اللي شفته في الـGemba وسلسلة ليه","Write what you saw at the Gemba and the why chain")],
      [has(c.containment),T("Containment (حل مؤقت)","Containment (temporary fix)"),T("إيه اللي اتعمل علشان الإنتاج يكمل بأمان","What was done so production continues safely")],
      [has(c.countermeasure),T("Countermeasure (حل دائم)","Countermeasure (permanent fix)"),T("الحل اللي بيشيل السبب","The fix that removes the cause")],
      [has(c.observations),T("متابعة الفعالية","Effectiveness follow-up"),T("اتأكدت إن المشكلة ما رجعتش؟ إمتى وإزاي","Did you confirm it did not come back? When and how")]]}
  return null;
}
window.plusQC=function(A){
  const host=E$("#anVMeta");if(!host)return;const old=E$("#plQC");if(old)old.remove();
  const C=checks(A);if(!C)return;const ok=C.filter(x=>x[0]).length,pct=Math.round(ok/C.length*100);
  const el=document.createElement("details");el.id="plQC";el.className="noprint plqc "+(pct===100?"good":pct>=60?"mid":"low");if(pct<100)el.open=true;
  el.innerHTML=`<summary><b>${T("فحص جودة التحليل","Analysis quality check")}</b><span class="plqcs">${ok}/${C.length}</span><span class="plqcb"><i style="width:${pct}%"></i></span></summary>
   <ul>${C.map(([g,n,tip])=>`<li class="${g?"y":"n"}"><span class="plqci">${g?T("تمام","OK"):T("ناقص","Missing")}</span><span><b>${n}</b>${g?"":`<br><small>${tip}</small>`}</span></li>`).join("")}</ul>
   <div class="muted" style="font-size:12px">${pct===100?T("جاهز للعرض والتصدير.","Ready to present and export."):T("التحليل لسه ناقص. تقدر تصدّره، بس كمّل الناقص الأول علشان يبقى مقنع.","Still incomplete. You can export it, but finish the gaps first so it convinces.")}</div>`;
  host.appendChild(el);
};

/* ---------- summary: spare parts list ---------- */
function partsRows(){const E=typeof periodEntries==="function"?periodEntries():S.entries;
  return E.filter(e=>PCATS.includes(e.category)||has(e.parts)).sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
function partsCard(){
  const box=E$("#t-sum");if(!box)return;const old=E$("#plParts");if(old)old.remove();
  const R=partsRows(),c=document.createElement("div");c.id="plParts";c.className="card";
  const st=e=>e.category==="Spare Parts Needed"?(e.status==="Done"?T("وصلت","Received"):T("مستنيها","Waiting")):e.category==="Spare Parts Used"?T("اتركبت","Fitted"):e.category==="Warehouse Issue"?T("صرف","Issued"):T("مذكورة","Mentioned");
  c.innerHTML=`<h3>${T("قطع الغيار في الفترة دي","Spare parts in this period")}</h3>
   ${R.length?`<div class="pltbl"><table><tr><th>${T("التاريخ","Date")}</th><th>${T("الماكينة","Machine")}</th><th>${T("القطعة","Part")}</th><th>${T("الحالة","Status")}</th></tr>
   ${R.slice(0,25).map(e=>`<tr class="${e.category==="Spare Parts Needed"&&e.status!=="Done"?"w":""}"><td>${ESC(String(e.date).slice(5))}</td><td dir="auto">${ESC(e.machine)}</td><td dir="auto">${ESC(e.parts||e.title)}</td><td>${st(e)}</td></tr>`).join("")}</table></div>
   ${R.length>25?`<div class="muted">${T(`و${R.length-25} كمان في الملف`,`and ${R.length-25} more in the file`)}</div>`:""}
   <button type="button" class="btn navy block" id="plPartsX" style="margin-top:8px">${T("Excel للمخزن","Excel for the warehouse")}</button>`:`<div class="muted">${T("مفيش قطع غيار متسجلة في الفترة دي.","No spare parts logged in this period.")}</div>`}`;
  const anchor=[...box.querySelectorAll(".card")].pop();if(anchor)anchor.after(c);else box.appendChild(c);
  const b=E$("#plPartsX",c);if(b)b.onclick=async()=>{const blob=partsXlsx(R);await shareBlob(blob,"SpareParts_"+safeName(S.profile&&S.profile.name)+"_"+TODAY()+".xlsx",T("قطع الغيار","Spare parts"))};
}
function partsXlsx(R){
  const p=S.profile||{},H=["Date","Machine","Building","Area","Type","Part (name / code / qty)","What was done","Status","Entry ID"],rows=[];
  let r1="";for(let i=0;i<H.length;i++)r1+=cell(1,i,i===0?"Spare parts list | "+(p.name||"")+" | "+TODAY():"",4);
  rows.push(`<row r="1" ht="26" customHeight="1">${r1}</row>`,`<row r="2" ht="30" customHeight="1">${H.map((h,i)=>cell(2,i,h,1)).join("")}</row>`);
  R.forEach((e,i)=>{const r=3+i,d=fromIso(e.date);const st=e.category==="Spare Parts Needed"?(e.status==="Done"?"Received":"Waiting"):e.category==="Spare Parts Used"?"Fitted":e.category==="Warehouse Issue"?"Issued":e.status;
    const v=[d?serial(d):"",e.machine,e.building,e.area,e.category,e.parts||"",e.title+(e.desc&&e.desc!==e.title?" | "+e.desc:""),st,e.id],s=[2,0,0,0,0,7,7,0,0];
    rows.push(`<row r="${r}">${v.map((x,c)=>cell(r,c,x,s[c])).join("")}</row>`)});
  const W=[13,28,11,18,20,40,50,12,14];
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A2:I${Math.max(2,R.length+2)}"/></worksheet>`;
  return xlsxOf(sheet,"Spare parts");
}

/* ---------- Log screen: mic first, the rest folded ---------- */
function tidyAdd(){
  const add=E$("#t-add");if(!add||add.dataset.pl)return;add.dataset.pl="1";
  const chips=E$("#chips"),typeCard=chips&&chips.closest(".card"),mic=E$("#micBtn"),micCard=mic&&mic.closest(".card");if(!typeCard||!micCard)return;
  /* type: folded under the mic card */
  const det=document.createElement("details");det.className="card pltype";
  det.innerHTML=`<summary><b class="noTr" id="plTypeL"></b> <span class="muted noTr" id="plTypeH"></span> <span id="plTypeSel" class="plsel"></span></summary>`;
  const h=typeCard.querySelector("h3");if(h)h.remove();while(typeCard.firstChild)det.appendChild(typeCard.firstChild);typeCard.replaceWith(det);micCard.after(det);
  const ps=E$("#pickState"),sync=()=>{const s=E$("#plTypeSel");const on=chips.querySelector("button.on");if(s)s.textContent=on?on.textContent.trim():""};
  new MutationObserver(sync).observe(chips,{subtree:true,attributes:true,attributeFilter:["class"],childList:true});if(ps)new MutationObserver(sync).observe(ps,{childList:true,characterData:true,subtree:true});sync();
  /* long tip: one line + "?" */
  const tip=[...micCard.querySelectorAll(".muted")].find(x=>x.style&&x.style.fontSize==="12px");
  if(tip){tip.classList.add("pltip");const q=document.createElement("button");q.type="button";q.className="plq";q.textContent="?";q.id="plQ";q.onclick=()=>tip.classList.toggle("show");tip.before(q)}
  /* language: folded */
  const lang=E$("#lang"),lw=lang&&lang.parentElement,row=lw&&lw.parentElement;
  if(lw&&row){const d2=document.createElement("details");d2.className="plopts";d2.innerHTML=`<summary><span class="noTr" id="plLangL"></span>: <span id="plLangSel"></span></summary>`;
    const lb=lw.querySelector("label");if(lb)lb.remove();d2.appendChild(lang);lw.remove();row.after(d2);row.classList.add("plone");
    const ls=()=>{const o=lang.options[lang.selectedIndex];E$("#plLangSel").textContent=o?o.textContent:""};lang.addEventListener("change",ls);ls()}
}

function relabel(){const set=(id,v)=>{const x=E$("#"+id);if(x)x.textContent=v};
  set("plTypeL",T("النوع","Type"));set("plTypeH",T("(اختياري، التطبيق بيعرفه من كلامك)","(optional, the app works it out from your words)"));set("plLangL",T("لغة الكلام","Speech language"));
  const q=E$("#plQ");if(q)q.setAttribute("aria-label",T("إزاي أستخدم المايك","How to use the mic"))}

/* ---------- example data (first open only) ---------- */
function seedDemo(){
  if(localStorage.getItem("wlp.seeded"))return;
  const M=n=>(typeof machines==="function"?machines():[]).find(m=>m.name===n)||{name:n,building:"",area:""};
  const t=TODAY(),D=n=>addD(t,-n);
  const mk=(n,days,mn,cat,title,o)=>{const m=M(mn);return Object.assign({id:"DEMO-"+String(n).padStart(2,"0"),date:D(days),machine:m.name,building:m.building||"",area:m.area||"",category:cat,title,desc:title,parts:"",impact:"",dt:"",sav:"",evidence:"",status:"Done",source:"Example",text:"",loggedAt:new Date().toISOString()},o||{})};
  const E=[
    mk(1,26,"Fette 3 FE55","Breakdown Fixed","إنذار ضغط الكبس على فيت 3 وقّف الماكينة",{desc:"إنذار Compression force high. لقيت الحساس شغال، رجّعت الماكينة بعد Reset.",dt:2}),
    mk(2,26,"Fette 3 FE55","Spare Parts Used","غيرت حساس الضغط على فيت 3",{parts:"Pressure sensor, SAP 4100231, x1",desc:"غيرت الحساس احتياطي."}),
    mk(3,14,"Fette 3 FE55","Breakdown Fixed","نفس إنذار الضغط تاني على فيت 3",{desc:"الإنذار رجع بعد الحساس الجديد. لقيت الكونيكتور سايب شوية.",dt:1.5}),
    mk(4,4,"Fette 3 FE55","Breakdown Fixed","إنذار الضغط للمرة التالتة على فيت 3",{desc:"شديت الكابل والكونيكتور M12. الكابل مقطوع جزئياً عند نقطة الحركة.",dt:1}),
    mk(5,4,"Fette 3 FE55","Spare Parts Needed","محتاج كابل حساس M12 بديل لفيت 3",{parts:"M12 sensor cable 5 m, x2",status:"Ongoing"}),
    mk(6,6,"CAM M92 blister (L3)","Spare Parts Needed","محتاج سخانات لمحطة الفورمنج على M92 خط 3",{parts:"Heater cartridge 230 V 400 W, x2",status:"Ongoing"}),
    mk(7,9,"Korber cartoner (L4)","Warehouse Issue","صرفت كاسات شفط لكرتونر كوربر خط 4",{parts:"Suction cups 20 mm, x10"}),
    mk(8,11,"Compressed Air","Achievement","صلحت 6 تسريبات هوا مضغوط في بالميير",{sav:12000,impact:"تقليل استهلاك الكمبروسر",evidence:"WO 52281"}),
    mk(9,8,"Korber blister (L4)","Kaizen / Improvement","عملت كيت تغيير فورمات لبلستر كوربر خط 4",{dt:1,impact:"تغيير المنتج أسرع ساعة"}),
    mk(10,2,"CAM PMX cartoner (L2)","Changeover","تغيير منتج على كرتونر خط 2 أخد 3.5 ساعة",{dt:3.5,status:"Done"}),
    mk(11,1,"General / No machine","Training & Knowledge","شرحت OPL عن LOTO للتيم",{}),
    mk(12,17,"Bohle Bin Blender PM 2000","Cost Saving","صلحت موتور البلندر محلي بدل شراء جديد",{sav:8000})];
  const have=new Set((S.entries||[]).map(e=>e.id));S.entries=(S.entries||[]).concat(E.filter(e=>!have.has(e.id)));
  const ex=(window.AN_EX||[]).find(x=>x.type==="A3");
  if(ex&&window.anRestore){const a=JSON.parse(JSON.stringify(ex));delete a.example;delete a.note;
    a.id="AN-DEMO-A3";a.entryId="DEMO-06";a.title="إنذار حرارة السخانات على M92 خط 3 بيوقف الخط";a.machine="CAM M92 blister (L3)";a.cat="Breakdown Fixed";a.status="draft";a.opened=D(20);a.date=D(20);a.closedOn="";a.updated=new Date().toISOString();
    const A3=a.data.a3;Object.assign(A3,{originator:(S.profile&&S.profile.name)||"Maintenance Engineer",scope:"Palmier, Line 3, CAM M92 blister forming station",opened:D(20),closed:"",
      what:"Forming station heater temperature alarm stops the line",who:"Line operator",where:"CAM M92 blister (L3), forming station",when_date:D(20),when_time:"Night shift",how_know:"HMI alarm, line stop",
      how_much:"7 stops in 3 weeks, 6.5 h downtime",redefined:"",root_cause:"",ideas:"",solution:"",comments:""});
    A3.fishbone={materials:["Foil batch changed?"],methods:["No heater check in PM"],man:[],machines:["Heater cartridge aged","Thermocouple loose"],nature:[],measurement:["Thermocouple reading drifts"]};
    A3.whys=["The line stops because the forming temperature drops below the limit.","The temperature drops because one heater cartridge gives less power.","",""," "];
    A3.actions=[{activity:"Measure each heater cartridge resistance and compare",who:"Technician",start:D(10),due:D(3),status:"Ongoing"},
      {activity:"Replace weak cartridges with the 2 ordered",who:"Maintenance Engineer",start:D(2),due:t,status:"Planned"},
      {activity:"Add heater resistance check to the monthly PM",who:"",start:"",due:addD(t,5),status:""},
      {activity:"Tighten and mark the thermocouple fixing",who:"Technician",start:D(15),due:D(12),status:"Done"}].concat((A3.actions||[]).slice(4).map(()=>({activity:"",who:"",start:"",due:"",status:""})));
    A3.metrics=[{name:"Heater alarm stops per week",baseline:"2.3",goal:"0",current:""},{name:"",baseline:"",goal:"",current:""},{name:"",baseline:"",goal:"",current:""}];
    A3.followups=(A3.followups||[]).map(()=>({activity:"",who:"",start:"",due:"",status:""}));
    anRestore([a])}
  save();localStorage.setItem("wlp.seeded","1");
}
function clearDemo(){
  if(!confirm(T("أمسح كل بيانات المثال؟ شغلك انت مش هيتمسح.","Remove all example data? Your own work stays.")))return;
  S.entries=(S.entries||[]).filter(e=>!isDemoE(e));S.analyses=(S.analyses||[]).filter(a=>!isDemoA(a));save();
  toast(T("اتمسحت بيانات المثال","Example data removed"));refreshAll();
}

/* ---------- copy from the original app (read only) ---------- */
function origData(){try{const r=JSON.parse(localStorage.getItem("wl.v1")||"null");return r&&Array.isArray(r.entries)?r:null}catch(e){return null}}
async function copyPhotos(ids){
  if(!ids.length||!window.indexedDB)return 0;
  const open=n=>new Promise((ok,no)=>{const r=indexedDB.open(n,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("p"))r.result.createObjectStore("p")};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  try{const a=await open("wlPhotos"),b=await open("wlpPhotos");let n=0;
    for(const id of ids){const blob=await new Promise(ok=>{const q=a.transaction("p","readonly").objectStore("p").get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)});
      if(blob){await new Promise(ok=>{const t=b.transaction("p","readwrite");t.objectStore("p").put(blob,id);t.oncomplete=ok;t.onerror=ok});n++}}
    a.close();b.close();return n}catch(e){return 0}
}
async function importOrig(){
  const o=origData();if(!o){toast(T("مفيش بيانات في شغلي الأصلي على الموبايل ده","No data in the original app on this phone"));return}
  if(!confirm(T(`أنقل ${o.entries.length} شغلانة و${(o.analyses||[]).length} تحليل من شغلي الأصلي؟ الأصلي مش هيتغير.`,`Copy ${o.entries.length} entries and ${(o.analyses||[]).length} analyses from the original app? The original is not changed.`)))return;
  const byId=new Map(S.entries.map(e=>[e.id,e])),same=(a,b)=>a.date===b.date&&a.title===b.title&&a.machine===b.machine,map={};let n=0,ph=[];
  let imap={};try{imap=JSON.parse(localStorage.getItem("wlp.impMap")||"{}")||{}}catch(e){}Object.assign(map,imap);
  for(const e0 of o.entries){if(!e0||!e0.id)continue;const ex=byId.get(e0.id);if((ex&&same(ex,e0))||(map[e0.id]&&byId.has(map[e0.id]))||S.entries.some(x=>same(x,e0)))continue;
    const e=JSON.parse(JSON.stringify(e0));if(ex){e.id=newId(e.date||TODAY());map[e0.id]=e.id}
    S.entries.push(e);byId.set(e.id,e);n++;if(Array.isArray(e.photos))ph=ph.concat(e.photos)}
  const mine=new Map(ANS().map(a=>[a.id,a])),list=(o.analyses||[]).filter(a=>a&&a.id).map(a0=>{const a=JSON.parse(JSON.stringify(a0));
    if(a.entryId&&map[a.entryId])a.entryId=map[a.entryId];if(ANS().some(x=>x.id!==a.id&&x.title===a.title&&x.type===a.type&&(x.opened||x.date)===(a.opened||a.date)))return null;const m=mine.get(a.id);if(m&&!(m.title===a.title&&m.type===a.type))a.id="AN-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    else if(m)return null;return a}).filter(Boolean);
  const na=window.anRestore?anRestore(list):0;
  try{localStorage.setItem("wlp.impMap",JSON.stringify(map))}catch(e){}
  if(Array.isArray(o.sg)){S.sg=S.sg||[];const hs=new Set(S.sg.map(x=>x.id));o.sg.forEach(x=>{if(x&&x.id&&!hs.has(x.id))S.sg.push(x)})}
  if(!S.profile&&o.profile)S.profile=o.profile;
  if(Array.isArray(o.machines)){S.machines=S.machines||[];const hm=new Set(S.machines.map(m=>m.name));o.machines.forEach(m=>{if(m&&m.name&&!hm.has(m.name))S.machines.push(m)})}
  if(o.seq)S.seq=Object.assign({},o.seq,S.seq||{});
  try{const k=localStorage.getItem("wl.ai");if(k&&!localStorage.getItem("wlp.ai"))localStorage.setItem("wlp.ai",k)}catch(e){}
  save();const np=await copyPhotos(ph);localStorage.setItem("wlp.imported",TODAY());
  toast(T(`اتنقل ${n} شغلانة و${na} تحليل${np?` و${np} صورة`:""}`,`Copied ${n} entries and ${na} analyses${np?` and ${np} photos`:""}`));refreshAll();
}

/* ---------- settings card ---------- */
function setCard(){
  const box=E$("#t-set");if(!box)return;const old=E$("#plSet");if(old)old.remove();
  const o=origData(),demo=(S.entries||[]).some(isDemoE)||ANS().some(isDemoA),c=document.createElement("div");c.id="plSet";c.className="card";
  c.innerHTML=`<h3>${T("شغلي بلس","My Work Log Plus")}</h3>
   <div class="muted" style="margin-bottom:8px">${T("نسخة تجريبية جنب شغلي الأصلي، ببياناتها لوحدها. الأصلي ما اتغيرش.","A trial version next to the original app, with its own data. The original is unchanged.")}</div>
   <button type="button" class="btn ghost block" id="plImp" ${o&&o.entries.length?"":"disabled"}>${o&&o.entries.length?T(`انقل بياناتي من شغلي الأصلي (${o.entries.length})`,`Copy my data from the original app (${o.entries.length})`):T("مفيش بيانات في شغلي الأصلي على الموبايل ده","No data in the original app on this phone")}</button>
   <button type="button" class="btn ghost block" id="plDemo" style="margin-top:8px">${demo?T("امسح بيانات المثال","Remove example data"):T("رجّع بيانات المثال","Bring back the example data")}</button>
   <button type="button" class="btn ghost block" id="plOrig" style="margin-top:8px">${T("افتح شغلي الأصلي","Open the original app")}</button>`;
  box.prepend(c);
  E$("#plImp",c).onclick=importOrig;E$("#plOrig",c).onclick=()=>{location.href="../"};
  E$("#plDemo",c).onclick=()=>{if(demo)clearDemo();else{localStorage.removeItem("wlp.seeded");seedDemo();toast(T("رجعت بيانات المثال","Example data is back"));refreshAll()}};
}

/* ---------- wiring ---------- */
function refreshAll(){refreshHome();try{if(typeof renderLog==="function")renderLog()}catch(e){}try{if(window.renderAnalyses)renderAnalyses()}catch(e){}
  const on=E$(".tab.on");if(on&&on.id==="t-sum"&&typeof renderSummary==="function")renderSummary();if(on&&on.id==="t-set")setCard()}
const wrap=(name,after)=>{const f=window[name];if(typeof f!=="function")return;window[name]=function(){const r=f.apply(this,arguments);try{after()}catch(e){console.error(e)}return r}};
wrap("renderHome",todayCard);
{const pr=E$("#period");if(pr)pr.addEventListener("change",()=>{try{partsCard()}catch(e){}})}wrap("renderSummary",partsCard);wrap("renderSettings",setCard);
try{seedDemo()}catch(e){console.error(e)}
/* first open: fill the name screen from the original app (read only) */
try{const o=origData(),g=E$("#gName"),r=E$("#gRole");if(o&&o.profile&&g&&!g.value){g.value=o.profile.name||"";if(r&&o.profile.role&&[...r.options].some(x=>x.value===o.profile.role))r.value=o.profile.role}}catch(e){}
try{tidyAdd();relabel()}catch(e){console.error(e)}
refreshHome();
/* language switch: i18n.js changes <html lang>; follow it */
new MutationObserver(()=>{try{relabel();refreshAll()}catch(e){}}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
