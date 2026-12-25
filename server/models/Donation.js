// 'Donation' information collection
// posted -> claimed by ngo -> volunteer assigned -> picked up -> delivered
// consists of 4 helper functions that route files use.
// currentStatus(), isExpired(), Donation.statusFilter() and Donation.checkTimes().

const mongoose = require('mongoose');
const {CITIES} = require('./User'); //same fixed CITIES list.

// status list in which food is still 'on its way'. 'expired' is never saved in db.
const ACTIVE = ['available', 'claimed', 'picked_up'];

const ref = { type: mongoose.Schema.Types.ObjectId, ref: 'User'};

const donationSchema = new mongoose.Schema(
    {
        donorId: { ...ref, required:true},// ...ref copies type and ref into this object;
        foodName: {
            type: String,
            required: [true, 'Food name is required'],
            trim: true,
            maxlength: [100, 'Food name is too long']
        },
        foodType: {
            type: String, 
            enum:{
                values: ['veg', 'non-veg'], 
                message: 'Food type must be veg or non-veg'
                },
            default: 'veg' 
        },
        servings: {
            type: Number,
            required: [true, 'Servings are required'],
            min: [1, 'Servings must be at least 1']
        },
        cookedAt: {
            type: Date,
            required: [true, 'Cooked time is required']
        },
        safeUntil: { // after this, nobody may collect or serve it
            type: Date,
            required: [true, 'Safe until time is required']
        }, 
        city: {
            type: String,
            required: [true, 'City is required'],
            lowercase: true, trim: true,
            enum: {
                values: CITIES,
                message: 'Choose city from the list'
            }
        },
        address: { // hidden from NGOs until they claim it
            type: String,
            required: [true, 'Address is required'],
            trim: true
        },
        note: {
            type: String,
            trim: true,
            maxlength: [300, 'Note can be upto 300 characters']
        },
        status: {
            type: String,
            enum: ['available', 'claimed', 'picked_up', 'delivered', 'cancelled'],
            default: 'available'
        },
        ngoId: ref, // set when an NGO claims it
        volunteerId: ref, // set when the NGO assigns a volunteer
        otp: {type: String, select: false}, // only the donors details route asks for it
        otpAttempts: {type: Number, default: 0}, // locked at 5
        claimedAt: Date,
        pickedUpAt: Date,
        deliveredAt: Date,
    },
    {timestamps: true},
);

// The NGO's food list searches by city + status + safeUntil, so we index exactly those three.
donationSchema.index({city: 1, status: 1, safeUntil: 1});

// the status to show. shows 'expired' if the 'safeUntil' time has passed, 
// else the stored status is shown.
donationSchema.methods.currentStatus = function() {
    return ACTIVE.includes(this.status) && this.safeUntil <= new Date() ? 'expired': this.status;
};

// check expired donation 
donationSchema.methods.isExpired = function(){
    return this.currentStatus() === 'expired';
};

donationSchema.set('toJSON', {
    transform: (doc, ret) => {
        ret.status = doc.currentStatus();
        delete ret.__v;
        return ret;
    },
});

// mongoDB filter for status that users see.
donationSchema.statics.statusFilter = function(status){
    const now = new Date();
    if (!status) return {};
    if (status === 'expired') return { status: {$in: ACTIVE}, safeUntil: {$lte: now}};
    if (ACTIVE.includes(status)) return {status, safeUntil: {$gt: now}};
    return {status};
}

//Checks the two times of a donation. Returns an error message, or null when both are fine.
donationSchema.statics.checkTimes = function (cookedAt, safeUntil){
    const cooked = new Date(cookedAt);
    const safe = new Date(safeUntil);
    if (isNaN(cooked) || isNaN(safe)) return 'Cooked and Safe-Until times are required';
    if (cooked > new Date(Date.now() + 5 * 60 * 1000)) return 'Cooked time cannot be in future';
    if (safe <= cooked) return 'Safe-Until time must be after the cooked time';
    if (safe <= new Date()) return 'Safe-Until time must be in future';
    return null;
};

module.exports = mongoose.model('Donation', donationSchema); // stored in the collection 'donations'
module.exports.ACTIVE = ACTIVE; // the admin stats use the same list

