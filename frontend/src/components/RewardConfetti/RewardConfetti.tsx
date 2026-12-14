import './RewardConfetti.css'

const sides = ['start', 'end'] as const
const pieces = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] as const

export function RewardConfetti() {
  return (
    <div className="reward-confetti" aria-hidden="true">
      {sides.map((side) => (
        <span key={side} className={`reward-confetti-stream reward-confetti-stream--${side}`}>
          {pieces.map((piece) => <span key={piece} />)}
        </span>
      ))}
    </div>
  )
}
