// Shared kit for all Smart Languages games: HUD, start / end screens, language, sound and voice.
// Voice: Natalia's recordings in games/audio/<name>.mp3 are used when present; otherwise the device voice reads the text.
{
const $=s=>document.querySelector(s);
const G=window.G={lives:3,score:0,done:0,lang:'ru',running:false};
try{G.lang=localStorage.getItem('sl-lang')||'ru'}catch(e){}
G.dir=()=>G.lang==='ar'?'rtl':'ltr';
G.t=o=>o[G.lang];
G.shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
G.pick=a=>a[Math.random()*a.length|0];
G.esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

let ac,muted=false;try{muted=localStorage.getItem('sl-mute')==='1'}catch(e){}
G.actx=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}return ac};
// iPhone: (1) web audio is muted by the silent switch unless the page asks for "playback";
// (2) audio only starts inside a tap, so every tap wakes the audio up right away.
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
let silentEl=null;const SIL='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAAFgAACbEAHR0dHSgoKCgoMzMzMz09PT09SEhISFNTU1NTXl5eXmlpaWlpc3Nzc35+fn5+iYmJiZSUlJSUnp6enp6pqamptLS0tLS/v7+/ysrKysrU1NTU39/f39/q6urq9fX19fX/////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQELwAAAAAAAAmxyOFTSgAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
const wake=()=>{const a=G.actx();if(!a)return;try{if(a.state!=='running')a.resume();const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0)}catch(e){}
 if(IOS&&!navigator.audioSession&&!silentEl){try{silentEl=new Audio(SIL);silentEl.loop=true;silentEl.setAttribute('playsinline','');silentEl.play().catch(()=>{silentEl=null})}catch(e){silentEl=null}}};
['touchend','pointerup','click','keydown'].forEach(ev=>document.addEventListener(ev,wake,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&silentEl){silentEl.pause();silentEl=null}});
G.beep=(f,d,type)=>{if(muted)return;const a=G.actx();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.value=.1;
 o.connect(g);g.connect(a.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.stop(a.currentTime+d)}catch(e){}};
const bufs={};
const miss=new Set(),pend={};
// each game has one voice pack (audio/pack_<game>.json: name → mp3 as base64); single mp3 files still work
const GAME=(location.pathname.split('/').pop()||'').replace('.html','');
let packP=null;const pack=()=>packP||(packP=fetch('audio/pack_'+GAME+'.json').then(r=>r.ok?r.json():{}).catch(()=>({})));
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const loadOne=n=>pend[n]||(pend[n]=(async()=>{try{const P=await pack();if(P[n]){const a=G.actx();if(!a){miss.add(n);return}bufs[n]=await a.decodeAudioData(b64(P[n]));return}
 const r=await fetch('audio/'+n+'.mp3');if(!r.ok){miss.add(n);return}const a=G.actx();if(!a){miss.add(n);return}bufs[n]=await a.decodeAudioData(await r.arrayBuffer())}catch(e){miss.add(n)}})());
G.load=names=>names.forEach(loadOne);
let voice=null;
function pickVoice(){try{const v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
 voice=v.find(v=>/female|samantha|karen|serena|moira|zira/i.test(v.name))||v.find(v=>/en-GB/i.test(v.lang))||v[0]||null}catch(e){}}
try{pickVoice();speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
let src=null,timer=0;
// In the Android app the games run in a frame: the phone's own voice is reached through the app (Capacitor) of this or the parent page.
const nativeTTS=()=>{try{const C=window.Capacitor||(window.parent&&window.parent.Capacitor);return C&&C.Plugins&&C.Plugins.TextToSpeech}catch(e){return null}};
G.stop=()=>{clearTimeout(timer);try{src&&src.stop()}catch(e){}const N=nativeTTS();if(N){try{N.stop().catch(()=>{})}catch(e){}}
 try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch(e){}};
function speakText(text){const N=nativeTTS();
 if(N){try{N.speak({text,lang:'en-GB',rate:.9,pitch:1.05,volume:1,category:'playback'}).catch(()=>{})}catch(e){}return}
 try{const ss=speechSynthesis;const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';if(voice)u.voice=voice;u.rate=.88;u.pitch=1.1;
  // Chrome on Android can stay silent after cancel() or when paused; resume and speak again if nothing starts
  ss.resume();ss.speak(u);setTimeout(()=>{if(!ss.speaking&&!ss.pending){try{ss.cancel();ss.speak(new SpeechSynthesisUtterance(text))}catch(e){}}},700)}catch(e){}}
// parts: [[fileName, text], ...] played one after another
let sayTok=0;
G.say=async parts=>{if(muted)return;G.stop();const tok=++sayTok;
 // a word that was not loaded yet (e.g. a lesson card) is fetched now, at most ~1.2 s, before falling back to the device voice
 const need=parts.filter(([f])=>!bufs[f]&&!miss.has(f)).map(([f])=>loadOne(f));
 if(need.length)await Promise.race([Promise.all(need),new Promise(r=>setTimeout(r,1200))]);
 if(tok!==sayTok)return;const a=G.actx();if(a&&a.state!=='running'){try{await Promise.race([a.resume(),new Promise(r=>setTimeout(r,300))])}catch(e){}}if(tok!==sayTok)return;let t=a?a.currentTime+.05:0,tts=[];
 for(const[f,txt]of parts){if(bufs[f]&&a){const s=a.createBufferSource();s.buffer=bufs[f];s.connect(a.destination);s.start(t);src=s;t+=bufs[f].duration+.25}else tts.push(txt)}
 if(tts.length){const text=tts.join(' '),d=a?Math.max(0,(t-a.currentTime)*1000):0;if(d>60)timer=setTimeout(()=>speakText(text),d);else speakText(text)}};
const PRAISE=['Bravo!','Great job!','Excellent!','Well done!'],OOPS=['Oops! Listen.','Not quite. Listen.'];
G.praise=(more=[])=>{const i=Math.random()*4|0;G.say([['bravo'+(i+1),PRAISE[i]],...more])};
G.oops=(more=[])=>{const i=Math.random()*2|0;G.say([['oops'+(i+1),OOPS[i]],...more])};
G.fx=(txt,x,y,color)=>{const e=document.createElement('div');e.className='fx';e.textContent=txt;e.style.left=x-20+'px';e.style.top=y-30+'px';e.style.color=color||'#2bb673';$('#game').appendChild(e);setTimeout(()=>e.remove(),900)};

const pad=n=>String(n).padStart(2,'0');
G.today=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
G.name=()=>{try{return localStorage.getItem('sl-name')||''}catch(e){return''}};
const LINK='https://claude.ai/artifact/497xFQGvEPHrBEJ26bR6NW';
const SH={ru:(s,t)=>`Я набрал ${s} очков в игре «${t}»! 😎 Сможешь больше? Играй бесплатно и учи английский:`,
 ar:(s,t)=>`جبت ${s} نقطة في لعبة «${t}»! 😎 تقدر تغلبني؟ العب ببلاش واتعلم إنجليزي:`,
 en:(s,t)=>`I scored ${s} in ${t}! 😎 Can you beat me? Play free and learn English:`};
const CT={ru:['СЕРТИФИКАТ','Этот сертификат получает','Супер-ученик','📸 Сделай скриншот и поделись!','Закрыть','🏆 Мой сертификат','Скопировано ✓','📋 Копировать'],
 ar:['شهادة تقدير','تُمنح هذه الشهادة إلى','طالب متميز','📸 خد سكرين شوت وشاركها!','إغلاق','🏆 شهادتي','اتنسخ ✓','📋 نسخ'],
 en:['CERTIFICATE','This certificate goes to','A Super Student','📸 Take a screenshot and share it!','Close','🏆 My certificate','Copied ✓','📋 Copy']};
G.shareText=()=>SH[G.lang](G.score,G.cfg.title+' '+G.cfg.accent)+' '+LINK;
G.level=()=>1+(G.done/(G.cfg.per||5)|0);
G.hud=()=>{const c=G.cfg;$('#lives').textContent=c.lives?'❤️'.repeat(Math.max(G.lives,0))+'🤍'.repeat(c.lives-Math.max(G.lives,0)):'';
 $('#score').textContent=G.score;$('#lvl').textContent=c.levelText?c.levelText():'Level '+G.level()};
G.right=pts=>{G.done++;G.score+=pts||10+(G.level()-1)*5;G.hud();G.beep(660,.12);setTimeout(()=>G.beep(990,.18),90)};
// returns true when that was the last life
G.wrong=()=>{G.beep(160,.35,'square');if(!G.cfg.lives)return false;G.lives--;G.hud();
 if(G.lives<=0){G.running=false;setTimeout(G.end,2200);return true}return false};
G.tip=(el,text)=>{el.textContent=text||'';el.dir=G.dir()};

G.end=win=>{G.running=false;const k='sl-best-'+G.cfg.key;let best=0;try{best=+localStorage.getItem(k)||0;if(G.score>best){best=G.score;localStorage.setItem(k,G.score)}}catch(e){}
 // this device's own stats per game: games played, total points, last score, wins
 try{const sk='sl-stats-'+G.cfg.key,st=JSON.parse(localStorage.getItem(sk)||'{}');st.plays=(st.plays||0)+1;st.total=(st.total||0)+G.score;st.last=G.score;if(win)st.wins=(st.wins||0)+1;
  const d=new Date();st.day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');localStorage.setItem(sk,JSON.stringify(st))}catch(e){}
 document.querySelectorAll('.screen').forEach(s=>s.hidden=true);
 $('#overT').innerHTML=G.cfg.endTitle?G.cfg.endTitle(win):win?'You <span>win!</span> 🏆':'Game <span>over</span>';
 const tx=G.shareText();$('#wa').href='https://wa.me/?text='+encodeURIComponent(tx);
 $('#tg').href='https://t.me/share/url?url='+encodeURIComponent(LINK)+'&text='+encodeURIComponent(SH[G.lang](G.score,G.cfg.title+' '+G.cfg.accent));$('#cp').textContent=CT[G.lang][7];$('#shareBox').hidden=true;
 const cb=$('#certB');cb.hidden=!(win&&G.cfg.cert);cb.textContent=CT[G.lang][5];
 $('#final').textContent=G.score;let nm='';try{nm=localStorage.getItem('sl-name')||''}catch(e){}
 $('#best').textContent=(nm?(win?'🏆 ':'⭐ ')+nm+' · ':'')+'Best: '+Math.max(best,G.score);$('#over').hidden=false;
 if(win)G.say([['win','You are a star!']]);try{parent.postMessage({sl:'score'},'*')}catch(e){}};

G.init=cfg=>{
 G.cfg=cfg;const game=$('#game');
 game.insertAdjacentHTML('afterbegin',`<div id="hud"><button id="home" aria-label="All games">⌂</button><span id="lives"></span><span class="sp"></span><span id="lvl"></span><span id="score">0</span><button id="mute" aria-label="Sound on or off"></button></div>`);
 game.insertAdjacentHTML('beforeend',`
 <div class="screen" id="start"><div class="box"><h1>${cfg.title} <span>${cfg.accent}</span> ${cfg.emoji}</h1><p class="sub">${cfg.sub}</p>
  <div class="how" id="howTxt"></div><div class="langs"><button data-l="ru">Русский</button><button data-l="ar">العربية</button><button data-l="en">English</button></div>
  <button class="go" id="play">PLAY ▶</button><button class="ghost" id="home2">⌂ All games</button><div class="chan">Smart Languages with Natalia</div></div></div>
 <div class="screen" id="over" hidden><div class="box"><h1 id="overT"></h1><div class="bigscore" id="final">0</div><p class="sub" id="best"></p>
  <button class="go" id="certB" hidden style="background:#ffc94a;color:#14213d;box-shadow:0 6px 0 #c98f10;margin-bottom:12px"></button>
  <button class="go" id="again">PLAY AGAIN ↻</button>
  <div style="display:flex;gap:10px"><a class="ghost" id="wa" target="_blank" rel="noopener" style="background:#25d366;color:#fff;padding:13px 4px;font-size:15px">💬 WhatsApp</a><a class="ghost" id="tg" target="_blank" rel="noopener" style="background:#229ed9;color:#fff;padding:13px 4px;font-size:15px">✈️ Telegram</a><button class="ghost" id="cp" style="padding:13px 4px;font-size:15px"></button></div>
  <textarea id="shareBox" hidden readonly style="width:100%;margin-top:10px;font:inherit;font-size:15px;border-radius:12px;padding:8px;min-height:80px"></textarea>
  <button class="ghost" id="home3">⌂ All games</button>
  <a class="ghost" href="https://www.youtube.com/@nataliasmartlanguagues" target="_blank" rel="noopener">Watch the lessons on YouTube</a></div></div>
 <div class="screen" id="cert" hidden style="background:#14213dee"><div class="box">
  <div id="certCard" style="background:#fffdf5;color:#14213d;border-radius:22px;padding:22px 18px;border:6px double #ffc94a;box-shadow:0 10px 0 #0004">
   <div style="font-size:56px;line-height:1">🏆</div><div id="c1" style="font-weight:700;letter-spacing:.5px;font-size:26px;margin:6px 0 2px;color:#c1121f"></div>
   <div id="c2" style="color:#5b6b8c;font-size:16px"></div><div id="cName" style="font-size:34px;font-weight:700;margin:6px 0;border-bottom:3px solid #ffc94a;padding-bottom:6px"></div>
   <div id="cWhat" style="font-size:20px;font-weight:700"></div><div id="cMeta" style="color:#5b6b8c;font-size:15px;margin-top:6px"></div>
   <div style="margin-top:12px;font-weight:600;color:#1d4e89">Smart Languages with Natalia</div></div>
  <p class="sub" id="c3" style="margin-top:14px"></p><button class="ghost" id="certX"></button></div></div>`);
 $('#cp').onclick=()=>{const tx=G.shareText(),b=$('#cp');const fb=()=>{const t=$('#shareBox');t.value=tx;t.hidden=false;t.select()};
  try{navigator.clipboard.writeText(tx).then(()=>{b.textContent=CT[G.lang][6];setTimeout(()=>b.textContent=CT[G.lang][7],1800)}).catch(fb)}catch(e){fb()}};
 $('#certB').onclick=()=>{const c=CT[G.lang],cd=$('#certCard');cd.dir=G.dir();$('#c1').textContent=c[0];$('#c2').textContent=c[1];$('#cName').textContent=G.name()||c[2];
  $('#cWhat').textContent=cfg.cert;$('#cMeta').textContent=G.today()+' · ⭐ '+G.score;$('#c3').textContent=c[3];$('#certX').textContent=c[4];$('#over').hidden=true;$('#cert').hidden=false;G.beep(880,.3,'triangle')};
 $('#certX').onclick=()=>{$('#cert').hidden=true;$('#over').hidden=false};
 const TN={episodes:{ru:'Викторина по выпускам',ar:'مسابقة الحلقات'},practice:{ru:'Животные и игрушки',ar:'الحيوانات واللعب'},snowball:{ru:'Снежки и местоимения',ar:'كرات التلج والضمائر'},
 squarebox:{ru:'Квадрат или коробка?',ar:'مربع ولا صندوق؟'},train:{ru:'Поезд слов',ar:'قطر الكلمات'},bubbles:{ru:'Лопни пузырь',ar:'فرقع الفقاعة'},
 memory:{ru:'Карточки на память',ar:'كروت الذاكرة'},listen:{ru:'Слушай и выбирай',ar:'اسمع واختار'},mistake:{ru:'Найди ошибку',ar:'لاقي الغلطة'},
 basket:{ru:'Наполни корзину',ar:'املا السلة'},riddle:{ru:'Кто я?',ar:'أنا مين؟'},boss:{ru:'Босс грамматики',ar:'وحش القواعد'},daily:{ru:'Задание дня',ar:'تحدي اليوم'}};const tnEl=document.createElement('p');tnEl.className='sub';tnEl.style.cssText='color:#ffc94a;font-weight:700;font-size:19px;margin:-2px 0 6px';$('#start .box h1').after(tnEl);
 let nm0='';try{nm0=localStorage.getItem('sl-name')||''}catch(e){}if(nm0){const h=document.createElement('p');h.className='sub';h.id='hi';h.dataset.n=nm0;tnEl.after(h)}
 const setLang=l=>{G.lang=l;try{localStorage.setItem('sl-lang',l)}catch(e){}
  document.querySelectorAll('.langs button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));
  const h=$('#howTxt');h.textContent=cfg.how[l];h.dir=G.dir();const tn=TN[cfg.key];tnEl.textContent=tn&&tn[l]?tn[l]:'';tnEl.dir=G.dir();tnEl.hidden=!tnEl.textContent;
  const hi=$('#hi');if(hi){hi.dir=G.dir();hi.textContent='👋 '+({ru:'Привет, ',ar:'أهلًا يا ',en:'Hi, '})[l]+hi.dataset.n+'!'}};
 document.querySelectorAll('.langs button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));setLang(G.lang);
 const mb=$('#mute'),show=()=>mb.textContent=muted?'🔇':'🔊';show();
 mb.onclick=()=>{muted=!muted;if(muted)G.stop();try{localStorage.setItem('sl-mute',muted?'1':'0')}catch(e){}show()};
 const home=()=>{G.stop();G.running=false;if(window.parent!==window)parent.postMessage({sl:'home'},'*');else location.href='../index.html'};
 ['#home','#home2','#home3'].forEach(s=>$(s).onclick=home);
 let loaded=false;
 const start=()=>{G.actx();if(!loaded){loaded=true;G.load(['bravo1','bravo2','bravo3','bravo4','oops1','oops2','win'].concat(cfg.audio||[]));
   if(!nativeTTS()){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}}
  G.stop();G.lives=cfg.lives||0;G.score=0;G.done=0;G.hud();document.querySelectorAll('.screen').forEach(s=>s.hidden=true);G.running=true;cfg.start()};
 $('#play').onclick=start;$('#again').onclick=start;G.hud();
};
}
