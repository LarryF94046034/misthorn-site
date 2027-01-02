// All skill pictures that are written as data, joined: third roster in fxdata3.js (with the explanation of the words), fourth in fxdata4.js, fifth in fxdata5.js, sixth in fxdata6.js.
import * as A from './fxdata3.js';
import * as B from './fxdata4.js';
import * as C from './fxdata5.js';
import * as D from './fxdata6.js';
import * as F7 from './fxdata7.js';
import * as F8 from './fxdata8.js';
import { RECALL_FX } from './recalls.js';
export const FXR={...A.FXR,...B.FXR4,...C.FXR5,...D.FXR6,...F7.FXR7,...F8.FXR8,...RECALL_FX},FXZ={...A.FXZ,...B.FXZ4,...C.FXZ5,...D.FXZ6,...F7.FXZ7,...F8.FXZ8},FXP={...A.FXP,...B.FXP4,...C.FXP5,...D.FXP6,...F7.FXP7,...F8.FXP8},FXA={...A.FXA,...B.FXA4,...C.FXA5,...D.FXA6,...F7.FXA7,...F8.FXA8},FXH=A.FXH,FXT={...A.FXT,...B.FXT4,...C.FXT5,...D.FXT6,...F7.FXT7,...F8.FXT8},FXS={...A.FXS,...B.FXS4,...C.FXS5,...D.FXS6,...F7.FXS7,...F8.FXS8,hit:{...A.FXS.hit,...B.FXS4.hit,...C.FXS5.hit,...D.FXS6.hit,...F7.FXS7.hit,...F8.FXS8.hit}};
export { STANCE, CLIP } from './fxdata5.js';
import { MODEL as M } from './fxmodels.js';
import { RECALL_MODEL } from './recallmodels.js';
export const MODEL={...M,...RECALL_MODEL};
