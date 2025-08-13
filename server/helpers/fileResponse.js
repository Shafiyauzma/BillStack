
// Success response
export const handleSuccess = (res, message = "Success", statusCode = 200, data= {}) => {
    const response = {
        success: true,
        message
    };
    if(data && Object.keys(data).length > 0){
        response.data = data;
    }
    return res.status(statusCode).json(response)
}

// error response
export const handleError = (res, message = "Something went wrong", statusCode = 500, error = null) => {
    const response = {
        success: false,
        message
    };
    if(error){
        response.error = typeof error === 'string' ? error : error.toString();
    }
    return res.status(statusCode).json(response)
}