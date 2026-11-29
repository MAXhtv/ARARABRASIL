const db=require ('../config/database')
const express=require('express')
const router=express.Router()

const autenticar=require('../middlewares/autenticacao')
const autorizar=require('../middlewares/autorizacao')

//GET primario
router.get('/', async (req, res)=>{
    try{
        const [products]=await db.query(
            'SELECT * FROM produtos'
        )
        res.status(200).json(products)
    } catch (error){
        console.error(error)
        res.status(500).json({
            message:'ERROR ao buscar produtos'
        })
    }
})


//GET secundario (buscar por id)
router.get('/:id', async (req, res)=>{
    try {
        const id=req.params.id
        const [products]=await db.query(
            'SELECT * FROM produtos WHERE id=?',
            [id]
        )
        if (products.length===0){
            return res.status(404).json({
                message:'ERROR, produto inexistente'
            })
        }
        res.status(200).json(products[0])
    } catch (error){
        console.error(error)
        res.status(500).json({
            message:'ERROR ao buscar produtos por id'
        })
    }
})

//POST (cadastrar novo produto)
router.post('/newProduct', autenticar, autorizar('admin'), async (req, res)=>{
    try{
        const {
            nome,
            artista,
            formato,
            genero,
            preco,
            estoque,
            condicao,
            ano_lancamento,
            descricao,
            imagem
        } =req.body
        if (
            typeof nome !=='string' || !nome.trim() ||
            typeof artista !== 'string' || !artista.trim() ||
            !['vinyl', 'cd'].includes(formato) ||
            !['novo', 'usado'].includes(condicao) ||
            typeof preco !=='number' ||
            !Number.isFinite(preco) ||
            preco <=0 ||
            (estoque !== undefined && (!Number.isInteger(estoque) || estoque <0))
        ) {
            return res.status(400).json ({
                message:'dados invalidos'
            })
        } const [result]=await db.execute(
            `INSERT INTO produtos
            (nome, artista, formato, genero, preco, estoque,
            condicao, ano_lancamento, descricao, imagem)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                artista.trim(),
                formato,
                genero ?? null,
                preco,
                estoque ?? 0,
                condicao,
                ano_lancamento ?? null,
                descricao ?? null,
                imagem ?? null
            ]
        )
        return res.status(201).json({
            message: 'produto cadastrado com sucesso',
            productId: result.insertId
        })
    }
    catch(error){
        console.error('nao foi possivel cadastrar o produto', error)
        return res.status(500).json({
            message:'erro interno ao tentar cadastrar produto'
        })
    }
})

module.exports = router