'use strict';
/* IRON PATROL — utils.js */
// ---------------- helpers ----------------
const rnd = (a,b)=>a+Math.random()*(b-a);
const rndi = (a,b)=>Math.floor(rnd(a,b+1));
const pick = arr=>arr[Math.floor(Math.random()*arr.length)];
const clamp = (v,a,b)=>v<a?a:(v>b?b:v);
const lerp = (a,b,t)=>a+(b-a)*t;
const TAU = Math.PI*2;
function angDiff(a,b){ let d=(b-a)%TAU; if(d>Math.PI)d-=TAU; if(d<-Math.PI)d+=TAU; return d; }
function angLerp(a,b,t){ return a+angDiff(a,b)*clamp(t,0,1); }
function disposeObj(o){
  o.traverse(c=>{
    if(c.geometry) c.geometry.dispose();
    if(c.material){
      const ms=Array.isArray(c.material)?c.material:[c.material];
      ms.forEach(m=>m.dispose());
    }
  });
}

