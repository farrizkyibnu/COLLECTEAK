/* whenCalm(fn): runs fn once the page has been still for ~200 ms and the browser is idle. Heavy one-off work (loading Three.js, creating the WebGL context, compiling shaders, sampling particles, the SoundCloud widget) goes through it so it never lands inside a scroll frame on phones. */
window.whenCalm = function (fn) {
  var tm = 0, ric = window.requestIdleCallback;
  function run() { removeEventListener('scroll', arm); removeEventListener('touchmove', arm); ric ? ric(fn, { timeout: 1500 }) : setTimeout(fn, 0); }
  function arm() { clearTimeout(tm); tm = setTimeout(run, 200); }
  addEventListener('scroll', arm, { passive: true }); addEventListener('touchmove', arm, { passive: true }); arm();
};
/* ===== Grain + fallback when a library fails to load ===== */
(function(){
/* small grain tile generated once on a canvas (lighter than a full-screen SVG filter on iOS) */
try{var gc=document.createElement('canvas');gc.width=gc.height=128;var gx=gc.getContext('2d'),gi=gx.createImageData(128,128);for(var gi_i=0;gi_i<gi.data.length;gi_i+=4){gi.data[gi_i]=gi.data[gi_i+1]=gi.data[gi_i+2]=255;gi.data[gi_i+3]=Math.random()*140}gx.putImageData(gi,0,0);document.documentElement.style.setProperty('--grain','url('+gc.toDataURL()+')')}catch(e){}
/* fine grey grain for the grey band: 256px shown at 128px (2x denser), alpha = average of 3 randoms for a bell distribution (no extreme dots) */
try{var dc=document.createElement('canvas');dc.width=dc.height=256;var dx=dc.getContext('2d'),di=dx.createImageData(256,256);for(var dk=0;dk<di.data.length;dk+=4){di.data[dk]=di.data[dk+1]=di.data[dk+2]=120;di.data[dk+3]=(Math.random()+Math.random()+Math.random())/3*150}dx.putImageData(di,0,0);document.documentElement.style.setProperty('--grain-d','url('+dc.toDataURL()+')')}catch(e){}
/* if a CDN library fails to load (offline / blocked), never leave a black screen: show the page as is */
window.addEventListener('load',function(){if(!(window.gsap&&window.ScrollTrigger)){document.documentElement.classList.remove('js');document.documentElement.classList.add('intro-off');var v=document.querySelector('.hero-veil');if(v)v.remove();}});
})();
/* ===== CTA booking ===== */
/* brand CTA: open the booking form with "Brand event" preselected (scrolling is still handled by the main anchor handler) */
(function(){var a=document.querySelector('.lu-cta a');if(!a)return;a.addEventListener('click',function(){var s=document.querySelector('#bform select[name="type"]');if(s)s.value=a.getAttribute('data-prefill')})})();
/* ===== Visibility observer ===== */
(function(){if(!('IntersectionObserver' in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('off',!e.isIntersecting)})},{rootMargin:'80px'});['top'].forEach(function(i){var h=document.getElementById(i);h&&io.observe(h)});var r=document.querySelector('.run-band');r&&io.observe(r)})();
/* hero video loop: starts on window load (or after 2.5 s, whichever comes first), pauses off-screen / tab hidden,
   skipped for data saver / 2g / reduced motion. Open the site with ?vdebug to see on-screen why it is (not) playing. */
(function(){var RESPECT_REDUCED_MOTION=true;
var v=document.querySelector('.hero-vid'),h=document.getElementById('top');if(!v||!h)return;
var dbg=/[?&]vdebug/.test(location.search),box;
function say(m){if(!dbg)return;if(!box){box=document.createElement('pre');box.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;margin:0;padding:8px 10px;background:rgba(0,0,0,.85);color:#7CFC00;font:11px/1.45 monospace;white-space:pre-wrap;border-radius:8px;pointer-events:none';document.body.appendChild(box)}box.textContent+=m+'\n'}
var c=navigator.connection||{},rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
say('reduced-motion: '+rm+'\nsaveData: '+!!c.saveData+'\nnetwork: '+(c.effectiveType||'n/a'));
if(c.saveData||/(^|-)2g$/.test(c.effectiveType||'')){say('-> OFF (data saver / 2g)');v.remove();return}
if(rm&&RESPECT_REDUCED_MOTION){say('-> OFF (reduced motion is on in the phone settings)');v.remove();return}
var seen=true,ready=false,started=false,tried=0;
function sync(){if(!ready)return;if(seen&&!document.hidden){var p=v.play();p&&p.catch(function(e){say('play() blocked: '+e.name)})}else v.pause()}
v.addEventListener('playing',function(){v.classList.add('on');say('-> PLAYING')},{once:true});
v.addEventListener('error',function(){say('video error '+(v.error&&v.error.code)+' on '+v.currentSrc);if(/_m\.webm/.test(v.currentSrc)&&!tried++){v.src=v.dataset.src;v.classList.remove('m');say('mobile file missing -> retry with '+v.dataset.src+' (will look zoomed)');sync()}});
if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;sync()}).observe(h);
document.addEventListener('visibilitychange',sync);
addEventListener('touchstart',sync,{once:true,passive:true});
function go(){if(started)return;started=true;var ok=v.canPlayType&&v.canPlayType('video/webm; codecs="vp9"');say('webm/vp9 support: '+(ok||'NO'));
if(!ok){v.remove();return}
var port=matchMedia('(max-aspect-ratio:1/1)').matches;v.src=port?v.dataset.srcM:v.dataset.src;v.classList.toggle('m',port);say('src: '+v.src+(port?'  (portrait, native size)':'  (landscape, cover)'));ready=true;sync()}
document.readyState==='complete'?go():(addEventListener('load',go,{once:true}),setTimeout(go,2500))})();
/* ===== FAB ===== */
/* FAB: appears after scrolling about 50% of the screen, hides while the booking form / footer is visible */
(function(){var f=document.querySelector('.fab');if(!f)return;var t=[].slice.call(document.querySelectorAll('#book,footer')),hid=false;
function u(){f.classList.toggle('show',scrollY>innerHeight*.5&&!hid)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target._v=e.isIntersecting});hid=t.some(function(x){return x._v});u()},{threshold:.1});t.forEach(function(x){io.observe(x)});
u();
/* rotating text: spins faster while scrolling (based on scroll speed), then eases back to normal */
var rg=f.querySelector('.fab-ring'),ly=scrollY,lt=performance.now(),rate=1,raf=0;
var sa=null;function spin(){if(sa)return sa;sa=(rg.getAnimations&&rg.getAnimations().filter(function(x){return x.animationName==='fabSpin'})[0])||null;return sa}
function tick(){var a=spin();rate+=(1-rate)*.05;if(rate<1.03)rate=1;if(a)a.playbackRate=rate;raf=rate>1?requestAnimationFrame(tick):0}
var pend=false;
addEventListener('scroll',function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;u();var y=scrollY,n=performance.now(),v=Math.abs(y-ly)/Math.max(1,n-lt);ly=y;lt=n;
  var tg=1+Math.min(v*4,9);if(tg>rate)rate+=(tg-rate)*.4;var a=spin();if(a)a.playbackRate=rate;if(!raf)raf=requestAnimationFrame(tick)})},{passive:true});
})();
/* after View more / See more opens, the button is pushed down. Scroll only as much as needed to keep it visible without pushing the first new item off screen. No scroll if the button is already visible. */
function keepToggleInView(btn,first){try{
  var vh=window.innerHeight,dy=btn.getBoundingClientRect().bottom-(vh-28);
  if(first)dy=Math.min(dy,first.getBoundingClientRect().top-vh*.2);
  if(dy<=4)return;
  var y=scrollY+dy,L=false,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{L=typeof lenis!=='undefined'&&lenis}catch(e){}
  if(L)L.scrollTo(y,{duration:rm?0:.7,immediate:rm,easing:function(t){return 1-Math.pow(1-t,3)}});
  else window.scrollTo({top:y,behavior:rm?'auto':'smooth'});
}catch(e){}}
/* ===== Venues toggle ===== */
/* venues: View more / View less. Same button and same motion as the FAQ "More questions": the wall height eases open (0.7s power3.inOut), new tiles rise and fade in with a stagger, closing fades the tiles and eases the height back (0.6s). Mobile shows 8 first (.m is hidden too), the rest (.x) is hidden at every size. */
(function(){var w=document.getElementById('wall'),b=document.querySelector('.btn[aria-controls="wall"]');if(!w||!b)return;
var label=b.querySelector('.bt'),g=window.gsap,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,busy=false,isOpen=false;
function name(t,a){ /* letters split so the hover effect matches the other buttons */
  b.setAttribute('aria-label',a);
  label.replaceChildren.apply(label,[].map.call(t,function(ch,i){var s=document.createElement('span');s.className='c';s.style.setProperty('--i',i);s.dataset.c=ch;s.textContent=ch;return s}));
}
function H(){return w.getBoundingClientRect().height}
function refresh(){if(window.ScrollTrigger)ScrollTrigger.refresh(true)}
function tiles(){return [].slice.call(w.querySelectorAll('.lg'))}
function open(){
  var h0=H(),hid=tiles().filter(function(e){return getComputedStyle(e).display==='none'});
  w.classList.add('open');
  var fresh=hid.filter(function(e){return getComputedStyle(e).display!=='none'});
  keepToggleInView(b,fresh[0]);
  if(rm||!g){refresh();busy=false;return}
  w.style.height='auto';var h1=H();
  g.killTweensOf([w].concat(tiles()));
  g.set(fresh,{autoAlpha:0,y:18});g.set(w,{height:h0,overflow:'hidden'});
  g.to(w,{height:h1,duration:.7,ease:'power3.inOut',onComplete:function(){g.set(w,{clearProps:'height,overflow'});refresh();busy=false}});
  g.to(fresh,{autoAlpha:1,y:0,duration:.6,stagger:{amount:.35},delay:.15,ease:'power3.out',clearProps:'opacity,visibility,transform'});
}
function close(){
  var mob=matchMedia('(max-width:767px)').matches,out=[].slice.call(w.querySelectorAll(mob?'.lg.x,.lg.m':'.lg.x')),h0=H();
  if(rm||!g){w.classList.remove('open');out.forEach(function(e){e.style.opacity='';e.style.visibility=''});refresh();busy=false;return}
  w.classList.remove('open');w.style.height='auto';var h1=H();w.classList.add('open');
  g.killTweensOf([w].concat(tiles()));
  g.set(w,{height:h0,overflow:'hidden'});
  g.to(out,{autoAlpha:0,y:8,duration:.25,ease:'power1.in'});
  g.to(w,{height:h1,duration:.6,ease:'power3.inOut',onComplete:function(){w.classList.remove('open');g.set(w,{clearProps:'height,overflow'});g.set(out,{clearProps:'opacity,visibility,transform'});refresh();busy=false}});
}
name('View more','View more venues');
b.addEventListener('click',function(){
  if(busy)return;busy=true;isOpen=!isOpen;
  b.setAttribute('aria-expanded',isOpen);
  name(isOpen?'View less':'View more',isOpen?'View fewer venues':'View more venues');
  isOpen?open():close();
  setTimeout(function(){busy=false},1500);
});
})();
/* failsafe: CSS hides content while html.js is set. If the main script fails (GSAP not loaded, error in an old WebView), remove the class so the page is not blank */
setTimeout(function(){document.documentElement.classList.remove('js');document.documentElement.classList.add('intro-off')},6000);
window.addEventListener('error',function(){if(!window.gsap||!window.ScrollTrigger){document.documentElement.classList.remove('js');document.documentElement.classList.add('intro-off')}});
/* ===== Listen (Kolektikan Vol. 1) ===== */
/* ===== LISTEN: multi-track player. <audio> from assets/audio + waveform seek + sound pulse from audio data (tracks-data.js) ===== */
(function(){
  var root=document.getElementById('kl'); if(!root) return;
  var rows=[].slice.call(root.querySelectorAll('.kl-row')), n=rows.length;
  var $=function(i){return document.getElementById(i)};
  var elCover=$('klCover'),elTitle=$('klTitle'),elNow=$('klNow'),
      elCur=$('klCur'),elDur=$('klDur'),elWf=$('klWf'),cv=$('klCv'),tip=$('klTip'),
      elBox=$('klWfw'),elSt=$('klSt'),elVol=$('klVol'),elMute=$('klMute'),elVolBox=$('klVolBox');
  var COVER0=elCover.getAttribute('src');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  var idx=0,playing=false,hasPlayed=false,dur=0,lastSec=-1;
  var growRaf=0,born=0,drag=false,dragRatio=0,hoverRatio=null,vis=false,raf=0;
  /* one audio element for all tracks: play() is called directly in the tap handler, so it also works in in-app browsers */
  var au=new Audio();au.preload='metadata';
  var FPS=window.KL_FPS||40,DATA=window.KL_TRACKS||{},cache=[];
  var spin=null,more=$('klMore'),isOpen=false,busy=false,xs=[].slice.call(root.querySelectorAll('.kl-list li.x'));
  var counts=rows.map(function(r){return parseInt(r.dataset.plays,10)||0});

  function now(){return (window.performance&&performance.now)?performance.now():Date.now()}
  function fmt(ms){if(!isFinite(ms)||ms<0)ms=0;var s=Math.floor(ms/1000);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
  function slug(u){return u.replace(/[?#].*$/,'').split('/').pop()}
  /* title: all Plus Jakarta Sans, DJ name (the "(NAME Edit)" part) in bold caps */
  var ALBUM='Kolektikan Vol. 1',curTitle='';
  function paintTitle(){
    elTitle.textContent='';
    if(!(hasPlayed||isOn())){elTitle.textContent=ALBUM;return}
    var t=curTitle,m=/\(([^()]+?)\s+Edit\)/i.exec(t);
    if(!m){elTitle.textContent=t;return}
    var dj=document.createElement('span');dj.className='dj';dj.textContent=m[1];
    elTitle.appendChild(document.createTextNode(t.slice(0,m.index+1)));
    elTitle.appendChild(dj);
    elTitle.appendChild(document.createTextNode(' Edit)'+t.slice(m.index+m[0].length)));
  }
  function setTitle(t){curTitle=t;paintTitle()}
  function status(t){elSt.textContent=t||''}
  function isOn(){return playing}
  /* failure message: the design stays the same, only a short text + link appears under the track */
  function failed(){
    playing=false;ui();draw();
    var a=document.createElement('a');a.href=rows[idx].dataset.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='listen on SoundCloud';
    elSt.textContent='Audio didn\u2019t start. Tap play again or ';
    elSt.appendChild(a);elSt.appendChild(document.createTextNode('.'));
  }
  var NF=null; /* one shared formatter: toLocaleString() builds a new Intl formatter on every call, which is slow on phones at startup */
  function fmtCount(v){
    if(v<10000)return (NF||(NF=new Intl.NumberFormat('en-US'))).format(v);
    if(v<1e6)return (v/1000).toFixed(1).replace(/\.0$/,'')+'K';
    return (v/1e6).toFixed(1).replace(/\.0$/,'')+'M';
  }
  function renderCount(i){var b=rows[i].querySelector('.kl-pc b');if(b&&counts[i])b.textContent=fmtCount(counts[i])}
  function curPos(){return (au.currentTime||0)*1000}
  function curRatio(){return dur?Math.min(1,curPos()/dur):0}

  /* data per track: waveform asli + energi kick/mid/hi per frame */
  function bytes(b){var t=atob(b),o=new Uint8Array(t.length);for(var i=0;i<t.length;i++)o[i]=t.charCodeAt(i);return o}
  function getData(i){
    if(cache[i])return cache[i];
    var d=DATA[slug(rows[i].dataset.url)],o={s:[],e:null,d:0},k;
    if(d){var w=bytes(d.w);for(k=0;k<w.length;k++)o.s.push(w[k]/255);o.e=bytes(d.e);o.d=d.d*1000}
    else for(k=0;k<256;k++)o.s.push(.3);
    return cache[i]=o;
  }
  function startGrow(){
    born=now();
    if(growRaf||reduce)return;
    (function f(){growRaf=0;draw();if(now()-born<1000)growRaf=requestAnimationFrame(f)})();
  }
  function rr(ctx,x,y,w,h,r){
    if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
    else ctx.fillRect(x,y,w,h);
  }
  /* sound pulse: kick/mid/high values at the current playback position (interpolated between frames, smooth at 60/120 Hz) */
  var lastKp=-1,PZ=[0,0,0];
  function beatPulse(){
    var e=getData(idx).e,c;PZ=[0,0,0];
    if(playing&&!reduce&&e){
      var f=curPos()/1000*FPS,a=Math.floor(f),t=f-a,L=e.length/3;
      if(a>=0&&a<L-1)for(c=0;c<3;c++)PZ[c]=(e[a*3+c]*(1-t)+e[(a+1)*3+c]*t)/255;
    }
    var k=Math.round(PZ[0]*100)/100;
    if(k!==lastKp){lastKp=k;root.style.setProperty('--kp',k)}
    return PZ;
  }
  function draw(){
    var w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
    var dpr=Math.min(window.devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    var ctx=cv.getContext('2d');/* clear the whole buffer: with fractional scaling (e.g. 125%) the last pixel row is missed when clearing by CSS size */
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
    var bw=w<360?2:(w<520?2.2:2.6),gap=w<520?1.5:1.8,step=bw+gap,nb=Math.max(10,Math.floor((w+gap)/step));
    var s=getData(idx).s,L=s.length,p=drag?dragRatio:curRatio(),hv=hoverRatio,x0=(w-(nb*step-gap))/2;
    var base=h*.7,gt=reduce?1e5:now()-born,z=beatPulse(),tm=curPos()/1000;
    for(var i=0;i<nb;i++){
      var a=Math.floor(i*L/nb),b=Math.max(a+1,Math.floor((i+1)*L/nb)),m=0;
      for(var k=a;k<b;k++)if(s[k]>m)m=s[k];
      var e=Math.min(1,Math.max(0,(gt-(i/nb)*420)/460));e=1-Math.pow(1-e,3);
      /* while playing, bars keep some headroom so they can jump. kick = all bars rise, strongest near the playhead; mid = a wave travelling from the playhead; high = flicker on alternate bars */
      var pos=(i+.5)/nb,dist=Math.abs(i-p*nb),near=Math.exp(-dist*dist/30);
      var wave=.5+.5*Math.sin(dist*.75-tm*14);
      var fo=z[0]*(.34+.6*near)+z[1]*wave*(.05+.32*near)+(i%2?z[2]*(.04+.22*near):0);
      var room=playing&&!reduce?.6:.9;
      var up=Math.min(base-1,Math.max(2,m*base*e*(room+fo))),dn=up/base*(h-base-4),x=x0+i*step; /* reflection follows the bar and stops at least 2px above the bottom edge */
      var on=pos<=p,pv=!on&&hv!==null&&pos<=hv;
      ctx.fillStyle=on?'#fff':(pv?'rgba(255,255,255,.62)':'rgba(255,255,255,.3)');
      rr(ctx,x,base-up,bw,up,bw/2);
      ctx.fillStyle=on?'rgba(255,255,255,.34)':(pv?'rgba(255,255,255,.24)':'rgba(255,255,255,.1)');
      rr(ctx,x,base+1.5,bw,dn,bw/2);
    }
    elWf.setAttribute('aria-valuenow',Math.round(curPos()/1000));
    elWf.setAttribute('aria-valuetext',fmt(curPos())+' of '+fmt(dur));
  }

  function tick(){
    raf=0;if(!playing||!vis)return;
    var pos=curPos(),sec=Math.floor(pos/1000);
    if(sec!==lastSec){lastSec=sec;if(!drag)elCur.textContent=fmt(pos)}
    if(!drag)draw();
    raf=requestAnimationFrame(tick);
  }
  function kick(){if(!raf&&playing&&vis)raf=requestAnimationFrame(tick)}

  /* vinyl: spins at 33 1/3 RPM with inertia (GSAP timeScale), CSS animation as the fallback */
  (function(){
    var d=root.querySelector('.kl-disc');
    if(window.gsap&&d&&!reduce){spin=gsap.to(d,{rotation:360,duration:1.8,ease:'none',repeat:-1}).timeScale(0);root.classList.add('gs')}
  })();

  /* See more / See less: the top 3 are shown, the button reveals the rest. Same motion as the Venues toggle. */
  function refresh(){if(window.ScrollTrigger)ScrollTrigger.refresh(true)}
  function label(t){ /* letters split so the hover effect matches the other buttons */
    more.querySelector('.bt').replaceChildren.apply(more.querySelector('.bt'),[].map.call(t,function(ch,i){var s=document.createElement('span');s.className='c';s.style.setProperty('--i',i);s.dataset.c=ch;s.textContent=ch;return s}));
  }
  function setOpen(o){
    if(o===isOpen||busy)return;
    busy=true;isOpen=o;
    more.setAttribute('aria-expanded',o?'true':'false');
    more.setAttribute('aria-label',o?'View fewer tracks':'View more tracks');
    label(o?'View less':'View more');
    var g=window.gsap,list=$('klList'),h0=list.getBoundingClientRect().height,h1;
    function done(){
      if(!o)root.classList.remove('open');
      if(g)g.set([list].concat(xs),{clearProps:'height,overflow,opacity,visibility,transform'});
      busy=false;refresh();
    }
    if(o){root.classList.add('open');keepToggleInView(more,xs[0])}
    if(reduce||!g){done();return}
    if(o){
      h1=list.getBoundingClientRect().height;
      g.set(xs,{autoAlpha:0,y:18});g.set(list,{height:h0,overflow:'hidden'});
      g.to(list,{height:h1,duration:.7,ease:'power3.inOut'});
      g.to(xs,{autoAlpha:1,y:0,duration:.6,stagger:{amount:.35},delay:.15,ease:'power3.out',onComplete:done});
    }else{
      root.classList.remove('open');h1=list.getBoundingClientRect().height;root.classList.add('open');
      g.set(list,{height:h0,overflow:'hidden'});
      g.to(xs,{autoAlpha:0,y:8,duration:.25,ease:'power1.in'});
      g.to(list,{height:h1,duration:.6,ease:'power3.inOut',onComplete:done});
    }
  }
  more.addEventListener('click',function(){setOpen(!isOpen)});

  /* UI */
  function labels(){
    rows.forEach(function(r,i){r.dataset.cur=(i===idx&&isOn())?'Pause':'Play'});
  }
  function ui(){
    var on=isOn();
    root.classList.toggle('is-playing',on);
    if(!on){lastKp=0;root.style.setProperty('--kp',0)}
    elNow.textContent=on?'Now playing':(hasPlayed?'Paused':n+' tracks · Collecteak');
    paintTitle();
    if(spin&&window.gsap)gsap.to(spin,{timeScale:on?1:0,duration:on?1.2:2,ease:on?'power2.in':'power2.out',overwrite:true});
    labels();if(on)draw();
    if('mediaSession' in navigator)navigator.mediaSession.playbackState=playing?'playing':'paused';
  }
  function markActive(){
    rows.forEach(function(r,i){if(i===idx)r.setAttribute('aria-current','true');else r.removeAttribute('aria-current')});
    var li=rows[idx].parentNode;if(elBox.parentNode!==li){li.appendChild(elBox);li.appendChild(elSt)}
  }
    function setMeta(i){
    var r=rows[i];
    setTitle(r.dataset.title);
    elCur.textContent='0:00';dur=getData(i).d;elDur.textContent=dur?fmt(dur):'--:--';lastSec=-1;
    status('');startGrow();
    if('mediaSession' in navigator&&window.MediaMetadata)
      navigator.mediaSession.metadata=new MediaMetadata({title:r.dataset.title,artist:r.dataset.by,album:ALBUM,artwork:[{src:COVER0,sizes:'500x500'}]});
  }

  /* audio engine */
  function src(i){return 'assets/audio/'+slug(rows[i].dataset.url)+'.mp3'}
  function load(i){au.src=src(i);au.load()}
  function play(){
    status('');playing=true;hasPlayed=true;ui();
    route();wake();applyVol();
    var at=au.getAttribute('src'),pr=au.play();
    if(pr&&pr.catch)pr.catch(function(err){
      /* AbortError = replaced by another track or paused before it started, not a failure */
      if(err&&err.name==='AbortError')return;
      if(au.getAttribute('src')===at)failed();
    });
    kick();
  }
  function pause(){au.pause();playing=false;lastSec=-1;ui();draw()}

  /* volume: the level is saved in localStorage. iOS ignores au.volume, so volume there goes through Web Audio (GainNode) */
  var vol=1,lastVol=1;
  try{var sv=parseFloat(localStorage.getItem('kl-vol'));if(isFinite(sv)&&sv>=0&&sv<=1)vol=sv}catch(e){}
  if(vol>0)lastVol=vol;
  var canVol=true;try{au.volume=.5;canVol=au.volume===.5}catch(e){canVol=false}
  /* Web Audio is only set up when the volume on iOS has to go below 100%, so normal playback stays on plain <audio>. Must be called from a user interaction (slider / play tap) so the AudioContext is allowed to run. */
  var ac=null,gain=null;
  function wake(){if(ac&&ac.state!=='running'){var r=ac.resume();if(r&&r.catch)r.catch(function(){})}}
  function route(){
    var C=window.AudioContext||window.webkitAudioContext;
    if(canVol||gain||!C||vol<=0||vol>=1)return;
    try{
      if(navigator.audioSession)navigator.audioSession.type='playback';
      var c=new C(),g=c.createGain();
      g.connect(c.destination);c.createMediaElementSource(au).connect(g);
      ac=c;gain=g;
    }catch(e){}
  }
  function applyVol(){try{au.volume=vol}catch(e){}au.muted=vol===0;if(gain)gain.gain.value=vol}
  function paintVol(){
    if(!elVol)return;
    var p=Math.round(vol*100);
    elVol.value=p;elVol.style.setProperty('--v',p+'%');
    elVolBox.dataset.level=vol===0?'0':(vol<.5?'1':'2');
    elMute.setAttribute('aria-pressed',vol===0?'true':'false');
    elMute.setAttribute('aria-label',vol===0?'Unmute':'Mute');
  }
  function setVol(v,keep){
    vol=Math.max(0,Math.min(1,v));if(vol>0)lastVol=vol;
    route();wake();applyVol();
    paintVol();
    if(!keep)try{localStorage.setItem('kl-vol',String(vol))}catch(e){}
  }
  applyVol();
  if(elVol){
    elVol.addEventListener('input',function(){setVol(elVol.value/100)});
    elMute.addEventListener('click',function(){setVol(vol>0?0:(lastVol||.6))});
    paintVol();
  }
  /* shuffle: when on, the next track is a random one that has not played yet in this round (a round restarts once every track has played) */
  var elShuffle=$('klShuffle'),shuffle=false,bag=[];
  try{shuffle=localStorage.getItem('kl-shuffle')==='1'}catch(e){}
  function paintShuffle(){
    if(!elShuffle)return;
    elShuffle.setAttribute('aria-pressed',shuffle?'true':'false');
    elShuffle.setAttribute('aria-label',shuffle?'Shuffle on':'Shuffle off');
    elShuffle.title=shuffle?'Shuffle on':'Shuffle off';
  }
  function nextTrack(){
    if(!shuffle)return {i:idx+1>=n?0:idx+1,auto:idx+1<n};
    bag=bag.filter(function(k){return k!==idx});
    if(!bag.length){for(var k=0;k<n;k++)if(k!==idx)bag.push(k)}
    return {i:bag.splice(Math.floor(Math.random()*bag.length),1)[0],auto:true};
  }
  if(elShuffle){
    elShuffle.addEventListener('click',function(){
      shuffle=!shuffle;bag=[];paintShuffle();
      try{localStorage.setItem('kl-shuffle',shuffle?'1':'0')}catch(e){}
    });
    paintShuffle();
  }
  au.addEventListener('play',function(){playing=!au.paused;ui();kick()});
  au.addEventListener('playing',function(){playing=true;hasPlayed=true;status('');ui();kick()});
  /* external pause (earphones unplugged, incoming call); stale events during a track change are ignored via au.paused */
  au.addEventListener('pause',function(){if(au.paused&&playing&&!au.ended){playing=false;ui();draw()}});
  au.addEventListener('ended',function(){playing=false;ui();var nx=nextTrack();go(nx.i,nx.auto)});
  au.addEventListener('error',function(){if(au.getAttribute('src'))failed()});
  au.addEventListener('loadedmetadata',function(){if(isFinite(au.duration)){dur=au.duration*1000;elDur.textContent=fmt(dur);draw()}});
  function go(i,auto){
    idx=(i+n)%n;if(idx>=3&&!isOpen)setOpen(true);
    au.pause();playing=false;
    markActive();setMeta(idx);load(idx);
    if(auto)play();else{ui();draw()}
  }

  /* kontrol */
  rows.forEach(function(r,i){
    r.addEventListener('click',function(){
      if(i===idx&&au.getAttribute('src')&&!au.error){if(playing)pause();else play();return}
      go(i,true);
    });
  });
  function commit(r){
    if(!dur)return;
    var ms=Math.max(0,Math.min(.999,r))*dur;
    if(!au.getAttribute('src'))load(idx);
    au.currentTime=ms/1000;lastSec=-1;
    elCur.textContent=fmt(ms);draw();
  }
  function ratioOf(e){var b=elWf.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-b.left)/b.width))}
  function showTip(r){tip.textContent=fmt(r*dur);tip.style.left=(r*100)+'%';tip.classList.add('on')}
  elWf.addEventListener('pointerdown',function(e){
    drag=true;dragRatio=ratioOf(e);
    try{elWf.setPointerCapture(e.pointerId)}catch(x){}
    showTip(dragRatio);elCur.textContent=fmt(dragRatio*dur);draw();
  });
  elWf.addEventListener('pointermove',function(e){
    var r=ratioOf(e);
    if(drag){dragRatio=r;showTip(r);elCur.textContent=fmt(r*dur);draw()}
    else if(e.pointerType==='mouse'){hoverRatio=r;showTip(r);draw()}
  });
  elWf.addEventListener('pointerup',function(){
    if(!drag)return;drag=false;commit(dragRatio);
    if(hoverRatio===null)tip.classList.remove('on');
  });
  elWf.addEventListener('pointercancel',function(){drag=false;tip.classList.remove('on');draw()});
  elWf.addEventListener('pointerleave',function(){hoverRatio=null;if(!drag)tip.classList.remove('on');draw()});
  elWf.addEventListener('keydown',function(e){
    var step=e.shiftKey?15000:5000,p=curPos(),m=null;
    if(e.key==='ArrowRight'||e.key==='ArrowUp')m=p+step;
    else if(e.key==='ArrowLeft'||e.key==='ArrowDown')m=p-step;
    else if(e.key==='Home')m=0;else if(e.key==='End')m=dur-1000;
    if(m===null||!dur)return;
    e.preventDefault();commit(m/dur);
  });
  if(window.ResizeObserver)new ResizeObserver(function(){draw()}).observe(elWf);
  else window.addEventListener('resize',draw);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});

  if('mediaSession' in navigator){
    try{
      navigator.mediaSession.setActionHandler('play',play);
      navigator.mediaSession.setActionHandler('pause',pause);
      navigator.mediaSession.setActionHandler('previoustrack',function(){go(idx-1,true)});
      navigator.mediaSession.setActionHandler('nexttrack',function(){go(nextTrack().i,true)});
      navigator.mediaSession.setActionHandler('seekto',function(d){if(dur&&d.seekTime!=null)commit(d.seekTime*1000/dur)});
    }catch(e){}
  }

  /* SoundCloud play counts: the Widget API is used ONLY to read playback_count (it never plays anything). Its iframe sits off screen and is removed after all counts are read. On failure the last numbers stay visible. */
  var statsBusy=false;
  function loadApi(){
    if(window.SC&&SC.Widget)return Promise.resolve();
    return new Promise(function(res,rej){
      var s=document.createElement('script');s.src='https://w.soundcloud.com/player/api.js';
      s.onload=res;s.onerror=function(){s.remove();rej(new Error('api'))};document.head.appendChild(s);
    });
  }
  function refreshPlays(){
    if(statsBusy)return;statsBusy=true;
    loadApi().then(function(){
      var f=document.createElement('iframe'),timer=0,started=false,over=false;
      f.className='kl-stats';f.title='SoundCloud play counts';f.tabIndex=-1;f.setAttribute('aria-hidden','true');
      f.src='https://w.soundcloud.com/player/?url='+encodeURIComponent(rows[0].dataset.url)+'&auto_play=false';
      document.body.appendChild(f);
      var w=SC.Widget(f);
      function finish(){if(over)return;over=true;clearTimeout(timer);f.remove();statsBusy=false}
      function read(i){
        if(over)return;
        if(i>=n){finish();return}
        var moved=false;
        function next(){if(moved||over)return;moved=true;clearTimeout(timer);read(i+1)}
        function get(){
          if(moved||over)return;
          w.getCurrentSound(function(m){
            if(moved||over)return;
            /* make sure the data belongs to this track, not the previous one */
            if(m&&m.playback_count>0&&(!m.permalink_url||slug(m.permalink_url)===slug(rows[i].dataset.url))){counts[i]=m.playback_count;renderCount(i)}
            next();
          });
        }
        timer=setTimeout(next,8000);
        if(i===0)get();else w.load(rows[i].dataset.url,{auto_play:false,callback:get});
      }
      timer=setTimeout(finish,15000);
      w.bind(SC.Widget.Events.READY,function(){if(started)return;started=true;clearTimeout(timer);read(0)});
    }).catch(function(){statsBusy=false});
  }

  /* init: audio metadata is loaded when the section gets close to the screen (600px) */
  rows.forEach(function(_,i){renderCount(i)});
  markActive();setMeta(0);ui();
  var started=false;
  function boot(){
    if(!au.getAttribute('src'))load(idx);
    whenCalm(refreshPlays);
    /* refreshed every 3 minutes while the section is visible */
    setInterval(function(){if(vis&&!document.hidden)whenCalm(refreshPlays)},180000);
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){
      vis=en[0].isIntersecting;
      if(vis){kick();draw()}
      if(vis&&!started){started=true;boot()}
    },{rootMargin:'600px 0px'}).observe(root);
  }else{vis=true;started=true;boot()}
})();
/* ===== Main (GSAP, Lenis, nav, talent, gallery, booking, dll) ===== */
const $ = (s) => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); /* the mobile address bar showing/hiding does not trigger a heavy refresh */

/* smooth scroll (Lenis) synced with GSAP */
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const EASE_IO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); /* easeInOutCubic for anchor jumps */
const scrollTo = (id) => (lenis ? lenis.scrollTo(id, { duration: 1.0, easing: EASE_IO }) : $(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));

/* sticky navbar: transparent at the very top, blurred and slightly darker after scrolling */
const nav = $('.nav');
/* all scroll states go through ScrollTrigger (no scroll listener + getBoundingClientRect every frame) */
ScrollTrigger.create({ start: 40, end: 'max', toggleClass: { targets: nav, className: 'sc' } });
ScrollTrigger.create({ start: 60, end: 'max', toggleClass: { targets: document.documentElement, className: 'hs' } });
const hero = $('.hero');
ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (st) => hero.classList.toggle('off', !st.isActive), onRefresh: (st) => hero.classList.toggle('off', !st.isActive) });

/* footer wordmark: fits the grid width, the C is flush left, the italic K tail is not clipped */
function fitGiant() {
  const g = $('.giant'), t = g.querySelector('.gt');
  const ctx = document.createElement('canvas').getContext('2d');
  const m = (font, ch) => { ctx.font = font; return ctx.measureText(ch); };
  const c = m('400 100px "Plus Jakarta Sans", system-ui, sans-serif', 'C'), k = m('italic 800 100px "Plus Jakarta Sans", system-ui, sans-serif', 'K');
  const L = -c.actualBoundingBoxLeft / 100;                           /* distance from the left edge to the C ink (em) */
  const O = Math.max(0, (k.actualBoundingBoxRight - k.width) / 100);  /* tinta K melewati kotaknya (em) */
  g.style.fontSize = '100px'; t.style.marginLeft = '0'; t.style.paddingRight = '0';
  const A = t.getBoundingClientRect().width / 100;                    /* text width (em) */
  const fs = g.clientWidth / (A + 0.03 + O - L);
  g.style.fontSize = fs + 'px';
  t.style.marginLeft = (-L * fs) + 'px';
  t.style.paddingRight = ((O + 0.03) * fs) + 'px';
}
/* hero: layout is pure CSS, no more JS measuring */
function fitHero() { const wm = $('.wm'); if (wm) wm.style.fontSize = wm.style.bottom = wm.style.letterSpacing = wm.style.marginLeft = wm.style.alignSelf = ''; }
document.fonts.ready.then(() => { fitGiant(); fitHero(); });

/* footer desktop: baris "rights | crafted by" tetap rata kanan di dalam grid; kolom Navigate yang digeser ke kiri
   supaya tepi kirinya lurus dengan tepi kiri teks rights (Find us tetap di tepi kanan). Lebar baris diukur lalu dipakai CSS lewat --end-w. */
(function () {
  const ft = document.querySelector('footer'), end = ft && ft.querySelector('.ft-end');
  if (!end) return;
  let t;
  function measure() {
    ft.style.removeProperty('--end-w');
    if (innerWidth < 768) return;
    const k = end.children; if (!k.length) return;
    const w = k[k.length - 1].getBoundingClientRect().right - k[0].getBoundingClientRect().left;
    /* tablet: hanya dipakai kalau email + kolom kanan masih muat berdampingan (sisa jarak min 24px) */
    const row = ft.querySelector('.ft'), mail = ft.querySelector('.ft-mail');
    if (row && mail && mail.getBoundingClientRect().width + 24 + w > row.clientWidth) return;
    if (w > 0) ft.style.setProperty('--end-w', w.toFixed(1) + 'px');
  }
  document.fonts.ready.then(measure);
  addEventListener('load', measure);
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(measure, 150); });
})();

/* hero WORDMARK: reveals ONCE after the intro and hero are in, then a white shine + glow sweeps across. No loop.
   Three styles (transform/opacity only, compositor path, no per-frame blur):
   rise      letters rise through a mask, tilted then upright (default)
   eq        letters grow from the baseline like equalizer bars, from the center outwards
   assemble  letters float in from every direction and form the word
   Quick preview without code changes: add ?wm=eq or ?wm=assemble to the URL. */
(() => {
  const wm = $('.wm');
  if (!wm || reduce) return;
  const span = wm.firstElementChild, L = [...wm.querySelectorAll('.wl')];
  L.forEach((l) => (l.dataset.c = l.textContent)); /* text for the glow layer */
  const CLR = 'transform,opacity,visibility,willChange,transformOrigin', MASK = 'inset(-30% -5% 0 -5%)';
  const STY = {
    rise: {
      hide: () => { wm.style.clipPath = MASK; gsap.set(L, { yPercent: 125, skewY: 10 }); },
      play: (tl) => tl.to(L, { yPercent: 0, skewY: 0, duration: 0.85, ease: 'expo.out', stagger: 0.04, willChange: 'transform' }),
    },
    eq: {
      hide: () => gsap.set(L, { scaleY: 0, transformOrigin: '50% 100%' }),
      play: (tl) => tl.to(L, { scaleY: 1, duration: 0.7, ease: 'back.out(2.4)', stagger: { each: 0.035, from: 'center' }, willChange: 'transform' }),
    },
    assemble: {
      hide: () => gsap.set(L, { autoAlpha: 0 }),
      play: (tl) => tl.fromTo(L,
        { x: () => gsap.utils.random(-180, 180), y: () => gsap.utils.random(-140, 140), rotation: () => gsap.utils.random(-40, 40), scale: () => gsap.utils.random(1.5, 2.4), autoAlpha: 0 },
        { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.95, ease: 'expo.out', stagger: { each: 0.035, from: 'center' }, willChange: 'transform', immediateRender: false }),
    },
  };
  const S = STY[new URLSearchParams(location.search).get('wm')] || STY.rise;
  let started = false, F = [], G = [];
  const reveal = () => { wm.style.clipPath = ''; gsap.set(L, { clearProps: CLR }); }; /* release the transform so the shine can clip the text */
  S.hide(); /* letters are hidden from the start so they do not flash while the hero fades in */
  setTimeout(() => { if (!started) { started = true; reveal(); } }, 12000); /* jaring pengaman */
  window.__wmIntro = () => {
    if (started) return; started = true;
    if (scrollY > innerHeight * 0.6) return reveal(); /* the hero is already out of view: show it right away */
    const tl = gsap.timeline({ paused: true });
    S.play(tl);
    tl.add(reveal)
      .add(() => {
        gsap.set(span, { '--sp': '100%' });
        const sr = span.getBoundingClientRect(); /* center of each letter (0 to 1) to sync the glow with the shine band */
        F = L.map((l) => { const r = l.getBoundingClientRect(); return (r.left + r.width / 2 - sr.left) / sr.width; }); G = L.map(() => -1);
        span.classList.add('sh');
      })
      .to(span, { '--sp': '0%', duration: 1.3, ease: 'sine.inOut', /* the base color stays, only the white band + glow passes over */
        onUpdate() {
          const c = 2 * this.ratio - 0.5; /* center of the band across the text width */
          L.forEach((l, i) => {
            const x = 1 - Math.min(Math.abs(c - F[i]) / 0.22, 1), g = Math.round(x * x * (3 - 2 * x) * 100) / 100;
            if (g !== G[i]) { G[i] = g; l.style.setProperty('--g', g); }
          });
        } })
      .add(() => { span.classList.remove('sh'); gsap.set(span, { clearProps: '--sp' }); L.forEach((l) => l.style.removeProperty('--g')); });
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]).then(() => tl.play()); /* wait up to 600ms for the font to avoid a jump */
  };
})();
let fitT, lastW = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === lastW && innerWidth < 1280) return; /* phones: the address bar only changes the height, no need to recalculate */
  lastW = innerWidth; clearTimeout(fitT); fitT = setTimeout(() => { fitGiant(); fitHero(); }, 120);
});

/* mobile menu: open/close with one reversible timeline */
const btn = $('.pill-menu'), menu = $('#menu'), label = btn.querySelector('span');
const iconGrid = btn.querySelector('svg').outerHTML;
const iconX = '<svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.4"><path d="M1 1l8 8M9 1l-8 8"/></svg>';
const D = reduce ? 0 : 1;
const tl = gsap.timeline({ paused: true, onReverseComplete: () => gsap.set(menu, { visibility: 'hidden' }) })
  .set(menu, { visibility: 'visible' }, 0)
  .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.3 * D, ease: 'power4.inOut' }, 0)
  .from('.menu-links .l', { y: 24, autoAlpha: 0, duration: 0.35 * D, stagger: 0.025 * D, ease: 'power4.out' }, 0.08 * D)
  .from('.menu-soc a', { autoAlpha: 0, y: 12, duration: 0.22 * D, stagger: 0.02 * D, ease: 'power3.out' }, 0.22 * D);
let open = false;
const isDesk = () => matchMedia('(min-width:1200px)').matches;
const side = $('.side');
let mode = false; /* true = menu samping (desktop), false = panel (mobile/tablet) */
function setMenu(state) {
  if (state) mode = isDesk();
  open = state;
  btn.setAttribute('aria-expanded', open);
  btn.querySelector('svg').outerHTML = open ? iconX : iconGrid;
  label.textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('open', open);
  if (mode) {
    side.inert = !open;
    gsap.to('.side a', { autoAlpha: open ? 1 : 0, x: open ? 0 : 14, duration: reduce ? 0 : 0.2, stagger: open ? 0.025 : 0.012, delay: 0, ease: 'power3.out', overwrite: true });
  } else {
    open ? tl.timeScale(1).play() : tl.timeScale(2.2).reverse(); /* closing is faster than opening */
    menu.inert = !open;
    if (lenis) open ? lenis.stop() : lenis.start();
  }
}
{ const mq = matchMedia('(min-width:1200px)'), f = () => open && setMenu(false); mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f); }
btn.addEventListener('click', () => setMenu(!open));
addEventListener('keydown', (e) => e.key === 'Escape' && open && setMenu(false));

/* anchors: desktop = the side menu STAYS open (closes only via Close / Esc); mobile/tablet = close the panel first, then smooth scroll */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href') === '#') return;
  e.preventDefault();
  const go = () => scrollTo(a.getAttribute('href'));
  if (open && !mode) { setMenu(false); setTimeout(go, 300); } else go();
});

/* smart navbar: gives reading room on scroll down, returns on scroll up, keyboard focus, open menu, or near the top of the page */
if (!reduce) {
  /* hide/show with a class (CSS transition on the compositor, not a per-frame JS tween) + movement threshold: hide after 24px down, show after 12px up, so it does not flicker during momentum/rubber-band on phones */
  let hid = false, lastY = scrollY, acc = 0;
  const setHide = (h) => { if (h !== hid) { hid = h; nav.classList.toggle('nh', h); } };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (st) => {
    const y = st.scroll(), dy = y - lastY; lastY = y;
    if (open || y < 500) { acc = 0; setHide(false); return; }
    if (!dy) return;
    acc = (dy > 0) === (acc > 0) ? acc + dy : dy;
    if (acc > 24) setHide(true); else if (acc < -12) setHide(false);
  } });
  nav.addEventListener('focusin', () => setHide(false));
}

/* ===== INTRO + SCROLL ANIMASI ===== */
if (reduce) document.documentElement.classList.add('intro-off');
if (!reduce) {
  /* initial state of scroll animations, then release anti-flash (in the same task, with no paint in between) */
  gsap.set('.rv', { autoAlpha: 0, y: 36 }); gsap.set('.stg', { autoAlpha: 0, y: 48 });
  document.documentElement.classList.remove('js');
  /* hero entrance "lights up": the photo starts dark and brightens while the camera pulls back,
     then the wordmark, text and menu come in. Only transform and opacity are animated; no flashes and scrolling is never locked. */
  const heroBg = $('.hero-bg');
  const veil = $('.hero-veil'); /* in the HTML, so the photo is dark from the first paint and never blinks */
  /* very slow load: if the CSS failsafe already revealed the photo, do not darken it again */
  if (parseFloat(getComputedStyle(veil).opacity) < 0.9) veil.remove(); else veil.style.animation = 'none';
  const heroTl = gsap.timeline({ paused: true, onComplete: () => veil.remove() })
    .from(heroBg, { scale: 1.2, duration: 2.8, ease: 'power3.out' }, 0)
    .fromTo(veil, { opacity: 0.94 }, { opacity: 0, duration: 2.1, ease: 'power2.inOut' }, 0.1)
    .call(() => window.__wmIntro && window.__wmIntro(), null, 0.55)
    .from('.hero-cta', { autoAlpha: 0, y: 28, duration: 1.1, ease: 'power3.out' }, 1.15)
    .from('.nav', { autoAlpha: 0, y: -20, duration: 0.9, ease: 'power3.out' }, 1.35)
    .fromTo('.hero .scue', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }, 1.6); /* cue: explicit fromTo so it does not clash with its CSS transition */
  /* start once the hero photo is decoded so the reveal never plays over an empty frame (waits 1.2 s at most) */
  const heroImg = heroBg.querySelector('img');
  const heroReady = Promise.race([heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]);

  /* ===== OPENING: strobe slam (sebelum hero). Dibuat dari JS, tanpa skip dan tanpa counter angka. =====
     INTRO_ONCE = true: tampil sekali per sesi tab. Paksa tampil lagi: tambahkan ?intro di URL.
     Ringan: hanya transform + opacity (compositor). Efek merah = salinan teks di belakang (bukan filter),
     kilat putih = warna teks dibalik 3 frame (bukan mix-blend-mode). */
  const INTRO_ONCE = false; /* harus sama dengan ONCE di script <head> index.html */
  let seenIntro = false, heroOn = false;
  try { seenIntro = INTRO_ONCE && sessionStorage.getItem('ctk-intro') && !/[?&]intro/.test(location.search); } catch (e) {}
  const startHero = (fast) => { if (heroOn) return; heroOn = true; if (fast) heroTl.timeScale(1.5); heroTl.play(); }; /* sekali saja: play() di timeline yang sudah selesai akan mengulang dari awal */
  if (seenIntro) { document.documentElement.classList.add('intro-off'); heroReady.then(() => startHero(false)); }
  else {
    try { sessionStorage.setItem('ctk-intro', '1'); } catch (e) {}
    const intro = document.createElement('div');
    intro.id = 'intro'; intro.setAttribute('aria-hidden', 'true');
    const row = (cls) => `<p class="iw${cls}"${cls ? ' aria-hidden="true"' : ''}>` + [...'COLLECTEAK'].map((c, i) => `<span class="il${i > 5 ? ' b' : ''}">${c}</span>`).join('') + '</p>';
    intro.innerHTML = '<i class="ip top"></i><i class="ip bot"></i><i class="iflash"></i><div class="ibox">' + row(' rd') + row('') + '</div>';
    document.body.prepend(intro);
    document.documentElement.classList.add('intro-off'); /* #intro (z 100, panel hitam) sudah menutup layar, cover <head> boleh lepas */
    const box = intro.querySelector('.ibox'), flash = intro.querySelector('.iflash');
    const R = [...intro.querySelectorAll('.iw.rd .il')], L = [...intro.querySelectorAll('.iw:not(.rd) .il')];
    const root = document.documentElement;
    let gone = false, safe = 0, tlI = null;
    const done = () => { if (gone) return; gone = true; clearTimeout(safe); intro.remove(); root.classList.remove('intro-lock'); lenis && lenis.start(); };
    root.classList.add('intro-lock'); lenis && lenis.stop();
    safe = setTimeout(() => { if (gone) return; tlI && tlI.kill(); done(); startHero(false); }, 6000); /* jaring pengaman: intro tidak pernah menahan halaman */
    tlI = gsap.timeline({ paused: true, onComplete: done });
    const hit = (t) => tlI.set(flash, { opacity: 1 }, t).set(box, { color: '#000' }, t).set(flash, { opacity: 0 }, t + 0.05).set(box, { color: '#fff' }, t + 0.05); /* kilat putih 3 frame, huruf ter-invert */

    L.forEach((l, i) => { /* tiap huruf menghantam layar: scale besar, geser merah, layar goyang */
      const t = 0.2 + i * 0.07, pair = [l, R[i]];
      tlI.set(pair, { opacity: 1 }, t)
        .fromTo(pair, { scale: 1.6 }, { scale: 1, duration: 0.28, ease: 'expo.out', immediateRender: false }, t)
        .fromTo(R[i], { x: 12 }, { x: 0, duration: 0.28, ease: 'expo.out', immediateRender: false }, t)
        .fromTo(box, { x: gsap.utils.random(-16, 16), y: gsap.utils.random(-10, 10) }, { x: 0, y: 0, duration: 0.18, ease: 'power3.out', immediateRender: false }, t);
      if (i % 2) hit(t);
    });

    const F = 0.2 + L.length * 0.07 + 0.05; /* strobo final + glitch miring */
    hit(F); hit(F + 0.1); hit(F + 0.2);
    tlI.set(box, { skewX: 16, scale: 1.04 }, F).set(box, { skewX: -10 }, F + 0.1).set(box, { skewX: 0, scale: 1 }, F + 0.2);

    tlI.addLabel('exit', F + 0.35) /* keluar: teks pecah, tirai terbelah atas dan bawah; hero nyala bareng tirai (lebih cepat) supaya tidak ada jeda gelap */
      .to(box, { scale: 1.1, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, 'exit')
      .to('#intro .ip.top', { yPercent: -100, duration: 0.75, ease: 'power4.inOut' }, 'exit+=0.1')
      .to('#intro .ip.bot', { yPercent: 100, duration: 0.75, ease: 'power4.inOut' }, 'exit+=0.1')
      .call(() => startHero(true), null, 'exit');

    Promise.race([
      document.fonts.load('400 100px "Plus Jakarta Sans", system-ui, sans-serif').then(() => document.fonts.load('italic 800 100px "Plus Jakarta Sans", system-ui, sans-serif')).catch(() => {}),
      new Promise((r) => setTimeout(r, 900)),
    ]).then(() => heroReady).then(() => { if (!gone) tlI.play(); });
  }
  gsap.to('.hero-bg', { yPercent: 12, ease: 'none', force3D: true, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }); /* parallax */
  /* depth: the wordmark and hero text move up faster than the background photo (yPercent is separate from the entrance animation, which uses y) */
  const HERO_ST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.wm', { yPercent: -16, ease: 'none', force3D: true, scrollTrigger: HERO_ST });
  gsap.to('.hero-cta', { yPercent: -8, ease: 'none', force3D: true, scrollTrigger: HERO_ST });
  gsap.matchMedia().add('(min-width: 768px)', () => { /* gallery: columns move at different speeds (columns are flattened on phones, so this is skipped) */
    gsap.utils.toArray('.gal .col').forEach((c, i) => { const v = i % 2 ? 44 : 14; gsap.fromTo(c, { y: v }, { y: -v, ease: 'none', force3D: true, scrollTrigger: { trigger: '.gal', start: 'top bottom', end: 'bottom top', scrub: true } }); });
  });
  const REV = { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity,visibility' }; /* clearProps: the GPU layer is released when done */
  ScrollTrigger.batch('.rv', { start: 'top 90%', end: 'max', once: true, onEnter: (b) => gsap.to(b, REV) });
  ScrollTrigger.batch('.stg', { start: 'top 94%', end: 'max', once: true, onEnter: (b) => gsap.to(b, REV) }); /* cards appear one after another */
}

/* ===== CAROUSEL: drag mouse + snap + marker ===== */
function drag(el, onEnd) {
  let down = false, moved = false, sx = 0, lx = 0, sl = 0, v = 0;
  el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; down = true; moved = false; sx = lx = e.clientX; sl = el.scrollLeft; v = 0; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 4) { moved = true; el.classList.add('drag'); }
    if (moved) { el.scrollLeft = sl - dx; v = lx - e.clientX; lx = e.clientX; }
  });
  const up = () => { if (!down) return; down = false; if (moved) { el.classList.remove('drag'); onEnd && onEnd(v); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}

/* ===== ABOUT: word colors brighten with scroll (dim -> bright). Without JS / with reduced motion = final colors right away ===== */
(() => {
  const root = $('#about'); if (!root) return;
  const split = (el) => { /* wrap each word in <span class="cw">, keeping <em> */
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) f.append(t);
          else { const w = document.createElement('span'); w.className = 'cw'; w.textContent = t; f.append(w); }
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && !n.matches('b')) split(n);
    });
  };
  root.querySelectorAll('.abt-h, .abt-p').forEach(split);
  /* about is centered, no right alignment: keep the inline width / justify-self cleared */
  const body = root.querySelector('.abt-body');
  const fit = () => { body.style.width = ''; body.style.justifySelf = ''; };
  fit(); document.fonts.ready.then(fit);
  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(fit, 80); }).observe(root.querySelector('.abt-in'));
  if (reduce) return;
  const DIM = '#3a3f4a';
  const mm = gsap.matchMedia();
  const lit = (words, dim = DIM) => { /* final colors come from CSS, so each word's level (grey / white) stays in the stylesheet */
    const to = words.map((w) => getComputedStyle(w).color);
    gsap.fromTo(words, { color: dim }, { color: (i) => to[i], ease: 'none', stagger: 0.12, duration: 0.3,
      scrollTrigger: { trigger: '.abt-in', start: 'top 80%', end: 'bottom 52%', scrub: 0.6 } });
  };
  mm.add('(min-width:768px)', () => { lit([...root.querySelectorAll('.abt-h .cw, .abt-p .cw')]); });
  mm.add('(max-width:767px)', () => { lit([...root.querySelectorAll('.abt-p .cw')], '#7b8190'); }); /* mobile: the identity headline is static (always readable), only the paragraph lights up; the starting dim is raised for enough contrast */
})();
drag($('.tal'));
const tal = $('.tal'), tbar = $('.tprog i');
/* progress bar: sizes are measured only on resize; while scrolling only a transform changes (no layout work), at most once per frame */
let tmax = 1, tshare = 1, tframe = 0;
const tmeasure = () => {
  const sw = tal.scrollWidth, cw = tal.clientWidth;
  tmax = Math.max(1, sw - cw); tshare = Math.min(1, cw / sw);
  tbar.style.width = tshare * 100 + '%'; tprog();
};
const tprog = () => {
  const r = Math.min(1, Math.max(0, tal.scrollLeft / tmax));
  tbar.style.transform = `translateX(${(r * (1 - tshare)) / tshare * 100}%)`;
};
tal.addEventListener('scroll', () => { if (!tframe) tframe = requestAnimationFrame(() => { tframe = 0; tprog(); }); }, { passive: true });
addEventListener('resize', tmeasure); tmeasure();

/* SoundCloud / Press Kit without a link (href="#"): the button still looks active, clicking does nothing */
document.querySelectorAll('.tsc, .tpk-btn, .soc a[href="#"], a[data-presskit][href="#"]').forEach((a) => {
  if (a.getAttribute('href') !== '#') return; /* no link yet: the button still looks active, but clicking does nothing */
  a.removeAttribute('target'); a.setAttribute('aria-label', a.getAttribute('aria-label').replace(/ \(opens.*\)/, ''));
  a.addEventListener('click', (e) => e.preventDefault());
});
/* "Coming soon" popup: Press kit buttons marked data-soon (no link yet) open it; close with the Close button, a click on the blurred area, or Esc */
{
  const pop = $('#soon'), pt = $('#soonT'), pp = $('#soonP'), px = pop.querySelector('.soon-x');
  let from = null;
  const setSoon = (on, who) => {
    if (on) { pt.textContent = 'Coming soon'; pp.textContent = (who ? who + '\u2019s SoundCloud' : 'SoundCloud') + ' is on its way. Stay tuned.'; }
    pop.classList.toggle('on', on); pop.inert = !on; pop.setAttribute('aria-hidden', !on);
    if (lenis && !open) on ? lenis.stop() : lenis.start();
    if (on) { from = document.activeElement; px.focus({ preventScroll: true }); } else if (from) { from.focus({ preventScroll: true }); from = null; }
  };
  document.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setSoon(true, a.dataset.soon); }));
  px.addEventListener('click', () => setSoon(false));
  pop.addEventListener('click', (e) => { if (e.target === pop) setSoon(false); });
  addEventListener('keydown', (e) => { if (pop.classList.contains('on')) { if (e.key === 'Escape') { e.stopPropagation(); setSoon(false); } else if (e.key === 'Tab') { e.preventDefault(); px.focus(); } } }, true);
}
/* video loop: AUTOPLAY (muted + loop), paused only while off screen (saves battery). If the browser holds autoplay (e.g. iOS Low Power Mode), retry on the first touch */
{
  const tv = $('.tloop');
  if (tv) {
    tv.muted = true; tv.defaultMuted = true; tv.setAttribute('muted', ''); tv.setAttribute('playsinline', ''); /* Safari: must be muted to be allowed to autoplay */
    let vis = false;
    const sync = () => { vis ? tv.play().catch(() => {}) : tv.pause(); };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(tv);
    ['loadeddata', 'canplay'].forEach((ev) => tv.addEventListener(ev, sync));
    document.addEventListener('visibilitychange', sync);
    addEventListener('pointerdown', sync, { once: true, passive: true });
  }
}

/* ===== LATEST VIDEOS: click a thumbnail to play in place (youtube-nocookie); if the iframe is blocked, open YouTube in a new tab ===== */
/* custom cursor vs iframe: pointer events inside a cross-origin iframe never reach this page, so the "Play" bubble used to freeze at its last position.
   While a video plays: the bubble is hidden when the pointer enters the iframe (it comes back on the next pointermove outside), and the playing card loses data-cur so no bubble shows over its title. */
const hideCur = () => { const c = document.querySelector('.cur'); if (c) c.classList.remove('on', 'big'); };
const stopVideos = () => document.querySelectorAll('.vthumb iframe').forEach((x) => { const v = x.closest('.vid'); x.parentElement.classList.remove('on'); x.remove(); if (v) v.dataset.cur = 'Play'; });
document.querySelectorAll('.vid').forEach((a) => a.addEventListener('click', (e) => {
  if (location.protocol === 'file:') return; /* opened from a local file: YouTube rejects embeds without a referrer (error 153), so let the link open YouTube in a new tab */
  e.preventDefault();
  stopVideos(); /* only one active video at a time */
  const t = a.querySelector('.vthumb'), f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1&rel=0&playsinline=1`;
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; f.title = a.getAttribute('aria-label');
  f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;z-index:3';
  t.append(f); t.classList.add('on');
  a.removeAttribute('data-cur'); hideCur(); /* pointer is already over the new iframe */
  f.addEventListener('mouseenter', hideCur); f.addEventListener('pointerenter', hideCur);
}));
document.addEventListener('securitypolicyviolation', (e) => {
  const f = /frame|child/.test(e.violatedDirective) && document.querySelector('.vthumb iframe');
  if (f) { const v = f.closest('.vid'), id = v.dataset.id; f.parentElement.classList.remove('on'); f.remove(); v.dataset.cur = 'Play'; window.open('https://youtu.be/' + id, '_blank', 'noopener'); }
});

/* ===== ABOUT count-up, event status, booking form, mobile Book button, cursor ===== */
const stm = $('#statement');
if (stm && !reduce) { /* words start dim and light up one by one with scroll */
  const ws = stm.querySelectorAll('.w'); gsap.set(ws, { opacity: 0.16 });
  gsap.to(ws, { opacity: 1, ease: 'none', stagger: 0.12, duration: 0.3, scrollTrigger: { trigger: stm, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 } });
}
document.querySelectorAll('[data-count]').forEach((el) => {
  const n = +el.dataset.count, s = el.dataset.suffix || '', o = { v: 0 };
  if (reduce) return;
  el.textContent = '0' + s;
  ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: n, duration: 1.6, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v) + s) }) });
});

const WA = '6281932440500'; /* WhatsApp number as 628xxxxxxxxxx; empty = the Book us button opens email */
const bk = $('#bookbtn');
if (WA && bk) {
  const msg = "Hi Collecteak, I'd like to book you for an event.\n\nDate:\nVenue:\nVibe:";
  bk.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`; bk.target = '_blank'; bk.rel = 'noopener noreferrer';
  bk.setAttribute('aria-label', 'Book us on WhatsApp (opens in a new tab)');
}
/* footer WhatsApp button: same number, simple greeting */
const fwa = $('#ftwa');
if (WA && fwa) fwa.href = `https://wa.me/${WA}?text=${encodeURIComponent("Hi Collecteak!")}`;

/* mobile: the navbar Contact button appears after the hero and disappears at the booking form */
ScrollTrigger.create({ start: () => innerHeight * 0.8, endTrigger: '#book', end: 'top 85%', invalidateOnRefresh: true, toggleClass: { targets: nav, className: 'ct' } });
document.fonts.ready.then(() => ScrollTrigger.refresh());

if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
  const cur = $('.cur'), lab = cur.firstElementChild;
  const cx = gsap.quickTo(cur, 'x', { duration: 0.2, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.2, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    cur.classList.add('on'); cx(e.clientX); cy(e.clientY);
    const t = e.target.closest && e.target.closest('[data-cur]');
    cur.classList.toggle('big', !!t); if (t) lab.textContent = t.dataset.cur;
  }, { passive: true });
  document.addEventListener('mouseleave', () => cur.classList.remove('on'));
}

/* performer photos: load and decode them before the section scrolls into view, so no card shows its dark background while swiping */
if ('IntersectionObserver' in window) {
  const warm = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    warm.disconnect();
    document.querySelectorAll('.tal .tcard>img').forEach((img) => { img.loading = 'eager'; img.decoding = 'auto'; if (img.decode) img.decode().catch(() => {}); });
  }, { rootMargin: '900px 0px' });
  warm.observe($('.tal'));
}

/* performers on touch screens: the column closest to the center of the carousel is the active one (color, name, social icons, press kit).
   Only one column can be active at a time (one card on phones, two stacked cards on tablets). Tapping another card activates it instead. */
if (matchMedia('(hover:none)').matches) {
  const box = $('.tal'), tws = [...box.querySelectorAll('.tw:not(.tw-cta)')], all = [...box.querySelectorAll('.tw')];
  let cols = [], current = null, frame = 0, seen = false;
  const measure = () => { /* column centers in scroll coordinates; offsetLeft ignores the reveal transform */
    const map = new Map();
    all.forEach((w) => {
      const x = w.offsetLeft - all[0].offsetLeft + w.offsetWidth / 2 + parseFloat(getComputedStyle(box).paddingLeft);
      if (!map.has(x)) map.set(x, []);
      if (tws.includes(w)) map.get(x).push(w);
    });
    cols = [...map].map(([x, items]) => ({ x, items }));
  };
  const pick = () => {
    frame = 0; if (!seen || !cols.length) return;
    const mid = box.scrollLeft + box.clientWidth / 2;
    let best = cols[0];
    cols.forEach((c) => { if (Math.abs(c.x - mid) < Math.abs(best.x - mid)) best = c; });
    /* hysteresis: switch only when the new column is clearly closer, so the state does not flicker at the halfway point */
    if (current && best !== current && Math.abs(current.x - mid) - Math.abs(best.x - mid) < 24) best = current;
    if (best === current) return;
    current = best;
    tws.forEach((w) => { w.classList.toggle('on', best.items.includes(w)); w.classList.remove('tap'); });
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(pick); };
  const reset = () => { measure(); current = null; queue(); };
  box.addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', reset);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) reset(); else { current = null; tws.forEach((w) => w.classList.remove('on', 'tap')); }
  }).observe(box);
  tws.forEach((w) => w.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    if (w.classList.contains('on')) return; /* already active */
    tws.forEach((x) => x.classList.remove('on', 'tap'));
    w.classList.add('tap');
  }));
}

/* Wordmark footer: partikel melayang, membentuk COLLECTEAK, bertahan, pecah, loop (10 detik). */
(() => {
  const root = document.querySelector('.giant');
  if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gt = root.querySelector('.gt'), cv = root.querySelector('.gc');
  let PAD = 220; const CYCLE = 8, ss = (a, b, x) => { x = Math.min(Math.max((x - a) / (b - a), 0), 1); return x * x * (3 - 2 * x); };
  let visible = false, started = false, onVis = null;

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; onVis && onVis(); }, { rootMargin: '400px' }).observe(root);
  /* load + init start early (2400px away) and only while the page is calm: the script parse, WebGL context, shader compile and particle sampling used to run in one scroll frame when the footer got within 400px, which on phones is right when the FAQ comes into view. Until then the plain text wordmark is shown. */
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting || started) return;
    started = true; io.disconnect();
    whenCalm(() => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
      s.integrity = 'sha384-RRHfJ6w1mTlKUBMYT/hvnRiOzEB/vyRV3DrQOseb6oYfvaZSfdd0byS4bHps0k2R';
      s.crossOrigin = 'anonymous';
      s.onload = () => whenCalm(init);
      document.head.appendChild(s);
    });
  }, { rootMargin: '2400px' }).observe(root);

  const VS = `
    attribute vec3 aT; attribute vec4 aR;
    uniform float uT, uPR, uH, uSolid, uK; uniform vec2 uM, uS;
    varying float vA;
    float eo(float x){ return x >= 1. ? 1. : 1. - pow(2., -10. * x); }
    void main(){
      float w = 6.2831853 / 8.;
      vec2 cloud = position.xy + vec2(sin(uT*w*2. + aR.y*6.28), cos(uT*w*3. + aR.z*6.28)) * 26.;
      float k = clamp((uT - 2. - aR.x*.6) / 1.2, 0., 1.);
      float d = clamp((uT - 6.4 - (1.-aR.x)*.25) / 1.4, 0., 1.);
      float ek = eo(k), ed = eo(d);
      vec2 p = mix(mix(cloud, aT.xy, ek), cloud, ed);
      p += (aR.zw - .5) * 2. * 160. * uK * sin(3.14159 * d);
      vec2 dv = p - uM;
      p += normalize(dv + .0001) * (1. - smoothstep(0., 120., length(dv))) * 36. * ek * (1. - ed) * (1. - uSolid);
      vA = mix(.3, 1., ek * (1. - ed)) * smoothstep(uH, uH - 160. * uK, p.y) * (1. - uSolid);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.);
      gl_PointSize = 2.4 * uPR;
    }`;
  const FS = `
    varying float vA;
    void main(){
      float d = length(gl_PointCoord - .5); if (d > .5) discard;
      gl_FragColor = vec4(1., 1., 1., vA * smoothstep(.5, .25, d));
    }`;

  const tick = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 300 }) : setTimeout(r, 16)));

  async function init() {
    try {
      await Promise.all([document.fonts.load('400 100px "Plus Jakarta Sans", system-ui, sans-serif'), document.fonts.load('italic 800 100px "Plus Jakarta Sans", system-ui, sans-serif')]);
    } catch (e) {}
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' }); renderer.setClearColor(0x000000, 0); } catch (e) { return; }
    const scene = new THREE.Scene(), u = {
      uT: { value: 0 }, uSolid: { value: 0 }, uK: { value: 1 }, uPR: { value: 1 }, uH: { value: 1 }, uM: { value: new THREE.Vector2(-9999, -9999) }, uS: { value: new THREE.Vector2(1, 1) },
    };
    let points = null, cam = null, lost = false;

    function sample(w, h, N) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      const rr = root.getBoundingClientRect(), fs = parseFloat(getComputedStyle(gt).fontSize);
      const rg = document.createRange(); rg.selectNodeContents(gt.firstChild);
      const a = rg.getBoundingClientRect(), b = gt.querySelector('b').getBoundingClientRect();
      const base = gt.querySelector('.bl').getBoundingClientRect().bottom - rr.top;
      x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
      const LS = -0.03 * fs, hasLS = 'letterSpacing' in x;
      if (hasLS) x.letterSpacing = LS + 'px';
      const put = (t, px) => { if (hasLS) return x.fillText(t, px, base); for (const ch of t) { x.fillText(ch, px, base); px += x.measureText(ch).width + LS; } }; /* Safari: no canvas letterSpacing */
      x.font = `400 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; put('COLLEC', a.left - rr.left);
      x.font = `italic 800 ${fs}px "Plus Jakarta Sans", system-ui, sans-serif`; put('TEAK', b.left - rr.left);
      const d = x.getImageData(0, 0, w, h).data, pts = [];
      for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (d[(j * w + i) * 4 + 3] > 128) pts.push(i, j);
      const n = pts.length / 2, out = [];
      for (let i = 0; i < N; i++) { const k = (Math.random() * n | 0) * 2; out.push(pts[k] + Math.random() * 2, pts[k + 1] + Math.random() * 2); }
      return out;
    }

    function build() {
      if (window.fitGiant) fitGiant();
      PAD = innerWidth < 768 ? 130 : (-parseFloat(getComputedStyle(cv).top) || 220); /* desktop: ikut tinggi area partikel dari CSS (--gp-d) */
      const w = Math.round(root.clientWidth), h = Math.round(root.clientHeight);
      if (!w || !h) return;
      const pr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
      renderer.setPixelRatio(pr); renderer.setSize(w, h + PAD, false);
      u.uPR.value = pr; u.uK.value = innerWidth < 768 ? 1 : PAD / 220; u.uH.value = h + PAD; u.uS.value.set(w, h);
      cam = new THREE.OrthographicCamera(0, w, h + PAD, 0, -1, 1);
      const N = innerWidth < 768 ? 6000 : 14000, pts = sample(w, h, N);
      const pos = new Float32Array(N * 3), tg = new Float32Array(N * 3), rn = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) {
        pos[i * 3] = Math.random() * w; pos[i * 3 + 1] = Math.random() * (h + PAD);
        tg[i * 3] = pts[i * 2]; tg[i * 3 + 1] = h - pts[i * 2 + 1];
        rn.set([pts[i * 2] / w, Math.random(), Math.random(), Math.random()], i * 4);
      }
      if (points) { points.geometry.dispose(); points.material.dispose(); scene.remove(points); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aT', new THREE.BufferAttribute(tg, 3));
      g.setAttribute('aR', new THREE.BufferAttribute(rn, 4));
      points = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false }));
      points.frustumCulled = false; scene.add(points);
    }
    await tick(); /* context created: let the browser paint a frame before the heavy part */
    build();
    await tick();
    try { renderer.compile(scene, cam); } catch (e) {} /* compile the shader now (while calm), not on the first visible frame */

    /* the GPU/OS can drop the WebGL context (low memory, old background tab): without a handler the canvas turns into a dark box */
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; cv.style.visibility = 'hidden'; gt.style.opacity = 1; }, false);
    cv.addEventListener('webglcontextrestored', () => { lost = false; renderer.setClearColor(0x000000, 0); build(); cv.style.visibility = ''; render(); }, false);

    let rz, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && innerWidth < 1280) return; lw = innerWidth; clearTimeout(rz); rz = setTimeout(build, 250); });
    addEventListener('mousemove', (e) => {
      const r = root.getBoundingClientRect();
      u.uM.value.set(e.clientX - r.left, r.height - (e.clientY - r.top));
    }, { passive: true });

    /* start in the hold phase (4.5 s) so the solid text already on screen does not jump */
    const t0 = performance.now() - 5400;
    let ticking = false;
    const render = () => {
      if (document.hidden || !points || lost || !cam) return;
      const t = ((performance.now() - t0) / 1000) % CYCLE;
      u.uT.value = t;
      /* merge: particles -> plain solid white text (no glitch, shine, or noise) */
      /* particles are about 97% landed at t=2.6-3.2 s: the solid text fades in during that window and the particles fade out (no dots left) */
      const solid = ss(3.1, 3.8, t) * (1 - ss(6.4, 6.7, t));
      gt.style.opacity = solid;
      u.uSolid.value = solid;
      renderer.render(scene, cam);
    };
    /* the loop only runs while the footer is visible (before, rAF kept running off screen) */
    onVis = () => { if (visible && !ticking) { render(); gsap.ticker.add(render); ticking = true; } else if (!visible && ticking) { gsap.ticker.remove(render); ticking = false; if (!lost) renderer.clear(); } };
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !lost) render(); });
    onVis();
  }
})();

/* YouTube thumbnails: if maxresdefault is missing, use hqdefault; if that fails too, hide it. Replaces the inline onerror attribute (CSP script-src without 'unsafe-inline') */
document.addEventListener('error', (e) => {
  const t = e.target;
  if (!t || t.tagName !== 'IMG' || !t.closest('.vthumb')) return;
  if (t.dataset.f) t.style.display = 'none';
  else { t.dataset.f = 1; t.src = t.src.replace('maxresdefault', 'hqdefault'); }
}, true);

/* FAQ: buka/tutup halus (tinggi + fade). Tanpa GSAP atau dengan reduced motion: langsung buka/tutup */
document.querySelectorAll('.faq-i').forEach((d) => {
  const head = d.querySelector('summary'), body = d.querySelector('.faq-a'), text = body.firstElementChild;
  const refresh = () => window.ScrollTrigger && ScrollTrigger.refresh(true); /* true = tunggu scroll berhenti, biar gak nyendat */
  head.addEventListener('click', (e) => {
    e.preventDefault();
    const open = !d.classList.contains('is-open');
    d.classList.toggle('is-open', open);
    if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) { d.open = open; refresh(); return; }
    gsap.killTweensOf([body, text]);
    if (open) {
      if (!d.open) { d.open = true; gsap.set(body, { height: 0 }); gsap.set(text, { autoAlpha: 0, y: 16 }); }
      gsap.to(body, { height: 'auto', duration: 0.65, ease: 'power3.inOut', onComplete: () => { gsap.set(body, { clearProps: 'height' }); refresh(); } });
      gsap.to(text, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, ease: 'power3.out' });
    } else {
      gsap.to(text, { autoAlpha: 0, y: 8, duration: 0.25, ease: 'power1.in' });
      gsap.to(body, { height: 0, duration: 0.55, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set([body, text], { clearProps: 'all' }); refresh(); } });
    }
  });
});

/* FAQ: 3 pertanyaan dulu, sisanya lewat tombol. Tanpa JS semua tetap tampil */
(() => {
  const list = document.querySelector('.faq'), more = document.querySelector('.faq-more'), wrap = document.querySelector('#faq .faq-toggle'); /* di-scope ke #faq: tombol Venues juga memakai class .faq-toggle untuk style */
  if (!list || !more || !wrap) return;
  const btn = wrap.querySelector('button'), label = btn.querySelector('.bt'), rows = more.querySelectorAll('.faq-i');
  const still = !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const refresh = () => window.ScrollTrigger && ScrollTrigger.refresh(true);
  const name = (text) => { /* huruf dipecah supaya efek hover sama dengan tombol lain */
    btn.setAttribute('aria-label', text);
    label.replaceChildren(...[...text].map((ch, i) => {
      const s = document.createElement('span');
      s.className = 'c'; s.style.setProperty('--i', i); s.dataset.c = ch; s.textContent = ch;
      return s;
    }));
  };
  let open = false;
  name('More questions'); wrap.hidden = false; more.style.display = 'none';
  btn.addEventListener('click', () => {
    open = !open;
    btn.setAttribute('aria-expanded', open);
    name(open ? 'Show less' : 'More questions');
    if (still) { list.classList.toggle('more-open', open); more.style.display = open ? '' : 'none'; refresh(); return; }
    gsap.killTweensOf([more, ...rows]);
    if (open) {
      list.classList.add('more-open');
      if (more.style.display === 'none') { more.style.display = ''; gsap.set(more, { height: 0 }); gsap.set(rows, { autoAlpha: 0, y: 18 }); }
      gsap.to(more, { height: 'auto', duration: 0.7, ease: 'power3.inOut', onComplete: () => { gsap.set(more, { clearProps: 'height' }); refresh(); } });
      gsap.to(rows, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, delay: 0.15, ease: 'power3.out' });
    } else {
      gsap.to(rows, { autoAlpha: 0, y: 8, duration: 0.25, ease: 'power1.in' });
      gsap.to(more, { height: 0, duration: 0.6, ease: 'power3.inOut', onComplete: () => { more.style.display = 'none'; list.classList.remove('more-open'); gsap.set(more, { clearProps: 'height' }); refresh(); } });
    }
  });
  refresh();
})();

/* ?perf: on-screen log of slow frames and layout shifts, for finding scroll stutter on a real phone.
   Open the site with ?perf (e.g. https://your-site/?perf), scroll, then screenshot the green box.
   Chrome Android shows the script that blocked the frame; Safari only shows frame gaps. Does nothing without ?perf. */
(function () {
  if (!/[?&]perf/.test(location.search)) return;
  var box = document.createElement('pre'), lines = [], last = performance.now();
  box.style.cssText = 'position:fixed;left:6px;right:6px;top:6px;z-index:99999;margin:0;padding:6px 8px;max-height:40vh;overflow:hidden;background:rgba(0,0,0,.85);color:#7CFC00;font:10px/1.4 monospace;white-space:pre-wrap;border-radius:8px;pointer-events:none';
  document.body.appendChild(box);
  function add(t) { lines.push(t); if (lines.length > 16) lines.shift(); box.textContent = lines.join('\n'); }
  function nm(n) { return n ? ' ' + n.nodeName + '.' + String(n.className && n.className.baseVal !== undefined ? '' : n.className).slice(0, 24) : ''; }
  add('perf log on. scroll now. y = scroll position');
  try {
    new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) {
        if (e.duration < 60) return;
        var s = e.scripts && e.scripts[0];
        add(Math.round(e.startTime) + 'ms frame +' + Math.round(e.duration) + 'ms y=' + Math.round(scrollY) + (s ? ' ' + (s.sourceFunctionName || s.invoker || '') + ' ' + (s.sourceURL || '').split('/').pop() + ':' + s.sourceCharPosition : ''));
      });
    }).observe({ type: 'long-animation-frame', buffered: true });
  } catch (e) {
    (function f(t) { if (t - last > 50) add(Math.round(t) + 'ms gap ' + Math.round(t - last) + 'ms y=' + Math.round(scrollY)); last = t; requestAnimationFrame(f); })(last);
  }
  try {
    new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) { if (e.value >= 0.002) add('shift ' + e.value.toFixed(3) + ' y=' + Math.round(scrollY) + nm(e.sources && e.sources[0] && e.sources[0].node)); });
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
})();
