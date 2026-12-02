// Game modes decide who may act on this device, who runs bots, and what is visible.
import local from './local.js';
import online from './online.js';

export const MODES = { local, online };
export const modeFor = (id) => MODES[id] || local;
