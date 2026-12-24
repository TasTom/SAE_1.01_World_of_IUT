// Draws the map away from the page, which stays smooth meanwhile.
import { drawWorldMap } from '../world-map.mjs';
self.onmessage = ({ data }) => {
  const { state, lit, lair } = data.known;
  const drawing = drawWorldMap({ state: id => state[id], lit: id => lit[id], lair: id => lair[id], scale: data.scale, part: data.part });
  self.postMessage({ key: data.key, drawing }, [drawing.glyphs.buffer, drawing.inks.buffer, drawing.backs.buffer]);
};
