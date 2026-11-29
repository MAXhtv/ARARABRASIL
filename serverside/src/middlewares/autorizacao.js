function autorizar(...rolesAllowed){
    return (req, res, next)=>{
        if (!req.user){
            return res.status(401).json({
                message:'usuario nao autenticado'
            })
        }
        if (!rolesAllowed.includes(req.user.role)){
            return res.status(403).json({
                message:'voce nao possui permissao'
            })
        }
        next ()
    }
}

module.exports=autorizar