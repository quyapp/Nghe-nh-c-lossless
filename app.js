(() => {
"use strict";
const $ = id => document.getElementById(id);
const audio = $("audio");
let files = [], current = -1, audioCtx = null, nodes = null, repeat = false;
const defaults = {clean:75,detail:65,bass:60,vocal:70,stage:45};
const fmt = s => { if(!Number.isFinite(s)) return "0:00"; let m=Math.floor(s/60), sec=Math.floor(s%60); return `${m}:${String(sec).padStart(2,"0")}`; };
function setStatus(t, ok=true){$("statusText").textContent=t;$("statusDot").style.background=ok?"#7ce6c2":"#f0b36a";}
function drawList(){
 const p=$("playlist"); p.innerHTML="";
 if(!files.length){p.innerHTML='<div class="empty">Danh sách phát đang trống</div>';return;}
 files.forEach((f,i)=>{const row=document.createElement("div");row.className="song"+(i===current?" active":"");
 const name=document.createElement("span");name.className="song-name";name.textContent=(i+1)+". "+f.name;
 const play=document.createElement("button");play.textContent=i===current?"♫":"▶";play.setAttribute("aria-label","Phát "+f.name);play.onclick=()=>loadTrack(i,true);
 row.append(name,play);p.append(row);});
}
function loadTrack(i,autoplay=false){if(i<0||i>=files.length)return;current=i;audio.src=URL.createObjectURL(files[i]);$("trackInfo").querySelector("strong").textContent=files[i].name;$("trackInfo").querySelector("span").textContent=`Bản nhạc ${i+1}/${files.length} · Tệp trên thiết bị`;
 drawList();audio.load();if(autoplay) audio.play().catch(()=>setStatus("Chạm Phát để bắt đầu",false));}
$("fileInput").addEventListener("change",e=>{const chosen=[...e.target.files].filter(f=>f.type.startsWith("audio/")||/\.(flac|wav|mp3|m4a|aac|ogg)$/i.test(f.name));if(!chosen.length)return;files.push(...chosen);if(current<0)loadTrack(0);drawList();setStatus(`${files.length} tệp đã sẵn sàng`);e.target.value="";});
async function initAudio(){
 if(audioCtx)return;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){setStatus("Trình duyệt không hỗ trợ Web Audio",false);return;}
 audioCtx=new AC();
 const source=audioCtx.createMediaElementSource(audio);
 const input=audioCtx.createGain();
 const highpass=audioCtx.createBiquadFilter();highpass.type="highpass";highpass.frequency.value=28;highpass.Q.value=.55;
 const lowShelf=audioCtx.createBiquadFilter();lowShelf.type="lowshelf";lowShelf.frequency.value=105;
 const lowMid=audioCtx.createBiquadFilter();lowMid.type="peaking";lowMid.frequency.value=260;lowMid.Q.value=.8;
 const vocal=audioCtx.createBiquadFilter();vocal.type="peaking";vocal.frequency.value=2400;vocal.Q.value=.85;
 const detail=audioCtx.createBiquadFilter();detail.type="highshelf";detail.frequency.value=7800;
 const compressor=audioCtx.createDynamicsCompressor();compressor.threshold.value=-8;compressor.knee.value=10;compressor.ratio.value=2.2;compressor.attack.value=.012;compressor.release.value=.22;
 const limiter=audioCtx.createDynamicsCompressor();limiter.threshold.value=-3;limiter.knee.value=0;limiter.ratio.value=16;limiter.attack.value=.003;limiter.release.value=.12;
 const splitter=audioCtx.createChannelSplitter(2), merger=audioCtx.createChannelMerger(2);
 const directL=audioCtx.createGain(),directR=audioCtx.createGain(),crossL=audioCtx.createGain(),crossR=audioCtx.createGain();
 source.connect(input);input.connect(highpass);highpass.connect(lowShelf);lowShelf.connect(lowMid);lowMid.connect(vocal);vocal.connect(detail);detail.connect(compressor);compressor.connect(splitter);
 splitter.connect(directL,0);splitter.connect(crossL,1);splitter.connect(crossR,0);splitter.connect(directR,1);
 directL.connect(merger,0,0);crossL.connect(merger,0,0);crossR.connect(merger,0,1);directR.connect(merger,0,1);
 merger.connect(limiter);limiter.connect(audioCtx.destination);
 nodes={input,highpass,lowShelf,lowMid,vocal,detail,compressor,limiter,directL,directR,crossL,crossR};
 updateDSP();
}
function updateDSP(){
 if(!nodes)return;
 const enabled=$("dspToggle").checked;
 const v=id=>Number($(id).value);
 const norm=id=>v(id)/100;
 const smooth=(node,param,value)=>node[param].setTargetAtTime(value,audioCtx.currentTime,.035);
 smooth(nodes.input,"gain",enabled?1:1);
 smooth(nodes.highpass,"frequency",enabled?27:10);
 // Conservative XB43-oriented tonal shaping: controls are deviations around a neutral profile.
 smooth(nodes.lowShelf,"gain",enabled?(norm("bass")-.5)*3.2:0);
 smooth(nodes.lowMid,"gain",enabled?-(norm("clean")*.95):0);
 smooth(nodes.vocal,"gain",enabled?(norm("vocal")-.5)*2.8:0);
 smooth(nodes.detail,"gain",enabled?(norm("detail")-.5)*3.0:0);
 // Stereo width uses a mid/side-like crossfeed matrix, preserving mono compatibility.
 const width=enabled?Math.min(.16, norm("stage")*.16):0;
 smooth(nodes.directL,"gain",1-width);smooth(nodes.directR,"gain",1-width);
 smooth(nodes.crossL,"gain",width);smooth(nodes.crossR,"gain",width);
 nodes.compressor.threshold.setTargetAtTime(enabled?-12:-100,audioCtx.currentTime,.05);
 nodes.limiter.threshold.setTargetAtTime(-3,audioCtx.currentTime,.05);
}
["clean","detail","bass","vocal","stage"].forEach(id=>{$(id).addEventListener("input",()=>{$(id+"Val").textContent=$(id).value+"%";updateDSP();});});
$("dspToggle").addEventListener("change",updateDSP);
$("resetBtn").onclick=()=>{Object.entries(defaults).forEach(([k,v])=>{$(k).value=v;$(k+"Val").textContent=v+"%";});$("dspToggle").checked=true;updateDSP();};
$("playBtn").onclick=async()=>{if(current<0){$("fileInput").click();return;}await initAudio();if(audioCtx.state==="suspended")await audioCtx.resume();if(audio.paused){audio.play().catch(()=>setStatus("Không phát được tệp này",false));}else audio.pause();};
audio.addEventListener("play",()=>{$("playBtn").textContent="Ⅱ";setStatus("Đang phát · DSP");});
audio.addEventListener("pause",()=>{$("playBtn").textContent="▶";if(!audio.ended)setStatus("Đã tạm dừng");});
audio.addEventListener("ended",()=>{if(repeat){audio.currentTime=0;audio.play();}else if(current<files.length-1)loadTrack(current+1,true);else{$("playBtn").textContent="▶";setStatus("Đã phát hết danh sách");}});
$("prevBtn").onclick=()=>{if(current>0)loadTrack(current-1,true);};
$("nextBtn").onclick=()=>{if(current<files.length-1)loadTrack(current+1,true);};
$("repeatBtn").onclick=()=>{repeat=!repeat;$("repeatBtn").style.color=repeat?"#7ce6c2":"#f1f5f9";};
audio.addEventListener("timeupdate",()=>{if(audio.duration){$("seek").value=audio.currentTime/audio.duration*1000;$("currentTime").textContent=fmt(audio.currentTime);$("duration").textContent=fmt(audio.duration);}});
$("seek").oninput=()=>{if(audio.duration)audio.currentTime=Number($("seek").value)/1000*audio.duration;};
$("volume").oninput=()=>{$("volumeVal").textContent=$("volume").value+"%";audio.volume=Number($("volume").value)/100;};
audio.volume=.85;
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").then(()=>setStatus("Offline ready")).catch(()=>setStatus("Chạy trực tuyến",false)));}
if(!window.isSecureContext && location.hostname!=="localhost")setStatus("Cần HTTPS để cài PWA",false);
})();