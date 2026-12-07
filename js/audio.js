'use strict';
/* IRON PATROL — audio.js */

// ================================================================
// AUDIO (all synthesized, no files)
// ================================================================
const AU = {
  ctx:null, master:null, noiseBuf:null, engineOsc:null, engineGain:null, muted:false
};
function audioInit(){
  if(AU.ctx) return;
  const C = window.AudioContext||window.webkitAudioContext;
  if(!C) return;
  AU.ctx = new C();
  AU.master = AU.ctx.createGain();
  AU.master.gain.value = 0.5;
  AU.master.connect(AU.ctx.destination);
  // reusable noise buffer
  const len = AU.ctx.sampleRate*1.2;
  AU.noiseBuf = AU.ctx.createBuffer(1,len,AU.ctx.sampleRate);
  const d = AU.noiseBuf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
  // engine hum
  AU.engineOsc = AU.ctx.createOscillator();
  AU.engineOsc.type='sawtooth';
  AU.engineOsc.frequency.value=40;
  const f = AU.ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=140;
  AU.engineGain = AU.ctx.createGain(); AU.engineGain.gain.value=0;
  AU.engineOsc.connect(f); f.connect(AU.engineGain); AU.engineGain.connect(AU.master);
  AU.engineOsc.start();
}
function sfxNoise(dur,fType,f0,f1,vol){
  if(!AU.ctx||AU.muted) return;
  const t=AU.ctx.currentTime;
  const src=AU.ctx.createBufferSource(); src.buffer=AU.noiseBuf; src.loop=true;
  const f=AU.ctx.createBiquadFilter(); f.type=fType;
  f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);
  const g=AU.ctx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  src.connect(f); f.connect(g); g.connect(AU.master);
  src.start(t); src.stop(t+dur+0.05);
}
function sfxTone(type,f0,f1,dur,vol){
  if(!AU.ctx||AU.muted) return;
  const t=AU.ctx.currentTime;
  const o=AU.ctx.createOscillator(); o.type=type;
  o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);
  const g=AU.ctx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(AU.master); o.start(t); o.stop(t+dur+0.05);
}
const sfxShoot   = ()=>{ sfxNoise(0.09,'bandpass',900,300,0.45); sfxTone('square',150,55,0.07,0.22); };
const sfxEShoot  = ()=>{ sfxNoise(0.12,'bandpass',600,200,0.3); sfxTone('square',110,45,0.09,0.16); };
const sfxExplode = ()=>{ sfxNoise(0.65,'lowpass',900,70,0.8); sfxTone('sine',95,26,0.55,0.65); };
const sfxHit     = ()=>{ sfxTone('square',130,70,0.12,0.3); sfxNoise(0.08,'highpass',2000,800,0.2); };
const sfxPickup  = ()=>{ sfxTone('sine',620,620,0.09,0.25); setTimeout(()=>sfxTone('sine',930,930,0.12,0.25),90); };
const sfxWave    = ()=>{ sfxTone('sine',392,392,0.13,0.22); setTimeout(()=>sfxTone('sine',523,523,0.13,0.22),140); setTimeout(()=>sfxTone('sine',659,659,0.2,0.22),280); };
const sfxArmory  = ()=>{ sfxTone('square',330,330,0.07,0.16); setTimeout(()=>sfxTone('square',494,494,0.07,0.16),80); setTimeout(()=>sfxTone('square',659,659,0.12,0.2),160); };
const sfxMG      = ()=>{ sfxNoise(0.05,'bandpass',1500,700,0.13); sfxTone('square',210,95,0.04,0.1); };
const sfxMortar  = ()=>{ sfxTone('sine',110,40,0.22,0.35); sfxNoise(0.12,'lowpass',500,120,0.25); };

