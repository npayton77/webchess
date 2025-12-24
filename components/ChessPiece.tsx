'use client'

type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
type PieceColor = 'w' | 'b'

interface ChessPieceProps {
  type: PieceType
  color: PieceColor
  size?: number
}

const pieceSymbols: Record<PieceColor, Record<PieceType, string>> = {
  w: {
    k: '♔',
    q: '♕',
    r: '♖',
    b: '♗',
    n: '♘',
    p: '♙',
  },
  b: {
    k: '♚',
    q: '♛',
    r: '♜',
    b: '♝',
    n: '♞',
    p: '♟',
  },
}

export default function ChessPiece({ type, color, size = 60 }: ChessPieceProps) {
  const symbol = pieceSymbols[color][type]
  
  return (
    <span
      className="chess-piece select-none"
      style={{
        fontSize: size * 0.85,
        lineHeight: 1,
        color: color === 'w' ? '#fff' : '#1a1a2e',
        textShadow: color === 'w' 
          ? '0 2px 4px rgba(0,0,0,0.3), 0 0 1px rgba(0,0,0,0.5)' 
          : '0 2px 4px rgba(0,0,0,0.2), 0 0 2px rgba(255,255,255,0.3)',
        filter: color === 'w' ? 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' : 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))',
      }}
    >
      {symbol}
    </span>
  )
}

