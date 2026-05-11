const paymentModel = require('../model/payment');
const userModel = require('../model/user');
const groupModel = require('../model/group');
const otpGenerator = require('otp-generator')
const axios = require('axios')

exports.initializePayment = async(req, res) =>{
    try {
        console.log('here')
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
        console.log('Members: ',group.members)
        const isMember = group.members.find((member) => member.toString() === userId);
        console.log('isMember: ',isMember)
        if(!isMember){
            return res.status(400).json({
                message: "The user is not a member of the group"
            })
        }

        // generate reference
        const ref = otpGenerator.generate(12, {specialChars: false, upperCaseAlphabets: false, lowerCaseAlphabets: false});
        const reference = `TCA-Splita-${ref}`

        const paymentData ={
            //method 1 => amount: parseInt(group.contributionAmoun)
            // method 2 =>
            amount: Number(group.contributionAmount),
            currency: 'NGN',
            reference,
            customer: {
                email: user.email,
                name: user.fullname
            },
            redirect_url: 'https://www.google.com/'
        }
        // initialize payment using axios
        const response = await axios.post('https://api.korapay.com/merchant/api/v1/charges/initialize', paymentData, {
            headers: {
                Authorization: `Bearer ${process.env.KORA_API_KEY}`
            }
        })

        // create a payment record in our database
        const payment = new paymentModel({
            amount: paymentData,
            reference,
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

exports.verifyPayment = async (req, res) =>{
    try {
        // extract the reference from the query
        const {reference} = req.query;

        // verify the status of the payment from kora
        
        const {data} = await axios.get(`https://api.korapay.com/merchant/api/v1/charges/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.KORA_API_KEY}`
            }
        });
        console.log(data)
        // update payment in our app
        const payment = await paymentModel.findOne({reference})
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

exports.getAllPaymentsByUser = async (req, res) => {
    try {
        // extract the user ID from the request user
        const userId = req.user.id;
        // check if user still exists
        const user = await userModel.findById(userId)
        if(!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }
        // find all payment made by the user
        const allPayments = await paymentModel.find({ userId }).sort({ createdAt: -1});
        res.status(200).json({
                message: 'All payments by user',
                data: allPayments
            })
 
    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: error.message
        })
    }
}