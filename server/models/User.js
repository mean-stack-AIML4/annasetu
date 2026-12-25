// The 'users' collection
// Donors, NGOs, Volunteers, Admin are all users, 'role' distinguishes them all.

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// list of cities. Donation.js uses same list.
// another copy is in client/src/app/services/auth.service.ts (these two must be same).
const CITIES = ['ahmedabad', 'surat', 'vadodara', 'gandhinagar', 'pune', 'mumbai', 'nagpur',
     'indore', 'bhopal', 'ujjain', 'kota', 'jaipur', 'delhi', 'gurgaon', 'noida'];

const userSchema = new mongoose.Schema(
    {
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/,'Enter a valid email'], // rejects non valid email pattern
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minLength: [8, 'Password must be at least 8 characters'],
        select: false, //left out of every query unless a route asks with .select('+password')
    },
    phone: {
        type: String,
        required: [true, 'Phone is required'],
        match: [/^\d{10}$/,'Phone must be 10 digits'] // required pattern for phone number
    },
    role: {
        type: String,
        enum:{
            values: ['donor','ngo','volunteer','admin'],
            message: 'Choose a valid role'
        }, // enum means role must be one of these
        required: true
    },
    city: {
        type: String,
        required: [true, 'City is required'],
        lowercase: true, trim: true,
        enum: {
            values: CITIES,
            message: 'Choose a city from the list'
        }, // enum means the value should be one of these (in CITIES)
    },
    address: {
        type: String,
        trim: true, //required is only needed for ngo and donors (not voulunteers)
        required: [function(){return this.role ==='donor' || this.role ==='ngo';}, 'Address is required'],
    },
    status: {
        type: String,
        enum: ['pending','approved','blocked'],
        default:'pending'},
    ngoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }, // only volunteers have ngo-ID
    },
    {timestamps:true}, //adds createdAt and updatedAt automatically
);

// a pre-save hook runs just before every save(), if password was set or changed, replace it with bcrypt hash.
userSchema.pre('save', async function(){
    if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});

// every user document gets user.checkPassword('typed password') -> true or false.
userSchema.methods.checkPassword = function(plain){
    return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.passwrod;
        delete ret.__v;
        return ret;
    },
});

module.exports = mongoose.model('User',userSchema); // creates the model. MongoDB stores it in the collection "users".
module.exports.CITIES = CITIES; // donation.js can use same list.
