const express = require("express")
const loginMiddleware = require("../../middleware/login.middleware")
const login  = require("../../controllers/level1/login.controller")
const tokenDeCoded = require("../../core/utility/tokenDeCoded")

const router = express.Router()

router.post("/login", login)
// router.post("/adminLogin", (req, res, next) => {
//     const tokenData = tokenDeCoded(req)
//     console.log("tokenData ==>", tokenData)
//     next()
// }, adminLogin)

module.exports = router