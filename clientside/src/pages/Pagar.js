
import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../services/api'
import './styles/Pagar.css'

const formularioInicial = {
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    postal_code: '',
    street: '',
    address_number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: ''
}

function Pagar() {
    const location = useLocation()
    const navigate = useNavigate()

    const productId = location.state?.productId

    const [produto, setProduto] = useState(null)
    const [formulario, setFormulario] = useState(formularioInicial)

    const [carregando, setCarregando] = useState(true)
    const [enviando, setEnviando] = useState(false)
    const [erro, setErro] = useState('')
    const [pix, setPix] = useState(null)
    const [mensagem, setMensagem] = useState('')

    useEffect(() => {
        async function buscarProduto() {
            if (!productId) {
                setErro('Nenhum produto foi selecionado.')
                setCarregando(false)
                return
            }

            try {
                const response = await api.get(`/products/${productId}`)
                setProduto(response.data)
            } catch (error) {
                console.error(error)
                setErro('Não foi possível encontrar o produto.')
            } finally {
                setCarregando(false)
            }
        }

        buscarProduto()
    }, [productId])

    function atualizarCampo(e) {
        const { name, value } = e.target

        setFormulario(prev => ({
            ...prev,
            [name]: value
        }))
    }

    async function finalizarCompra(e) {
        e.preventDefault()

        setErro('')
        setMensagem('')
        setEnviando(true)

        try {
            const dadosPedido = {
                product_id: Number(productId),
                ...formulario
            }

            const response = await api.post('/orders', dadosPedido)

            setPix({
                ...response.data.payment,
                order_id:response.data.order_id
            })
            setMensagem('Pedido criado! Agora realize o pagamento via PIX.')
        } catch (error) {
            console.error(error)

            setErro(
                error.response?.data?.message ||
                'Não foi possível finalizar o pedido.'
            )
        } finally {
            setEnviando(false)
        }
    }

    async function copiarPix() {
        if (!pix?.pix_code) return

        try {
            await navigator.clipboard.writeText(pix.pix_code)
            setMensagem('Código PIX copiado!')
        } catch {
            setErro('Não foi possível copiar o código PIX.')
        }
    }

    const preco = Number(produto?.preco || 0)

    if (carregando) {
        return <main className="checkout"><p>Carregando produto...</p></main>
    }

    if (erro && !produto) {
        return (
            <main className="checkout">
                <h2>{erro}</h2>
                <button onClick={() => navigate('/')}>
                    Voltar à loja
                </button>
            </main>
        )
    }

    if (pix) {
        return (
            <main className="checkout">
                <section className="pix-result">
                    <h1>Pedido realizado!</h1>
                    <p>{mensagem}</p>

                    <h2>Pagamento via PIX</h2>

                    <p>Pedido #{pix.order_id}</p>

                    <div className="pix-code">
                        <textarea
                            readOnly
                            value={pix.pix_code || ''}
                        />

                        <button onClick={copiarPix}>
                            Copiar código PIX
                        </button>
                    </div>

                    <p className="checkout-warning">
                        Seu pedido ainda depende da confirmação do pagamento.
                    </p>

                    <button
                        className="checkout-secondary"
                        onClick={() => navigate('/')}
                    >
                        Voltar à loja
                    </button>
                </section>
            </main>
        )
    }

    return (
        <main className="checkout">
            <header className="checkout-header">
                <h1>Finalizar compra</h1>
                <p>Estamos quase lá! Confira seu pedido e informe seus dados.</p>
            </header>

            <div className="checkout-layout">

                <section className="checkout-form-section">
                    <h2>Dados de entrega</h2>

                    <form onSubmit={finalizarCompra}>
                        <div className="checkout-fields">

                            <label>
                                Nome completo
                                <input
                                    name="customer_name"
                                    value={formulario.customer_name}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                E-mail
                                <input
                                    type="email"
                                    name="customer_email"
                                    value={formulario.customer_email}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                Telefone
                                <input
                                    type="tel"
                                    name="customer_phone"
                                    value={formulario.customer_phone}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                CEP
                                <input
                                    name="postal_code"
                                    value={formulario.postal_code}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label className="field-wide">
                                Rua / Avenida
                                <input
                                    name="street"
                                    value={formulario.street}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                Número
                                <input
                                    name="address_number"
                                    value={formulario.address_number}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                Complemento
                                <input
                                    name="complement"
                                    value={formulario.complement}
                                    onChange={atualizarCampo}
                                />
                            </label>

                            <label>
                                Bairro
                                <input
                                    name="neighborhood"
                                    value={formulario.neighborhood}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                Cidade
                                <input
                                    name="city"
                                    value={formulario.city}
                                    onChange={atualizarCampo}
                                    required
                                />
                            </label>

                            <label>
                                Estado (UF)
                                <input
                                    name="state"
                                    value={formulario.state}
                                    onChange={atualizarCampo}
                                    maxLength={2}
                                    placeholder="PE"
                                    required
                                />
                            </label>

                        </div>

                        {erro && <p className="checkout-error">{erro}</p>}

                        <button
                            className="checkout-submit"
                            type="submit"
                            disabled={enviando || produto.estoque <= 0}
                        >
                            {enviando
                                ? 'Processando pedido...'
                                : 'Finalizar pedido com PIX'}
                        </button>

                        {produto.estoque <= 0 && (
                            <p className="checkout-error">
                                Produto sem estoque disponível.
                            </p>
                        )}
                    </form>
                </section>

                <aside className="checkout-summary">
                    <h2>Resumo do pedido</h2>

                    {produto.imagem && (
                        <img
                            src={produto.imagem}
                            alt={produto.nome}
                            onError={e => {
                                e.currentTarget.style.display = 'none'
                            }}
                        />
                    )}

                    <h3>{produto.nome}</h3>
                    <p>{produto.artista}</p>
                    <p>Formato: {produto.formato}</p>
                    <p>Condição: {produto.condicao}</p>

                    <div className="summary-total">
                        <span>Total</span>
                        <strong>
                            {preco.toLocaleString('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                            })}
                        </strong>
                    </div>

                    <p className="summary-payment">
                        <strong>Pagamento:</strong> PIX
                    </p>
                </aside>

            </div>
        </main>
    )
}

export default Pagar
