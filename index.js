const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const { app_configuration } = require("./config/app.config")
const connect_mongodb = require("./connections/mongo.connection")
const cookieParser = require("cookie-parser")
const { shippingBillRoutes, sbDetailsRoutes, assignmentDetailsRoutes, manualShippingBillRoutes, authRoutes } = require("./routes")

function setupMiddleware(app) {
    dotenv.config()
    app.use(express.json({ limit: "1024mb" }))
    app.use(cors({ origin: true, credentials: true }))
    app.use(express.urlencoded({ extended: true }))
    app.use(cookieParser())
}

function setupRoutes(app) {

    app.use("/shipping-bill", shippingBillRoutes)
    app.use("/shipping-bill-details", sbDetailsRoutes)
    app.use("/assignment-details", assignmentDetailsRoutes)
    app.use("/manual-shipping-bills", manualShippingBillRoutes)
    app.use("/auth", authRoutes);

    app.get("/", (req, res) => {
        return res.send({
            status: true,
            message: `${app_configuration.APP_NAME} Backend is running`,
            version: '1.0.0.0',
            date: "03rd Nov 2025"
        })
    })
}


const app = express()
setupMiddleware(app)
setupRoutes(app)

connect_mongodb().then(() => {
    app.listen(app_configuration.PORT, () => {
        console.log(`${app_configuration.APP_NAME} Server started at PORT - ${app_configuration.PORT}`)
    })
}).catch(() => {
    console.log('could not start the server')
})
