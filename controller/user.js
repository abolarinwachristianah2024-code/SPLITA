const userModel = require('../model/user');
const bcrypt = require('bcrypt')
const cloudinary = require('../middlewares/cloudinary')
const fs = require('fs')
const {brevo} = require('../utils/brevo')
const { emailTemplate, resetPasswordTemplate, resetPasswordSuccessfulTemplate} = require('../email')
const jwt = require('jsonwebtoken');
// const otpGenerator = require('otp-generator')
// const express_session = require('express-session')


exports.createUser = async (req, res) =>{
    try {
        const { fullname, email, phone, password, role } = req.body
        // const otp = otpGenerator.generate(6)
        if (!password) {
          return res.status(400).json({ 
            message: "Kindly input password"
          });
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password, salt)
        const user = {
            fullname,
            email: email.toLowerCase(),
            phone,
            password: hashPassword,
            role
            // otp
        }
        const users = await userModel.find()
        const newUser = new userModel(user)
        brevo(newUser.email, newUser.fullname, emailTemplate(newUser.fullname, newUser.otp))
        await newUser.save()

        res.status(201).json({
            message: "User created successfully",
            data: newUser,
            count: users.length
        })
    } catch (error) {
        console.log(error.message)
        res.status(500).json({
            message: "Something went wrong"
        })
    }
}

// exports.getAll = async(req, res) =>{
//   try {
//     const allGroups = await g
    
//   } catch (error) {
    
//   }
// }

exports.updateProfile = async (req, res) => {
    try {
        const file = req.file
        const uploadResponse = await cloudinary.uploader.upload(file.path);
        const extractSecureurl = uploadResponse.secure_url;

        if (!req.file) {
            return res.status(400).json({ 
                message: "No file uploaded" 
            });
        }
        const filePath = req.file.path;
        await fs.promises.unlink(filePath)

        const{ bankName, accountNumber } = req.body
        const{ id } = req.params
        const profilePicture={
            secureUrl:extractSecureurl,
            publicId:uploadResponse.public_id
        }
        const newUpdate = await userModel.findByIdAndUpdate(id, {bankName, accountNumber, profilePicture:profilePicture}, {new: true
        })
        res.status(201).json({
            message: "User updated successfully",
            data: newUpdate
        })
    } catch (error) {
        res.status(500).json({
            message: "Something went wrong"
        })
    }
}

exports.verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    // console.log("search for email:", email)
    const user = await userModel.findOne({ email: email.toLowerCase().trim()})
    console.log(user)
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    };

    if (Date.now() > user.otpExpire || user.otp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP Provided'
      })
    };

    user.isVerified = true;
    user.otp = null;
    user.otpExpire = null;
    await user.save();
    return res.status(200).json({
      message: 'OTP Verified successfully',
      data: user
    })
  } catch (error) {
    console.log(error.message),
      res.status(500).json({
        message: "Something went wrong"
      })
  }
};

exports.resendEmail = async(req, res) =>{
    try {
        const {email} = req.body
        const user = await userModel.findOne({
            email: email.toLowerCase()
        })
        if(!user){
            return res.status(404).json({
                message: "User not found"
            })
        }
        //    const html = await emailTemplate(user.name, user.otp)

        // const userData = {
        //     email: user.email,
        //     subject: 'Verify Email',
        //     html
        // }
        
        brevo(user.email, user.fullname, emailTemplate(user.fullname, user.otp))
        user.otp = Math.round(Math.random() * 1e4).toString().padStart(4, '0');
        user.otpExpire = Date.now() + (1000 * 60 * 10);
        await user.save();
        res.status(201).json({
            message: "OTP resent to Email",
        })
    } catch (error) {
        console.log(error.message),
            res.status(500).json({
                message: "Something went wrong"
            })
    }
}


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email: email.toLowerCase()})

    if (!user) {
      return res.status(404).json({
        message: 'Invalid Credentials'
      })
    };

    const correcrtPassword = await bcrypt.compare(password, user.password);

    if (!correcrtPassword) {
      return res.status(400).json({
        message: 'Invalid Credentials'
      })
    };

    
    if (user.isVerified == false) {
      return res.status(400).json({
        message: 'Please verify your email'
      })
    };

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.SECRET_KEY,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      message: 'Login sucessfull',
      token,
      user
    })
  } catch (error) {
    console.log(error),
      res.status(500).json({
        message: "Something went wrong"
      })
  }
}

exports.forgotPassword = async (req, res) => {
  try {
    // extract the userEmail from the request body
    const {email} = req.body
    // Find the user
    const user = await userModel.findOne({email: email.toLowerCase()});
    // check if the user exists
    if(user == null) {
      return res.status(404).json({
        message: 'Invalid credentials'
      })
    }
    // generate otp
    const OTP = Math.round(Math.random() * 1e6).toString().padStart(6, "0");
    // update the user with the new otp
    user.otp = OTP
    // set expiry date
    
    user.otpExpire = Date.now() + (1000*60*10)
    // create email message
    const data = {
      name: user.fullname,
      otp: OTP
    }
    console.log ("otp:", OTP)
    // send email to the user
    brevo(email, user.fullname, resetPasswordTemplate(data))
    // save changes to the database
    await user.save()
    // send a response
    res.status(200).json({
      message: "Forgot password successful"
    })
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong"
    })
  }
}

exports.resetPassword = async(req, res) =>{
  try {
    // extract the required fields from the request body
    const { otp, password, email } = req.body;
    // find the user
    const user = await userModel.findOne({email: email.toLowerCase()})

    // check if the user exists
    if (user == null) {
      res.status(404).json({
        message: "Invalid credentials"
      })
    }
    if (Date.now() > user.otpExpire || otp !== user.otp) {
      res.status(404).json({
        message: "Invalid credentials"
      })
    }
    // reset the user's password with the encrypted and updated password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt);
    user.password = hashedPassword

  // save the changes to the database
  await user.save();
// create email message
  const data = {
      name: user.fullname,
      otp: user.otp
    }
  // message of succesful reset of password sent
  await brevo(email, user.fullname, resetPasswordSuccessfulTemplate(data))
  res.status(200).json({
    message: "Password reset successfully"
  })
  
  } catch (error) {
    console.log(error.message)
    res.status(500).json({
      message: "Something went wrong"
    })
  }
}

exports.changePassword = async(req, res) => {
  try {
    // extract the userId from the request user object
    const {id} = req.user;
    const { oldPassword, newPassword } = req.body
    // find the user
    const user = await userModel.findById(id);
    // check if user exists
    if (!user){
      return res.status(404).json({
        message: "User not found"
      })
    }
    // confirm old password
    const checkPassword = await bcrypt.compare(oldPassword, user.password);
    if(!checkPassword){
      return res.status(404).json({
        message: "Old password is invalid"
      })
    }
    // encrypt and change password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    user.password = hashedPassword
    // save changes to database
    await user.save();
    res.status(200).json({
      message: "Password changed successfully"
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({
      message: "Something went wrong"
    })
  }
}

exports.loginWithGoogle = async(req, res) =>{
  try {
    const token = await jwt.sign({
      id: req.user._id,
      role: req.user.role
    }, process.env.SECRET_KEY, { expiresIn: '1d' })
    res.status(200).json({
      message: 'Login sucessful',
      data: req.user.fullname,
      token
    })
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong"
    })
  }
}

exports.getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find()
    res.status(200).json({
      message: 'All users',
      data: users
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params
    const user = await userModel.findByIdAndDelete(id)
    if (!user){
      return res.status(404).json({
        message: "User not found"
      })
    }

    res.status(201).json({
            message: "User deleted successfully",
            data: user,
        })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}