"use strict";
/* ===== Shared voice engine for every mic in the app =====
   - Tap the mic: it keeps listening, through pauses, until you tap again (or press Done).
   - Press and hold the mic: it listens while you hold and stops shortly after you let go.
   Browsers end a recognition session after a pause (iPhone after each phrase), so the engine
   starts a new one at once and keeps every word already heard. It stops by itself only after
   60 s with no speech, or when the mic is blocked. One mic runs at a time. */
(function(){
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const UA=navigator.userAgent||"",AND=/Android/i.test(UA);
/* iPhone and iPad (iPadOS reports itself as a Mac with touch) */
const IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const STANDALONE=()=>{try{return !!(navigator.standalone||matchMedia("(display-mode: standalone)").matches)}catch(e){return false}};
/* Voice mode. "kbd": the phone's own keyboard dictation types into the field (Apple's dictation: works
   in the home-screen app, waits for pauses, good Arabic). "app": the in-app speech recognition.
   On iPhone/iPad the in-app recognition is unreliable (it hears nothing or stops at once, and in the
   home-screen app it often never starts: WebKit bug 225298), so iOS defaults to the keyboard. */
const VMK="wlp.vmode";
function mode(){if(!SR)return "kbd";let v=null;try{v=localStorage.getItem(VMK)}catch(e){}return v==="app"||v==="kbd"?v:IOS?"kbd":"app"}
const GK="wlp.micOk",HOLD_MS=450,TAIL_MS=600,SILENT_MS=60000,DOG_MS=9000;
const L=()=>{try{return window.I18N&&I18N.lang?I18N.lang():"ar"}catch(e){return "ar"}};
const M={
  listen:["بسمعك... اتكلم براحتك","Listening... take your time","J'écoute... prenez votre temps"],
  hold:["بسمعك... سيب الزرار لما تخلص","Listening... let go when done","J'écoute... relâchez pour finir"],
  rec:["بسجل صوتك...","Recording...","Enregistrement..."],
  done:["خلصت","Done","Terminé"],
  silent:["الميكروفون وقف لأنك سكت دقيقة","The mic stopped after a minute of silence","Micro arrêté après une minute de silence"],
  deny:["اسمح للميكروفون: الإعدادات > Safari > الميكروفون، وفعّل Dictation من الإعدادات > عام > لوحة المفاتيح","Allow the microphone (Settings > Safari > Microphone) and turn on Dictation (Settings > General > Keyboard)","Autorisez le micro (Réglages > Safari > Micro) et activez la dictée (Réglages > Général > Clavier)"],
  net:["الصوت محتاج نت. اكتب، أو جرب تاني","Voice needs internet. Type, or try again","La voix nécessite internet. Tapez, ou réessayez"],
  dead:["الميكروفون مش بيسمع. اقفل أي تطبيق تاني بيستخدمه وجرب تاني","The mic is not picking up sound. Close other apps using it and try again","Le micro ne capte rien. Fermez les autres apps qui l'utilisent et réessayez"],
  kbd:["دوس 🎤 اللي في الكيبورد واتكلم، وبعدين خلصت","Tap 🎤 on the keyboard and talk, then Done","Touchez 🎤 sur le clavier et parlez, puis Terminé"],
  kbdHelp:["مش لاقي 🎤 في الكيبورد؟ الإعدادات > عام > لوحة المفاتيح > فعّل الإملاء (Dictation). للكلام بالعربي خلّي الكيبورد عربي من زرار 🌐","No 🎤 on the keyboard? Settings > General > Keyboard > turn on Dictation. To speak Arabic, switch the keyboard to Arabic with 🌐","Pas de 🎤 sur le clavier ? Réglages > Général > Clavier > activez Dictée. Pour l'arabe, passez au clavier arabe avec 🌐"],
  kbdDesk:["اتكلم بإملاء الجهاز: ويندوز Win+H، ماك دوس Fn مرتين، وبعدين خلصت","Use your device dictation: Windows Win+H, Mac press Fn twice, then Done","Utilisez la dictée de l'appareil : Windows Win+H, Mac Fn deux fois, puis Terminé"],
  goKbd:["مايك التطبيق مش شغال كويس على الآيفون. المرة الجاية هيفتح مايك الكيبورد، وهو أدق","The in-app mic is unreliable on iPhone. Next time the keyboard mic opens instead; it is more accurate","Le micro de l'app est peu fiable sur iPhone. La prochaine fois, le micro du clavier s'ouvrira ; il est plus précis"],
  nosr:["المتصفح مش بيدعم الصوت. استخدم ميكروفون لوحة المفاتيح","This browser has no voice input. Use the keyboard mic","Ce navigateur n'a pas de saisie vocale. Utilisez le micro du clavier"],
  /* laptop / desktop (Chrome, Edge) */
  denyDesk:["اسمح للميكروفون: دوس على القفل 🔒 جنب العنوان > الميكروفون > سماح، وجرب تاني","Allow the microphone: click the lock 🔒 next to the address > Microphone > Allow, then try again","Autorisez le micro : cliquez sur le cadenas 🔒 près de l'adresse > Micro > Autoriser, puis réessayez"],
  deadDesk:["مفيش ميكروفون شغال. وصّل ميكروفون أو شغّله (ويندوز: الإعدادات > الخصوصية > الميكروفون) وجرب تاني","No working microphone found. Connect or turn on a mic (Windows: Settings > Privacy > Microphone) and try again","Aucun micro actif trouvé. Branchez ou activez un micro (Windows : Paramètres > Confidentialité > Micro) et réessayez"],
  nosrDesk:["المتصفح ده مش بيدعم الصوت. افتح التطبيق في Chrome أو Edge، أو اكتب","This browser has no voice input. Open the app in Chrome or Edge, or type","Ce navigateur n'a pas de saisie vocale. Ouvrez l'app dans Chrome ou Edge, ou tapez"]
};
const DESK=!IOS&&!AND;
const dk=k=>(DESK||(AND&&k==="deny"))&&M[k+"Desk"]?k+"Desk":k; /* Android: the lock next to the address, not the iPhone settings */
const T=k=>{const a=M[k]||[k,k,k],l=L();return l==="ar"?a[0]:l==="fr"?a[2]:l==="en"?a[1]:(window.I18N&&I18N.fr?I18N.fr(a[1]):a[1])};
const say=k=>{try{(window.toast||function(){})(T(k))}catch(e){}};
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
/* join results; iPhone and Android sometimes repeat earlier words inside later results */
function join(list){let acc="";for(const raw of list){const x=clean(raw);if(!x)continue;const a=acc.toLowerCase(),b=x.toLowerCase();
  if(!acc||b===a||b.startsWith(a+" "))acc=x;else if(!a.endsWith(" "+b))acc+=" "+x}return acc} /* whole words only: "في" then "فيته 3" are two pieces */
const glue=(...p)=>p.map(clean).filter(Boolean).join(" ");

/* ---------- listening bar ---------- */
let bar=null,barStop=null,barTick=null,barT0=0;
function barEl(){
  if(bar)return bar;
  bar=document.createElement("div");bar.id="voxBar";bar.setAttribute("role","status");bar.setAttribute("aria-live","polite");
  bar.innerHTML='<div class="vx1"><span class="vxdot"></span><span class="vxt"></span><span class="vxtm">0:00</span><button type="button" class="vxdone"></button></div><div class="vxp" dir="auto"></div>';
  bar.querySelector(".vxdone").onclick=()=>{if(barStop)barStop()};
  document.body.appendChild(bar);return bar;
}
function barOn(msgKey,stopFn){const b=barEl();barStop=stopFn;b.querySelector(".vxt").textContent=T(msgKey);b.querySelector(".vxdone").textContent=T("done");b.querySelector(".vxp").textContent="";
  barT0=Date.now();clearInterval(barTick);const tm=b.querySelector(".vxtm");tm.textContent="0:00";
  barTick=setInterval(()=>{const s=Math.floor((Date.now()-barT0)/1000);tm.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0")},500);
  b.classList.add("on");wake(true)}
function barMsg(k){if(bar)bar.querySelector(".vxt").textContent=T(k)}
function barText(x){if(!bar)return;const s=clean(x);bar.querySelector(".vxp").textContent=s.length>140?"…"+s.slice(-140):s}
function barOff(){clearInterval(barTick);barStop=null;if(bar){bar.classList.remove("on","kbd");bar.style.top="";bar.style.bottom=""}wake(false);vvOff()}
const vv=window.visualViewport;let vvOn=false;
function vvPlace(){if(bar&&bar.classList.contains("kbd")){const b=(vv?vv.offsetTop+vv.height:innerHeight);bar.style.top=Math.max(6,b-bar.offsetHeight-8)+"px";bar.style.bottom="auto"}}
function vvOff(){if(vvOn&&vv){vv.removeEventListener("resize",vvPlace);vv.removeEventListener("scroll",vvPlace)}vvOn=false}

/* keep the screen on while listening */
let lock=null;
async function wake(on){try{if(on){if(!lock&&navigator.wakeLock)lock=await navigator.wakeLock.request("screen")}else if(lock){await lock.release();lock=null}}catch(e){lock=null}}

/* ---------- recognition session ---------- */
let S=null;
function out(){if(!S)return;const x=glue(S.base,S.done,S.cur);barText(glue(S.done,S.cur));try{S.o.onText&&S.o.onText(x)}catch(e){}}
function kEl(s){const g=s.o.getEl;const el=(g&&g())||s.o.el;return el&&el.isConnected?el:null}
function finish(why){
  if(!S)return;const s=S;
  if(s.kbd){S=null;const el=kEl(s),x=el?el.value:s.base;try{el&&el.blur()}catch(e){}barOff();
    try{s.o.onEnd&&s.o.onEnd(x,why||"stop",clean(x)!==s.base)}catch(e){}return}
  S=null;clearTimeout(s.safety);clearTimeout(s.dog);
  if(s.cur){s.done=glue(s.done,s.cur);s.cur=""}
  const x=glue(s.base,s.done);
  try{s.o.onText&&s.o.onText(x)}catch(e){}
  if(why!=="switch")barOff();
  try{s.o.onEnd&&s.o.onEnd(x,why||"stop",!!clean(s.done))}catch(e){}
}
function fail(why){if(!S)return;S.want=false;const r=S.r;S.r=null;try{r&&r.abort()}catch(e){}
  if(IOS&&(why==="dead"||why==="deny")){try{localStorage.setItem(VMK,"kbd")}catch(e){}say("goKbd")}else say(dk(why));finish(why)}
function run(){
  if(!S||!S.want||S.r)return;
  const s=S,r=new SR();s.r=r;
  r.lang=s.o.lang||"ar-EG";r.interimResults=true;r.maxAlternatives=1;
  r.continuous=!AND&&!IOS; /* Android repeats words and iPhone never ends a continuous session: short sessions, restarted at once */
  const st=Date.now();let got=false;s.cur="";
  /* watchdog: iPhone sometimes hangs with no events at all; restart it so the mic never freezes */
  const pet=()=>{clearTimeout(s.dog);s.dog=setTimeout(()=>{if(S!==s||s.r!==r)return;try{r.abort()}catch(e){}
    setTimeout(()=>{if(S===s&&s.r===r)ended()},1000)},DOG_MS)};pet();
  r.onstart=()=>{if(S===s&&s.r===r)pet();try{localStorage.setItem(GK,"1")}catch(e){}};
  r.onaudiostart=r.onsoundstart=r.onspeechstart=()=>{if(S===s&&s.r===r)pet()};
  r.onresult=e=>{if(S!==s||s.r!==r||s.mute===r)return;pet();const a=[];for(let i=0;i<e.results.length;i++)a.push(e.results[i][0].transcript);
    const c=join(a);if(c){got=true;s.heard=Date.now();s.quick=0}s.cur=c;out()};
  r.onerror=e=>{if(S!==s||s.r!==r)return;const er=e.error||"";
    if(/not-allowed|service-not-allowed/.test(er))fail("deny");
    else if(er==="audio-capture")fail("dead");
    else if(er==="network")fail("net");
    /* no-speech / aborted: onend starts a new session */};
  const ended=()=>{if(S!==s||s.r!==r)return;s.r=null;clearTimeout(s.dog);
    if(s.cur){s.done=glue(s.done,s.cur);s.cur=""}
    if(!s.want){finish("stop");return}
    if(!got&&s.mute!==r&&Date.now()-st<1500)s.quick++; /* a session we ended ourselves (typing) is not a dead mic */
    if(s.quick>=6){fail("dead");return}
    if(Date.now()-s.heard>SILENT_MS){s.want=false;say("silent");finish("silent");return}
    const again=()=>{if(S!==s||!s.want||s.r)return;const w=(s.typed||0)+900-Date.now();if(w>0)setTimeout(again,w);else go(0)}; /* wait until the typing pauses */
    setTimeout(again,AND?250:80)};
  r.onend=ended;
  r.start();
}
function go(n){if(!S)return;try{run()}catch(e){if(S)S.r=null;if(n<3)setTimeout(()=>go(n+1),300);else fail("dead")}}

const VOX={
  ok:true, /* keyboard dictation works everywhere, even with no speech API */
  ios:IOS,mode,
  setMode(m){try{localStorage.setItem(VMK,m==="app"?"app":"kbd")}catch(e){}},
  standalone:STANDALONE,
  active:()=>!!S,
  owner:()=>S?S.o.owner:null,
  /* o: {owner, lang, base, onText(fullText), onEnd(fullText, reason, heardSomething), hold} */
  start(o){
    if(S){const old=S;old.want=false;const r=old.r;old.r=null;try{r&&r.abort()}catch(e){}finish("switch")}
    o=o||{};
    if(mode()==="kbd"&&o.el){ /* must run inside the tap so the keyboard opens */
      const el=o.el;S={kbd:true,o,base:clean(el.value),want:true};
      try{el.focus({preventScroll:true});const n=el.value.length;if(el.setSelectionRange)el.setSelectionRange(n,n)}catch(e){}
      barOn(IOS||AND?"kbd":"kbdDesk",()=>VOX.stop());bar.classList.add("kbd");vvPlace();
      if(vv&&!vvOn){vv.addEventListener("resize",vvPlace);vv.addEventListener("scroll",vvPlace);vvOn=true}
      let n=0;try{n=+localStorage.getItem("wlp.kbdN")||0;localStorage.setItem("wlp.kbdN",n+1)}catch(e){}
      if(n<4&&(IOS||AND))bar.querySelector(".vxp").textContent=T("kbdHelp");
      setTimeout(()=>{try{if(S&&S.kbd&&kEl(S)===el){el.scrollIntoView({block:"center",behavior:"smooth"});vvPlace()}}catch(e){}},350);
      return true;
    }
    if(!SR){say(dk("nosr"));return false}
    S={o:o||{},base:clean(o&&o.base),done:"",cur:"",r:null,want:true,heard:Date.now(),quick:0};
    barOn(o&&o.hold?"hold":"listen",()=>VOX.stop());go(0);return true;
  },
  stop(){
    if(!S)return;const s=S;s.want=false;if(s.kbd){finish("stop");return}
    if(s.r){try{s.r.stop()}catch(e){finish("stop");return}
      clearTimeout(s.safety);s.safety=setTimeout(()=>{if(S===s){const r=s.r;s.r=null;try{r&&r.abort()}catch(e){}finish("stop")}},2000)}
    else finish("stop");
  },
  /* the user typed in the field while listening: keep the typed text and continue from there */
  rebase(text){if(!S||S.kbd)return;const s=S;s.base=clean(text);s.done="";s.cur="";s.heard=s.typed=Date.now();const r=s.r;
    if(r&&s.mute!==r){s.mute=r;try{r.abort()}catch(e){}setTimeout(()=>{if(S===s&&s.r===r&&r.onend)r.onend()},1000)}},
  holdMode(){if(S&&!S.kbd){S.o.hold=true;barMsg("hold")}},
  /* bar for the online recorder (AI mode), which does not use SpeechRecognition */
  barOn:(stopFn)=>barOn("rec",stopFn),barOff,
  /* gestures: tap = toggle, press and hold = talk while holding.
     h = {on:()=>bool, start:(hold)=>void, stop:()=>void} */
  bind(btn,h){
    if(btn._vox)return;btn._vox=1;btn.classList.add("vxb");
    let down=0,x0=0,y0=0,wasOn=false,mine=false,holdT=null,moved=false,tailT=null,tail=false;
    const granted=()=>{try{return localStorage.getItem(GK)==="1"}catch(e){return false}};
    const reset=()=>{down=0;clearTimeout(holdT);btn.classList.remove("held")};
    btn.addEventListener("contextmenu",e=>e.preventDefault());
    btn.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();
      if(S&&S.kbd){const el=kEl(S);if(el&&document.activeElement!==el)try{el.focus({preventScroll:true})}catch(_){}}}); /* keyboard mode: keep the field focused */
    btn.addEventListener("mousedown",e=>e.preventDefault()); /* a tap must not move focus onto the mic button */
    btn.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(h.on())h.stop();else h.start(false)}});
    btn.addEventListener("pointerdown",e=>{
      if(e.pointerType==="mouse"&&e.button!==0)return;
      down=Date.now();x0=e.clientX;y0=e.clientY;moved=false;wasOn=h.on();mine=false;tail=false;
      try{btn.setPointerCapture(e.pointerId)}catch(_){}
      if(tailT){clearTimeout(tailT);tailT=null;if(wasOn){wasOn=false;mine=true;tail=true}} /* pressed again right after letting go: keep listening */
      else if(!wasOn&&granted()&&mode()!=="kbd"){mine=true;h.start(false)}
      holdT=setTimeout(()=>{if(down&&!moved&&mine){btn.classList.add("held");VOX.holdMode()}},HOLD_MS);
    });
    btn.addEventListener("pointermove",e=>{if(down&&!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)>14)moved=true});
    btn.addEventListener("pointerup",()=>{
      if(!down)return;const held=Date.now()-down,mv=moved;reset();
      if(wasOn){h.stop();return}
      if(mine){if(tail&&held<HOLD_MS&&!mv){if(S){S.o.hold=false;barMsg("listen")}return} /* quick tap after a hold: keep listening until Done */
        if(mv&&held<HOLD_MS){h.stop();return}if(held>=HOLD_MS)tailT=setTimeout(()=>{tailT=null;h.stop()},TAIL_MS);return}
      if(!mv)h.start(false); /* first use: start on release so the browser can ask for the mic */
    });
    btn.addEventListener("pointercancel",()=>{if(!down)return;const held=Date.now()-down;reset();if(mine&&held<HOLD_MS)h.stop()});
  }
};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S&&!S.kbd)VOX.stop()});
window.VOX=VOX;
})();
