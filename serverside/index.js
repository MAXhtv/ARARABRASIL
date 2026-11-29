//inicializacao
const express = require('express')
const app=express()
const cors=require('cors')
const port=8080


//rotas
const products=require('./src/rotas/products')
const users=require('./src/rotas/users')
const orders=require('./src/rotas/orders')
const auth=require('./src/rotas/auth')

app.use(cors())
app.use(express.json())

app.use('/apiP/v1P/auth', auth)
app.use('/apiP/v1P/users', users)
app.use('/apiP/v1P/orders', orders)
app.use('/apiP/v1P/products', products)


app.get('/', (req, res)=>{
    console.log('recebi uma req')
    res.send('Ola')
})

//console.log(app)
app.listen(port, ()=>{
    console.log(`aplicacao no ar na porta ${port}`)
})