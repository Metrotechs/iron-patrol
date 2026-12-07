'use strict';
/* IRON PATROL — input.js */
// ================================================================
// INPUT
// ================================================================
const keys={};
const mouseNDC=new THREE.Vector2();
const mousePx={x:innerWidth/2,y:innerHeight/2};
let firing=false;
const aimPoint=new THREE.Vector3(0,0,8);
const raycaster=new THREE.Raycaster();
const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);

addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='Space'){ e.preventDefault(); firing=true; }
  if(e.code==='KeyP'&&(state.mode==='play')) togglePause();
  if(e.code==='Escape'&&state.mode==='play') togglePause();
  if(e.code==='KeyM') toggleMute();
});
addEventListener('keyup',e=>{ keys[e.code]=false; if(e.code==='Space') firing=false; });
addEventListener('mousemove',e=>{
  mousePx.x=e.clientX; mousePx.y=e.clientY;
  mouseNDC.x=(e.clientX/innerWidth)*2-1;
  mouseNDC.y=-(e.clientY/innerHeight)*2+1;
  const cr=document.getElementById('cross');
  cr.style.left=e.clientX+'px'; cr.style.top=e.clientY+'px';
});
addEventListener('mousedown',e=>{ if(e.button===0) firing=true; });
addEventListener('mouseup',e=>{ if(e.button===0) firing=false; });
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; firing=false; });

function computeAim(){
  raycaster.setFromCamera(mouseNDC,camera);
  const hit=new THREE.Vector3();
  if(raycaster.ray.intersectPlane(groundPlane,hit)){
    aimPoint.x=clamp(hit.x,-ARENA,ARENA);
    aimPoint.z=clamp(hit.z,-ARENA,ARENA);
  }
}

