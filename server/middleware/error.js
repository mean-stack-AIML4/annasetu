//every route file import 'ok' and 'AppError' from here.

//sends succesful answer
function ok(res, data = null, message = 'OK', satus = 200){
    res.status(status).json({sucess:true, message, data});
}

//an error that knows which status code to send
class AppError extends Error{
    constructor(status, message){
        super(message);
        this.status = status;
    }
}

//whenever a route throws error
function errorHandler(err, req, res, next){
    let status = err.status || 500;
    let message = err.message;

    // missing field (rejected the data)
    if (err.name === 'ValidationError'){
        status = 400;
        message = Object.values(err.errors)[0].message;
    } 
    // ID in url is not valid mongo objectID
    else if(err.name ==='CastError'){
        status = 404;
        message = 'Record does not exist';
    }
    // duplicate key found in mongo
    else if (err.code === 11000){
        status = 409;
        message = 'This email is already registered';
    }
    //express could not read body
    else if (err.type === 'entity.parse.failed'){
        status = 400;
        message = 'The request body is not valid json';
    } 
    // other error
    if (status === 500){
        console.error(err);  //print full error for debugging
        message = 'Something went wrong on the server';
    }
    res.status(status).json({success:false, message, data:null});
}
module.exports = {ok, AppError, errorHandler};