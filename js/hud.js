'use strict';
/* IRON PATROL — hud.js */
// ================================================================
// HUD
// ================================================================
const el={
  hp:document.getElementById('hpfill'),
  wave:document.getElementById('wavenum'),
  foes:document.getElementById('foesleft'),
  score:document.getElementById('scorenum'),
  kills:document.getElementById('killnum'),
  reload:document.getElementById('reloadfill'),
  loadout:document.getElementById('loadoutnames'),
  lblLoadout:document.getElementById('lblLoadout'),
  ann:document.getElementById('announce'),
  annT:document.getElementById('anntitle'),
  annS:document.getElementById('annsub'),
  vig:document.getElementById('vignette'),
  cross:document.getElementById('cross'),
  paused:document.getElementById('pausedTag')
};
function announce(t,s){
  el.annT.textContent=t; el.annS.textContent=s||'';
  el.ann.classList.remove('show');
  void el.ann.offsetWidth;
  el.ann.classList.add('show');
}
function hurtFlash(){
  el.vig.classList.remove('hurt');
  void el.vig.offsetWidth;
  el.vig.classList.add('hurt');
}
const mm=document.getElementById('minimap').getContext('2d');
function drawMinimap(){
  const W=150, sc=W/(ARENA*2+8);
  const X=x=>(x+ARENA+4)*sc, Z=z=>(z+ARENA+4)*sc;
  mm.clearRect(0,0,W,W);
  for(const o of obstacles){
    if(!o.alive) continue;
    if(o.kind==='wall') continue;
    mm.fillStyle = o.barrel? '#c05038' : (o.kind==='building'? '#585f6a':'#6a7078');
    mm.fillRect(X(o.x-o.hw),Z(o.z-o.hd),o.hw*2*sc,o.hd*2*sc);
  }
  for(const p of pickups){
    mm.fillStyle='#57d06b';
    mm.fillRect(X(p.x)-2,Z(p.z)-2,4,4);
  }
  for(const e of enemies){
    mm.fillStyle=e.heavy?'#ff4030':'#e07050';
    mm.beginPath(); mm.arc(X(e.x),Z(e.z),e.heavy?3.4:2.6,0,TAU); mm.fill();
  }
  // player arrow
  mm.save();
  mm.translate(X(player.pos.x),Z(player.pos.z));
  mm.rotate(Math.PI-player.h);
  mm.fillStyle='#eef5d8';
  mm.beginPath(); mm.moveTo(0,-5); mm.lineTo(3.4,4); mm.lineTo(-3.4,4); mm.closePath(); mm.fill();
  mm.restore();
}
function updateHUD(){
  el.hp.style.width=Math.max(player.hp,0)/player.maxHp*100+'%';
  el.hp.style.background = player.hp>50? 'linear-gradient(90deg,#69c33f,#a4e05a)' :
    player.hp>25? 'linear-gradient(90deg,#d8b93a,#e8d35a)':'linear-gradient(90deg,#d84a3a,#e8705a)';
  el.wave.textContent=state.wave||1;
  el.foes.textContent=enemies.length+state.spawnQueue;
  el.score.textContent=state.score;
  el.kills.textContent=state.kills;
  el.reload.style.width=(1-clamp(player.cd/player.cdMax,0,1))*100+'%';
  const lbl='LOADOUT · '+loadoutLabel();
  if(el.loadout.textContent!==lbl){
    el.loadout.textContent=lbl;
    el.lblLoadout.textContent=state.loadout.length?('ARMORY LV '+(state.loadout.length+state.apTier)):'MAIN GUN';
  }
  el.vig.classList.toggle('low',player.alive&&player.hp<=30);
  drawMinimap();
}

