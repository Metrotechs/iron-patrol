'use strict';
/* IRON PATROL — textures.js */
// ---------------- procedural textures ----------------
function canvasTexture(size, draw, repeat){
  const c=document.createElement('canvas'); c.width=c.height=size;
  draw(c.getContext('2d'),size);
  const tx=new THREE.CanvasTexture(c);
  if(repeat){ tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.repeat.set(repeat,repeat); }
  return tx;
}
const groundTex = canvasTexture(512,(g,s)=>{
  g.fillStyle='#5c6b40'; g.fillRect(0,0,s,s);
  for(let i=0;i<5200;i++){
    g.fillStyle=`rgba(${rndi(60,105)},${rndi(75,110)},${rndi(40,70)},${rnd(0.15,0.5)})`;
    g.fillRect(rnd(0,s),rnd(0,s),rnd(1,4),rnd(1,4));
  }
  for(let i=0;i<26;i++){ // dirt patches
    g.fillStyle=`rgba(96,84,58,${rnd(0.12,0.3)})`;
    g.beginPath(); g.arc(rnd(0,s),rnd(0,s),rnd(12,46),0,TAU); g.fill();
  }
  for(let i=0;i<700;i++){ // grass blades
    g.strokeStyle=`rgba(${rndi(70,110)},${rndi(100,130)},50,${rnd(0.2,0.5)})`;
    const x=rnd(0,s),y=rnd(0,s);
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+rnd(-2,2),y-rnd(2,5)); g.stroke();
  }
},26);
groundTex.encoding=THREE.sRGBEncoding;
const glowTex = canvasTexture(64,(g,s)=>{
  const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  r.addColorStop(0,'rgba(255,255,255,1)');
  r.addColorStop(0.4,'rgba(255,255,255,0.55)');
  r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=r; g.fillRect(0,0,s,s);
});

// ================================================================
// WORLD
// ================================================================
const worldGroup = new THREE.Group();
scene.add(worldGroup);

