import React, { useState } from 'react';
import './App.css';
import { Coordinate, GameState, Grid, Ship, genShipPlacement, DEFAULT_COLS, DEFAULT_ROWS, computerGuess, makePlayer, getShipAt, isSunk } from './game'
import GetGameInfo from './GetGameInfo';
import GuessMap from './GuessMap';
import ShipMap from './ShipMap';
import ActivityLog from './ActivityLog';

const initGame = (playerName: string): GameState => {
  const player = makePlayer(playerName, genShipPlacement());
  
  return {
    player: player,
    computer: makePlayer('Computer', genShipPlacement()),
    gameOver: false,
    winner: null,
    activityLog: [],
  };
}

const coordToString = (coord: Coordinate): string => {
  return `${String.fromCharCode(65 + coord[0])}${coord[1] + 1}`;
}

const initGrid = (numRows: number, numCols: number): Grid => {
  return Array(numRows).fill(null).map(() => Array(numCols).fill('unknown'));
}

const allShipsSunk = (ships: Ship[], guessGrid: Grid): boolean => {
  return ships.every((ship) => {
    return ship.segments.every(segment => guessGrid[segment.coordinate[0]][segment.coordinate[1]] === 'hit')
  });
}

const isShipSunk = (ship: Ship, guessGrid: Grid): boolean => {
  return ship.segments.every(segment => guessGrid[segment.coordinate[0]][segment.coordinate[1]] === 'hit');
}

function App() {
  const [numRows, _setNumRows] = useState(DEFAULT_ROWS);
  const [numCols, _setNumCols] = useState(DEFAULT_COLS);
  const [playerName, setPlayerName] = useState<string | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<'player' | 'computer'>('player');

  const [playerShips, setPlayerShips] = useState<Ship[]>([]);
  const [computerShips, setComputerShips] = useState<Ship[]>([]);
  const [playerGrid, setPlayerGrid] = useState<Grid>(() => initGrid(numRows, numCols));
  const [computerGrid, setComputerGrid] = useState<Grid>(() => initGrid(numRows, numCols));
  
  const [lastComputerHit, setLastComputerHit] = useState<Coordinate | null>(null);
  const [lastComputerHitSunk, setLastComputerHitSunk] = useState<boolean>(false);
  
  const [winner, setWinner] = useState<string | null>(null);
  const [activityLog, setActivityLog] = useState<string[]>([]);
  
  const initGame = React.useCallback((playerName: string, _numRows: number, _numCols: number) => {
    setPlayerName(playerName);
    setPlayerShips(genShipPlacement());
    setComputerShips(genShipPlacement());
    setPlayerGrid(initGrid(numRows, numCols));
    setComputerGrid(initGrid(numRows, numCols));
    setWinner(null);
  }, [setPlayerName, setPlayerShips, setComputerShips, setPlayerGrid, setComputerGrid, setWinner, numRows, numCols]);

  const onGuess = React.useCallback((coord: Coordinate) => {  
    if (currentPlayer === 'computer') return;
    if (winner) return;

    const ship = getShipAt(coord, computerShips);

    const logs = [`You guessed ${coordToString(coord)}`];
    const newGrid = [...playerGrid];

    if (ship) {
      logs.push('HIT!');

      newGrid[coord[0]][coord[1]] = 'hit';

      if (isShipSunk(ship, playerGrid)) {
        logs.push(`You sunk the computer's ${ship.name}!`);
      }

      if (allShipsSunk(computerShips, newGrid)) {
        logs.push(`${playerName} wins!`);
        setWinner(playerName);
      }
    } else {
      newGrid[coord[0]][coord[1]] = 'miss';
      logs.push('MISS!');
    }

    setPlayerGrid(newGrid);
    logs.push('-------------------------------------------');
    setActivityLog([...logs, ...activityLog]);
    setCurrentPlayer('computer');
  }, [currentPlayer, setActivityLog, setPlayerGrid, setCurrentPlayer, computerShips, playerName, winner]);

  React.useEffect(() => {
    if (currentPlayer === 'player') return;
    if (winner) return;

    const compGuess = computerGuess(computerGrid, lastComputerHit, lastComputerHitSunk);
    const logs = [];

    const ship = getShipAt(compGuess, playerShips);
    logs.push(`Computer guessed ${coordToString(compGuess)}`);
    
    const newGrid = [...computerGrid];
    
    if (ship) {
      logs.push('HIT!');

      newGrid[compGuess[0]][compGuess[1]] = 'hit';

      if (isShipSunk(ship, newGrid)) {
        logs.push(`Computer sunk your ${ship.name}!`);
        setLastComputerHit(null);
        setLastComputerHitSunk(true);
      } else {
        setLastComputerHit(compGuess);
        setLastComputerHitSunk(false);
      }

      if (allShipsSunk(playerShips, newGrid)) {
        logs.push(`Computer wins!`);
        setWinner('Computer');
      }
    } else {
      logs.push('MISS!');
    
      newGrid[compGuess[0]][compGuess[1]] = 'miss';
    }

    setComputerGrid(newGrid);
    logs.push('-------------------------------------------');
    setActivityLog([...logs, ...activityLog]);
    setCurrentPlayer('player');
  }, [currentPlayer]);

  return (
    <div>
      {winner && (
        <div>
          <h1>{winner} wins!</h1>
          <div>
            <button onClick={() => initGame(playerName!, numRows, numCols)}>Play Again</button>
          </div>
        </div>
      )}
      <div style={{pointerEvents: winner ? 'none' : undefined}}>
        {playerName && (
          <div className='container'>
            <div className='column'>
              <h3>Computer's guesses:</h3>
              <GuessMap numRows={numRows} numCols={numCols} grid={computerGrid} />
              <br />
              <h3>Instructions:</h3>
              <div style={{textAlign: 'left'}}>
                <ul>
                  <li>Click on a cell on your guess grid (under 'Your guesses:'). A red dot means a hit, a white dot means a miss.</li>
                  <li>The computer player has the same ships as you.</li>
                  <li>You win if you sink all of the computer's ships before it sinks yours.</li>
                </ul>
              </div>
            </div>
            <div className='column'>
              <h3>Your guesses:</h3>
              <GuessMap numRows={numRows} numCols={numCols} grid={playerGrid} onGuess={onGuess} />
              <br />
              <h3>Your ships:</h3>
              <ShipMap numRows={numRows} numCols={numCols} grid={computerGrid} ships={playerShips} />
            </div>
            <div className='column'>
              <ActivityLog activityLog={activityLog} />
            </div>
          </div>
        )}
        {!playerName && <GetGameInfo onSubmit={initGame} />}
      </div>
    </div>
  );
}

export default App;
