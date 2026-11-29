
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './styles/Home.css'

function Home() {
    const [produtoSelected, setProdutoSelected] = useState(null)
    const navigate = useNavigate()

    const [produtos, setProdutos] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')

    useEffect(() => {
        async function buscarProdutos() {
            try {
                const response = await api.get('/products')
                setProdutos(response.data)
            } catch (error) {
                console.error(error)
                setErro('Não foi possível carregar os produtos.')
            } finally {
                setCarregando(false)
            }
        }

        buscarProdutos()
    }, [])

    function formatarPreco(preco) {
        return Number(preco).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })
    }

    return (
        <main className="home">

            {/* BANNER PRINCIPAL */}
            <section className="hero">
                <div className="hero-content">
                    <span className="hero-label">
                        ARARA BRASIL — CULTURA MUSICAL
                    </span>

                    <h1>
                        O som do Brasil,
                        <br />
                        <span>em  cd e vinil.</span>
                    </h1>

                    <div className="hero-line"></div>

                    <p>
                        Descubra discos, artistas e histórias
                        que merecem continuar sendo ouvidas.
                    </p>

                    <a href="#colecao" className="hero-button">
                        Explorar coleção <span>→</span>
                    </a>
                </div>

                <div className="hero-art" aria-hidden="true">
                    <div className="vinyl-record">
                        <div className="vinyl-center">
                            <span></span>
                        </div>
                    </div>

                    <div className="hero-accent hero-accent-green"></div>
                    <div className="hero-accent hero-accent-yellow"></div>
                </div>
            </section>

            {/* CATÁLOGO */}
            <section className="collection-section" id="colecao">
                <div className="section-heading">
                    <div>
                        <span className="section-label">NOSSA SELEÇÃO</span>
                        <h2>Discos em destaque</h2>
                    </div>

                    <span className="section-decoration"></span>
                </div>

                {carregando && (
                    <p className="catalog-message">
                        Carregando coleção...
                    </p>
                )}

                {erro && (
                    <p className="catalog-error">{erro}</p>
                )}

                {!carregando && !erro && produtos.length === 0 && (
                    <p className="catalog-message">
                        Ainda não há discos cadastrados.
                    </p>
                )}

                <div className="products-grid">
                    {produtos.map(produto => (
                        <article className="product-card" key={produto.id}>
                            <div className="product-image">
                                {produto.imagem ? (
                                    <img
                                        src={produto.imagem}
                                        alt={produto.nome}
                                        onError={e => {
                                            e.currentTarget.style.display = 'none'
                                        }}
                                    />
                                ) : (
                                    <span className="no-image">
                                        ARARA BRASIL
                                    </span>
                                )}

                                <span className="product-format">
                                    {produto.formato}
                                </span>
                            </div>

                            <div className="product-info">
                                <p className="product-artist">
                                    {produto.artista}
                                </p>

                                <h3>{produto.nome}</h3>

                                <div className="product-bottom">
                                    <strong>
                                        {formatarPreco(produto.preco)}
                                    </strong>

                                    <button
                                        onClick={() => setProdutoSelected(produto)}
                                    >
                                        Ver disco <span>→</span>
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* SEÇÃO EDITORIAL */}
            <section className="editorial-section" id="sobre">
                <div className="editorial-decoration">
                    <div className="editorial-circle"></div>
                </div>

                <div className="editorial-content">
                    <span className="section-label">
                        ARARA BRASIL
                    </span>

                    <h2>
                        Discos que
                        <br />
                        contam histórias.
                    </h2>

                    <div className="editorial-line"></div>

                    <p>
                        A música vai além do som...
                        Preservando a cultura nacional do Brasil.
                    </p>
                </div>
            </section>

            {/* RODAPÉ */}
            <footer className="home-footer">
                <div className="footer-benefit">
                    <span className="benefit-icon">✳</span>
                    <p>Entrega para todo o Brasil</p>
                </div>

                <div className="footer-benefit">
                    <span className="benefit-icon">✓</span>
                    <p>Compra segura</p>
                </div>

                <div className="footer-benefit">
                    <span className="benefit-icon">▤</span>
                    <p>Pagamento facilitado</p>
                </div>

                <div className="footer-brand">
                    ARARA <strong>BRASIL</strong>
                </div>
            </footer>

            {/* MODAL DO PRODUTO */}
            {produtoSelected && (
                <div
                    className="modal-overlay"
                    onClick={() => setProdutoSelected(null)}
                >
                    <div
                        className="product-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            className="close-modal"
                            onClick={() => setProdutoSelected(null)}
                            aria-label="Fechar detalhes do produto"
                        >
                            ✕
                        </button>

                        {produtoSelected.imagem && (
                            <img
                                className="modal-product-image"
                                src={produtoSelected.imagem}
                                alt={produtoSelected.nome}
                            />
                        )}

                        <span className="section-label">
                            {produtoSelected.formato}
                        </span>

                        <h2>{produtoSelected.nome}</h2>

                        <p className="modal-artist">
                            {produtoSelected.artista}
                        </p>

                        <div className="modal-divider"></div>

                        <p>
                            <strong>Condição:</strong> {produtoSelected.condicao}
                        </p>

                        <p>
                            <strong>Gênero:</strong> {produtoSelected.genero || 'Não informado'}
                        </p>

                        <p>
                            <strong>Ano:</strong> {produtoSelected.ano_lancamento || 'Não informado'}
                        </p>

                        <p>
                            <strong>Estoque:</strong> {produtoSelected.estoque}
                        </p>

                        {produtoSelected.descricao && (
                            <p className="modal-description">
                                {produtoSelected.descricao}
                            </p>
                        )}

                        <h3 className="modal-price">
                            {formatarPreco(produtoSelected.preco)}
                        </h3>

                        <button
                            className="modal-buy-button"
                            disabled={produtoSelected.estoque <= 0}
                            onClick={() => navigate('/pagar', {
                                state: {
                                    productId: produtoSelected.id
                                }
                            })}
                        >
                            {produtoSelected.estoque <= 0
                                ? 'Produto indisponível'
                                : 'Comprar agora'}
                        </button>
                    </div>
                </div>
            )}

        </main>
    )
}

export default Home
