const DEFAULT_ROWS = 9;
const DEFAULT_COLS = 9;
const SHIP_TYPES = {
  carrier: 5,
  battleship: 4,
  cruiser: 3,
  submarine: 3,
  destroyer: 2,
};

type GameState = {
  player: Player;
  computer: Player;
  gameOver: boolean;
  winner: string | null;
  activityLog: string[];
}

type CellInfo = 'hit' | 'miss' | 'unknown';
type Grid = CellInfo[][];

const genGrid = (numRows: number, numCols: number): Grid => {
  return Array(numRows).fill(null).map(() => Array(numCols).fill('unknown'));
}

const isHit = (grid: Grid, coord: Coordinate): boolean => {
  return grid[coord[0]][coord[1]] === 'hit';
}

const isMiss = (grid: Grid, coord: Coordinate): boolean => {
  return grid[coord[0]][coord[1]] === 'miss';
}

const isUnknown = (grid: Grid, coord: Coordinate): boolean => {
  return grid[coord[0]][coord[1]] === 'unknown';
}

type Player = {
  name: string;
  ships: Ship[];
  guesses: Coordinate[];
}

const makePlayer = (name: string, ships: Ship[]): Player => {
  return {name, ships, guesses: []};
}

type ShipTypes = {
  [key: string]: number
}

type Coordinate = [number, number];

type ShipSegment = {
  coordinate: Coordinate;
  isHit: boolean
}

type Ship = {
  name: string;
  segments: ShipSegment[];
}

type Direction = 'horizontal' | 'vertical';

const isSunk = (ship: Ship): boolean => {
  return ship.segments.every(segment => segment.isHit);
}

const isShipAt = (coord: Coordinate, ships: Ship[]): boolean => {
  return ships.some(ship => ship.segments.some(segment => segment.coordinate[0] === coord[0] && segment.coordinate[1] === coord[1]));
}

const getShipAt = (coord: Coordinate, ships: Ship[]): Ship | null => {
  return ships.find(ship => ship.segments.some(segment => segment.coordinate[0] === coord[0] && segment.coordinate[1] === coord[1])) || null;
}

const randInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const makeShipSegments = (coord: Coordinate, length: number, direction: Direction): ShipSegment[] => {
  return Array(length).fill(null).map((_, i) => {
      if (direction === 'horizontal') {
        return {coordinate: [coord[0] + i, coord[1]], isHit: false};
      } else {
        return {coordinate: [coord[0], coord[1] + i], isHit: false};
      }
    });
}

const genShipPlacement = (shipTypes: ShipTypes=SHIP_TYPES, numCols: number = DEFAULT_COLS, numRows: number = DEFAULT_ROWS): Ship[] => {
  const ships: Ship[] = [];

  for (const [name, length] of Object.entries(shipTypes)) {
    let validPlacement = false;
    let i = 0;

    while (!validPlacement) {
      if (++i > 100) {
        throw new Error('Failed to place ships');
      }

      let coord: Coordinate = [randInt(0, numCols - 1), randInt(0, numRows - 1)];
      let direction: Direction = randInt(0, 1) === 0 ? 'horizontal' : 'vertical';

      const newShip = {name: name, segments: makeShipSegments(coord, length, direction)};

      const isShipInBounds = (direction === 'horizontal' && coord[0] + length < numCols) ||
                            (direction === 'vertical' && coord[1] + length < numRows)

      if (isShipInBounds && !overlapsWithOtherShip(newShip, ships)) {
        validPlacement = true;
        ships.push(newShip);
      }
    }
  }

  return ships;
}

const coordsOverlap = (coord1: Coordinate, coord2: Coordinate): boolean => {
  const xSpan = [coord1[0] - 1, coord1[0], coord1[0] + 1];
  const ySpan = [coord1[1] - 1, coord1[1], coord1[1] + 1];

  return xSpan.includes(coord2[0]) && ySpan.includes(coord2[1]);
}

const overlapsWithOtherShip = (newShip: Ship, ships: Ship[]): boolean => {
  for (const ship of ships) {
    for (const segment of ship.segments) {
      for (const newSegment of newShip.segments) {
        if (coordsOverlap(segment.coordinate, newSegment.coordinate)) {
          return true;
        }
      }
    }
  }
  return false;
}

const computerGuess = (grid: Grid, lastHit: Coordinate | null, lastHitSunk: boolean): Coordinate => {
  const numRows = grid.length;
  const numCols = grid[0].length;
  
  if (!lastHit || lastHitSunk) {
    return [randInt(0, numRows - 1), randInt(0, numCols - 1)]
  }

  const guess = search(lastHit, grid);

  if (!guess) {
    return [randInt(0, numRows - 1), randInt(0, numCols - 1)]
  }

  if (isHit(grid, guess)) {
    return [randInt(0, numRows - 1), randInt(0, numCols - 1)]
  }

  return guess;
}

const search = (coord: Coordinate, grid: Grid, visited: Set<string> = new Set()): Coordinate | null => {
  if (visited.has(coord.toString())) return null;
  if (isMiss(grid, coord)) return null;
  if (isUnknown(grid, coord)) return coord;

  const adjacents = getAdjacents(coord, grid.length, grid[0].length);
  const adjacentHits = adjacents.filter(c => isHit(grid, c));

  if (adjacentHits.length === 0) {
    const idx = randInt(0, adjacents.length - 1);
    return adjacents[idx];
  }

  visited = visited.add(coord.toString());
  // if x coordinate of an adjacent hit are the same, means ship is oriented horizontally. so guess an adjacent column
  // if y coordinate of an adjacent hit are the same, means ship is oriented vertically. so guess an adjacent row
  if (coord[0] === adjacentHits[0][0]) {
    for (const adjacent of adjacents.filter(c => coord[0] === c[0])) {
      const nextGuess = search(adjacent, grid, visited);
      if (nextGuess) return nextGuess;
    }
  } else if (coord[1] === adjacentHits[0][1]) {
    for (const adjacent of adjacents.filter(c => coord[1] === c[1])) {
      const nextGuess = search(adjacent, grid, visited);
      if (nextGuess) return nextGuess;
    }
  }
  
  return null;
}

const getAdjacents = (coord: Coordinate, numRows: number, numCols: number): Coordinate[] => {
  const adj: Coordinate[] = [[coord[0] - 1, coord[1]], [coord[0] + 1, coord[1]], [coord[0], coord[1] - 1], [coord[0], coord[1] + 1]];
    
  return adj.filter(c => c[0] >= 0 && c[0] < numRows && c[1] >= 0 && c[1] < numCols);
}

export { DEFAULT_ROWS, DEFAULT_COLS, SHIP_TYPES, computerGuess, genGrid, genShipPlacement, getShipAt, isShipAt, isSunk, makePlayer };
export type  { CellInfo, GameState, Grid, Player, Ship, ShipSegment, ShipTypes, Coordinate, Direction };