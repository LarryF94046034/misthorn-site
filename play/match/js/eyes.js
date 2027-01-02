// Notes for the operator about a match between people: what every player did, as all devices see it, and where two devices came apart. The server adds them up over many matches (server/lookout.py).
// Everybody computes the same match, so everybody can keep these notes about everybody else: whoever cheats can not leave himself out. Only reads, and no DOM in here. Nobody is punished for anything in here.
import { TICK, SLOT } from './data.js';
const hyp=Math.hypot,LOOK=6,GONE=75,REACH=14,NEAR=1.3,CLEAR=1.8; // steps between two looks at who sees whom · steps after which a hero counts as lost from sight · how far and how close to a hidden hero a shot has to go · around a target in sight
const TURNS=[-1.2,-.6,.6,1.2],CALM=Math.round(20/TICK),GAP=12; // the same shot turned to both sides: what blind luck would have hit · without touching anything for 20 s · presses closer together are one
const WALK=15,WIDE=20; // steps between two looks at where somebody walks · how far away the nearest hidden hero may be for that
const fresh=()=>({try:0,hit:0,luck:0,go:0,to:0,by:0,idle:0,long:0,alive:0,press:0,gaps:new Map,last:-1e9,calm:0,x:0,z:0});
/** Whether a shot from a towards (dx,dz), a unit vector, passes b closely. */
const passes=(a,dx,dz,b,near)=>{const x=b.x-a.x,z=b.z-a.z,l=x*dx+z*dz;return l>.5&&l<REACH&&Math.abs(x*dz-z*dx)<near+(b.r||0)};
export class Eyes{
  constructor(S,players){Object.assign(this,{S,players,n:0,off:false,rows:players.map(fresh),seen:new Map})}
  /** Before every step, with what everybody pressed. A mistake in here must never harm the match. */
  see(row){if(this.off)return;try{this.look(row)}catch(e){console.warn('eyes',e);this.off=true}}
  look(row){const S=this.S,n=this.n++;
    if(n%LOOK===0)for(const h of S.heroes){let l=this.seen.get(h);if(!l)this.seen.set(h,l=S.teams.map(()=>n));S.teams.forEach((T,i)=>{if(h.dead||T===h.team||S.visible(h,T))l[i]=n})}
    row.forEach((f,s)=>{const u=this.players[s];if(!f)return;if(f[3].some(c=>c[0]==='j'))this.rows[s]=fresh(); // somebody else sits here now
      const r=this.rows[s],skills=f[3].filter(c=>c[0]==='c');if(u.dead||u.held){r.calm=0;r.x=f[0];r.z=f[1];return}
      r.alive++;if(f[0]!==r.x||f[1]!==r.z||f[3].length){r.calm=0;r.x=f[0];r.z=f[1]}else if(++r.calm>=CALM){r.idle+=r.calm===CALM?CALM:1;r.long=Math.max(r.long,r.calm)}
      if(skills.length){const g=n-r.last;if(g>=GAP){if(g<900){r.press++;r.gaps.set(g,(r.gaps.get(g)||0)+1)}r.last=n}}
      for(const c of skills)this.shot(u,r,c,n);if(n%WALK===0&&(f[0]||f[1]))this.way(u,r,f[0],f[1],n)})}
  lost(t,team,n){return this.S.heroes.filter(h=>h.team!==team&&!h.dead&&n-(this.seen.get(h)?.[t]??n)>=GONE)}
  /** Walking while no enemy can be seen: straight towards a hidden one? Lanes lead to the enemy anyway, so this only says something in comparison with other players. */
  way(u,r,x,z,n){const S=this.S,l=hyp(x,z),t=S.teams.indexOf(u.team);if(l<20)return;for(const e of S.heroes)if(!e.dead&&e.team!==u.team&&hyp(e.x-u.x,e.z-u.z)<WIDE&&S.visible(e,u.team))return;
    const near=this.lost(t,u.team,n).map(h=>[h.x-u.x,h.z-u.z,hyp(h.x-u.x,h.z-u.z)]).filter(h=>h[2]>3&&h[2]<WIDE);if(!near.length)return; // otherwise every walk home would count
    const at=q=>{const k=Math.cos(q),w=Math.sin(q),a=(x*k-z*w)/l,b=(x*w+z*k)/l;return near.some(h=>(a*h[0]+b*h[1])/h[2]>.97)};r.go++;if(at(0))r.to++;for(const q of TURNS)if(at(q))r.by++}
  /** A skill thrown where nobody can be seen. Was a hero there all the same, and would one have been there with the same shot in another direction? */
  shot(u,r,c,n){const S=this.S,s=c[1];if(s===SLOT.FLASH||s===SLOT.SPELL||s===SLOT.MEND||s>=SLOT.RIDE)return;const a=S.info(u,s)?.aim;if(a!=='dir'&&a!=='spot')return;
    const x=c[2]/64-u.x,z=c[3]/64-u.z,l=hyp(x,z);if(l<1)return;const t=S.teams.indexOf(u.team),dx=x/l,dz=z/l;
    for(const e of S.units)if(!e.dead&&e.team!==u.team&&S.visible(e,u.team)&&passes(u,dx,dz,e,CLEAR))return;
    const lost=this.lost(t,u.team,n); // a shot where nobody was hiding counts as well: looking into every bush is good play, always finding somebody there is not
    const at=q=>{const k=Math.cos(q),w=Math.sin(q);return lost.some(h=>passes(u,dx*k-dz*w,dx*w+dz*k,h,NEAR))};r.try++;if(at(0))r.hit++;for(const q of TURNS)if(at(q))r.luck++}
  /** [account, hero, team, defeats, deaths, blind shots, hits among them, hits of the same shots turned aside (four each), the same three for walking, steps alive, steps without touching anything, the longest of them, skills in a row, those with the commonest gap] */
  tell(ids,gone=[]){if(this.off)return null;return this.players.flatMap((u,s)=>{const r=this.rows[s];if(!u.human||!ids[s]||gone.includes(ids[s])||!r.alive)return[];
    let same=0;for(const g of r.gaps.keys())same=Math.max(same,(r.gaps.get(g-1)||0)+r.gaps.get(g)+(r.gaps.get(g+1)||0));return[[ids[s],u.hero,u.team,u.k,u.d,r.try,r.hit,r.luck,r.go,r.to,r.by,r.alive,r.idle,r.long,r.press,same]]})}
}
/** Every hero as numbers, kept for each check sum for a while: when two devices come apart, these say in what. */
export const state=S=>S.heroes.map(u=>[u.x*100,u.z*100,u.hp,u.gold,u.mp||0,u.bag.length].map(Math.round));
/** In what two of these differ: pos, hp, gold, mp, bag. Changed damage shows in the life of whoever was hit. */
export const differ=(a,b)=>['pos','pos','hp','gold','mp','bag'].filter((k,i,l)=>l.indexOf(k)===i&&a.some((u,h)=>u.some((v,j)=>l[j]===k&&v!==b[h]?.[j])));
/** The same from another device, with nothing in it that was not checked. */
export const cleanState=a=>Array.isArray(a)&&a.length<16&&a.every(u=>Array.isArray(u)&&u.length===6&&u.every(Number.isFinite))?a:null;
/** The same with the numbers, for the operator: [hero, what, here, there], life first. */
export const details=(S,a,b)=>{const K=['pos','pos','hp','gold','mp','bag'],l=[];a.forEach((u,h)=>u.forEach((v,j)=>{const w=b[h]?.[j];if(v!==w&&!(j===1&&u[0]!==b[h]?.[0]))l.push([S.heroes[h].hero,K[j],v,w])}));return l.sort((p,q)=>(q[1]==='hp')-(p[1]==='hp')).slice(0,8)};
