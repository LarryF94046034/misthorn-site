// The kinds of match. Everything that differs between them is a number or a switch in this table; the simulation, the page and the lobby (through tools/export_data.mjs) read it.
import { GOLD } from './items.js';
// map: folder in assets/ · teams, size: how many sides and how many heroes on each · random: the match deals out the heroes · drop: a place that becomes free can be taken over by somebody else
// rides: vehicles and licences · heal, rest: life regained per second at the own spawn and out of a fight · recall: the way home at the press of a button · lvl, gold, tick: start and income per second
// xp, xpTick: multiplier, and experience per second · resp: seconds of waiting after a defeat, plus so many per level · late: from which second on that gets longer · wave: seconds between two waves · build: life of towers and cores compared with 5V5 · pace: how fast heroes walk compared with 5V5 · siege: when buildings begin to weaken
const BASE={map:'',teams:2,size:5,random:false,drop:true,rides:true,heal:.16,rest:.006,recall:true,lvl:1,gold:GOLD.start,tick:GOLD.tick,xp:1,xpTick:0,resp:[5,1.5],late:300,wave:26,siege:360,build:1,pace:1};
// fleet: everybody sits in the same heavy vehicle, drawn at the start, from the first second on, and nobody needs a licence. wait: seconds until a destroyed one is replaced · away: seconds until one comes back whose driver got off
// hold: longest time in the saucer · reload: seconds per missile of the helicopter · mend: share of a vehicle's life that a bowl of dew repairs · wall: how much of a vehicle's shot a building feels
const FLEET={wait:60,away:10,hold:10,reload:10,mend:.25,wall:{cata:.05,tank:.8}};
const LANE={...BASE,map:'mid',random:true,rides:false,heal:.009,rest:.009,recall:false,lvl:3,gold:1300,tick:4.6,xp:1.35,xpTick:1.2,resp:[5,1.1],late:240,wave:21,siege:300};
export const MODES={
 rift:{...BASE,name:'霧林戰場'},
 mid1:{...LANE,name:'1V1隨機單中',size:1,drop:false,tick:3.4,build:.7,siege:240},
 mid3:{...LANE,name:'3V3隨機單中',size:3,build:2.5,siege:360},
 mid5:{...LANE,name:'5V5隨機單中',size:5,build:5.2,siege:450},
 // the same lane, but everybody brings the hero of their choice
 lane1:{...LANE,random:false,name:'1V1自選單中',size:1,drop:false,tick:3.4,build:.7,siege:240},
 lane3:{...LANE,random:false,name:'3V3自選單中',size:3,build:2.5,siege:360},
 lane5:{...LANE,random:false,name:'5V5自選單中',size:5,build:5.2,siege:450},
 // the rules of the random lane on a wider road, for heavy vehicles
 ride1:{...LANE,map:'track',rides:true,fleet:FLEET,name:'1V1載具隨機單中',size:1,drop:false,tick:3.4,build:.7,siege:240},
 ride3:{...LANE,map:'track',rides:true,fleet:FLEET,name:'3V3載具隨機單中',size:3,build:2.5,siege:360},
 ride5:{...LANE,map:'track',rides:true,fleet:FLEET,name:'5V5載具隨機單中',size:5,build:5.2,siege:450},
 horn:{...BASE,name:'霧角爭奪',map:'horn',teams:3,size:3,pace:.7,rides:false,recall:false,lvl:3,gold:900,tick:4.2,xp:1.2,xpTick:3,resp:[4,.7],late:240,
  horn:{count:5,need:3,limit:480,first:25,every:38,  // horns in the match · needed for blowing · length in seconds · when the first one appears and how long until each next one
   slow:.24,touch:1.5,back:28,                        // the carrier is slower · how close counts as touching · seconds a dropped one lies before it returns to its place
   zone:4.2,steal:1.8,blow:2.5,fog:20,sight:7.5,      // radius of the camp around its altar · seconds for taking one from others, and for blowing · how long the fog lasts and how far the others see in it
   altar:{hp:1500,hpT:4,arm:20},pay:{home:110,steal:70,stop:90}}}}; // life of an altar in the fog, grows per second of the match · gold: brought home (team), stolen, fog broken (team)
export const modeOf=k=>typeof k==='string'&&Object.hasOwn(MODES,k)?{id:k,...MODES[k]}:{id:'rift',...MODES.rift};
/** Seats alternate between the teams, so two players always meet as opponents and ten make five against five. */
export const teamOf=(seat,teams=2)=>seat%teams;
export const placesOf=M=>M.teams*M.size;
