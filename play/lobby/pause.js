// Waiting that keeps its pace while the tab is in the background. Browsers slow the timers of a hidden page down to one a minute, and other players would take somebody who waits there for gone; a worker is left alone.
let w = null, n = 0; const due = new Map();
try { w = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])'], { type: 'text/javascript' }))); w.onmessage = e => { due.get(e.data)?.(); due.delete(e.data); }; w.onerror = () => { w = null; for (const f of due.values()) f(); due.clear(); }; } catch { w = null; }
export const pause = s => new Promise(r => { if (!w) return setTimeout(r, s * 1000); due.set(++n, r); w.postMessage([n, s * 1000]); });
