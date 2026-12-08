'use strict';
/* IRON PATROL — main.js */
// ================================================================
// MAIN LOOP
// ================================================================
const MENU_POS=new THREE.Vector3(0,0,0);
const clock=new THREE.Clock();
function frame(){
  requestAnimationFrame(frame);
  let dt=Math.min(clock.getDelta(),0.05);
  state.time+=dt;

  if(state.mode==='play'&&!state.paused){
    if(waveDelayT>0){ waveDelayT-=dt; if(waveDelayT<=0) startWave(1); }
    updatePlayer(dt);
    updateEnemies(dt);
    updateBullets(dt);
    updatePickups(dt);
    updateWaves(dt);
    // death -> game-over, driven from the loop so the REDEPLOY screen
    // always appears (a stray setTimeout could be throttled or skipped)
    if(!player.alive && state.dying>0){
      state.dying-=dt;
      if(state.dying<=0 && !player.alive) gameOver();
    }
  }
  updateParticles(dt);

  // camera follow + shake
  const look = state.mode==='menu'? MENU_POS : player.pos;
  camTarget.lerp(tmpV.set(look.x,0,look.z), 1-Math.pow(0.001,dt));
  state.shake=Math.max(0,state.shake-dt*1.8);
  const sh=state.shake*state.shake;
  camera.position.set(
    camTarget.x+CAM_OFF.x+rnd(-1,1)*sh,
    CAM_OFF.y+rnd(-1,1)*sh*0.6,
    camTarget.z+CAM_OFF.z+rnd(-1,1)*sh);
  camera.lookAt(camTarget.x,0,camTarget.z);

  // keep tank synced even outside 'play' (menu idle / post-death)
  if(player.mesh&&player.mesh.visible){
    player.mesh.position.set(player.pos.x,0,player.pos.z);
    player.mesh.rotation.y=player.h;
    player.turretMesh.rotation.y=player.aimH-player.h;
  }

  if(state.mode==='play') updateHUD();
  renderer.render(scene,camera);
}

// ---------------- boot ----------------
buildWorld();
spawnPlayer();
frame();

// debug/test hook
window.__api={state,player,camera,enemies,bullets,obstacles,pickups,startGame,audioInit,spawnEnemy,damageEnemy,damagePlayer,damageBarrel,explode,dropPickup,updatePickups,startWave,gameOver,ARMORY,unlockNextWeapon,loadoutLabel,fireBullet};
