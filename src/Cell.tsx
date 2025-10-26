const DEFAULT_BLUE = '#6CB4EE';

interface CellProps {
  dot?: 'red' | 'white';
  color?: string;
  text?: string;
  onClick?: () => void
}

function Cell(props: CellProps) {
  const { dot, color, text } = props;
  const onClick = props.onClick;
  const isClickable = !!onClick;

  return (
    <div className="cell" style={{backgroundColor: color || DEFAULT_BLUE, cursor: isClickable ? 'pointer' : 'default'}} onClick={onClick}>
      {dot && <div className="dot" style={{backgroundColor: dot}}></div>}
      {text && <div>{text}</div>}
    </div>
  );
}

export default Cell;