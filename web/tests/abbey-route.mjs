// Shared by the story walkthroughs: the abbey is a dungeon meant for a hero who
// has done Valombre's errands, with two levers, a guarded key and a grille.
import { stats, closeDialog, combatAction, potionInfo, intent } from '../src/engine.mjs';

export function seasoned(game) {
  game.player.level = Math.max(game.player.level, 9);
  game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana;
  game.bag.tonic = (game.bag.tonic || 0) + 6;
}

// Levers, then the cantor and the key, then the sanctuary door, resting at the
// cloister fire before each hard fight as a player would.
export function openSanctum(game, approach, win) {
  const rest = () => { approach(game, 'abbey-camp'); closeDialog(game); };
  approach(game, 'abbey-lever-south'); closeDialog(game);
  approach(game, 'abbey-lever-north'); closeDialog(game);
  rest();
  approach(game, 'abbey-chantre'); fightGuardian(game); win(game);
  approach(game, 'abbey-chest-chantre'); closeDialog(game);
  approach(game, 'abbey-brazier-1'); closeDialog(game);
  approach(game, 'abbey-brazier-2'); closeDialog(game);
  approach(game, 'abbey-gate-sanctum-2'); closeDialog(game);
  rest();
}

// The guardian is read, not counted: guard its heavy blows, heal when low.
export function fightGuardian(game) {
  for (let turn = 0; game.ui?.kind === 'combat' && turn < 100; turn++) {
    const p = game.player, max = stats(game).maxHp;
    const low = p.hp < max * 0.4 && potionInfo(game).count > 0;
    const action = low ? 'potion' : intent(game).startsWith('COUP LOURD') ? 'guard' : p.mana >= 2 ? 'magic' : 'attack';
    combatAction(game, action);
  }
}
