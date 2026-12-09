(function(){
"use strict";
/* ===== Problem-solving methods: standards, durations, milestones, decision tree =====
   Follows the Servier IBEX booklet (decision tree: JDI / 3C / A3, then DMAIC or project management;
   EHS/GMP issues go to the event / DRF process first; Kaizen event; CI cards) and common
   Lean Six Sigma practice for durations. Durations are defaults; the site can change them in Settings. */
const FR=()=>!!(window.I18N&&I18N.isFR());
const T2=(ar,en,fr)=>isEN()?(FR()?(fr||I18N.fr(en)):en):ar;
const DEF={JDI:2,"3C":14,A3:60,KZQ:5,KZE:56,KZS:30,DMAIC:120,SMED:90};
const ORDER=["JDI","3C","A3","KZQ","KZE","KZS","DMAIC","SMED"];
const NAME={JDI:["JDI (اعملها دلوقتي)","JDI (Just Do It)","JDI (Just Do It)"],"3C":["3C","3C","3C"],A3:["A3","A3","A3"],KZQ:["Quick Kaizen","Quick Kaizen","Kaizen rapide"],KZE:["Kaizen event","Kaizen event","Chantier Kaizen"],KZS:["Standard Kaizen","Standard Kaizen","Kaizen standard"],DMAIC:["DMAIC (Six Sigma)","DMAIC (Six Sigma)","DMAIC (Six Sigma)"],SMED:["SMED (تغيير سريع)","SMED (quick changeover)","SMED (changement rapide)"]};
/* milestones: [fraction of the total duration, Arabic, English] */
const MS={
 JDI:[[0,"نفّذ الإجراء في نفس الوردية","Do the action in the same shift","Faire l'action dans la même équipe"],[1,"اتأكد إن المشكلة اختفت تماماً، وبعدين اقفل","Confirm the problem fully disappeared, then close","Confirmer que le problème a totalement disparu, puis clôturer"]],
 "3C":[[1/14,"3A احتواء: اتصرف فوراً عشان تحمي المنتج والعميل (خلال 24 ساعة)","3A containment: act at once to protect product and customer (within 24 h)","3A confinement : agir tout de suite pour protéger le produit et le client (sous 24 h)"],[7/14,"2 السبب: روح الـGemba واتأكد من السبب الجذري","2 Cause: go to the Gemba and confirm the root cause","2 Cause : aller au Gemba et confirmer la cause racine"],[1,"3B الحلول الدائمة اتنفذت واتأكدت فعاليتها قبل القفل","3B countermeasures done and checked effective before closing","3B contre-mesures faites et efficacité vérifiée avant clôture"]],
 A3:[[7/60,"Identify: وصف المشكلة 5W2H والفريق","Identify: 5W2H problem statement and team","Identifier : énoncé du problème 5W2H et équipe"],[21/60,"السبب الجذري اتأكد (Fishbone و 5 Whys)","Root cause verified (fishbone and 5 whys)","Cause racine vérifiée (Ishikawa et 5 pourquoi)"],[28/60,"Develop: الحل اتختار بمصفوفة الأولويات","Develop: solution chosen with the prioritization matrix","Développer : solution choisie avec la matrice de priorisation"],[45/60,"Execute: خطة العمل اتنفذت","Execute: action plan done","Exécuter : plan d'action réalisé"],[1,"Assess: الفعالية اتقاست بالمؤشرات، وبعدين اقفل","Assess: effectiveness measured on the metrics, then close","Évaluer : efficacité mesurée sur les indicateurs, puis clôturer"]],
 KZQ:[[0.4,"جرّب الفكرة وقيس قبل وبعد","Try the idea and measure before and after","Tester l'idée et mesurer avant et après"],[1,"ثبّت الـstandard واقفل","Lock in the standard and close","Fixer le standard et clôturer"]],
 KZE:[[21/56,"التحضير: charter وفريق وبيانات الـbaseline","Prepare: charter, team and baseline data","Préparer : charte, équipe et données de référence"],[26/56,"الورشة: 3-5 أيام في الـGemba","Event: 3-5 day workshop in the Gemba","Chantier : atelier de 3-5 jours au Gemba"],[1,"متابعة 30 يوم: الأكشنز خلصت والنتيجة اتأكدت والـstandard اتثبت","30-day follow-up: actions done, result confirmed, standard locked in","Suivi 30 jours : actions faites, résultat confirmé, standard fixé"]],
 KZS:[[0.5,"عدّل الـSOP أو الـPM أو الـCIL (عن طريق change control)","Update the SOP, PM or CIL (via change control)","Mettre à jour la SOP, la PM ou le CIL (via maîtrise des changements)"],[1,"درّب الفريق واتأكد إنه بيتطبق","Train the team and confirm it is applied","Former l'équipe et confirmer l'application"]],
 SMED:[[14/90,"قيس (وصوّر) تغيير حقيقي: من آخر عبوة سليمة لأول عبوة سليمة بالسرعة الكاملة","Time (and film) a real changeover: last good unit to first good unit at full speed","Chronométrer (et filmer) un vrai changement : dernière bonne unité à première bonne unité à pleine cadence"],[21/90,"ورشة: افصل الداخلي والخارجي والهدر واختار التحسينات","Workshop: separate internal, external and waste, and choose improvements","Atelier : séparer interne, externe et gaspillage, et choisir les améliorations"],[70/90,"نفّذ: تجهيز قبل الوقف، ربط سريع، شغل بالتوازي","Implement: preparation before the stop, quick fixings, parallel work","Mettre en œuvre : préparation avant l'arrêt, fixations rapides, travail en parallèle"],[1,"اتأكد بقياس تغييرات جديدة وثبّت الـstandard (change control)","Verify with new timed changeovers and lock in the standard (change control)","Vérifier par de nouveaux changements chronométrés et fixer le standard (maîtrise des changements)"]],
 DMAIC:[[14/120,"Define: الـcharter والـCTQ والـscope","Define: charter, CTQ and scope","Définir : charte, CTQ et périmètre"],[42/120,"Measure: baseline وخطة جمع البيانات وMSA","Measure: baseline, data collection plan and MSA","Mesurer : référence, plan de collecte et MSA"],[70/120,"Analyze: الأسباب الجذرية اتأكدت بالبيانات","Analyze: root causes verified with data","Analyser : causes racines vérifiées par les données"],[98/120,"Improve: الحل اتجرّب (pilot) والنتيجة اتقاست","Improve: solution piloted and result measured","Améliorer : solution pilotée et résultat mesuré"],[1,"Control: control plan و SOP وتسليم لصاحب العملية","Control: control plan, SOP and handover to the process owner","Contrôler : plan de contrôle, SOP et transfert au propriétaire du processus"]]
};
const clampD=v=>{v=Math.round(+v);return isFinite(v)&&v>=1&&v<=365?v:null};
function days(k){const s=(typeof S!=="undefined"&&S&&S.anStd)||{};return clampD(s[k])||DEF[k]}
function keyOf(A){if(!A)return "3C";if(A.type==="Kaizen"){const k=A.data&&A.data.kz&&A.data.kz.kind;return k==="event"?"KZE":k==="standard"?"KZS":"KZQ"}return DEF[A.type]?A.type:"3C"}
const iso=d=>d.toISOString().slice(0,10);
function addDays(s,n){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");const d=m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3])):new Date();d.setUTCDate(d.getUTCDate()+n);return iso(d)}
function diff(a,b){const p=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN};return Math.round((p(b)-p(a))/864e5)}
const todayIso=()=>{const d=new Date();return iso(new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())))};
const dmy=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");return m?`${m[3]}/${m[2]}`:""};
function plan(A){
  const k=keyOf(A),n=days(k),opened=A.opened||A.date||todayIso(),due=addDays(opened,n),t=todayIso();
  const ms=(MS[k]||[]).map(([f,ar,en,fr])=>({date:addDays(opened,Math.max(0,Math.round(f*n))),ar,en,fr}));
  const closed=A.closedOn||"";const left=diff(closed||t,due);const esc=A.esc||"";
  const next=closed?null:ms.find(m=>diff(t,m.date)>=0)||null;
  const state=closed?(diff(closed,due)>=0?"ontime":"late"):left<0?"over":left<=Math.max(1,Math.round(n*0.25))?"soon":"ok";
  return{k,n,opened,due,left,ms,next,state:esc&&closed?"ontime":state,closed,esc};
}
const COL={ok:["#E9F5EC","#2E7D32"],soon:["#FFF4D6","#8A6100"],over:["#FDE4E0","#B3261E"],ontime:["#E9F5EC","#2E7D32"],late:["#FDE4E0","#B3261E"]};
const L=(ar,en,fr)=>T2(ar,en,fr);
function stateText(p){
  if(p.esc)return L(`اتصعّد لـ ${p.esc} (${dmy(p.closed)})`,`Escalated to ${p.esc} (${dmy(p.closed)})`,`Remonté en ${p.esc} (${dmy(p.closed)})`);
  if(p.state==="ontime")return L(`اتقفل في الميعاد (${dmy(p.closed)})`,`Closed on time (${dmy(p.closed)})`,`Clôturé à temps (${dmy(p.closed)})`);
  if(p.state==="late")return L(`اتقفل متأخر ${-p.left} يوم`,`Closed ${-p.left} day(s) late`,`Clôturé avec ${-p.left} jour(s) de retard`);
  if(p.state==="over")return L(`متأخر ${-p.left} يوم عن المعيار`,`${-p.left} day(s) past the standard`,`${-p.left} jour(s) de retard sur le standard`);
  return p.left===0?L("الميعاد النهارده","Due today","Échéance aujourd'hui"):L(`فاضل ${p.left} يوم`,`${p.left} day(s) left`,`${p.left} jour(s) restant(s)`);
}
/* banner shown at the top of every step and in the sheet view */
function banner(A,full){
  const p=plan(A),c=COL[p.state],nm=NAME[p.k];
  let h=`<div class="stdb" style="background:${c[0]};border-color:${c[1]}"><div class="stdb1"><b style="color:${c[1]}">⏱ ${esc(stateText(p))}</b><span>${L("المعيار","Standard","Standard")}: ${esc(L(nm[0],nm[1],nm[2]))} ${L("يتقفل خلال","closes within","se clôture sous")} ${p.n} ${L("يوم","days","jours")}</span></div>`
   +`<div class="stdb2">${L("اتفتح","Opened","Ouvert le")} ${dmy(p.opened)} · ${L("ميعاد القفل","Due","Échéance")} <b>${dmy(p.due)}</b>${p.next?` · ${L("الخطوة الجاية","Next","Prochaine étape")}: ${esc(L(p.next.ar,p.next.en,p.next.fr))} (${L("قبل","by","avant le")} ${dmy(p.next.date)})`:""}</div>`;
  if(full)h+=`<ol class="stdms">${p.ms.map(m=>`<li><b>${dmy(m.date)}</b> ${esc(L(m.ar,m.en,m.fr))}</li>`).join("")}</ol>`;
  return h+"</div>";
}
function badge(A){const p=plan(A),c=COL[p.state];return `<span class="stdbadge" style="background:${c[0]};color:${c[1]}">${esc(stateText(p))}</span>`}

/* ---------- method cards + decision tree (Servier IBEX booklet) ---------- */
const INFO={
 JDI:["مشكلة بسيطة، السبب والحل واضحين، من غير أثر سلامة أو GMP. نفّذ دلوقتي وسجّلها في الـaction tracker (إجراءات الـ2 أيام الجايين). ما تتقفلش غير لما الفعالية تتأكد.","Simple problem, cause and fix obvious, no safety or GMP impact. Do it now and log it in the action tracker (actions for the next 2 days). Close only when effectiveness is confirmed.","Problème simple, cause et solution évidentes, sans impact sécurité ou GMP. Agissez maintenant et notez-le dans le suivi d'actions (actions des 2 prochains jours). Clôturez seulement quand l'efficacité est confirmée.","#FDC300"],
 "3C":["مشكلة متوسطة: Concern (5W1H)، Cause (في الـGemba)، Containment فوري، Countermeasures دائمة. بطاقة واحدة.","Medium problem: Concern (5W1H), Cause (at the Gemba), immediate Containment, permanent Countermeasures. One card.","Problème moyen : Concern (5W1H), Cause (au Gemba), Confinement immédiat, Contre-mesures durables. Une seule carte.","#47BFD9"],
 A3:["مشكلة معقدة أو متكررة أو مكلفة: Identify (5W2H، Fishbone، 5 Whys)، Develop، Execute، Assess مع فريق.","Complex, recurring or costly problem: Identify (5W2H, fishbone, 5 whys), Develop, Execute, Assess with a team.","Problème complexe, récurrent ou coûteux : Identifier (5W2H, Ishikawa, 5 pourquoi), Développer, Exécuter, Évaluer en équipe.","#F55B41"],
 Kaizen:["Kaizen event: فريق من كذا قسم على موضوع واحد. تحضير 2-4 أسابيع، ورشة 3-5 أيام، متابعة 30 يوم. ولفكرة تحسين صغيرة: Quick Kaizen (أيام) أو كارت CI في صندوق الاقتراحات.","Kaizen event: a cross-functional team on one topic. Prepare 2-4 weeks, 3-5 day workshop, 30-day follow-up. For a small idea: Quick Kaizen (days) or a CI card in the suggestion box.","Chantier Kaizen : une équipe transverse sur un sujet. Préparation 2-4 semaines, atelier de 3-5 jours, suivi 30 jours. Pour une petite idée : Kaizen rapide (quelques jours) ou carte CI dans la boîte à idées.","#91C361"],
 SMED:["تغيير المنتج أو الفورمات واخد وقت طويل: قيس كل خطوة بالساعة، افصل الداخلي (الماكينة واقفة) عن الخارجي (شغالة)، حوّل وبسّط، وثبّت الـstandard. حط هدف لكل نوع تغيير، والـ«دقايق قليلة» هدف الشغل الميكانيكي الداخلي.","Product or format changeover takes too long: time every step with the stopwatch, separate internal (machine stopped) from external (running), convert and streamline, lock in the standard. Set a target per changeover type; single-minute applies to internal mechanical work.","Le changement de produit ou de format est trop long : chronométrez chaque étape, séparez l'interne (machine arrêtée) de l'externe (en marche), convertissez et simplifiez, fixez le standard. Fixez un objectif par type de changement ; le « minute unique » vise le travail mécanique interne.","#5B63B7"],
 DMAIC:["لما A3 ما يحلش المشكلة، أو السبب محتاج تحليل بيانات وإحصاء: مشروع Six Sigma بقيادة Green أو Black Belt. Define، Measure، Analyze، Improve، Control.","When an A3 did not solve it, or the cause needs data and statistics: a Six Sigma project led by a Green or Black Belt. Define, Measure, Analyze, Improve, Control.","Quand un A3 n'a pas résolu le problème, ou que la cause demande données et statistiques : un projet Six Sigma piloté par un Green ou Black Belt. Définir, Mesurer, Analyser, Améliorer, Contrôler.","#9B7DCD"]
};
const stdOfType=t=>t==="Kaizen"?`${days("KZQ")}/${days("KZE")}`:String(days(t));
function typeCard(t,sug){const i=INFO[t];return `<button class="btn ${sug?"main":"ghost"} block" data-t="${t}" style="border-inline-start:6px solid ${i[3]}">${t}${sug?L(" (مقترح)"," (suggested)"," (suggéré)"):""} <small style="opacity:.8">· ${L("المعيار","Standard","Standard")} ${stdOfType(t)} ${L("يوم","days","jours")}</small></button><div class="muted" style="margin:4px 0 10px">${esc(L(i[0],i[1],i[2]))}</div>`}
function treeHtml(){
  return `<details class="guide" open><summary>${L("شجرة القرار: اختار الطريقة الصح","Decision tree: select the right method","Arbre de décision : choisir la bonne méthode")}</summary><div class="dtree">
  <div class="dt s">1. ${L("روح الـGemba الأول وشوف بنفسك","Go to the Gemba first and see for yourself","Allez d'abord au Gemba et voyez par vous-même")}</div>
  <div class="dt q">2. ${L("المشكلة ليها أثر EHS أو GMP؟","Does the issue have an EHS or GMP impact?","Le problème a-t-il un impact EHS ou GMP ?")}</div>
  <div class="dt y"><b>${L("أيوه","Yes","Oui")}:</b> HSE: ${L("بلّغ عن طريق Report Event process لتقييم الخطر واتبع تعليمات EHS.","report it through the Event process for risk evaluation and follow EHS guidance.","déclarez-le via le processus Événement pour évaluer le risque et suivez les consignes EHS.")} GMP: ${L("افتح DRF واتبع الـQuality process وتعليمات الـQA.","open a DRF and follow the Quality process and QA guidance.","ouvrez une DRF et suivez le processus Qualité et les consignes QA.")} ${L("وتقدر تربط بيهم A3.","You can link an A3 to them.","Vous pouvez y lier un A3.")}</div>
  <div class="dt n"><b>${L("لأ","No","Non")}:</b> ${L("حسب التعقيد","by complexity","selon la complexité")}: <b>${L("بسيطة","Low","Faible")}</b> → JDI · <b>${L("متوسطة","Medium","Moyenne")}</b> → 3C · <b>${L("عالية","High","Élevée")}</b> → A3</div>
  <div class="dt q">3. ${L("المشكلة اختفت تماماً؟","Did the problem fully disappear?","Le problème a-t-il totalement disparu ?")}</div>
  <div class="dt n"><b>${L("لأ","No","Non")}:</b> ${L("اطلع للمستوى اللي بعده: JDI ← 3C ← A3 ← DMAIC أو Project management.","go up one level: JDI → 3C → A3 → DMAIC or project management.","montez d'un niveau : JDI → 3C → A3 → DMAIC ou gestion de projet.")} <b>${L("أيوه","Yes","Oui")}:</b> ${L("ثبّت الـstandard واقفل.","lock in the standard and close.","fixez le standard et clôturez.")}</div>
  <div class="dt i">${L("فكرة تحسين من غير مشكلة: كارت CI (صندوق الاقتراحات) ويتتابع في اجتماع الـTier، أو Kaizen لو محتاجة فريق. ولو التغيير بين المنتجات واخد وقت طويل: SMED.","Improvement idea with no problem: a CI card (suggestion box), followed up in the Tier meeting, or a Kaizen if it needs a team. Changeover between products too long: SMED.","Idée d'amélioration sans problème : une carte CI (boîte à idées), suivie en réunion Tier, ou un Kaizen s'il faut une équipe. Changement de produit trop long : SMED.")}</div>
  </div><div class="muted" style="font-size:12px">${L("المعايير دي على كتيب Servier IBEX وممارسات Lean Six Sigma (Green و Black Belt).","Based on the Servier IBEX booklet and Lean Six Sigma practice (Green and Black Belt).","Basé sur le livret Servier IBEX et la pratique Lean Six Sigma (Green et Black Belt).")}</div></details>`;
}
/* escalation ladder: "Does the problem fully disappear? No" */
const NEXT={JDI:"3C","3C":"A3",A3:"DMAIC"};

/* ---------- settings editor ---------- */
function editor(){
  const box=document.getElementById("anStdEd");if(!box)return;
  box.innerHTML=ORDER.map(k=>`<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="flex:1">${esc(L(NAME[k][0],NAME[k][1],NAME[k][2]))}</span><input type="number" min="1" max="365" inputmode="numeric" data-std="${k}" value="${days(k)}" style="width:90px;text-align:center"><small class="muted">${L("يوم","days","jours")}</small></div>`).join("");
}
function bindEditor(){
  const sv=document.getElementById("anStdSave"),rs=document.getElementById("anStdReset");if(!sv)return;
  sv.onclick=()=>{const o={};let bad=0;document.querySelectorAll("#anStdEd [data-std]").forEach(i=>{const v=clampD(i.value);if(v)o[i.dataset.std]=v;else bad++});
    if(bad){toast(T2("كل مدة لازم تكون من 1 لـ 365 يوم","Each duration must be 1 to 365 days","Chaque durée doit être de 1 à 365 jours"));return}
    S.anStd=o;save();editor();if(window.renderAnalyses)renderAnalyses();toast(T2("اتحفظت المدد","Durations saved","Durées enregistrées"))};
  rs.onclick=()=>{delete S.anStd;save();editor();if(window.renderAnalyses)renderAnalyses();toast(T2("رجعت للافتراضي","Back to defaults","Valeurs par défaut rétablies"))};
}
window.METH={DEF,days,keyOf,plan,banner,badge,treeHtml,typeCard,INFO,NEXT,addDays,todayIso};
window.anStdEditor=editor;bindEditor();
})();
