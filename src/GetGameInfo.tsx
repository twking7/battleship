import { useState } from 'react'

import {DEFAULT_COLS, DEFAULT_ROWS} from './game'

type GetGameInfoProps = {
  onSubmit: (playerName: string, numRows: number, numCols: number) => void;
}

function GetGameInfo(props: GetGameInfoProps) {
  const { onSubmit } = props;

  const [error, setError] = useState<string | null>(null);
  
  const onAction = (formData: FormData) => {
    const playerName = formData.get("playerName")?.toString();

    if (playerName) {
      setError(null);
      onSubmit(playerName, DEFAULT_ROWS, DEFAULT_COLS);
    } else {
      setError("Player name is required");
    }
  };

  return (
    <form action={onAction}>
      {error && <p style={{color: 'red'}}>{error}</p>}
      <label>
        Player Name:
        <input type="text" name="playerName" />
      </label>
      <button type="submit">Go!</button>
    </form>
  )
}

export default GetGameInfo;