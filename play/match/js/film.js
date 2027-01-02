// The highlight replay as a video file. The replay is played once more and filmed off its own canvas, in real time, so nothing has to be kept while the match runs and nothing is uploaded.
// Phone app: the file goes to the gallery in pieces (MatchView.java), because a page in a WebView cannot download anything. Every browser: an ordinary download.
const TYPES=[['video/mp4;codecs=avc1.640028,mp4a.40.2','mp4'],['video/mp4;codecs=avc1.42E028,mp4a.40.2','mp4'],['video/mp4;codecs=avc1.640028,opus','mp4'],['video/mp4;codecs=avc1.42E028,opus','mp4'],['video/webm;codecs=vp9,opus','webm'],['video/webm;codecs=vp8,opus','webm']]; // MP4 first: every gallery and chat app takes it
const HIGH=720,WIDE=1600,FPS=30,RATE=8e6,PIECE=393216; // px · pictures per second · bits per second · bytes handed to the app at once, a multiple of 3 so that the base64 pieces fit together
let type;
const kind=()=>type??=(typeof MediaRecorder!=='undefined'&&HTMLCanvasElement.prototype.captureStream&&TYPES.find(t=>MediaRecorder.isTypeSupported(t[0])))||null;
const app=()=>{try{return!!window.MistHost?.filmReady?.()}catch{return false}};
/** Where a video would end up: 'gallery', 'download', or '' when this device cannot film or has no place for it (Android 9 and older, the iPhone app). web: the page runs in a browser. */
export const filmPlace=web=>!kind()?'':app()?'gallery':web?'download':'';
export class Film{
  /** sound: an audio track or null. */
  constructor(aspect,sound){const c=this.c=document.createElement('canvas'),w=Math.min(WIDE,HIGH*aspect);c.width=Math.round(w/16)*16;c.height=Math.round(w/aspect/2)*2;this.x=c.getContext('2d',{alpha:false});this.parts=[];this.bad=false;
    this.stream=c.captureStream(FPS);if(sound)this.stream.addTrack(sound);
    const r=this.rec=new MediaRecorder(this.stream,{mimeType:kind()[0],videoBitsPerSecond:RATE,audioBitsPerSecond:128e3});r.ondataavailable=e=>{if(e.data.size)this.parts.push(e.data)};r.onerror=()=>{this.bad=true};
    // a hidden page draws nothing: without the pause the video would stand still for as long
    this.hide=()=>{if(document.hidden){if(r.state==='recording')r.pause()}else if(r.state==='paused')r.resume()};document.addEventListener('visibilitychange',this.hide)}
  /** One picture: the 3D scene, the marks above it, and what paint(x, width, height) adds. Has to run in the same task as the rendering, later the scene is gone from its canvas. */
  draw(scene,marks,paint){const{c,x,rec}=this;x.drawImage(scene,0,0,c.width,c.height);x.drawImage(marks,0,0,c.width,c.height);x.save();paint(x,c.width,c.height);x.restore();if(rec.state==='inactive'&&!this.begun){this.begun=true;rec.start(1000)}}
  /** The finished video, or null when the device gave up on it. */
  stop(){return new Promise(done=>{const r=this.rec,end=()=>{this.close();const t=kind()[0].split(';')[0],b=new Blob(this.parts,{type:t});this.parts=[];done(this.bad||!b.size?null:b)};if(r.state==='inactive')end();else{r.onstop=end;r.stop()}})}
  cancel(){this.close();this.rec.ondataavailable=null;if(this.rec.state!=='inactive')this.rec.stop();this.parts=[]}
  close(){document.removeEventListener('visibilitychange',this.hide)}
}
const two=n=>String(n).padStart(2,'0');
export const filmName=(d=new Date)=>`Misthorn_${d.getFullYear()}${two(d.getMonth()+1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.${kind()[1]}`;
const base64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=no;r.readAsDataURL(b)});
/** Puts it where the player finds it. at(share) follows the progress. Returns whether that has worked. */
export async function keep(blob,at=()=>{}){const name=filmName();
  if(!app()){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60e3);return true}
  const H=window.MistHost;try{if(!H.filmOpen(name))return false;for(let i=0;i<blob.size;i+=PIECE){if(!H.filmPart(await base64(blob.slice(i,i+PIECE)))){H.filmDone(false);return false}at(Math.min(1,(i+PIECE)/blob.size))}return H.filmDone(true)}catch(e){console.warn('film',e);try{H.filmDone(false)}catch{}return false}}
