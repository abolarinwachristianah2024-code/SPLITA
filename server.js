require ('dotenv').config()
require('./config/database');
require('./model/user');

const express = require("express");
const PORT = process.env.PORT || 3333
const swaggerUi = require('swagger-ui-express')
const express_session = require('express-session')
const app = express()

const swagger = require('./swagger')
const router = require("./router/user")
const groupRouter = require("./router/group");
const requestRouter = require("./router/request")
const paymentRouter = require("./router/payment")
const paystackRouter = require("./router/paystack")

const {passport} = require('./middlewares/passport');

// const multer = require('multer')

app.use(express.json())

app.use(express_session({
    secret: 'Oshio-Ella',
    resave: true,
    saveUninitialized: true

}))
app.use(passport.initialize());
app.use(passport.session());
app.use('/apiDocs', swaggerUi.serve, swaggerUi.setup(swagger))

app.use('/api/v1', router)
app.use('/api/v1/group', groupRouter)
app.use('/api/v1', requestRouter)
app.use('/api/v1', paymentRouter)
app.use('/api/v1', paystackRouter)
// const nana = {character: 'Good'}
// nana.character = 'Bad'
// nana.character = 'worse'
// console.log(nana)

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    })
})

// the global next(err) below will handle the error handler that is meant to be in the catch(error), just put next(error) in the catch(error) function block

app.use((err, req, res, next) =>{
    if(err.name === 'TokenExpiredError'){
            res.status(401).json({
              message: 'Session expired: please login to continue'
            })
        }
    if (err.name === 'MulterError'){
        return res.status(400).json({
            message: err.message
        })
    }
    console.log(err.message)
    res.status(500).json({
        message: 'Something went wrong'
    })
})

const mongoose = require("mongoose")

mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.log('Database is connected');
    app.listen(PORT, () =>{
    console.log(`Server is running on PORT: ${PORT}`)
});
}).catch((error) => {
    console.log('Unable to connect:', error.message)
})




// console.log(Date.now() + (1000 *60 * 3));


