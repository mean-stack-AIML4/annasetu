//entry point of the api
// it does-
// -> loads settings from .env
// -> creates express app and adds middleware
// -> mounts every route file under /api and adds the 'not found' and ErrorHandler
// -> connects to mongo and starts listening for requests

require('dotenv').config({quiet:true});  //'true' to hide logs 

const express = require('express'); //backend framework
const cors = require('cors'); //lets angular app call this api
const mongoose = require('mongoose'); //talks to mongo
const {errorHandler} = require('./middleware/error'); //errors are replied in json format

const app = express() // app object

// browser blocks requests from localhost:4200 to localhost:3000 unless
// the API says origin is allowed, CLIENT_URL in .env is the allowed address
app.use(cors({origin: process.env.CLIENT_URL}));

// reads JSON request body, so routes can use req.body.email etc.
app.use(express.json());

// health check route
app.get('/api/health', (req, res) => {
    res.json({success:true, message:'OK', data: null});
});

//routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/donations', require('./routes/donation.routes'));
app.use('/api/ngo', require('./routes/ngo.routes'));
app.use('/api/volunteers', require('./routes/volunteer.routes'));
app.use('/api/pickups', require('./routes/pickup.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

//runs only when no route above is matched
app.use((req,res)=>{
    res.status(404).json({success:false, message: `No endpoint ${req.method} ${req.path}`, data:null});
});

//any error thrown in a route ends up here
app.use(errorHandler);

const port = process.env.PORT || 3000;

//connect mongo to accept requests
//no request reaches a route while db is unavailable.
mongoose
    .connect(process.env.MONGO_URI)
    .then(()=> app.listen(port, () => console.log(`AnnaSetu API on http://localhost:${port}/api`)))
    .catch((err)=> {
        //wrong mongo uri, wrong password, or incorrect IP (IP which is not allowed)
        console.error('Could not connect to MongoDB:', err.message);
        process.exit(1); //stop with error code
    })