const { authQuery } = require("../query/auth.query")


const authController = async (req, res, next) => {
    try {
        const response = await authQuery(req.body)
        return res.send(response)
    } catch (error) {
        next(error)
    }
}


module.exports = {
    authController
}