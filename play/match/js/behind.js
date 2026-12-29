// A match against people goes on while the page is in the background, only without pictures: whoever looks at another tab for a moment would otherwise stand still for everybody and be replaced.
// The page's own clock is held back there, a worker's is not. Only for computers (cfg.free): phones stop apps in the background altogether.
/** step(dt) as often as needed while the page is hidden and going() holds. dt in s, never more than .1 */
export function behind(going,step){
  let w=null,last=0;
  const stop=()=>{w?.terminate();w=null},tick=()=>{
    if(!w)return;if(!document.hidden||!going())return stop();
    const now=performance.now();let d=Math.min((now-last)/1000,2);last=now;for(;d>.001&&going();d-=.1)step(Math.min(d,.1));w?.postMessage(0)};
  const start=()=>{if(w||!document.hidden||!going())return;try{const u=URL.createObjectURL(new Blob(['onmessage=()=>setTimeout(()=>postMessage(0),33)'],{type:'text/javascript'}));w=new Worker(u);URL.revokeObjectURL(u);w.onmessage=tick;w.onerror=stop;last=performance.now();w.postMessage(0)}catch{w=null}};
  document.addEventListener('visibilitychange',start);return start} // to be called as well when a match begins: it may do so in the background
