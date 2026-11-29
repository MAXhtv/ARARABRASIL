const express=require('express')
const router=express.Router()
const db=require ('../config/database')
const bcrypt=require('bcryptjs')

//mid
const autenticar=require('../middlewares/autenticacao')
const autorizar=require('../middlewares/autorizacao')

//GET primario
router.get('/', autenticar, autorizar('admin'), async (req, res)=>{
    try{
        const [users]=await db.query(
            'SELECT user_id, username FROM users'
        )
        res.status(200).json(users)
    } catch (error){
        console.error(error)
        res.status(500).json({
            message:'ERROR ao buscar por usuarios'
        })
    }
})


//GET secundario (buscar por id)
router.get('/:id', autenticar, async (req, res)=>{
    try {
        const id=Number(req.params.id)
        if (id !==req.user.user_id){
            return res.status(403).json({
                message: 'error, voce nao tem permissao para acessar'
            })
        }
        const [users]=await db.query(
            'SELECT user_id, username FROM users WHERE user_id=?',
            [id]
        )
        if (users.length===0){
            return res.status(404).json({
                message:'ERROR, usuario inexistente'
            })
        }
        res.status(200).json(users[0])
    } catch (error){
        console.error(error)
        res.status(500).json({
            message:'ERROR ao buscar usuarios por id'
        })
    }
})

//POST (cadastrar novo usuario)
router.post('/newUser', async (req, res)=>{
    try{
        const {
            username,
            password
        } =req.body
        if (
            typeof username !=='string' || !username.trim() ||
            typeof password !== 'string' ||
            username.length <=0 ||
            password.length<8 ||
            password.length>72
        ) {
            return res.status(400).json ({
                message:'dados invalidos'
            })
        }
        const passHash=await bcrypt.hash(password, 12)
        const [result]=await db.execute(
            `INSERT INTO users
            (username, password)
            VALUES (?, ?)`,
            [
                username.trim(),
                passHash
            ]
        )
        return res.status(201).json({
            message: 'usuario cadastrado com sucesso',
            user_id: result.insertId
        })
    }
    catch(error){
        if (error.code==='ER_DUP_ENTRY'){
            return res.status(409).json({
                message:'Nome de usuario ja cadastrado'
            })
        }
        console.error('nao foi possivel cadastrar o produto', error)
        return res.status(500).json({
            message:'erro interno ao tentar cadastrar produto'
        })
    }
})

module.exports = router