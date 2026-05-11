const paymentModel = require('../model/payment');
const userModel = require('../model/user');
const groupModel = require('../model/group');
const axios = require('axios')

exports.initializePaystackPayment = async(req, res)=>{
     try {
        // get the group id from the params
        const userId = req.user.id;
        // get the user id from the req.user
        const { groupId } = req.params

        // check if user still exists
        const user = await userModel.findById(userId)
        if(!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }
// check if group exists
        const group = await groupModel.findById(groupId)
        if(!group){
            return res.status(404).json({
                message: 'Group not found'
            })
        }
// create payment data object 
        const paymentData ={
            amount: group.contributionAmount * 100,
            currency: 'NGN',
            email: user.email,
            callback_url: 'https://www.google.com/'
        }
        // initialize payment using axios
        const response = await axios.post('https://api.paystack.co/transaction/initialize', paymentData, {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_API_KEY}`
            }
        })

        // create a payment record in our database
        const payment = new paymentModel({
            amount: group.contributionAmount,
            reference: `TCA-Splita-${response.data?.data.reference}`,
            userId,
            groupId,
            groupName: group.groupName
        })
        // save in the database
        await payment.save()

        // send a sucess response
        res.status(200).json({
            message: 'Payment initialized successful',
            data: response.data?.data,
            payment
        })
    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: "Error initializing payment"
        })
    }
}

exports.verifyPaystackPayment = async (req, res) =>{
    try {
        // extract the reference from the query
        const {reference} = req.query;

        // verify the status of the payment from kora
        
        const {data} = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_API_KEY}`
            }
        });
        console.log(data)
        // update payment in our app
        const payment = await paymentModel.findOne({reference: `TCA-Splita-${reference}`})
        if(!payment){
            return res.status(404).json({
                    message: 'Payment not found'
                })
        }
            // check the status of the API and transaction if successful
        if (data?.status === true && data?.data.status === 'success' ){
            // update the status of payment
            payment.status = data?.data.status;
            await payment.save()

            return res.status(200).json({
                message: 'Payment verified successfully',
                data: payment
            })
        }else{
            payment.status = data?.data.status;
            await payment.save();

            return res.status(200).json({
                message: 'Payment verified successfully',
                data: payment
            })
        }
    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: 'Error fetching payment'
        })
    }
}