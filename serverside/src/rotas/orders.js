//AI VERSION
const express = require('express')
const router = express.Router()
const db = require('../config/database')

const autenticar = require('../middlewares/autenticacao')

// POST - Criar pedido e gerar cobrança Pix
router.post('/', autenticar, async (req, res) => {

    // 1. Receber os dados enviados pelo frontend
    const {
        product_id,
        customer_name,
        customer_email,
        customer_phone,
        postal_code,
        street,
        address_number,
        complement,
        neighborhood,
        city,
        state
    } = req.body

    // 2. Validar os campos obrigatórios
    const camposObrigatorios = [
        customer_name,
        customer_email,
        customer_phone,
        postal_code,
        street,
        address_number,
        neighborhood,
        city,
        state
    ]

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (
        !Number.isInteger(product_id) ||
        product_id <= 0 ||

        camposObrigatorios.some(
            campo =>
                typeof campo !== 'string' ||
                !campo.trim()
        ) ||

        !emailValido.test(customer_email.trim()) ||

        !/^[A-Za-z]{2}$/.test(state.trim()) ||

        (
            complement !== undefined &&
            complement !== null &&
            typeof complement !== 'string'
        )
    ) {
        return res.status(400).json({
            message: 'Dados invalidos ou incompletos'
        })
    }

    // Verificar se o token do gateway existe
    if (!process.env.TOKEN) {
        return res.status(500).json({
            message: 'Token do gateway de pagamento nao configurado'
        })
    }

    let connection
    let orderId

    try {

        // 3. Iniciar transação no MySQL
        connection = await db.getConnection()

        await connection.beginTransaction()

        // 4. Buscar produto e bloquear sua linha durante a transação
        const [products] = await connection.execute(
            `SELECT id, nome, preco, estoque
             FROM produtos
             WHERE id = ?
             FOR UPDATE`,
            [product_id]
        )

        if (products.length === 0) {
            await connection.rollback()

            return res.status(404).json({
                message: 'Produto nao encontrado'
            })
        }

        const product = products[0]

        // 5. Verificar estoque
        if (product.estoque <= 0) {
            await connection.rollback()

            return res.status(409).json({
                message: 'Produto sem estoque'
            })
        }

        // 6. Reservar uma unidade do produto
        await connection.execute(
            `UPDATE produtos
             SET estoque = estoque - 1
             WHERE id = ?`,
            [product.id]
        )

        // 7. Registrar pedido no banco
        const [orderResult] = await connection.execute(
            `INSERT INTO orders (
                user_id,
                product_id,
                product_name,
                amount,
                customer_name,
                customer_email,
                customer_phone,
                postal_code,
                street,
                address_number,
                complement,
                neighborhood,
                city,
                state,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.user_id,
                product.id,
                product.nome,
                product.preco,
                customer_name.trim(),
                customer_email.trim(),
                customer_phone.trim(),
                postal_code.trim(),
                street.trim(),
                address_number.trim(),
                complement?.trim() || null,
                neighborhood.trim(),
                city.trim(),
                state.trim().toUpperCase(),
                'pending'
            ]
        )

        orderId = orderResult.insertId

        // 8. Confirmar pedido e reserva de estoque no MySQL
        await connection.commit()

        // 9. Solicitar cobrança Pix ao gateway
        const pixResponse = await fetch(
            'https://www.juntosefaz.com.br/gateway/api/v1/pix',
            {
                method: 'POST',

                headers: {
                    'Authorization': `Bearer ${process.env.TOKEN}`,
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    amount: Number(product.preco),
                    currency: 'BRL',
                    reference: `order-${orderId}`,
                    method: 'pix'
                })
            }
        )

        const pixData = await pixResponse.json()

        // 10. Verificar resposta do gateway
        if (!pixResponse.ok) {
            throw new Error(
                `Erro no gateway: ${JSON.stringify(pixData)}`
            )
        }

        if (!pixData.id || !pixData.status || !pixData.pix_code) {
            throw new Error('Resposta incompleta do gateway Pix')
        }

        // 11. Registrar pagamento no MySQL
        const [paymentResult] = await db.execute(
            `INSERT INTO payments (
                order_id,
                gateway_payment_id,
                amount,
                status,
                pix_code,
                qr_code
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                orderId,
                pixData.id,
                Number(product.preco),
                pixData.status,
                pixData.pix_code,
                null
            ]
        )

        // 12. Responder ao frontend
        return res.status(201).json({
            message: 'Pedido criado e cobranca Pix gerada',

            order_id: orderId,

            payment_id: paymentResult.insertId,

            product: product.nome,

            amount: Number(product.preco),

            payment: {
                id: pixData.id,
                status: pixData.status,
                pix_code: pixData.pix_code,
                simulated: pixData.simulated
            }
        })

    } catch (error) {

        console.error('Erro ao criar pedido:', error)

        // 13. Se o pedido já foi confirmado no banco,
        // cancelar localmente e devolver o estoque.
        if (orderId && connection) {
            try {
                await connection.beginTransaction()

                const [cancelResult] = await connection.execute(
                    `UPDATE orders
                     SET status = 'cancelled'
                     WHERE order_id = ?
                     AND status = 'pending'`,
                    [orderId]
                )

                // Só devolver estoque se o pedido foi cancelado agora
                if (cancelResult.affectedRows === 1) {
                    await connection.execute(
                        `UPDATE produtos
                         SET estoque = estoque + 1
                         WHERE id = (
                             SELECT product_id
                             FROM orders
                             WHERE order_id = ?
                         )`,
                        [orderId]
                    )
                }

                await connection.commit()

            } catch (rollbackError) {
                try {
                    await connection.rollback()
                } catch (errorRollback) {
                    console.error('Erro no rollback:', errorRollback)
                }

                console.error(
                    'Erro ao cancelar pedido e restaurar estoque:',
                    rollbackError
                )
            }
        } else if (connection) {
            try {
                await connection.rollback()
            } catch (rollbackError) {
                console.error('Erro no rollback:', rollbackError)
            }
        }

        return res.status(500).json({
            message: 'Erro ao criar pedido ou gerar pagamento Pix'
        })

    } finally {

        // 14. Liberar conexão
        if (connection) {
            connection.release()
        }
    }
})



/* GET - Consultar pagamento de um pedido */
router.get('/:order_id/payment', autenticar, async (req, res) => {
    const orderId = Number(req.params.order_id)

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            message: 'ID do pedido inválido'
        })
    }

    try {
        // Buscar pedido e pagamento
        const [rows] = await db.execute(
            `SELECT
                o.order_id,
                o.user_id,
                o.status AS order_status,
                p.gateway_payment_id,
                p.status AS payment_status
             FROM orders o
             INNER JOIN payments p ON p.order_id = o.order_id
             WHERE o.order_id = ?`,
            [orderId]
        )

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'Pagamento não encontrado'
            })
        }

        const pedido = rows[0]

        // Verificar proprietário do pedido
        if (
            Number(pedido.user_id) !== Number(req.user.user_id) &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                message: 'Sem permissão para consultar este pagamento'
            })
        }

        // Se já estiver aprovado, retornar o resultado
        if (pedido.payment_status === 'approved') {
            return res.status(200).json({
                order_id: orderId,
                payment_status: 'approved',
                order_status: 'paid',
                confirmed: true
            })
        }

        // Consultar o gateway
        const gatewayResponse = await fetch(
            `https://www.juntosefaz.com.br/gateway/api/v1/pix/${encodeURIComponent(pedido.gateway_payment_id)}`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${process.env.TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        )

        const gatewayData = await gatewayResponse.json()

        if (!gatewayResponse.ok) {
            return res.status(502).json({
                message: 'Erro ao consultar pagamento no gateway'
            })
        }

        // Confirmar somente quando o gateway informar approved
        if (
            gatewayData.id === pedido.gateway_payment_id &&
            gatewayData.status === 'approved'
        ) {
            const connection = await db.getConnection()

            try {
                await connection.beginTransaction()

                await connection.execute(
                    `UPDATE payments
                     SET status = 'approved'
                     WHERE order_id = ?`,
                    [orderId]
                )

                await connection.execute(
                    `UPDATE orders
                     SET status = 'paid'
                     WHERE order_id = ?`,
                    [orderId]
                )

                await connection.commit()

            } catch (error) {
                await connection.rollback()
                throw error
            } finally {
                connection.release()
            }

            return res.status(200).json({
                order_id: orderId,
                payment_status: 'approved',
                order_status: 'paid',
                confirmed: true
            })
        }

        // Pagamento ainda não aprovado
        return res.status(200).json({
            order_id: orderId,
            payment_status: gatewayData.status || 'pending',
            order_status: pedido.order_status,
            confirmed: false,
            simulated: gatewayData.simulated === true
        })

    } catch (error) {
        console.error('Erro ao consultar pagamento:', error)

        return res.status(500).json({
            message: 'Erro interno ao consultar pagamento'
        })
    }
})


/* GET - Consultar pagamentos do usuário autenticado */
router.get('/payments', autenticar, async (req, res) => {
    try {
        let query
        let params = []

        if (req.user.role === 'admin') {
            query = `
                SELECT
                    p.payment_id,
                    p.order_id,
                    p.gateway_payment_id,
                    p.amount,
                    p.status,
                    o.customer_name,
                    o.customer_email
                FROM payments p
                INNER JOIN orders o ON o.order_id = p.order_id
                ORDER BY p.payment_id DESC
            `
        } else {
            query = `
                SELECT
                    p.payment_id,
                    p.order_id,
                    p.gateway_payment_id,
                    p.amount,
                    p.status,
                    o.customer_name,
                    o.customer_email
                FROM payments p
                INNER JOIN orders o ON o.order_id = p.order_id
                WHERE o.user_id = ?
                ORDER BY p.payment_id DESC
            `

            params = [req.user.user_id]
        }

        const [payments] = await db.execute(query, params)

        return res.status(200).json(payments)

    } catch (error) {
        console.error('Erro ao consultar pagamentos:', error)

        return res.status(500).json({
            message: 'Erro ao buscar pagamentos'
        })
    }
})
module.exports = router
