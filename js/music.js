'use strict';
/* IRON PATROL — music.js
 * Procedural heavy-metal soundtrack, fully synthesized in WebAudio.
 * Distorted power-chord guitars, galloping double kick, bass — and it
 * speeds up and gains layers as your wave count climbs.
 */
const MUS = {
  timer:null, bus:null, gIn:null, step:0, bar:0, nextT:0, running:false
};

const midiHz = m => 440*Math.pow(2,(m-69)/12);

function musicBuildBuses(){
  const ctx=AU.ctx;
  MUS.bus = ctx.createGain();            // everything music runs through
  MUS.bus.gain.value = 0.30;             // sits under the SFX
  MUS.bus.connect(AU.master);

  // shared guitar drive: gain -> waveshaper -> HP/LP tone stack
  MUS.gIn = ctx.createGain();
  const hs = ctx.createWaveShaper(); hs.curve = makeDistCurve(60);
  const hp = ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=320;
  const lp = ctx.createBiquadFilter(); lp.type='lowpass';   lp.frequency.value=3400; lp.Q.value=0.8;
  MUS.gIn.connect(hs); hs.connect(hp); hp.connect(lp); lp.connect(MUS.bus);
}
function makeDistCurve(k){
  const n=1024, c=new Float32Array(n);
  for(let i=0;i<n;i++){
    const x=i/(n-1)*2-1;
    c[i]=(3+k)*x*20*Math.PI/180/(Math.PI+k*Math.abs(x));
  }
  return c;
}

// ---------------- instruments (all take absolute ctx time t) ----------------
function mGuitar(t, midi, dur, vel){
  const f=midiHz(midi);
  const g=AU.ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vel, t+0.004);
  g.gain.setValueAtTime(vel, Math.max(t+0.004, t+dur*0.7));
  g.gain.exponentialRampToValueAtTime(0.0005, t+dur);
  g.connect(MUS.gIn);
  const specs=[['sawtooth',f*1.004,0.9],['sawtooth',f*0.996,0.9],['square',f*0.5,0.45]];
  for(const [tp,fr,mx] of specs){
    const o=AU.ctx.createOscillator(); o.type=tp; o.frequency.value=fr;
    const og=AU.ctx.createGain(); og.gain.value=mx;
    o.connect(og); og.connect(g);
    o.start(t); o.stop(t+dur+0.08);
  }
}
function mBass(t, midi, dur, vel){
  const f=midiHz(midi-12);
  const lp=AU.ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=420;
  const g=AU.ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vel, t+0.005);
  g.gain.exponentialRampToValueAtTime(0.0005, t+dur);
  lp.connect(g); g.connect(MUS.bus);
  const o=AU.ctx.createOscillator(); o.type='square'; o.frequency.value=f;
  o.connect(lp); o.start(t); o.stop(t+dur+0.05);
  const o2=AU.ctx.createOscillator(); o2.type='sawtooth'; o2.frequency.value=f;
  const g2=AU.ctx.createGain(); g2.gain.value=0.5; o2.connect(g2); g2.connect(lp);
  o2.start(t); o2.stop(t+dur+0.05);
}
function mKick(t, vel){
  const o=AU.ctx.createOscillator(); o.type='sine';
  o.frequency.setValueAtTime(150,t);
  o.frequency.exponentialRampToValueAtTime(42,t+0.09);
  const g=AU.ctx.createGain();
  g.gain.setValueAtTime(vel,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+0.13);
  o.connect(g); g.connect(MUS.bus); o.start(t); o.stop(t+0.15);
  // beater click
  const c=AU.ctx.createOscillator(); c.type='triangle';
  c.frequency.setValueAtTime(900,t); c.frequency.exponentialRampToValueAtTime(200,t+0.02);
  const cg=AU.ctx.createGain();
  cg.gain.setValueAtTime(vel*0.5,t); cg.gain.exponentialRampToValueAtTime(0.001,t+0.025);
  c.connect(cg); cg.connect(MUS.bus); c.start(t); c.stop(t+0.04);
}
function mSnare(t, vel){
  const s=AU.ctx.createBufferSource(); s.buffer=AU.noiseBuf; s.loop=true;
  const bp=AU.ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1900; bp.Q.value=0.7;
  const g=AU.ctx.createGain();
  g.gain.setValueAtTime(vel,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+0.16);
  s.connect(bp); bp.connect(g); g.connect(MUS.bus);
  s.start(t); s.stop(t+0.2);
  const o=AU.ctx.createOscillator(); o.type='triangle';
  o.frequency.setValueAtTime(220,t); o.frequency.exponentialRampToValueAtTime(150,t+0.05);
  const og=AU.ctx.createGain();
  og.gain.setValueAtTime(vel*0.6,t); og.gain.exponentialRampToValueAtTime(0.001,t+0.07);
  o.connect(og); og.connect(MUS.bus); o.start(t); o.stop(t+0.09);
}
function mHat(t, vel, open){
  const s=AU.ctx.createBufferSource(); s.buffer=AU.noiseBuf; s.loop=true;
  const hp=AU.ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=8000;
  const g=AU.ctx.createGain(); const d=open?0.22:0.03;
  g.gain.setValueAtTime(vel,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+d);
  s.connect(hp); hp.connect(g); g.connect(MUS.bus);
  s.start(t); s.stop(t+d+0.03);
}
function mCrash(t, vel){
  const s=AU.ctx.createBufferSource(); s.buffer=AU.noiseBuf; s.loop=true;
  const hp=AU.ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=5200;
  const g=AU.ctx.createGain();
  g.gain.setValueAtTime(vel,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+1.1);
  s.connect(hp); hp.connect(g); g.connect(MUS.bus);
  s.start(t); s.stop(t+1.2);
}
function mLead(t, midi, dur, vel){
  const f=midiHz(midi);
  const g=AU.ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vel,t+0.006);
  g.gain.exponentialRampToValueAtTime(0.0005,t+dur);
  g.connect(MUS.gIn);
  const o=AU.ctx.createOscillator(); o.type='square'; o.frequency.value=f;
  o.connect(g); o.start(t); o.stop(t+dur+0.05);
}

// ---------------- the song ----------------
// Riffs: 16 sixteenth-steps per bar; each cell = [midiRoot, open] or null.
// E2 = 40. Palm-muted gallops vs. open chorus chords.
const E=40, G=43, A=45;
const gallopSteps=[0,2,3,4,6,7,8,10,11,12,14,15];
const RIFFS = {
  A: gallopSteps.map(s=>[s,[E]]),                               // pure E palm chug
  B: gallopSteps.map(s=>[s,[ s<8 ? E : (s<12 ? G : A) ]]),      // E-E-G-A climb
  C: [[0,[E,true]],[8,[E,true]],[10,[G]],[12,[A]],[14,[E]]]     // open pedal chorus
};
const CYCLE=['A','B','C','B'];

function musicStepDur(){
  const w = (typeof state!=='undefined' && state.mode==='play') ? state.wave : 1;
  const bpm = 138 + Math.min(36, Math.max(0,(w-1))*4); // 138 → 174 bpm
  return 60/bpm/4;
}
function scheduleBar(name, t0, stepDur, wave){
  const patt = RIFFS[name];
  const isChorus = (name==='C');
  for(const [s,note] of patt){
    const t=t0+s*stepDur;
    const [midi,open]=note;
    if(isChorus){
      mGuitar(t, midi, open? stepDur*7 : stepDur*0.9, open?0.16:0.15);
      if(s===0) mCrash(t,0.25);
    }else{
      mGuitar(t, midi, stepDur*0.85, 0.17);      // palm-muted chug
    }
    mBass(t, midi, stepDur*(open?7:0.9), 0.22);
  }
  // drums
  if(isChorus){
    for(let b=0;b<4;b++){                        // four-on-the-floor
      mKick(t0+b*4*stepDur,0.75);
      mSnare(t0+b*4*stepDur,0.4);
    }
    for(let s=0;s<16;s++) mHat(t0+s*stepDur, s%4===0?0.14:0.09); // driving 16ths
  }else{
    for(const s of gallopSteps) mKick(t0+s*stepDur, s%4===0?0.8:0.65); // gallop beat
    mSnare(t0+4*stepDur,0.42); mSnare(t0+12*stepDur,0.42);
    for(let s=0;s<16;s+=2) mHat(t0+s*stepDur, s%4===0?0.12:0.07);
    if(wave>=4) for(const s of [1,9]) mHat(t0+s*stepDur,0.06); // extra spice
  }
  // wave-layered lead fire over the chorus once things heat up
  if(isChorus && wave>=6){
    const run=[[12,64],[13,67],[14,69],[15,71]];
    for(const [s,m] of run) mLead(t0+s*stepDur, m, stepDur*0.95, 0.12);
  }
}
function musicTick(){
  const ctx=AU.ctx;
  if(!MUS.running) return;
  if(state.paused || state.mode!=='play'){ MUS.nextT = ctx.currentTime+0.05; return; }
  const stepDur=musicStepDur();
  while(MUS.nextT < ctx.currentTime + 0.15){
    const name=CYCLE[MUS.bar % CYCLE.length];
    scheduleBar(name, MUS.nextT, stepDur, state.wave);
    // crash wash at the top of every 4-bar phrase once past wave 2
    if(MUS.bar % CYCLE.length===1 && MUS.bar>0 && state.wave>=3 && name==='A')
      mCrash(MUS.nextT,0.2);
    MUS.nextT += 16*stepDur;
    MUS.bar++;
  }
}
function musicStart(){
  if(!AU.ctx || MUS.running) return;
  musicBuildBuses();
  MUS.running=true; MUS.step=0; MUS.bar=0;
  MUS.nextT=AU.ctx.currentTime+0.1;
  MUS.timer=setInterval(musicTick, 40);
  musicTick();
}
function musicStop(){
  MUS.running=false;
  if(MUS.timer){ clearInterval(MUS.timer); MUS.timer=null; }
  if(MUS.gIn){ try{MUS.gIn.disconnect();}catch(e){} MUS.gIn=null; }
  if(MUS.bus){ try{MUS.bus.disconnect();}catch(e){} MUS.bus=null; }
}
