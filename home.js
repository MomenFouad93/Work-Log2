(function(){
"use strict";
/* ===== Home: IBEX / 6D landing page ===== */
const LG=()=>{try{return window.I18N&&I18N.lang?I18N.lang():"ar"}catch(e){return "ar"}};
const IX={ar:0,en:1,fr:2,es:3,ru:4,pt:5,zh:6};
const H={
 morning:["صباح الخير","Good morning","Bonjour","Buenos días","Доброе утро","Bom dia","早上好"],
 evening:["مساء الخير","Good evening","Bonsoir","Buenas tardes","Добрый вечер","Boa tarde","晚上好"],
 app:["مدعوم بنظام IBEX: الأداء، الفريق، التحسين المستمر","Powered by the IBEX system: performance, teams, continuous improvement","Porté par le système IBEX : performance, équipes, amélioration continue","Con el sistema IBEX: desempeño, equipos, mejora continua","На основе системы IBEX: результаты, команды, непрерывное улучшение","Com o sistema IBEX: desempenho, equipes, melhoria contínua","基于 IBEX 体系：绩效、团队、持续改善"],
 pp:["Performance Piloting","Performance Piloting","Performance Piloting","Performance Piloting","Performance Piloting","Performance Piloting","Performance Piloting"],
 hpt:["High Performing Teams","High Performing Teams","High Performing Teams","High Performing Teams","High Performing Teams","High Performing Teams","High Performing Teams"],
 ci:["Continuous Improvement","Continuous Improvement","Continuous Improvement","Continuous Improvement","Continuous Improvement","Continuous Improvement","Continuous Improvement"],
 log:["سجّل بصوتك","Log by voice","Saisir à la voix","Registrar por voz","Записать голосом","Registrar por voz","语音记录"],
 solve:["حلّل مشكلة","Solve a problem","Résoudre un problème","Resolver un problema","Решить проблему","Resolver um problema","解决问题"],
 ps:["حل المشاكل","Problem solving","Résolution de problèmes","Resolución de problemas","Решение проблем","Solução de problemas","问题解决"],
 psSub:["المشكلة ما تتقفلش غير لما الفعالية تتأكد في الـGemba.","A problem closes only when the fix is proven at the Gemba.","Un problème ne se clôture que quand la solution est prouvée au Gemba.","Un problema solo se cierra cuando la solución se comprueba en el Gemba.","Проблема закрывается, только когда решение подтверждено на Gemba.","Um problema só fecha quando a solução é comprovada no Gemba.","只有在现场证实措施有效后，问题才能关闭。"],
 open:["مفتوحة","Open","Ouvertes","Abiertas","Открыто","Abertas","进行中"],
 over:["متأخرة","Overdue","En retard","Atrasadas","Просрочено","Atrasadas","已逾期"],
 ontime:["اتقفلت في ميعادها","Closed on time","Clôturées à temps","Cerradas a tiempo","Закрыто вовремя","Fechadas no prazo","按时关闭"],
 month:["الشهر ده","This month","Ce mois-ci","Este mes","В этом месяце","Este mês","本月"],
 urgent:["الأهم دلوقتي","Needs attention now","À traiter maintenant","Requiere atención ahora","Требует внимания","Precisa de atenção agora","需要立即关注"],
 none:["مفيش تحليل مفتوح. لو فيه مشكلة، ابدأ من الـGemba.","No open analysis. If there is a problem, start at the Gemba.","Aucune analyse ouverte. S'il y a un problème, commencez au Gemba.","No hay análisis abiertos. Si hay un problema, empiece en el Gemba.","Открытых анализов нет. Если есть проблема, начните с Gemba.","Nenhuma análise aberta. Se houver um problema, comece no Gemba.","没有进行中的分析。如果有问题，从现场开始。"],
 path:["الطريق","The path","Le chemin","El camino","Путь","O caminho","路径"],
 p1:["روح الـGemba","Go to the Gemba","Aller au Gemba","Ir al Gemba","Идти на Gemba","Ir ao Gemba","去现场"],
 p2:["لو فيه أثر سلامة أو جودة: Event أو DRF الأول","EHS or GMP impact? Event or DRF first","Impact EHS ou GMP ? Événement ou DRF d'abord","¿Impacto EHS o GMP? Primero Evento o DRF","Влияние на EHS или GMP? Сначала Event или DRF","Impacto EHS ou GMP? Primeiro Evento ou DRF","有 EHS 或 GMP 影响？先走事件或 DRF"],
 p3:["اختار الطريقة حسب التعقيد","Choose the method by complexity","Choisir la méthode selon la complexité","Elegir el método según la complejidad","Выбрать метод по сложности","Escolher o método pela complexidade","按复杂度选择方法"],
 p4:["اختفت تماماً؟ لأ: اطلع مستوى","Fully gone? No: go up a level","Totalement disparu ? Non : monter d'un niveau","¿Desapareció del todo? No: subir un nivel","Полностью ушла? Нет: на уровень выше","Sumiu de vez? Não: suba um nível","问题完全消失了？没有：升一级"],
 all:["كل التحليلات","All analyses","Toutes les analyses","Todos los análisis","Все анализы","Todas as análises","所有分析"],
 lens:["عدسة الـ6D","The 6D lens","La lentille 6D","La lente 6D","Линза 6D","A lente 6D","6D 视角"],
 lensSub:["اللي اتسجّل الشهر ده في كل بُعد من أبعاد الأداء.","What was logged this month in each performance dimension.","Ce qui a été saisi ce mois-ci dans chaque dimension de performance.","Lo registrado este mes en cada dimensión de desempeño.","Что записано в этом месяце по каждому измерению.","O que foi registrado este mês em cada dimensão de desempenho.","本月在每个绩效维度记录的内容。"],
 gap:["فيه فجوة في بُعد منهم؟ حلّلها","A gap in one of them? Analyse it","Un écart dans l'une ? Analysez-le","¿Una brecha en alguna? Analícela","Разрыв в одном из них? Проанализируйте","Uma lacuna em alguma? Analise","某个维度有差距？分析它"],
 S:["السلامة","Safety","Sécurité","Seguridad","Безопасность","Segurança","安全"],
 Q:["الجودة","Quality","Qualité","Calidad","Качество","Qualidade","质量"],
 D:["التسليم","Delivery","Livraison","Entrega","Поставка","Entrega","交付"],
 C:["التكلفة","Cost","Coût","Costo","Затраты","Custo","成本"],
 E:["الأفراد","Engagement","Engagement","Compromiso","Вовлечённость","Engajamento","敬业度"],
 R:["CSR","CSR","RSE","RSC","КСО","RSC","CSR"],
 recent:["آخر اللي اتسجّل","Latest entries","Dernières saisies","Últimos registros","Последние записи","Últimos registros","最近记录"],
 noRecent:["لسه ما سجّلتش حاجة. دوس «سجّل بصوتك».","Nothing logged yet. Tap Log by voice.","Rien de saisi. Touchez Saisir à la voix.","Nada registrado aún. Toque Registrar por voz.","Пока ничего нет. Нажмите «Записать голосом».","Nada registrado ainda. Toque em Registrar por voz.","还没有记录。点“语音记录”。"],
 ciCard:["كارت CI (فكرة تحسين)","CI card (improvement idea)","Carte CI (idée d'amélioration)","Tarjeta CI (idea de mejora)","Карточка CI (идея улучшения)","Cartão CI (ideia de melhoria)","CI 卡（改善想法）"],
 everyone:["Everyone, everywhere, everyday","Everyone, everywhere, everyday","Everyone, everywhere, everyday","Everyone, everywhere, everyday","Everyone, everywhere, everyday","Everyone, everywhere, everyday","Everyone, everywhere, everyday"],
 days:["يوم","days","jours","días","дн.","dias","天"]
};
const t=k=>{const a=H[k];if(!a)return k;const i=IX[LG()];return a[i==null?1:i]||a[1]};
const ym=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
/* 6D mapping: entry categories and analysis impacts */
const CAT6={"Safety":"S","GMP / Quality":"Q","Breakdown Fixed":"D","Changeover":"D","Project / Installation":"D","Cost Saving":"C","Spare Parts Used":"C","Spare Parts Needed":"C","Warehouse Issue":"C","Training & Knowledge":"E","Achievement":"E","Beyond Scope":"E","Kaizen / Improvement":"E","Energy & Utilities":"R"};
const IMP6={S:"S",Q:"Q",D:"D",C:"C",CSR:"R",E:"R"};
const DIM=["S","Q","D","C","E","R"],DCOL={S:"#F55B41",Q:"#323C8E",D:"#FDC300",C:"#91C361",E:"#9B7DCD",R:"#47BFD9"};
function counts(){
  const m=ym(),c={S:0,Q:0,D:0,C:0,E:0,R:0};
  (S.entries||[]).forEach(e=>{if(String(e.date||"").slice(0,7)===m){const k=CAT6[e.category];if(k)c[k]++}});
  (S.analyses||[]).forEach(a=>{if(a.example||String(a.opened||a.date||"").slice(0,7)!==m)return;(window.METH?METH.dims(a):[]).forEach(k=>c[k]++)});
  (S.sg||[]).forEach(x=>{if(String(x.date||x.created||"").slice(0,7)===m)c.E++});
  return c}
function psStats(){
  const L=(S.analyses||[]).filter(a=>!a.example),P=a=>window.METH?METH.plan(a):{state:"ok",left:0};
  const open=L.filter(a=>!a.closedOn),over=open.filter(a=>P(a).state==="over"),closed=L.filter(a=>a.closedOn&&!a.esc),ont=closed.filter(a=>P(a).state==="ontime");
  const m=ym(),mon=L.filter(a=>String(a.opened||a.date||"").slice(0,7)===m);
  const urgent=open.slice().sort((a,b)=>P(a).left-P(b).left).slice(0,3);
  return{open:open.length,over:over.length,ont:closed.length?Math.round(ont.length/closed.length*100)+"%":"—",mon:mon.length,urgent}}
/* ---------- graphics (original drawings in the IBEX / 6D spirit) ---------- */
function arc(cx,cy,r0,r1,a0,a1){const p=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];const [x0,y0]=p(r1,a0),[x1,y1]=p(r1,a1),[x2,y2]=p(r0,a1),[x3,y3]=p(r0,a0),lg=a1-a0>Math.PI?1:0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r1} ${r1} 0 ${lg} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r0} ${r0} 0 ${lg} 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`}
function ibex(){const C=["#91C361","#9B7DCD","#47BFD9","#F55B41"],g=0.06;
  return `<svg class="hmibex" viewBox="0 0 100 100" role="img" aria-label="IBEX system">${C.map((c,i)=>{const a0=-Math.PI/2+i*Math.PI/2+g,a1=a0+Math.PI/2-2*g;return `<path d="${arc(50,50,30,46,a0,a1)}" fill="${c}"/>`}).join("")}
  <circle cx="50" cy="50" r="27" fill="#fff"/><text x="50" y="50" text-anchor="middle" font-size="15" font-weight="700" fill="#242269" font-family="Century Gothic,Arial">IBEX</text><text x="50" y="62" text-anchor="middle" font-size="7.5" fill="#242269" font-family="Century Gothic,Arial">system</text></svg>`}
function wheel(c){const n=6,g=0.035;let s="";
  DIM.forEach((k,i)=>{const a0=-Math.PI/2+i*2*Math.PI/n+g,a1=a0+2*Math.PI/n-2*g,am=(a0+a1)/2;s+=`<path d="${arc(100,100,48,94,a0,a1)}" fill="${DCOL[k]}"><title>${t(k)}: ${c[k]}</title></path>`;
    const x=100+71*Math.cos(am),y=100+71*Math.sin(am),dark=k!=="Q";s+=`<text x="${x.toFixed(1)}" y="${(y+7).toFixed(1)}" text-anchor="middle" class="hmwn" fill="${dark?"#242269":"#fff"}">${c[k]}</text>`});
  return `<svg class="hmwheel" viewBox="0 0 200 200" role="img" aria-label="6D">${s}<circle cx="100" cy="100" r="44" fill="#242269"/><text x="100" y="96" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="Century Gothic,Arial">6D</text><text x="100" y="114" text-anchor="middle" font-size="9.5" fill="#D3DEF2" font-family="Century Gothic,Arial" letter-spacing="1">INDUSTRY</text></svg>`}
const ring=n=>`<span class="hmring"><b>${n}</b></span>`;
/* ---------- page ---------- */
function render(){
  const box=document.getElementById("t-home");if(!box)return;
  const st=psStats(),c=counts(),nm=(S.profile&&S.profile.name||"").split(" ")[0],hr=new Date().getHours();
  const P=a=>window.METH?METH.badge(a):"";
  const recent=(S.entries||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
  box.innerHTML=`
  <div class="hmhero">
    <div class="hmhero1"><div><div class="hmhi">${esc(t(hr<15?"morning":"evening"))}${nm?(LG()==="ar"?"، ":", ")+esc(nm):""}</div><div class="hmapp">${esc(t("app"))}</div>
      <div class="hmpill"><span>${t("pp")}</span><span>${t("hpt")}</span><span>${t("ci")}</span></div></div>${ibex()}</div>
    <div class="hmact"><button type="button" class="hmbig" data-hm="solve"><svg viewBox="0 0 24 24"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>${esc(t("solve"))}</button><button type="button" class="hmbig alt" data-hm="log"><svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12z"/></svg>${esc(t("log"))}</button></div>
  </div>
  <section class="hmps">
    <div class="hmpsh"><h2>${esc(t("ps"))}</h2><p>${esc(t("psSub"))}</p></div>
    <div class="hmpsb">
      <div class="hmstrip"><button type="button" data-hm="an"><b>${st.open}</b><span>${esc(t("open"))}</span></button><button type="button" data-hm="an" class="${st.over?"bad":""}"><b>${st.over}</b><span>${esc(t("over"))}</span></button><button type="button" data-hm="an"><b>${st.ont}</b><span>${esc(t("ontime"))}</span></button></div>
      <div class="hmsub">${esc(t("urgent"))}</div>
      ${st.urgent.length?`<div class="hmurg">${st.urgent.map(a=>`<button type="button" class="hmu${METH.plan(a).state==="over"?" over":""}" data-an="${esc(a.id)}"><span class="hmut">${esc(a.type)}</span><span class="hmun" dir="auto">${esc(a.title||"")}</span>${P(a)}</button>`).join("")}</div>`:`<div class="muted hmnone">${esc(t("none"))}</div>`}
      <ol class="hmpath">${["p1","p2","p3","p4"].map((k,i)=>`<li>${ring(i+1)}<span>${esc(t(k))}</span></li>`).join("")}</ol>
      <div class="hmmeth">${["JDI","3C","A3","Kaizen","DMAIC","SMED"].map(m=>`<button type="button" data-new="${m}" style="--c:${({JDI:"#FDC300","3C":"#47BFD9",A3:"#F55B41",Kaizen:"#91C361",DMAIC:"#9B7DCD",SMED:"#5B63B7"})[m]}"><b>${m}</b><small>${window.METH?METH.days(m==="Kaizen"?"KZQ":m):""} ${esc(t("days"))}</small></button>`).join("")}</div>
      <div class="hmrow"><span class="hmmon"><b>${st.mon}</b> ${esc(t("month"))}</span><button type="button" class="btn ghost" data-hm="an">${esc(t("all"))}</button></div>
    </div>
  </section>
  <section class="hmlens">
    <div class="hmlensh"><h2>${esc(t("lens"))}</h2><p>${esc(t("lensSub"))}</p></div>
    <div class="hmlensb">${wheel(c)}<ul class="hmleg">${DIM.map(k=>`<li><i style="background:${DCOL[k]}"></i><span>${esc(t(k))}</span><b>${c[k]}</b></li>`).join("")}</ul></div>
    <button type="button" class="btn main block" data-hm="solve">${esc(t("gap"))}</button>
  </section>
  <section class="hmrecent"><h2>${esc(t("recent"))}</h2>
    ${recent.length?recent.map(e=>`<button type="button" class="hmre" data-e="${esc(e.id)}"><span class="hmred">${esc(e.date||"")}</span><span class="hmret" dir="auto">${esc(e.title||"")}</span><span class="hmrem" dir="auto">${esc(e.machine||"")}</span></button>`).join(""):`<div class="muted">${esc(t("noRecent"))}</div>`}
    <button type="button" class="btn ghost block" data-hm="ci" style="margin-top:8px">${esc(t("ciCard"))}</button>
  </section>
  <footer class="hmfoot"><img src="logo.png" alt="Servier"><span>${t("everyone")}</span></footer>`;
  const go=tab=>{if(typeof switchTab==="function")switchTab(tab)};
  box.querySelectorAll("[data-hm]").forEach(b=>b.onclick=()=>{const a=b.dataset.hm;
    if(a==="log"){go("add");setTimeout(()=>{const m=document.getElementById("micBtn");if(m)m.scrollIntoView({block:"center"})},60)}
    else if(a==="an")go("an");
    else if(a==="solve"){go("an");setTimeout(()=>{const n=document.getElementById("anNew");if(n)n.click()},60)}
    else if(a==="ci"){go("add");setTimeout(()=>{const c=document.getElementById("sgChip");if(c)c.click()},120)}});
  box.querySelectorAll("[data-new]").forEach(b=>b.onclick=()=>{go("an");setTimeout(()=>{const n=document.getElementById("anNew");if(!n)return;n.click();setTimeout(()=>{const x=document.querySelector(`#anChooseBody [data-t="${b.dataset.new}"]`);if(x)x.click()},120)},60)});
  box.querySelectorAll("[data-an]").forEach(b=>b.onclick=()=>{go("an");setTimeout(()=>{const x=document.querySelector(`#anMine [data-an="${b.dataset.an}"]`);if(x)x.click()},80)});
  box.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{if(typeof openDetail==="function")openDetail(b.dataset.e)});
}
window.renderHome=render;
try{render()}catch(e){console.error(e)}
})();
