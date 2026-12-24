// Frames on a common sprite sheet share a coordinate system. Keep one
// grounding point per direction so the torso does not jump when a foot moves.
export function alignSpriteFrames(frames) {
  if (!Array.isArray(frames) || frames.length === 0) throw new Error('Aucune pose a aligner.');
  const { width, height } = frames[0];
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 ||
      frames.some(frame => frame.width !== width || frame.height !== height ||
        !frame.anchor || !Number.isFinite(frame.anchor.y) || frame.anchor.y < 0 || frame.anchor.y >= height)) {
    throw new Error('Dimensions ou ancrages incoherents.');
  }
  const ground = Math.max(...frames.map(frame => frame.anchor.y));
  return frames.map(frame => ({ ...frame, anchor: { ...frame.anchor, x: width / 2, y: ground } }));
}
