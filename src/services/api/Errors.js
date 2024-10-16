// Centralized error handler for all API calls
export const handleError = (err) => {
  if (err.response) {
    // Handle error responses from the server (status code >= 400)
    console.error('API Error:', err.response.data);
    return err.response.data; // Return the error response to the caller
  } else if (err.code === 'ECONNABORTED') {
    // Handle timeout errors
    console.error('API Timeout Error:', err.message);
    return { code: 408, message: 'Request timed out' }; // 408 - Request Timeout
  } else {
    // Handle network errors or other unknown errors
    console.error('Network/API Error:', err.message);
    return { code: 500, message: 'Something went wrong, please try again later' };
  }
};
