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
const GK="wl.micOk",HOLD_MS=450,TAIL_MS=600,SILENT_MS=60000,DOG_MS=9000;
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
  nosr:["المتصفح مش بيدعم الصوت. استخدم ميكروفون لوحة المفاتيح","This browser has no voice input. Use the keyboard mic","Ce navigateur n'a pas de saisie vocale. Utilisez le micro du clavier"]
};
const T=k=>{const a=M[k]||[k,k,k],l=L();return l==="en"?a[1]:l==="fr"?a[2]:a[0]};
const say=k=>{try{(window.toast||function(){})(T(k))}catch(e){}};
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
/* join results; iPhone and Android sometimes repeat earlier words inside later results */
function join(list){let acc="";for(const raw of list){const x=clean(raw);if(!x)continue;const a=acc.toLowerCase(),b=x.toLowerCase();
  if(!acc||b.startsWith(a))acc=x;else if(!a.endsWith(b))acc+=" "+x}return acc}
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
function barOff(){clearInterval(barTick);barStop=null;if(bar)bar.classList.remove("on");wake(false)}

/* keep the screen on while listening */
let lock=null;
async function wake(on){try{if(on){if(!lock&&navigator.wakeLock)lock=await navigator.wakeLock.request("screen")}else if(lock){await lock.release();lock=null}}catch(e){lock=null}}

/* ---------- recognition session ---------- */
let S=null;
function out(){if(!S)return;const x=glue(S.base,S.done,S.cur);barText(glue(S.done,S.cur));try{S.o.onText&&S.o.onText(x)}catch(e){}}
function finish(why){
  if(!S)return;const s=S;S=null;clearTimeout(s.safety);clearTimeout(s.dog);
  if(s.cur){s.done=glue(s.done,s.cur);s.cur=""}
  const x=glue(s.base,s.done);
  try{s.o.onText&&s.o.onText(x)}catch(e){}
  if(why!=="switch")barOff();
  try{s.o.onEnd&&s.o.onEnd(x,why||"stop",!!clean(s.done))}catch(e){}
}
function fail(why){if(!S)return;S.want=false;const r=S.r;S.r=null;try{r&&r.abort()}catch(e){}say(why);finish(why)}
function run(){
  if(!S||!S.want||S.r)return;
  const s=S,r=new SR();s.r=r;
  r.lang=s.o.lang||"ar-EG";r.interimResults=true;r.maxAlternatives=1;
  r.continuous=!AND; /* Android repeats words in continuous mode; it restarts quickly instead */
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
    if(!got&&Date.now()-st<1500)s.quick++;
    if(s.quick>=6){fail("dead");return}
    if(Date.now()-s.heard>SILENT_MS){s.want=false;say("silent");finish("silent");return}
    setTimeout(()=>{if(S===s&&s.want&&!s.r)go(0)},AND?250:80)};
  r.onend=ended;
  r.start();
}
function go(n){if(!S)return;try{run()}catch(e){if(S)S.r=null;if(n<3)setTimeout(()=>go(n+1),300);else fail("dead")}}

const VOX={
  ok:!!SR,
  active:()=>!!S,
  owner:()=>S?S.o.owner:null,
  /* o: {owner, lang, base, onText(fullText), onEnd(fullText, reason, heardSomething), hold} */
  start(o){
    if(!SR){say("nosr");return false}
    if(S){const old=S;old.want=false;const r=old.r;old.r=null;try{r&&r.abort()}catch(e){}finish("switch")}
    S={o:o||{},base:clean(o&&o.base),done:"",cur:"",r:null,want:true,heard:Date.now(),quick:0};
    barOn(o&&o.hold?"hold":"listen",()=>VOX.stop());go(0);return true;
  },
  stop(){
    if(!S)return;const s=S;s.want=false;
    if(s.r){try{s.r.stop()}catch(e){finish("stop");return}
      clearTimeout(s.safety);s.safety=setTimeout(()=>{if(S===s){const r=s.r;s.r=null;try{r&&r.abort()}catch(e){}finish("stop")}},2000)}
    else finish("stop");
  },
  /* the user typed in the field while listening: keep the typed text and continue from there */
  rebase(text){if(!S)return;const s=S;s.base=clean(text);s.done="";s.cur="";s.heard=Date.now();const r=s.r;
    if(r&&s.mute!==r){s.mute=r;try{r.abort()}catch(e){}setTimeout(()=>{if(S===s&&s.r===r&&r.onend)r.onend()},1000)}},
  holdMode(){if(S){S.o.hold=true;barMsg("hold")}},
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
    btn.addEventListener("click",e=>{e.preventDefault();e.stopPropagation()});
    btn.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(h.on())h.stop();else h.start(false)}});
    btn.addEventListener("pointerdown",e=>{
      if(e.pointerType==="mouse"&&e.button!==0)return;
      down=Date.now();x0=e.clientX;y0=e.clientY;moved=false;wasOn=h.on();mine=false;tail=false;
      try{btn.setPointerCapture(e.pointerId)}catch(_){}
      if(tailT){clearTimeout(tailT);tailT=null;if(wasOn){wasOn=false;mine=true;tail=true}} /* pressed again right after letting go: keep listening */
      else if(!wasOn&&granted()){mine=true;h.start(false)}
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
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S)VOX.stop()});
window.VOX=VOX;
})();
