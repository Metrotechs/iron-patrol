'use strict';
/* IRON PATROL — waves.js */
// ================================================================
// WAVES
// ================================================================
function startWave(n){
  state.wave=n;
  state.spawnQueue=3+n;
  state.spawnTimer=0.5;
  let sub = n===1? 'hold the line':'they keep coming';
  if(n>1){
    // level-up reward: bolt more firepower onto the tank
    const w=unlockNextWeapon(n);
    if(w) sub='NEW ARMORY · '+w.name;
  }
  announce('WAVE '+n, sub);
  sfxWave();
}
function updateWaves(dt){
  if(waveDelayT>0) return; // first wave not deployed yet
  if(state.spawnQueue>0){
    state.spawnTimer-=dt;
    if(state.spawnTimer<=0){
      spawnEnemy(state.wave);
      state.spawnQueue--;
      state.spawnTimer=rnd(0.35,0.9);
    }
  }else if(enemies.length===0){
    if(state.waveClearTimer<=0){
      state.waveClearTimer=3.2;
      state.score+=150+state.wave*50;
      announce('WAVE '+state.wave+' CLEARED','+'+(150+state.wave*50)+' pts');
      sfxWave();
    }else{
      state.waveClearTimer-=dt;
      if(state.waveClearTimer<=0) startWave(state.wave+1);
    }
  }
}

