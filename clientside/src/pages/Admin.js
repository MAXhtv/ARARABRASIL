
import { useState } from 'react'
import api from '../services/api'
import './styles/Admin.css'

function Admin() {
    const formularioInicial = {
        nome: '',
        artista: '',
        formato: 'vinyl',
        genero: '',
        preco: '',
        estoque: '',
        condicao: 'novo',
        ano_lancamento: '',
        descricao: '',
        imagem: ''
    }

    const [formulario, setFormulario] = useState(formularioInicial)
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    function atualizarCampo(e) {
        const { name, value } = e.target

        setFormulario(prev => ({
            ...prev,
            [name]: value
        }))
    }

    async function cadastrarProduto(e) {
        e.preventDefault()

        setMensagem('')
        setErro('')
        setCarregando(true)

        try {
            const dadosProduto = {
                ...formulario,
                preco: Number(formulario.preco),
                estoque: Number(formulario.estoque),
                ano_lancamento: formulario.ano_lancamento
                    ? Number(formulario.ano_lancamento)
                    : null
            }

            await api.post('/products/newProduct', dadosProduto)

            setMensagem('Produto cadastrado com sucesso!')
            setFormulario({ ...formularioInicial })
        } catch (error) {
            console.error(error)

            setErro(
                error.response?.data?.message ||
                'Erro ao cadastrar produto.'
            )
        } finally {
            setCarregando(false)
        }
    }

    return (
        <main className="admin">
            <header className="admin-header">
                <div>
                    <span className="admin-eyebrow">
                        ARARA BRASIL / ADMINISTRAÇÃO
                    </span>

                    <h1>Painel administrativo</h1>

                    <p>
                        Gerencie o catálogo e adicione novos discos à loja.
                    </p>
                </div>

                <div className="admin-header-mark">
                    <span>AB</span>
                </div>
            </header>

            <section className="admin-section">
                <div className="admin-section-heading">
                    <div>
                        <span className="admin-number">01 / CATÁLOGO</span>
                        <h2>Adicionar produto</h2>
                        <p>Preencha as informações do novo disco.</p>
                    </div>

                    <span className="admin-status">
                        Novo cadastro
                    </span>
                </div>

                <form onSubmit={cadastrarProduto}>
                    <div className="admin-form-group">
                        <h3>Informações do disco</h3>

                        <div className="admin-fields">
                            <label>
                                Nome do álbum
                                <input
                                    name="nome"
                                    value={formulario.nome}
                                    onChange={atualizarCampo}
                                    placeholder="Ex: Clube da Esquina"
                                    required
                                />
                            </label>

                            <label>
                                Artista
                                <input
                                    name="artista"
                                    value={formulario.artista}
                                    onChange={atualizarCampo}
                                    placeholder="Nome do artista"
                                    required
                                />
                            </label>

                            <label>
                                Formato
                                <select
                                    name="formato"
                                    value={formulario.formato}
                                    onChange={atualizarCampo}
                                >
                                    <option value="vinyl">Vinil</option>
                                    <option value="cd">CD</option>
                                </select>
                            </label>

                            <label>
                                Gênero musical
                                <input
                                    name="genero"
                                    value={formulario.genero}
                                    onChange={atualizarCampo}
                                    placeholder="Ex: MPB, Rock, Jazz"
                                />
                            </label>

                            <label>
                                Condição
                                <select
                                    name="condicao"
                                    value={formulario.condicao}
                                    onChange={atualizarCampo}
                                >
                                    <option value="novo">Novo</option>
                                    <option value="usado">Usado</option>
                                </select>
                            </label>

                            <label>
                                Ano de lançamento
                                <input
                                    type="number"
                                    name="ano_lancamento"
                                    value={formulario.ano_lancamento}
                                    onChange={atualizarCampo}
                                    placeholder="Ex: 1972"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="admin-form-group">
                        <h3>Preço e disponibilidade</h3>

                        <div className="admin-fields">
                            <label>
                                Preço (R$)
                                <input
                                    type="number"
                                    name="preco"
                                    min="0.01"
                                    step="0.01"
                                    value={formulario.preco}
                                    onChange={atualizarCampo}
                                    placeholder="0,00"
                                    required
                                />
                            </label>

                            <label>
                                Quantidade em estoque
                                <input
                                    type="number"
                                    name="estoque"
                                    min="0"
                                    step="1"
                                    value={formulario.estoque}
                                    onChange={atualizarCampo}
                                    placeholder="0"
                                    required
                                />
                            </label>
                        </div>
                    </div>

                    <div className="admin-form-group">
                        <h3>Detalhes adicionais</h3>

                        <div className="admin-fields admin-fields-single">
                            <label>
                                Descrição
                                <textarea
                                    name="descricao"
                                    value={formulario.descricao}
                                    onChange={atualizarCampo}
                                    placeholder="Conte um pouco sobre este disco..."
                                />
                            </label>

                            <label>
                                URL da imagem
                                <input
                                    type="url"
                                    name="imagem"
                                    placeholder="https://..."
                                    value={formulario.imagem}
                                    onChange={atualizarCampo}
                                />
                            </label>
                        </div>
                    </div>

                    {mensagem && (
                        <p className="admin-success">{mensagem}</p>
                    )}

                    {erro && (
                        <p className="admin-error">{erro}</p>
                    )}

                    <div className="admin-form-footer">
                        <p>
                            Confira os dados antes de cadastrar o produto.
                        </p>

                        <button type="submit" disabled={carregando}>
                            {carregando
                                ? 'Cadastrando...'
                                : 'Cadastrar produto'}
                        </button>
                    </div>
                </form>
            </section>

            <footer className="admin-footer">
                ARARA BRASIL — PAINEL DE GERENCIAMENTO
            </footer>
        </main>
    )
}

export default Admin
