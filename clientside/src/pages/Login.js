
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './styles/Login.css'

function Login() {
    const navigate = useNavigate()

    const [modo, setModo] = useState('login')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [erro, setErro] = useState('')
    const [sucesso, setSucesso] = useState('')
    const [carregando, setCarregando] = useState(false)

    async function enviarFormulario(e) {
        e.preventDefault()

        setErro('')
        setSucesso('')
        setCarregando(true)

        try {
            if (modo === 'login') {
                const response = await api.post('/auth/login', {
                    username,
                    password
                })

                const { token, user } = response.data

                sessionStorage.setItem('token', token)
                sessionStorage.setItem('user', JSON.stringify(user))

                navigate('/')
            } else {
                await api.post('/users/newUser', {
                    username,
                    password
                })

                setSucesso('Conta criada com sucesso! Faça seu login.')
                setModo('login')
                setPassword('')
            }
        } catch (error) {
            console.error(error)

            setErro(
                error.response?.data?.message ||
                'Ocorreu um erro. Tente novamente.'
            )
        } finally {
            setCarregando(false)
        }
    }

    function trocarModo(novoModo) {
        setModo(novoModo)
        setErro('')
        setSucesso('')
        setPassword('')
    }

    return (
        <main className="login-page">

            <section className="login-layout">

                {/* APRESENTAÇÃO DA MARCA */}
                <div className="login-presentation">

                    <div className="login-brand">
                        <svg
                            viewBox="0 0 100 100"
                            className="login-arara"
                            aria-hidden="true"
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

                        <div>
                            <h1>ARARA</h1>
                            <span>BRASIL</span>
                        </div>
                    </div>

                    <div className="login-presentation-text">
                        <span className="login-eyebrow">
                            CULTURA • MÚSICA • COLECIONISMO
                        </span>

                        <h2>
                            Música que
                            <br />
                            <em>atravessa gerações.</em>
                        </h2>

                        <div className="login-decoration"></div>

                        <p>
                            Explore nossa coleção e descubra discos
                            que merecem fazer parte da sua história.
                        </p>
                    </div>

                    <div className="login-record">
                        <div className="login-record-center"></div>
                    </div>

                    <span className="login-presentation-footer">
                        ARARA BRASIL © 2026
                    </span>

                </div>

                {/* FORMULÁRIO */}
                <div className="login-form-area">

                    <div className="login-card">

                        <div className="login-heading">
                            <span className="login-small-label">
                                SUA CONTA ARARA BRASIL
                            </span>

                            <h2>
                                {modo === 'login'
                                    ? 'Bem-vindo de volta.'
                                    : 'Faça parte da coleção.'}
                            </h2>

                            <p>
                                {modo === 'login'
                                    ? 'Entre na sua conta para continuar.'
                                    : 'Crie sua conta e explore nossa coleção.'}
                            </p>
                        </div>

                        <div className="login-tabs">
                            <button
                                type="button"
                                className={modo === 'login' ? 'active' : ''}
                                onClick={() => trocarModo('login')}
                            >
                                Entrar
                            </button>

                            <button
                                type="button"
                                className={modo === 'cadastro' ? 'active' : ''}
                                onClick={() => trocarModo('cadastro')}
                            >
                                Cadastrar
                            </button>
                        </div>

                        <form
                            className="login-form"
                            onSubmit={enviarFormulario}
                        >
                            <label htmlFor="username">
                                Nome de usuário
                            </label>

                            <input
                                id="username"
                                type="text"
                                placeholder="Digite seu usuário"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                required
                            />

                            <label htmlFor="password">
                                Senha
                            </label>

                            <input
                                id="password"
                                type="password"
                                placeholder="Digite sua senha"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                minLength={8}
                                required
                            />

                            {erro && (
                                <p className="login-error">{erro}</p>
                            )}

                            {sucesso && (
                                <p className="login-success">{sucesso}</p>
                            )}

                            <button
                                type="submit"
                                className="login-submit"
                                disabled={carregando}
                            >
                                {carregando
                                    ? 'Aguarde...'
                                    : modo === 'login'
                                        ? 'Entrar na conta'
                                        : 'Criar minha conta'
                                }
                                <span>→</span>
                            </button>
                        </form>

                        <div className="login-card-footer">
                            <span>ARARA BRASIL</span>
                            <span>FEITO PARA QUEM AMA MÚSICA.</span>
                        </div>

                    </div>

                </div>

            </section>

        </main>
    )
}

export default Login
