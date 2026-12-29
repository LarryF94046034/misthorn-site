// What the camera of the replay shows: the hero of the clip together with whoever it is fighting, from as far away as that takes. No DOM and no three.js in here (reeltest.mjs).
// Bouts are written down while the match is played, so the camera knows about a blow before it falls and is already far enough away when it does.
export const PITCH=.93,FOV=30; // the view from above: angle of the camera, and its opening in degrees
export const FAR=42; // m: farthest the camera goes back. The world is only built around its centre, beyond this its edge would come into the picture
const GAP=75,LEAD=30,STAY=30; // steps without a blow after which a fight is over · how long before its first and after its last blow both are shown
const AHEAD=45,AFTER=40,EASE=45,REST=60,SAME=3; // steps the camera includes the place of the moment before and after it · steps it takes to go back gently · a clip with less than this left stays there to its end · metres within which hero and place are the same
const TALL=2.2,SIDE=.86,TOP=.66,LOW=.8; // m: height of a hero · share of the half picture that may be used; the title and the bars need the rest
const KEEP=1.12; // somebody who is in the picture is only let go of when it would take this much more than the farthest distance, otherwise the camera would swing to and fro at the limit
const TAN=Math.tan(FOV*Math.PI/360);

/** Which heroes hurt each other, and when: {a, b, from, to} with the ids of both and the steps of the first and the last blow. */
export class Bouts{
  constructor(){this.list=[]}
  see(S,n){for(const e of S.ev){if(e.t!=='hit'&&e.t!=='kill')continue;const b=S.heroes.find(h=>h.id===e.id);if(!b)continue;const s=e.t==='kill'?e.by:e.src;if(s==null)continue;
    // what a turret or a summoned animal does counts for its owner
    const a=S.heroes.find(h=>h.id===s)||S.units.find(u=>u.id===s)?.owner;if(a?.id==null||a.team===b.team||!S.heroes.includes(a))continue;this.add(a.id,b.id,n)}}
  add(a,b,n){for(let i=this.list.length-1;i>=0;i--){const o=this.list[i];if(n-o.to<=GAP&&(o.a===a&&o.b===b||o.a===b&&o.b===a)){o.to=n;return}}this.list.push({a,b,from:n,to:n})}
  /** Forgets what neither the clip c nor a later one that begins at step n or after it can show. */
  trim(c,n){if(this.list.length)this.list=this.list.filter(o=>o.to+STAY+EASE>=n||c&&o.to+STAY+EASE>=c.from&&o.from-LEAD<=c.to)}
  /** Ids of those that hero id is fighting around step n, whoever is closest to a blow first; and for how many steps the last fight has been over (at most EASE). */
  around(id,n){const near=new Map;let calm=EASE;for(const o of this.list){if(o.a!==id&&o.b!==id)continue;const who=o.a===id?o.b:o.a,past=n-o.to-STAY;if(n>=o.from-LEAD&&past<=0){const d=Math.max(o.from-n,n-o.to,0);near.set(who,Math.min(d,near.get(who)??d))}else if(past>0)calm=Math.min(calm,past)}
    return{ids:[...near].sort((x,y)=>x[1]-y[1]||x[0]-y[0]).map(x=>x[0]),calm}}
}
/** Where a point lies in the picture, -1 to 1 in both directions, when the camera is d away from the centre x, z. The same geometry as shot() in main.js. */
export function place(p,y,x,z,d,aspect){const h=Math.sin(PITCH)*d,b=Math.cos(PITCH)*d+.6,l=Math.hypot(h-.7,b-.2),fy=(.7-h)/l,fz=(.2-b)/l,py=y-h,pz=p.z-z-b,deep=py*fy+pz*fz;return[(p.x-x)/(deep*TAN*aspect),(pz*fy-py*fz)/(deep*TAN)]}
const inside=(l,x,z,d,aspect)=>l.every(p=>{const[u,low]=place(p,0,x,z,d,aspect),[v,high]=place(p,TALL,x,z,d,aspect);return Math.abs(u)<=SIDE&&Math.abs(v)<=SIDE&&low>=-LOW&&high<=TOP});
/** The closest view that has all the points in it, never closer than base: {x, z, d}, or null when far is not enough. */
export function fit(l,{base,far=FAR,aspect}){const X=l.map(p=>p.x),Z=l.map(p=>p.z),x=(Math.min(...X)+Math.max(...X))/2,z=(Math.min(...Z)+Math.max(...Z))/2;far=Math.max(far,base);if(l.length<2||inside(l,x,z,base,aspect))return{x,z,d:base};if(!inside(l,x,z,far,aspect))return null;
  let lo=base,hi=far;for(let i=0;i<10;i++){const m=(lo+hi)/2;if(inside(l,x,z,m,aspect))hi=m;else lo=m}return{x,z,d:hi}}
/** The view of the replay at step n of clip c. star: where its hero was last seen, or null. foes: [{id, x, z}], the most important first; calm: see around(). view: {base, aspect}. was: ids that are in the picture already.
 *  Returns {x, z, d, k: how fast the camera goes there, ids: the foes that found room}. The hero comes first, then the place of the moment itself, then the foes one by one, as many as fit. */
export function gaze(c,n,star,foes,calm,view,was=[]){
  if(!star)return{x:c.x,z:c.z,d:view.base,k:5,ids:[]};
  const back=n-c.at-AFTER,there=n>c.at-AHEAD&&(back<0||c.to-c.at<AFTER+REST);let l=[star];
  if(there&&Math.hypot(c.x-star.x,c.z-star.z)>SAME){l.push(c);if(!fit(l,view))l=[c]} // too far apart: what happened matters more
  const ids=[];if(l[0]===star)for(const f of foes)if(fit([...l,f],{...view,far:was.includes(f.id)?FAR*KEEP:FAR})){l.push(f);ids.push(f.id)}
  const over=Math.min(calm,!there&&back>=0?back:EASE);return{...fit(l,{...view,far:FAR*KEEP}),k:over<EASE&&!ids.length?2+3*over/EASE:5,ids}}
