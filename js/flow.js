'use strict';
/* IRON PATROL — flow.js */
// ================================================================
// GAME FLOW
// ================================================================
function togglePause(){
  state.paused=!state.paused;
  el.paused.style.display=state.paused?'block':'none';
  if(AU.engineGain&&state.paused) AU.engineGain.gain.value=0;
  // duck the music bus while paused, restore on resume
  if(MUS.bus&&AU.ctx){
    const t=AU.ctx.currentTime;
    MUS.bus.gain.cancelScheduledValues(t);
    MUS.bus.gain.setValueAtTime(MUS.bus.gain.value,t);
    MUS.bus.gain.linearRampToValueAtTime(state.paused?0:0.30,t+0.15);
  }
}
function toggleMute(){
  AU.muted=!AU.muted;
  if(AU.master) AU.master.gain.value=AU.muted?0:0.5;
}
function startGame(){
  document.getElementById('menu').classList.remove('show');
  document.getElementById('over').classList.remove('show');
  el.cross.style.display='block';
  el.cross.style.left=innerWidth/2+'px'; el.cross.style.top=innerHeight/2+'px';
  // reset
  for(const e of enemies){ scene.remove(e.mesh); disposeObj(e.mesh); }
  enemies.length=0;
  for(const b of bullets){ scene.remove(b.mesh); b.mesh.material.dispose(); b.glow.visible=false; }
  bullets.length=0;
  for(const p of pickups) scene.remove(p.mesh);
  pickups.length=0;
  for(const p of particles) p.s.visible=false;
  particles.length=0;
  // rebuild world fresh (barrels restored)
  while(worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
  obstacles.length=0;
  buildWorld();
  if(!player.mesh) spawnPlayer();
  player.mesh.visible=true;
  player.pos.set(0,0,0); player.vel.set(0,0,0);
  player.h=0; player.aimH=0; player.hp=player.maxHp;
  player.alive=true; player.cd=0; player.graceT=1;
  // reset armory: back to the stock main gun
  state.loadout.length=0; state.apTier=0;
  player.dmgMul=1; player.cdMul=1; player.mgT=0; player.mortarT=0;
  if(player.extras){ player.turretMesh.remove(player.extras); player.extras=null; }
  state.mode='play'; state.paused=false;
  el.paused.style.display='none';
  state.score=0; state.kills=0;
  state.wave=0; state.shake=0;
  state.waveClearTimer=0;
  state.spawnQueue=0;
  state.dying=0;
  announce('DEPLOYING','wave 1 incoming');
  musicStop(); musicStart();   // amps up for a fresh run
  startWaveAfterDelay();
}
let waveDelayT=0;
function startWaveAfterDelay(){ waveDelayT=1.6; }

function gameOver(){
  state.mode='over';
  state.dying=0;
  try{ musicStop(); }catch(e){}   // music cuts out with the tank
  try{
    el.cross.style.display='none';
    document.getElementById('finalScore').textContent=state.score;
    document.getElementById('finalWave').textContent=state.wave;
    document.getElementById('finalKills').textContent=state.kills;
  }catch(e){}
  // the finally-style guarantee: the REDEPLOY screen shows even if
  // anything above failed, so the game can never soft-lock on death
  document.getElementById('over').classList.add('show');
}

document.getElementById('btnStart').addEventListener('click',()=>{ audioInit(); if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume(); startGame(); });
document.getElementById('btnRestart').addEventListener('click',()=>{ audioInit(); if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume(); startGame(); });

