// Compatibility for the original Lys asset checks and tooling.
import {readPortrait,loadPortrait} from './dialogue-art.mjs';
export {expressions as lysMoods,dialoguePose as lysPose,dialogueMood as lysMood,DialogueArt as LysDialogue} from './dialogue-art.mjs';
export const readLys=bytes=>readPortrait(bytes,'lys');
export const loadLys=request=>loadPortrait('lys',request);
