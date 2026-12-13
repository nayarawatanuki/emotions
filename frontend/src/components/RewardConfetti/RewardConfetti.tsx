import './RewardConfetti.css'

const pieces = ['one', 'two', 'three', 'four', 'five', 'six']

export function RewardConfetti() {
  return (
    <div className="reward-confetti" aria-hidden="true">
      {pieces.map((piece) => <span key={piece} />)}
    </div>
  )
}
