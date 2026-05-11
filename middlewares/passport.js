const passport = require('passport')
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const userModel = require('../model/user');

// console.log(process.env.GOOGLE_CLIENT_SECRET)
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
  },
  async (accessToken, refreshToken, profile, cb) => {
    try {
        console.log('Profile:', profile)
        let user = await userModel.findOne({ email: profile._json.email });
// emails[0].value
        if(!user){
            user = new userModel({
                fullname: profile._json.name,
                phone: `${Math.floor(Math.random() * 1E8)}`,
                email: profile._json.email,
                isVerified: profile._json.email_verified,
                password: ' ',
                profilePicture: profile._json.picture
            })
            await user.save()
        }
        return cb (null, user)
    } catch (error) {
        console.log('error signing up with google', error.message)
        return cb(null, error)
    }
  }
));
passport.serializeUser((user, cb) => {
  cb(null, user.id);
});

passport.deserializeUser(async(id, cb) => {
  const user = await userModel.findById(id);
  if(!user){
    return cb (new Error('User not found'), null)
  }
  cb(null, user);
});

const profile = passport.authenticate('google', {scope: ['profile', 'email']})

const loginProfile = passport.authenticate('google', { failureRedirect: '/login' })

module.exports = {passport, profile, loginProfile}
