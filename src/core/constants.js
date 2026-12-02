// Board and game-wide numbers.
export const GRID_W = 60;
export const GRID_H = 40;
export const CELL = 20;
export const MAP_W = GRID_W * CELL;
export const MAP_H = GRID_H * CELL;

/** Number of regions on the generated map for each player count. */
export const REGIONS_BY_PLAYERS = { 2: 23, 3: 30, 4: 39, 5: 48, 6: 56 };
/** Number of game turns for each player count. */
export const TURNS_BY_PLAYERS = { 2: 10, 3: 10, 4: 9, 5: 8, 6: 8 };

export const PLAYER_COLORS = ['#e5484d', '#2f7fe0', '#f5a524', '#9b5de5', '#12a594', '#e85d9e'];
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
