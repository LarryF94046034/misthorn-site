// Small vocabulary shared by the hero kits: damage formula, target queries, aiming.
import { HEROES } from './data.js';
export const hyp=(x,z)=>Math.sqrt(x*x+z*z);
export const D_=(v,c)=>v.d+v.l*c.L+v.a*c.A; // the usual damage formula: flat + per level + share of attack or 魔能
/** What the skills and passives of a hero grow with: 魔能 for magic attacks, attack for everybody else. */
export const power=u=>u.mag?u.ap:u.atk;
export const P=u=>HEROES[u.hero].p.v;
export const hitAll=(S,u,l,amt,fx)=>{for(const e of l)S.hurt(u,e,amt,{skill:true,fx})};
export const E=(S,u,t,o)=>S.emit(t,{id:u.id,x:u.x,z:u.z,...o});
/** Enemies within a swept strip in front of the caster, each only once. */
export const line=(S,u,x,z,nx,nz,len,r)=>S.foes(u,x+nx*len/2,z+nz*len/2,len/2+r).filter(e=>{const dx=e.x-x,dz=e.z-z,f=dx*nx+dz*nz;return f>-r&&f<len+r&&Math.abs(dx*nz-dz*nx)<r+e.r*.6});
export const allies=(S,u,r)=>S.heroes.filter(h=>h.team===u.team&&!h.dead&&hyp(h.x-u.x,h.z-u.z)<r);
export const weakest=(S,u,r)=>allies(S,u,r).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp);
/** The friend nearest to a point the player aims at; the caster's reach decides who counts. Null when nobody else is around.
 *  self: the caster may be the one · fits: who can be chosen at all */
export function friendAt(S,u,x,z,R,{self=false,fits=null}={}){let b=null,bd=1e9;for(const a of allies(S,u,R+.5))if((self||a!==u)&&!a.held&&(!fits||fits(a))){const d=hyp(a.x-x,a.z-z);if(d<bd){bd=d;b=a}}return b}
export const count=(l,x,z,r)=>l.filter(e=>hyp(e.x-x,e.z-z)<r).length;
export const aim=(S,u,c,sp,del,D)=>S.lead(u,c,sp,del,D);
