const jwt = require('jsonwebtoken')

function autenticar(req, res, next) {

    const authHeader = req.headers.authorization

    if (!authHeader) {
        return res.status(401).json({
            message: 'token nao informado'
        })
    }

    const partes = authHeader.split(' ')

    if (
        partes.length !== 2 ||
        partes[0] !== 'Bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            message: 'formato de token invalido'
        })
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: 'JWT_SECRET nao configurado'
        })
    }

    try {
        const decoded = jwt.verify(
            partes[1],
            process.env.JWT_SECRET
        )

        req.user = decoded

        next()

    } catch (error) {
        return res.status(401).json({
            message: 'token invalido ou expirado'
        })
    }
}

module.exports = autenticar