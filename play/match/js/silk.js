// The spider's webs. She shoots one, and shortly after it sticks she flies to it by herself; the web stays behind and slows whoever stands on it.
// u.webs: how many she carries. u.silk: those on the ground, each a zone with a number `n` of its own, so that a tap on one can be sent to other players.
import { HEROES } from './data.js';
import { P } from './kitlib.js';
import { fx, near2 } from './kits3.js';
const K=()=>HEROES.spider.s1.v;
/** A web for every kill, up to five. */
export function weave(S,u){const n=u.webs||0;if(n<P(u).max){u.webs=n+1;fx(S,u,'spider_p',{})}}
/** Those still on the ground. */
export const spun=u=>(u.silk||[]).filter(w=>!w.done&&w.t<w.dur);
/** The one she is about to fly to. The next can only be shot after that: with no cooldown, a double tap would throw one away. */
export const calling=u=>u.shot||spun(u).find(w=>!w.used)||null;
const end=(u,w)=>{w.done=true;w.dur=w.t;u.silk=spun(u)};
/** Takes a web away, whether she has already used it or not. */
export function unweb(S,u,n){const w=spun(u).find(w=>w.n===n);if(!w)return false;fx(S,u,'web_gone',{x:w.x,z:w.z,r:w.r});end(u,w);return true}
/** The own web under a point somebody has tapped, with a little room for a finger. */
export const webUnder=(u,x,z,more=.5)=>spun(u).filter(w=>near2(w,{x,z})<w.r+more).sort((a,b)=>near2(a,{x,z})-near2(b,{x,z}))[0]||null;

function fly(S,u,w){const d=near2(w,u);if(d<.3)return;const nx=(w.x-u.x)/d,nz=(w.z-u.z)/d,T=Math.ceil(Math.min(.5,Math.max(.14,d/32))*30)/30-1e-6;u.act=T; // whole steps, so that she lands on the web and not behind it
  S.face(u,w.x,w.z);S.lift(u,T);fx(S,u,'spider_zip',{pts:[[u.x,u.z],[w.x,w.z]]});fx(S,u,'spider_s1',{nx,nz,d:T});S.dash(u,nx,nz,d,T)}
/** Shoots a web at a point. */
export function shootWeb(S,u,ax,az,r,v){const [x,z]=S.valid(ax,az,u),life=u.lives||0,p=P(u),alive=()=>!u.dead&&(u.lives||0)===life;u.webs--;u.act=.2;u.shot=true;
  S.shoot({k:'spider_web',u,x:u.x,z:u.z,lob:1,tx:x,tz:z,life:.2,end:()=>{u.shot=false;if(!alive())return;const go=S.t+v.wait-1e-6;let next=0;
    const w=S.zone({k:'spider_web',one:true,x,z,r,dur:v.dur,u,used:false,n:u.webN=(u.webN||0)+1,every:1/30,fn:w=>{if(!alive())return end(u,w);
      if(!w.used&&S.t>=go){ // held fast or carried off, she stays where she is; in the middle of another move she waits for its end
        if(u.stun>0||u.root>0||u.held||u.ride||near2(w,u)>v.far||S.t>go+1)w.used=true;else if(!(u.act>0)&&!u.push){w.used=true;fly(S,u,w)}}
      if(S.t>=next){next=S.t+.2;for(const e of S.foes(u,w.x,w.z,w.r))S.cc(e,'slow',p.st,p.slow)}}});
    u.silk=[...spun(u),w]}})}
