import { Link } from 'react-router'
import './Brand.css'

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Emotions — página inicial">
      <img
        className="brand-mark"
        src={`${import.meta.env.BASE_URL}spectrum-ribbon.png`}
        alt=""
        width={42}
        height={42}
      />
      <span>emotions<span className="brand-dot">.</span></span>
    </Link>
  )
}
