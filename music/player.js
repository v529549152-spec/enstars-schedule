(() => {
'use strict';
const tracks = [
  {
    "artist": "大須賀純",
    "title": "夢見るアーキテクチャ",
    "src": "music/2b02020876aff6ab.mp3"
  },
  {
    "artist": "Valkyrie",
    "title": "Eternal Weaving",
    "src": "music/3c57bc9611a96b63.mp3"
  },
  {
    "artist": "Valkyrie",
    "title": "凱旋歌",
    "src": "music/7b69696f27d6bd9a.mp3"
  },
  {
    "artist": "Valkyrie",
    "title": "幸福論",
    "src": "music/3b7c79b940e20e20.mp3"
  },
  {
    "artist": "Valkyrie",
    "title": "迷宮電子回廊",
    "src": "music/9c2c9b0faa681fb2.mp3"
  },
  {
    "artist": "大須賀純",
    "title": "琥珀ト瑠璃ノ輪舞曲",
    "src": "music/6f63a3e557c2688c.mp3"
  },
  {
    "artist": "高橋広樹",
    "title": "Amor Vincit Omnia",
    "src": "music/7532fa55ae25e7c3.mp3"
  },
  {
    "artist": "高橋広樹",
    "title": "Cloth Waltz",
    "src": "music/de7c101f746644d3.mp3"
  }
];
if (!tracks.length || document.querySelector('es-music')) return;
const host = document.createElement('es-music');
const ui = host.attachShadow({mode:'open'});
ui.innerHTML = `<style>
:host{font:14px/1.5 "PingFang SC","Microsoft YaHei",sans-serif;color:#342923;--wine:#812942;--paper:#fffaf4;--soft:#f4e8df;--muted:#735d55;--line:#ebdacc}
*{box-sizing:border-box}
button,input{font:inherit;color:inherit;accent-color:var(--wine);cursor:pointer}button{background:transparent;border:0;padding:0;display:inline-flex;align-items:center;justify-content:center;gap:5px;border-radius:50%;min-width:36px;min-height:36px;flex:none}
button:hover{background:var(--soft)}button:focus-visible,input:focus-visible{outline:2px solid #167568;outline-offset:2px}button:disabled{opacity:.45;cursor:default}
svg{width:19px;height:19px;fill:currentColor;display:block;flex:none}
.dock{position:fixed;bottom:max(17px,env(safe-area-inset-bottom));right:max(17px,env(safe-area-inset-right));display:flex;align-items:center;border-radius:28px;background:var(--paper);color:var(--wine);box-shadow:0 5px 23px #44212426,0 0 0 1px #a8695236;z-index:1000;padding:5px}
#open{border-radius:22px;padding:0 9px;font-weight:600;font-size:13px;gap:6px}#open svg{width:16px}
.disc{position:relative;isolation:isolate;background:#441d2d;color:#fff5dd;width:38px;height:38px;box-shadow:inset 0 0 0 1px #4f2533}
.disc:before{position:absolute;inset:0;content:"";z-index:-1;border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 2px,#f4d7aa2e 2px 3px),conic-gradient(#431b29,#8f5761 14%,#461928 27% 50%,#885361 65%,#471624 81%);animation:spin 7s linear infinite paused}
.disc:after{content:"";position:absolute;inset:20%;z-index:-1;background:#8b2844;border:1px solid #edc597;border-radius:50%}
.disc svg{width:16px}.playing .disc:before{animation-play-state:running}
@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.disc:before{animation:none}}
dialog{color:inherit;font:inherit;background:var(--paper);width:min(378px,calc(100vw - 24px));max-width:none;padding:0;margin:auto;border:1px solid #f9ddcb;border-radius:22px;box-shadow:0 16px 72px #2d16263d;max-height:min(90vh,680px);max-height:min(90dvh,680px);overflow:auto;overscroll-behavior:contain}
dialog::backdrop{background:#28142361}
.panel{padding:16px 20px 19px;background:radial-gradient(ellipse 110% 46% at 100% 0%,#f7e7d4,transparent)}
header,.row,.levels,.transport,footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{color:var(--wine)}header strong{font-size:16px}header small{color:#926638;font:11px Georgia,serif;letter-spacing:2.5px;margin-left:9px}
header button{margin-right:-7px}.row{justify-content:flex-start;margin:12px 0 16px;gap:13px}
.row .disc{display:block;flex:none;width:54px;height:54px}
h2{font-size:17px;line-height:1.45;font-weight:650;margin:0;overflow-wrap:anywhere}
#status{display:block;color:var(--muted);font-size:12px;margin-top:4px}
input[type=range]{padding:0;margin:0;display:block;min-width:0;width:100%;height:24px}
time,#volumeText,#count{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.transport{justify-content:center;gap:23px;margin:6px 0 13px;color:var(--wine)}.transport button{width:43px;height:43px}.transport svg{width:23px;height:23px}
#toggle{color:white;background:var(--wine);height:49px;width:49px}#toggle:hover{background:#661d36}
#mute{margin-left:-6px;color:var(--wine)}#volumeText{min-width:36px;text-align:right}
footer{font-size:13px;border-top:1px solid var(--line);margin-top:11px;padding-top:11px}
footer label{display:flex;gap:6px;align-items:center;cursor:pointer;min-height:36px}input[type=checkbox]{width:16px;height:16px;margin:0}
#mode{padding:1px 9px;border-radius:9px;color:var(--wine);background:var(--soft);min-height:33px}#mode svg{width:16px}
h3{font-size:14px;margin:15px 0 6px;display:flex;justify-content:space-between;align-items:baseline}
#tracks{overflow:auto;max-height:min(28vh,206px);overscroll-behavior:contain}#tracks button{width:100%;padding:10px 8px;justify-content:flex-start;text-align:left;gap:10px;border-radius:10px;overflow-wrap:anywhere}
#tracks span{min-width:21px;font-size:12px;color:#8a7870;text-align:center;flex:none;font-variant-numeric:tabular-nums}
#tracks [aria-current=true]{background:#f4e2e3;color:var(--wine);font-weight:600}
@media(max-width:500px){.dock{right:10px;bottom:max(11px,env(safe-area-inset-bottom));padding:4px}#open{padding:0 6px;font-size:12px}#open svg{display:none}.panel{padding:13px 16px}}
</style>
<div class="dock" role="group" aria-label="背景音乐">
 <button class="disc" id="quick" aria-label="播放"></button>
 <button id="open" aria-label="打开音乐播放器" aria-haspopup="dialog"><span id="caption">音乐</span><span data-icon="list"></span></button>
</div>
<dialog aria-labelledby="heading">
 <div class="panel">
 <header><strong id="heading">背景音乐<small>PLAYLIST</small></strong><button id="close" aria-label="关闭播放器" data-icon="close"></button></header>
 <div class="row"><span class="disc" aria-hidden="true"></span><div><h2 id="song"></h2><span role="status" id="status"></span></div></div>
 <div class="levels"><time id="elapsed">0:00</time><input type="range" aria-label="播放进度" id="seek" min="0" max="0" value="0" step="0.1" disabled><time id="length">0:00</time></div>
 <div class="transport">
  <button id="prev" aria-label="上一首" data-icon="prev"></button><button id="toggle" aria-label="播放"></button><button id="next" aria-label="下一首" data-icon="next"></button>
 </div>
 <div class="levels"><button id="mute" aria-label="静音"></button><input aria-label="音量" type="range" id="volume" min="0" max="100" value="30"><span id="volumeText"></span></div>
 <footer><label><input id="auto" type="checkbox">打开网页自动播放</label><button id="mode"></button></footer>
 <h3>播放列表<span id="count"></span></h3><div id="tracks"></div>
 </div>
</dialog>`;
document.body.append(host);
host.style.cssText='display:block;height:calc(65px + env(safe-area-inset-bottom, 0px))';
const get = id => ui.getElementById(id);
const panel = ui.querySelector('dialog');
const paths = {
 play:'M6 3v18l15-9z', pause:'M5 4h5v16H5zM14 4h5v16h-5z',
 prev:'M4 4h3v16H4zM20 4 8 12l12 8z',next:'M17 4h3v16h-3zM4 4l12 8-12 8z',
 list:'M2 5h13v2H2zm0 5h13v2H2zm0 5h8v2H2zm15-7h5v3h-3v6a3.5 3.5 0 1 1-2-3.2z',
 close:'M5 6.5 6.5 5l5.5 5.5L17.5 5 19 6.5 13.5 12l5.5 5.5-1.5 1.5-5.5-5.5L6.5 19 5 17.5l5.5-5.5z',
 volume:'M2 9h4l6-5v16l-6-5H2zM14 8a5 5 0 0 1 0 8v-2.5a3 3 0 0 0 0-3zM16 3a10 10 0 0 1 0 18v-2a8 8 0 0 0 0-14z',
 silent:'M2 9h4l6-5v16l-6-5H2zM14 9l1.5-1.5L18 10l2.5-2.5L22 9l-2.5 2.5L22 14l-1.5 1.5-2.5-2.5-2.5 2.5L14 14l2.5-2.5z',
 note:'M10 5l11-2v13a3.5 3.5 0 1 1-2-3.2V7l-7 1.3V18a3.5 3.5 0 1 1-2-3.2z'
};
const icon = id => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>';
function button(id,shape,label){
 const el=get(id);
 el.innerHTML=icon(shape); el.title=label; el.setAttribute('aria-label',label);
}
ui.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function openPanel(){
 if (!panel.open) panel.showModal();
 get('tracks').scrollTop=Math.max(0,buttons[index].getBoundingClientRect().top-get('tracks').getBoundingClientRect().top+get('tracks').scrollTop-45);
}
get('close').onclick=()=>panel.close();
panel.onclick=event=>{if(event.target===panel)panel.close()};
const font=document.getElementById('d-font');
if(font){
 const readerButton=document.createElement('button');
 readerButton.type='button';readerButton.id='d-music';readerButton.setAttribute('aria-label','音乐播放器');
 readerButton.title='音乐播放器'; readerButton.innerHTML=icon('note');
 readerButton.querySelector('svg').style.cssText='width:18px;height:18px;fill:currentColor;display:block';
 readerButton.onclick=openPanel; font.before(readerButton);
}
const key='es-schedule.music.v1';
function read(storage){
 try{return JSON.parse(window[storage].getItem(key))||{}}catch{return {}}
}
function write(storage,data){
 try{window[storage].setItem(key,JSON.stringify(data))}catch{}
}
const prefs=read('localStorage'),previous=read('sessionStorage');
const playlistVersion='first05-shuffle';
const resume=previous.version===playlistVersion && Date.now()-previous.at<30000 ? previous : {};
const modes=['列表循环','单曲循环','随机播放'];
const audio=new Audio();
audio.preload='metadata';
let index=Math.max(0,tracks.findIndex(t=>t.src===resume.src));
function readMode(p){
 return modes.includes(p.mode)&&(p.version===playlistVersion||p.mode!==modes[0])?p.mode:modes[2]
}
let mode=readMode(prefs);
let volume=Number.isFinite(prefs.volume)?Math.min(100,Math.max(0,prefs.volume)):30;
let muted=prefs.muted===true;
let blocked=false, failed=false, intent=false, generation=0, restoreTime=0, restoredAt=0;
get('auto').checked=prefs.auto!==false;
function save(){
 write('localStorage',{version:playlistVersion,volume,muted,mode,auto:get('auto').checked});
}
function remember(){
 write('sessionStorage',{version:playlistVersion,src:tracks[index].src,time:restoreTime||audio.currentTime||0,playing:intent,at:Date.now()});
}
let context,gain;
function mobileGain(){
 if(gain||Math.abs(audio.volume-volume/100)<0.01)return;
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine)return;
 try{
  context=new AudioEngine();
  gain=context.createGain();
  gain.gain.value=volume/100;
  gain.connect(context.destination);
  context.createMediaElementSource(audio).connect(gain);
 }catch{context?.close();gain=context=null}
}
function showVolume(){
 try{audio.volume=gain?1:volume/100}catch{}
 if(gain)gain.gain.value=volume/100;
 audio.muted=muted||!volume;
 get('volume').value=volume;
 get('volumeText').textContent=audio.muted?'静音':volume+'%';
 button('mute',audio.muted?'silent':'volume',audio.muted?'取消静音':'静音');
}
get('volume').oninput=()=>{volume=Number(get('volume').value);muted=false;showVolume();mobileGain();context?.resume().catch(()=>{});save()};
get('mute').onclick=()=>{muted=!audio.muted;if(!volume)volume=30;showVolume();save()};
get('mode').textContent=mode;
get('mode').onclick=()=>{
 mode=modes[(modes.indexOf(mode)+1)%modes.length];get('mode').textContent=mode;save()
};
get('auto').onchange=()=>{
 save();
 if(!get('auto').checked&&blocked)pause();
 else if(get('auto').checked&&audio.paused)play();
};
const buttons=tracks.map((t,i)=>{
 const b=document.createElement('button');b.type='button';
 const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');
 b.append(n,document.createTextNode(t.title+' · '+t.artist));b.onclick=()=>select(i,true);
 get('tracks').append(b);return b
});
get('count').textContent=tracks.length+' 首';
function clock(t){
 const s=Number.isFinite(t)?Math.max(0,Math.floor(t)):0;
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function progress(){
 const d=audio.duration;
 const ok=Number.isFinite(d)&&d>0;
 const s=get('seek');s.disabled=!ok;s.max=ok?d:0;s.value=audio.currentTime||0;
 get('elapsed').textContent=clock(audio.currentTime);get('length').textContent=clock(d);
 s.setAttribute('aria-valuetext',clock(audio.currentTime)+' / '+clock(d));
}
function paint(){
 const on=!audio.paused&&!audio.ended&&!failed;
 const t=tracks[index];
 ui.querySelector('.dock').classList.toggle('playing',on);
 panel.classList.toggle('playing',on);
 get('song').textContent=t.title;
 get('status').textContent=t.artist+' · '+(failed?'播放失败，请重试或切歌':blocked?'点击播放开始收听':on?'正在播放':'已暂停');
 get('caption').textContent=failed?'重试':blocked?'点击播放':'音乐';
 get('open').title=t.title+' · '+t.artist;
 get('open').setAttribute('aria-label',blocked||failed?'播放音乐':'打开音乐播放器');
 for(const id of ['quick','toggle'])button(id,on?'pause':'play',on?'暂停':'播放');
 buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
}
let voiceActive=false,wasPlaying=false;
window.addEventListener('vk:voice-start',()=>{
 if(!voiceActive)wasPlaying=!audio.paused&&!audio.ended;
 voiceActive=true;
 pause()
});
window.addEventListener('vk:voice-stop',()=>{
 if(!voiceActive)return;
 voiceActive=false;
 if(wasPlaying)play();
 wasPlaying=false
});
async function play(){
 if(voiceActive)return;
 const turn=++generation;
 if(failed)audio.load();
 intent=true;blocked=false;failed=false;
 try{
  mobileGain();
  if(context&&context.state!=='running'){
   context.resume().catch(()=>{});
   if(!navigator.userActivation?.isActive&&context.state==='suspended'){blocked=true;paint();remember();return}
  }
  await audio.play()
 }
 catch(error){
  if(turn!==generation||error.name==='AbortError')return;
  blocked=error.name==='NotAllowedError';failed=!blocked;
 }
 if(turn===generation){paint();remember()}
}
function pause(){
 ++generation;intent=false;blocked=false;audio.pause();paint();remember()
}
function select(i,autoplay,time=0){
 ++generation;blocked=false;failed=false;intent=false;
 audio.pause();index=(i+tracks.length)%tracks.length;
 restoreTime=Number.isFinite(time)&&time>0?time:0;
 audio.src=tracks[index].src;
 progress();paint();
 if(autoplay)play();else remember()
}
function advance(dir,ended=false){
 if(ended&&mode===modes[1]){audio.currentTime=0;play();return}
 const delta=mode===modes[2]&&dir>0&&tracks.length>1?1+Math.floor(Math.random()*(tracks.length-1)):dir;
 select(index+delta,true)
}
audio.onloadedmetadata=()=>{
 if(restoreTime&&restoreTime<audio.duration-.2)audio.currentTime=restoreTime;
 restoreTime=0;progress()
};
audio.onplaying=()=>{blocked=failed=false;paint()};
audio.onpause=paint;
audio.ontimeupdate=()=>{
 progress();if(Date.now()-restoredAt>3000){remember();restoredAt=Date.now()}
};
audio.onended=()=>advance(1,true);
audio.onerror=()=>{if(audio.error){failed=true;blocked=intent=false;paint()}};
get('seek').oninput=()=>{if(Number.isFinite(audio.duration)){audio.currentTime=Number(get('seek').value);progress();remember()}};
get('next').onclick=()=>advance(1);
get('prev').onclick=()=>advance(-1);
get('quick').onclick=get('toggle').onclick=()=>audio.paused?play():pause();
get('open').onclick=()=>{if(blocked||failed)play();openPanel()};
function firstGesture(event){
 if(voiceActive||event.target.closest?.(".hear"))return;
 if(!blocked||!intent||event.composedPath().includes(host)||!event.isTrusted)return;
 if(event.type==='keydown'&&event.key!=='Enter'&&event.key!==' ')return;
 play();
}
document.addEventListener('click',firstGesture,true);
document.addEventListener('keydown',firstGesture,true);
window.addEventListener('pagehide',()=>{remember();++generation;audio.pause()});
window.addEventListener('pageshow',event=>{
 if(!event.persisted)return;
 const r=read('sessionStorage'),p=read('localStorage');
 if(Number.isFinite(p.volume))volume=p.volume;
 muted=!!p.muted;mode=readMode(p);
 get('mode').textContent=mode;get('auto').checked=p.auto!==false;showVolume();
 select(Math.max(0,tracks.findIndex(t=>t.src===r.src)),!!r.playing,r.time)
});
showVolume();
const recent=Date.now()-resume.at<30000;
const reload=performance.getEntriesByType('navigation')[0]?.type==='reload';
const start=recent?resume.playing===true&&(!reload||get('auto').checked):get('auto').checked;
select(index,start,resume.time);
})();