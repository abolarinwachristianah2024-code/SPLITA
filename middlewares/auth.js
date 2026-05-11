const jwt = require("jsonwebtoken")

const authentication = async (req, res, next)=>{
    try {
        const token = req.headers.authorization?.split(" ")[1]

        if(!token){
            return res.status(401).json({
                message: "Token not found"
            })
        }

        const validToken = await jwt.verify(token, process.env.SECRET_KEY, (err, data)=>{
            if(err){
                console.log(err.message)
                return res.status(500).json({
                    message: "Token validation failed"
                })
            }
            req.user = data
             next()
        })
        // console.log(data)
    } catch (error) {
        // if(error instanceof jwt.TokenExpiredError){
        //     res.status(401).json({
        //       message: 'Session expired: please login to continue'
        //     })
        // }  
        // OR
        // if(error.name == "TokenExpiredError"){
        //     return res.status(401).json
        // }
        next(error)
        // return res.status(500).json({
        //     message: error.message
        // })
    }
}

const adminAuth = (req, res, next) => {
    if(req.user.role !== 'admin'){
        return res.status(403).json({
            message: 'Unauthorized access'
        })
    }
    next()
}
module.exports = {
    authentication,
    adminAuth
}