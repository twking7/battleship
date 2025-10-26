import Cell from './Cell'
import { Grid, Ship, isShipAt } from './game'

interface ShipMapProps {
  numRows: number;
  numCols: number;
  ships: Ship[];
  grid: Grid;
}

const intToLetter = (num: number): string => {
  return String.fromCharCode(65 + num);
}

function ShipMap(props: ShipMapProps) {
  const { numRows, numCols, ships, grid } = props;

  const header = Array(numCols + 1).fill(null).map((_, i) => {
    if (i === 0) return <Cell color='white' />;
    return <Cell color='white' text={i.toString()} />
  });
  const rows = Array(numRows).fill(null).map((_, i) => Array(numCols + 1).fill(null).map((_, j) => {
    if (j === 0) return <Cell color='white' text={intToLetter(i)} />;
    
    const dot = grid[i][j-1] === 'hit' ? 'red' : undefined;

    if (isShipAt([i, j-1], ships)) return <Cell dot={dot} color='black' />;
    return <Cell dot={dot} />
  }));

  return (
    <div className="grid-container">
      <div className="grid-row">
        {header}
      </div>
      {rows.map((row, i) => <div className="grid-row" key={i}>{row}</div>)}
    </div>
  )
}

export default ShipMap;