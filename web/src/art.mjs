import { ILLUSTRATIONS as GENERATED } from './illustrations.mjs';
import { REGION_ILLUSTRATIONS } from './region-art.mjs';

// Generated ComfyUI assets keep their provenance; hand-authored region prototypes
// use the same rendering contract and can be replaced one by one.
export const ILLUSTRATIONS = { ...GENERATED, ...REGION_ILLUSTRATIONS };
