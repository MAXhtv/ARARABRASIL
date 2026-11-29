const express=require('express')
const router=express.Router()
const db=require('../config/database')

const bcrypt=require('bcryptjs')
const jwt=require('jsonwebtoken')

//POST (para o login)
router.post('/login', async (req, res)=>{
    try{
        const {username, password}=req.body

        if (
            typeof username !=='string' ||
            typeof password !=='string' ||
            !username.trim() ||
            !password
        ) {
        return res.status(400).json({
            message:'dados invalidos'
        })
    }
    const [users]=await db.execute(
        `SELECT user_id, username, password, role
        FROM users
        WHERE username=?`,
        [username.trim()]
    )
    if (users.length===0){
        return res.status(401).json({
            message:'usuario ou senha incorreto'
        })
    }
    const user=users[0]
    const passMatch=await bcrypt.compare(
        password,
        user.password
    )
    if (!passMatch){
        return res.status(401).json({
            message:'usuario ou senha incorreto'
        })
    }
    if (!process.env.JWT_SECRET){
        return res.status(500).json({
            message:'JWT_SECRET nao configurado'
        })
    }
    const token=jwt.sign(
        {
            user_id:user.user_id,
            username:user.username,
            role:user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn:'1h'
        }
    )
    return res.status(200).json({
        message:'login sucesso',
        token,
        user:{
            user_id:user.user_id,
            username:user.username,
            role:user.role
        }
    })
} catch(error){
    console.error('erro no login', error)
    return res.status(500).json({
        message:'erro interno ao realizar login'
    })
}
})
module.exports=router