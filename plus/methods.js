(function(){
"use strict";
/* ===== Problem-solving methods: standards, durations, milestones, decision tree =====
   Follows the Servier IBEX booklet (decision tree: JDI / 3C / A3, then DMAIC or project management;
   EHS/GMP issues go to the event / DRF process first; Kaizen event; CI cards) and common
   Lean Six Sigma practice for durations. Durations are defaults; the site can change them in Settings. */
const FR=()=>!!(window.I18N&&I18N.isFR());
const T2=(ar,en,fr)=>isEN()?(FR()?(fr||I18N.fr(en)):(window.I18N&&I18N.isDict())?I18N.fr(en):en):ar;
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
/* words and dynamic phrases that a plain dictionary cannot translate well (es, pt, ru, zh) */
const LX={
 by:{es:"antes del",pt:"até",ru:"до",zh:"截止"},
 left:{es:n=>`Quedan ${n} día(s)`,pt:n=>`Faltam ${n} dia(s)`,ru:n=>`Осталось дней: ${n}`,zh:n=>`剩余 ${n} 天`},
 past:{es:n=>`${n} día(s) fuera del estándar`,pt:n=>`${n} dia(s) além do padrão`,ru:n=>`Просрочено на ${n} дн.`,zh:n=>`超出标准 ${n} 天`},
 late:{es:n=>`Cerrado con ${n} día(s) de retraso`,pt:n=>`Fechado com ${n} dia(s) de atraso`,ru:n=>`Закрыто с опозданием на ${n} дн.`,zh:n=>`延迟 ${n} 天关闭`},
 ontime:{es:d=>`Cerrado a tiempo (${d})`,pt:d=>`Fechado no prazo (${d})`,ru:d=>`Закрыто вовремя (${d})`,zh:d=>`按时关闭（${d}）`},
 esc:{es:(x,d)=>`Escalado a ${x} (${d})`,pt:(x,d)=>`Escalado para ${x} (${d})`,ru:(x,d)=>`Передано на ${x} (${d})`,zh:(x,d)=>`已升级为 ${x}（${d}）`},
 today:{es:"Vence hoy",pt:"Vence hoje",ru:"Срок сегодня",zh:"今天到期"}
};
const lx=k=>{if(!isEN())return null;const l=window.I18N&&I18N.lang&&I18N.lang();return LX[k]&&LX[k][l]||null};
const L=(ar,en,fr)=>en==="by"&&lx("by")?lx("by"):T2(ar,en,fr);
function stateText(p){
  const x=k=>lx(k);
  if(p.esc&&x("esc"))return x("esc")(p.esc,dmy(p.closed));
  if(!p.esc&&p.state==="ontime"&&x("ontime"))return x("ontime")(dmy(p.closed));
  if(!p.esc&&p.state==="late"&&x("late"))return x("late")(-p.left);
  if(!p.esc&&p.state==="over"&&x("past"))return x("past")(-p.left);
  if(!p.esc&&p.state!=="ontime"&&p.state!=="late"&&p.state!=="over"&&x("left"))return p.left===0?x("today"):x("left")(p.left);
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
  return `<details class="guide"><summary>${L("شجرة القرار: اختار الطريقة الصح","Decision tree: select the right method","Arbre de décision : choisir la bonne méthode")}</summary><div class="dtree">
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
/* ---------- 6D: the six performance dimensions (Safety, Quality, Delivery, Cost, Engagement, CSR) ---------- */
const D6=["S","Q","D","C","E","R"],D6C={S:"#F55B41",Q:"#323C8E",D:"#FDC300",C:"#91C361",E:"#9B7DCD",R:"#47BFD9"};
const D6N={S:["السلامة","Safety","Sécurité"],Q:["الجودة","Quality","Qualité"],D:["التسليم","Delivery","Livraison"],C:["التكلفة","Cost","Coût"],E:["الأفراد","Engagement","Engagement"],R:["CSR","CSR","RSE"]};
const CAT6={"Safety":"S","GMP / Quality":"Q","Breakdown Fixed":"D","Changeover":"D","Project / Installation":"D","Cost Saving":"C","Spare Parts Used":"C","Spare Parts Needed":"C","Warehouse Issue":"C","Training & Knowledge":"E","Achievement":"E","Beyond Scope":"E","Kaizen / Improvement":"E","Energy & Utilities":"R"};
const IMP6={S:"S",Q:"Q",D:"D",C:"C",CSR:"R",E:"R"};
const d6name=k=>L(D6N[k][0],D6N[k][1],D6N[k][2]);
function dims(a){const s=new Set((a.d6||[]).filter(k=>D6C[k]));const d=a.data||{},imp=(d.a3&&d.a3.impact)||(d.kz&&d.kz.impact)||[];
  imp.forEach(x=>{if(IMP6[x])s.add(IMP6[x])});if(!s.size&&CAT6[a.cat])s.add(CAT6[a.cat]);if(!s.size&&a.type==="SMED")s.add("D");return [...s]}
const d6dots=a=>dims(a).map(k=>`<i class="d6dot" style="background:${D6C[k]}" title="${esc(d6name(k))}"></i>`).join("");

/* ---------- Problem assessment: size the problem before choosing the method ----------
   Criteria used in Lean Six Sigma method selection: is the cause known, is the solution known,
   recurrence, impact, people needed, depth of data analysis, time to fix; plus the Servier gates
   (6D gap, EHS / GMP first). Score 0-21: JDI 0-4, 3C 5-9, A3 10-15, DMAIC 16-21. */
const AQ=[
 {id:"kind",g:1,q:["إيه نوع الموضوع؟","What is it?","De quoi s'agit-il ?"],o:[["problem","مشكلة: فيه فجوة عن المعيار","A problem: a gap against the standard","Un problème : un écart au standard"],["improve","فكرة تحسين من غير مشكلة","An improvement idea, no problem","Une idée d'amélioration, sans problème"],["changeover","تغيير المنتج أو الفورمات واخد وقت طويل","A changeover takes too long","Un changement de format trop long"]]},
 {id:"d6",g:1,multi:1,q:["الفجوة في أنهي بُعد من الـ6D؟","Which 6D dimension has the gap?","Quelle dimension 6D présente l'écart ?"]},
 {id:"gate",g:1,q:["فيه أثر EHS أو GMP؟","Any EHS or GMP impact?","Un impact EHS ou GMP ?"],o:[["none","لأ","No","Non"],["ehs","سلامة أو بيئة (EHS)","Safety or environment (EHS)","Sécurité ou environnement (EHS)"],["gmp","GMP: أثر على المنتج أو الجودة","GMP: product or quality impact","GMP : impact produit ou qualité"]]},
 {id:"cause",q:["السبب الجذري معروف؟","Is the root cause known?","La cause racine est-elle connue ?"],o:[[0,"معروف ومتأكد منه","Known and confirmed","Connue et confirmée"],[1,"عندنا شك قوي","Strongly suspected","Fortement soupçonnée"],[2,"فيه كذا احتمال","Several possible causes","Plusieurs causes possibles"],[3,"مش معروف","Unknown","Inconnue"]]},
 {id:"sol",q:["الحل معروف؟","Is the solution known?","La solution est-elle connue ?"],o:[[0,"معروف وبسيط","Known and simple","Connue et simple"],[1,"معروف ومحتاج شغل","Known, needs some work","Connue, demande du travail"],[2,"فيه اختيارات محتاجة مقارنة","Options to compare","Options à comparer"],[3,"مش معروف","Unknown","Inconnue"]]},
 {id:"rep",q:["بتحصل قد إيه؟","How often does it happen?","À quelle fréquence ?"],o:[[0,"أول مرة","First time","Première fois"],[1,"2-3 مرات","2-3 times","2-3 fois"],[2,"كتير (كل شهر)","Often (monthly)","Souvent (chaque mois)"],[3,"مزمنة (كل أسبوع أو أكتر)","Chronic (weekly or more)","Chronique (chaque semaine ou plus)"]]},
 {id:"size",q:["الأثر قد إيه؟","How big is the impact?","Quelle est l'ampleur de l'impact ?"],o:[[0,"صغير (أقل من ساعة وقوف)","Small (under 1 h stop)","Faible (moins d'1 h d'arrêt)"],[1,"1-4 ساعات أو كام باتش","1-4 h stop or a few batches","1-4 h d'arrêt ou quelques lots"],[2,"4-24 ساعة أو تكلفة كبيرة","4-24 h stop or a large cost","4-24 h d'arrêt ou un coût élevé"],[3,"أكتر من يوم، أو خطر على العميل أو الـcompliance","Over a day, or customer / compliance risk","Plus d'un jour, ou risque client / conformité"]]},
 {id:"team",q:["مين محتاجين عشان تتحل؟","Who is needed to solve it?","Qui faut-il pour la résoudre ?"],o:[[0,"أنا لوحدي","Me alone","Moi seul"],[1,"فريقي","My team","Mon équipe"],[2,"قسمين","Two departments","Deux services"],[3,"كذا قسم و Sponsor","Several departments and a sponsor","Plusieurs services et un sponsor"]]},
 {id:"data",q:["محتاجة بيانات وتحليل قد إيه؟","How much data and analysis?","Combien de données et d'analyse ?"],o:[[0,"ولا حاجة، باينة","None, it is visible","Aucune, c'est visible"],[1,"فحص بسيط","Simple checks","Contrôles simples"],[2,"قياسات وترند","Measurements and trends","Mesures et tendances"],[3,"تحليل إحصائي للتباين","Statistical analysis of variation","Analyse statistique de la variabilité"]]},
 {id:"prev",q:["اتعمل لها تحليل قبل كده ورجعت؟","Was it analysed before and came back?","A-t-il déjà été analysé et est revenu ?"],o:[["no","لأ","No","Non"],["jdi","JDI ورجعت","A JDI, it came back","Un JDI, il est revenu"],["3c","3C ورجعت","A 3C, it came back","Un 3C, il est revenu"],["a3","A3 ورجعت","An A3, it came back","Un A3, il est revenu"]]},
 {id:"time",q:["هتاخد وقت قد إيه عشان تتحل؟","How long will the fix take?","Combien de temps pour la résoudre ?"],o:[[0,"النهارده","Today","Aujourd'hui"],[1,"خلال أسبوع","Within a week","Sous une semaine"],[2,"كام أسبوع","A few weeks","Quelques semaines"],[3,"شهور","Months","Plusieurs mois"]]}];
const SC=["cause","sol","rep","size","team","data","time"];
function assess(a){
  if(!a||!a.kind)return null;const v=k=>a[k]==null||a[k]===""?null:+a[k],why=[];
  if(a.kind==="changeover")return{m:"SMED",why:[L("وقت التغيير بيتقاس من آخر عبوة سليمة لأول عبوة سليمة بالسرعة الكاملة، والـSMED بيقلله.","Changeover time runs from the last good unit to the first good unit at full speed; SMED cuts it.","Le changement se mesure de la dernière à la première bonne unité à pleine cadence ; le SMED le réduit.")]};
  if(a.kind==="improve"){const big=(v("team")||0)>=2;return{m:"Kaizen",kz:big?"event":"quick",why:[big?L("محتاجة فريق من كذا قسم: Kaizen event (ورشة 3-5 أيام).","Needs a cross-functional team: Kaizen event (3-5 day workshop).","Demande une équipe transverse : chantier Kaizen (atelier de 3-5 jours)."):L("فكرة صغيرة: Quick Kaizen، أو كارت CI في صندوق الاقتراحات.","A small idea: Quick Kaizen, or a CI card in the suggestion box.","Petite idée : Kaizen rapide, ou carte CI dans la boîte à idées.")]}}
  const n=SC.filter(k=>v(k)!=null).length;if(n<SC.length||!a.gate)return{need:1,n};
  const s=SC.reduce((t,k)=>t+(v(k)||0),0),c=v("cause"),so=v("sol"),gate=a.gate&&a.gate!=="none";let m;
  const rp=v("rep");
  if(c<=1&&so<=1&&v("size")<=1&&v("team")<=1&&v("data")<=1&&v("time")<=1&&!gate&&(rp===0||(rp===1&&c===0))){m="JDI";why.push(L("السبب والحل معروفين والأثر صغير: اعملها دلوقتي.","Cause and solution known, small impact: just do it.","Cause et solution connues, impact faible : faites-le maintenant."))}
  else if(c>=2&&(s>=16||v("data")===3)){m="DMAIC";why.push(L("السبب مش معروف ومحتاج تحليل بيانات وإحصاء: مشروع Six Sigma.","Unknown cause needing data and statistics: a Six Sigma project.","Cause inconnue demandant données et statistiques : un projet Six Sigma."))}
  else if(s>=10||(rp>=2&&c>=2)||v("team")>=2||(c<=1&&so>=2)){m="A3";why.push(c<=1&&so>=2&&s<10?L("السبب معروف بس الحل محتاج تصميم ومقارنة: A3.","The cause is known but the solution needs design and comparison: A3.","La cause est connue mais la solution doit être conçue et comparée : A3."):L("مشكلة معقدة أو متكررة أو محتاجة أكتر من قسم.","Complex, recurring or cross-functional problem.","Problème complexe, récurrent ou transverse."))}
  else{m="3C";why.push(L("متوسطة: السبب يتلاقى في الـGemba بفريق المنطقة.","Medium: the area team can find the cause at the Gemba.","Moyen : l'équipe de la zone peut trouver la cause au Gemba."))}
  const R=["JDI","3C","A3","DMAIC"],pv={jdi:1,"3c":2,a3:3}[a.prev];
  if(pv&&R.indexOf(m)<pv){m=R[pv];why.length=0;why.push(pv===1?L("الـJDI ماوقفش المشكلة ورجعت: اطلع درجة للـ3C.","The JDI did not stop it and it came back: go up to 3C.","Le JDI ne l'a pas arrêté : passez au 3C."):pv===2?L("الـ3C ماوقفش المشكلة ورجعت: اطلع درجة للـA3.","The 3C did not stop it and it came back: go up to A3.","Le 3C ne l'a pas arrêté : passez à l'A3."):L("الـA3 ماوقفش التكرار: محتاج DMAIC بالبيانات.","The A3 did not stop it: DMAIC with data is needed.","L'A3 ne l'a pas arrêté : un DMAIC avec données est nécessaire."))}
  if(gate&&(m==="JDI"||m==="3C")){m="A3";why.length=0;why.push(L("فيه أثر EHS أو GMP: على الأقل A3 مربوط بالـEvent أو الـDRF.","EHS or GMP impact: at least an A3 linked to the Event or DRF.","Impact EHS ou GMP : au moins un A3 lié à l'Événement ou à la DRF."))}
  if(c>=2)why.push(L("السبب الجذري مش متأكد منه.","The root cause is not confirmed.","La cause racine n'est pas confirmée."));
  if((v("rep")||0)>=2)why.push(L("بتتكرر.","It recurs.","Elle se répète."));
  if((v("data")||0)>=2)why.push(L("محتاجة قياسات وبيانات.","It needs measurements and data.","Elle demande des mesures et des données."));
  return{m,s,n,why,gate:a.gate}}
function assessHtml(a){a=a||{};const r=assess(a);
  const q=x=>`<div class="asq"><div class="asqt">${esc(L(x.q[0],x.q[1],x.q[2]))}</div><div class="chips">${x.id==="d6"?D6.map(k=>`<button type="button" data-as="d6|${k}" class="${(a.d6||[]).includes(k)?"on":""}" style="border-inline-start:5px solid ${D6C[k]}">${esc(d6name(k))}</button>`).join(""):x.o.map(o=>`<button type="button" data-as="${x.id}|${o[0]}" class="${String(a[x.id])===String(o[0])?"on":""}">${esc(L(o[1],o[2],o[3]))}</button>`).join("")}</div></div>`;
  const show=AQ.filter(x=>x.g||a.kind==="problem"||(a.kind==="improve"&&x.id==="team"));
  let res="";
  if(r&&r.need)res=`<div class="asres muted">${L("جاوب على كل الأسئلة عشان يطلع لك الطريقة المناسبة.","Answer every question to get the recommended method.","Répondez à toutes les questions pour obtenir la méthode recommandée.")+` (${r.n+(a.gate?1:0)}/8)`}</div>`;
  else if(r){const pos=r.s!=null?Math.min(100,r.s/21*100):null;
    res=`<div class="asres"><div class="asm"><span>${L("الطريقة المناسبة","Recommended method","Méthode recommandée")}</span><b>${r.m}</b><small>${L("المعيار","Standard","Standard")} ${stdOfType(r.m)} ${L("يوم","days","jours")}</small></div>`
     +(pos!=null?`<div class="asbar"><div class="asz"><span>JDI</span><span>3C</span><span>A3</span><span>DMAIC</span></div><i style="inset-inline-start:calc(${pos}% - 7px)"></i></div><div class="assc">${L("الدرجة","Score","Score")} ${r.s}/21 · ${r.n}/7 ${L("إجابات","answers","réponses")}</div>`:"")
     +`<ul class="aswhy">${r.why.map(w=>`<li>${esc(w)}</li>`).join("")}</ul>`
     +(r.gate==="gmp"?`<div class="hint">${L("GMP: افتح DRF واتبع الـQuality process الأول، وبعدها اربط التحليل.","GMP: open a DRF and follow the Quality process first, then link the analysis.","GMP : ouvrez d'abord une DRF et suivez le processus Qualité, puis liez l'analyse.")}</div>`:r.gate==="ehs"?`<div class="hint">${L("EHS: أمّن المكان وبلّغ عن طريق Report Event process الأول.","EHS: make it safe and report through the Event process first.","EHS : mettez en sécurité et déclarez d'abord via le processus Événement.")}</div>`:"")
     +`<button type="button" class="btn main block" data-as-go="${r.m}">${L("ابدأ ","Start ","Démarrer ")}${r.m}</button></div>`}
  return `<details class="guide asbox" open><summary>${L("قيّم المشكلة الأول (تقييم Lean Six Sigma)","Assess the problem first (Lean Six Sigma sizing)","Évaluez d'abord le problème (dimensionnement Lean Six Sigma)")}</summary><div class="muted" style="margin:6px 0">${L("أسئلة قصيرة بتوزن المشكلة: السبب، الحل، التكرار، الأثر، الفريق، البيانات، والوقت. وبعدين بتقولك تبدأ بأنهي طريقة وليه.","Short questions weigh the problem: cause, solution, recurrence, impact, team, data and time. Then it tells you which method to start with, and why.","De courtes questions pèsent le problème : cause, solution, récurrence, impact, équipe, données et délai. Puis elles indiquent la méthode et pourquoi.")}</div>${show.map(q).join("")}${res}</details>`}
/* answers -> the triage keys the wizard already understands */
function assessTri(a){const t={};if(!a)return t;if(a.kind)t.tr_kind=a.kind==="improve"?"improve":"problem";
  const v=k=>a[k]==null||a[k]===""?null:+a[k];if(v("rep")!=null)t.tr_rep=v("rep")===0?"first":v("rep")===1?"r2_3":"r4plus";
  if(v("size")!=null)t.tr_size=v("size")===0?"small":v("size")===1?"medium":"big";if(a.kind==="improve")t.tr_size=(v("team")||0)>=2?"big":"small";
  if(v("cause")!=null)t.tr_known=v("cause")===0?"confirmed":v("cause")===1?"suspected":"unknown";
  if(a.prev&&a.prev!=="no")t.tr_prev=a.prev==="3c"?"c3":a.prev;if(a.gate)t.tr_crit=a.gate==="gmp"?"gmp":a.gate==="ehs"?"safety":"none";if(a.d6&&a.d6.length)t.d6=a.d6.slice();return t}
window.METH={DEF,days,keyOf,plan,banner,badge,treeHtml,typeCard,INFO,NEXT,addDays,todayIso,D6,D6C,d6name,dims,d6dots,assess,assessHtml,assessTri,CAT6};
window.anStdEditor=editor;bindEditor();
})();
