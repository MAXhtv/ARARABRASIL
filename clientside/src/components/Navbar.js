
import { Link } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
    return (
        <header className="navbar">
            <Link to="/" className="navbar-brand">
                <svg
                    className="arara-symbol"
                    viewBox="0 0 100 100"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Símbolo abstrato de arara"
                    role="img"
                >
                    <path
                        d="M24 76 C10 57 20 25 48 13 C66 5 84 15 83 31 C81 44 68 49 57 44 C69 57 65 78 49 88 C40 94 29 87 24 76Z"
                        fill="none"
                        stroke="#16A34A"
                        strokeWidth="7"
                        strokeLinecap="round"
                    />
                    <path
                        d="M48 13 C60 23 65 34 57 44 C74 39 83 31 83 31"
                        fill="none"
                        stroke="#FACC15"
                        strokeWidth="7"
                        strokeLinecap="round"
                    />
                    <path
                        d="M24 76 C39 66 48 54 57 44"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                    <circle cx="66" cy="25" r="3.5" fill="#FFFFFF"/>
                </svg>

                <span className="brand-name">
                    ARARA
                    <strong>BRASIL</strong>
                </span>
            </Link>

            <nav className="nav-links">
                <Link to="/" className="nav-active">Início</Link>
                <a href="/#colecao">Catálogo</a>
                <a href="/#sobre">Sobre</a>
                <Link to="/login" className="nav-login">Minha conta</Link>
            </nav>
        </header>
    )
}

export default Navbar
