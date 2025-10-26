import Cell from './Cell'
import { Coordinate, Grid } from './game'

interface GuessMapProps {
  numRows: number;
  numCols: number;
  grid: Grid;
  onGuess?: (coord: Coordinate) => void;
}

const intToLetter = (num: number): string => {
  return String.fromCharCode(65 + num);
}

function GuessMap(props: GuessMapProps) {
  const { numRows, numCols, onGuess } = props;
  
  const header = Array(numCols + 1).fill(null).map((_, i) => {
    if (i === 0) return <Cell key={i} color='white' />;
    return <Cell color='white' text={i.toString()} />
  });
  const rows = Array(numRows).fill(null).map((_, i) => Array(numCols + 1).fill(null).map((_, j) => {
    if (j === 0) return <Cell key={i+j+1} color='white' text={intToLetter(i)} />;
    const dot = props.grid[i][j-1] === 'hit' ? 'red' : props.grid[i][j-1] === 'miss' ? 'white' : undefined;
    return <Cell key={i+j+1} dot={dot} onClick={onGuess && !dot ? () => onGuess([i, j-1]) : undefined} />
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

export default GuessMap;