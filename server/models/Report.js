// The 'reports' collection. A donor, NGO or volunteer reports a problem with a donation
// admin reads it, writes a note and mark it as resolved.

const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
    {
        donationId: { //fetch donation details (food name)
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Donation',
            required: [true, 'Donation is required']
        },
        userId: { // id of the user who reported
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        reason: {
            type: String, 
            required: [true, 'Message is required'],
            trim: true,
            maxlength: [500, 'Message can be upto 500 characters']
        },
        status: {
            type: String,
            enum: {
                values: ['open', 'closed'],
                message: 'Status must be open or resolved'
                },
            default: 'open'
        },
        adminNote: {
            type: String,
            trim: true
        },
    },
    {timestamps: true},
);

module.exports = mongoose.model('Report', reportSchema);