import { Link } from 'react-router-dom'
import cercaLogo from '../assets/cerca-logo.png'

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Cerca, inicio">
      <span className="brand-mark-frame" aria-hidden="true">
        <img className="brand-mark" src={cercaLogo} alt="" />
      </span>
      <span>Cerca</span>
    </Link>
  )
}
