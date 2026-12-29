// Which vehicles the player has driven in this match, for the record in the lobby. Only watches the simulation, so nothing of it has to be equal on other devices.
export class RideLog{
  constructor(){this.list=[];this.on=null}
  of(k){let q=this.list.find(a=>a.k===k);if(!q)this.list.push(q={k,n:0,t:0,x:0});return q}
  /** After every step of the simulation. */
  tick(u,dt){const k=u.ride?.k||null;if(k!==this.on){this.on=k;if(k)this.of(k).n++}if(k)this.of(k).t+=dt}
  lost(k){this.of(k).x++}
  /** In the order of first use: vehicle, times boarded, seconds, times it was destroyed. */
  report(){return this.list.map(q=>({k:q.k,n:q.n,t:Math.round(q.t),x:q.x}))}
}
