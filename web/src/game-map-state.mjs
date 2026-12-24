import { entities, nearby } from './engine.mjs';
import { areaFor } from './world.mjs';
import { de } from './words.mjs';

// A read-only projection: rendering never advances turns or owns a second game state.
export function detailedMapState(game){
  if(!game)return null;
  const area=areaFor(game);if(!area)return null;
  const areaKey=area.generated?`${area.id}:${game.campaign.expedition.seed}:${game.campaign.expedition.run}`:area.id;
  const runes=area.id==='forest'?{awake:game.bag.key?3:game.flags.runeStep,complete:!!game.bag.key}:null;
  const relic=area.id==='abbey'?{guarded:!game.defeated.includes('sentinel')}:null;
  return {x:game.x,y:game.y,entities:entities(game),blocked:!!game.ui,areaId:area.id,areaKey,appearance:game.appearance,
    runes,relic,
    label:`Carte détaillée ${de(area.name)}. Vous : colonne ${game.x}, ligne ${game.y}. ${nearby(game).map(e=>e.name).join(', ')||'Rien à portée.'}`+(runes?` Sanctuaire : ${runes.complete?'Sceau des racines obtenu.':`runes eveillees ${runes.awake}/3.`}`:'')+(relic?` Autel : ${relic.guarded?'Braise encore gardee.':'Braise emportee.'}`:'')};
}
