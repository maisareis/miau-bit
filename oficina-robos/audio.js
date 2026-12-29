/* Original, locally synthesized game music and effects. No network or audio assets. */
(() => {
'use strict';
const read=(key,fallback)=>{try{let v=localStorage.getItem(key);return v===null?fallback:v==='true';}catch(_){return fallback;}};
const save=(key,v)=>{try{localStorage.setItem(key,String(v));}catch(_){}};
let music=read('miauWorkshopMusic',true),fx=read('miauWorkshopFx',true),ctx=null,master,score,bus,engine,engineTone,timer=null,next=0,step=0,scene='garage',lastScene='garage',unlocked=false;
const melody=[
 [74,null,77,81,null,79,77,null,72,null,74,77,null,76,null,null],
 [69,null,72,76,null,74,72,null,67,null,69,72,null,74,null,null],
 [70,null,74,77,null,79,77,null,74,null,72,70,null,69,null,null],
 [67,null,70,74,null,72,70,null,69,null,67,65,null,69,null,null],
 [74,null,77,81,null,84,81,null,79,null,77,74,null,76,null,null],
 [72,null,76,79,null,81,79,null,76,null,74,72,null,69,null,null],
 [70,null,74,77,null,76,74,null,72,null,70,69,null,72,null,null],
 [67,null,70,74,null,72,70,null,69,null,67,65,null,67,null,null]
];
const roots=[50,45,46,41,50,48,46,41];
const chords=[[0,3,7],[0,3,7],[0,4,7],[0,4,7],[0,3,7],[0,4,7],[0,4,7],[0,4,7]];
const hz=n=>440*Math.pow(2,(n-69)/12);
function setup(){
 if(ctx)return true;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  ctx=new AC();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);
  score=ctx.createGain();score.gain.value=music?.19:0;score.connect(master);
  bus=ctx.createGain();bus.gain.value=fx?.34:0;bus.connect(master);
  engine=ctx.createGain();engine.gain.value=0;engine.connect(bus);
  engineTone=ctx.createOscillator();engineTone.type='triangle';engineTone.frequency.value=65;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=220;
  engineTone.connect(filter);filter.connect(engine);engineTone.start();
  return true;
 }catch(_){ctx=null;return false;}
}
function tone(dest,f,t,d,vol,type='sine',end=f){
 let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;
 o.frequency.setValueAtTime(Math.max(20,f),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.012);
 g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.025);o.onended=()=>{o.disconnect();g.disconnect();};
}
let noise=null;
function hiss(dest,t,d,vol,freq){
 if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*.3,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
 let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=freq;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 s.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+d+.01);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};
}
function schedule(){
 if(!ctx||ctx.state!=='running'||document.hidden||!music)return;
 const now=ctx.currentTime;if(next<now)next=now+.035;
 while(next<now+.18){
  const bar=Math.floor(step/16)%8,k=step%16,play=scene==='play',dt=60/(play?124:106)/4;
  let n=melody[bar][k],root=roots[bar];
  if(n!==null){tone(score,hz(n),next,dt*1.65,.25,'triangle');tone(score,hz(n)*2,next,dt*.8,.055,'sine');}
  if(k%4===0){
   tone(score,hz(root-(k===8?0:12)),next,dt*3.25,.37,'triangle');
   if(play||k===0)for(let off of chords[bar])tone(score,hz(root+12+off),next,dt*2.5,.055,'sine');
  }
  if(play&&k%8===0)tone(score,125,next,dt*1.8,.33,'sine',43);
  if(play&&(k===4||k===12))hiss(score,next,.075,.11,1800);
  if(k%2===1)hiss(score,next,.035,play?.045:.022,6500);
  next+=dt;step=(step+1)%128;
 }
}
function unlock(){
 if(!setup())return;
 unlocked=true;
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 if(!timer)timer=setInterval(schedule,45);
}
function gainTo(node,value){if(!ctx||!node)return;let t=ctx.currentTime;node.gain.cancelScheduledValues(t);node.gain.setTargetAtTime(value,t,.035);}
function setMusic(v){music=!!v;save('miauWorkshopMusic',music);if(ctx){gainTo(score,music?.19:0);if(music){next=0;unlock();}}}
function setFx(v){fx=!!v;save('miauWorkshopFx',fx);if(ctx){gainTo(bus,fx?.34:0);if(!fx)gainTo(engine,0);}}
function setScene(s){scene=s;if(scene!==lastScene){lastScene=scene;if(ctx){next=0;step=scene==='play'?0:64;} }if(scene==='pause'&&ctx)gainTo(engine,0);}
function motor(speed=0,boost=false){
 if(!ctx||!engine)return;
 let v=scene==='play'&&fx&&!document.hidden?Math.min(1,Math.abs(speed)/11):0;
 gainTo(engine,v*.105);
 if(v>0){let t=ctx.currentTime;engineTone.frequency.setTargetAtTime(52+v*96+(boost?22:0),t,.08);}
}
function effect(f=500,d=.09){
 if(!fx||!unlocked||!ctx||ctx.state!=='running')return;
 let t=ctx.currentTime+.005;
 if(f<240){tone(bus,f,t,d*1.5,.24,'triangle',f*.55);hiss(bus,t,d,.08,900);}
 else if(f>=900){for(let i=0;i<3;i++)tone(bus,f*Math.pow(1.26,i),t+i*.065,.15,.18,'sine');}
 else if(f>=700){tone(bus,f,t,d,.20,'sine');tone(bus,f*1.5,t+.065,d,.12,'triangle');}
 else{tone(bus,f,t,d*1.25,.20,'triangle',f*1.18);}
}
function jump(){if(!fx||!unlocked||!ctx||ctx.state!=='running')return;let t=ctx.currentTime; tone(bus,230,t,.18,.22,'triangle',690);}
function turbo(){if(!fx||!unlocked||!ctx||ctx.state!=='running')return;let t=ctx.currentTime;tone(bus,90,t,.32,.20,'sawtooth',350);hiss(bus,t,.25,.09,1200);}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true});
document.addEventListener('visibilitychange',()=>{
 if(!ctx)return;
 gainTo(master,document.hidden?0:.65);
 if(!document.hidden&&unlocked&&ctx.state==='suspended')ctx.resume().catch(()=>{});
 next=0;
});
window.OficinaAudio={unlock,setMusic,setFx,setScene,motor,effect,jump,turbo,get music(){return music;},get fx(){return fx;}};
})();
