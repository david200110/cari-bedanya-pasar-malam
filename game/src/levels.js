// The three scenes of the hunt, in order. Each level pairs a procedural drawing
// routine with its seven difference hotspots (centre + click radius in panel space).

import { drawNightMarket, NIGHT_MARKET_DIFFS } from './scene-night-market.js';
import { drawStation, STATION_DIFFS } from './scene-station.js';
import { drawBeach, BEACH_DIFFS } from './scene-beach.js';

export const LEVELS = [
  {
    name: 'Pasar Malam',
    subtitle: 'Night Market',
    intro: 'The night market is glowing. 7 differences are hiding between the stalls.',
    draw: drawNightMarket,
    diffs: NIGHT_MARKET_DIFFS,
  },
  {
    name: 'Stasiun Kereta',
    subtitle: 'Train Station',
    intro: 'The morning train is waiting at the platform. Spot 7 changes before it leaves.',
    draw: drawStation,
    diffs: STATION_DIFFS,
  },
  {
    name: 'Pantai Senja',
    subtitle: 'Sunset Beach',
    intro: 'Golden hour on the shore. Find the last 7 differences before the sun sets.',
    draw: drawBeach,
    diffs: BEACH_DIFFS,
  },
];

export const HINTS_PER_LEVEL = 3;
export const POINTS_PER_FIND = 100;
export const WRONG_CLICK_PENALTY = 25;
export const HINT_COST = 40;
