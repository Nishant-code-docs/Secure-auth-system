/**
 * Send a standardized success response.
 *
 * @param {object}  res        - Express response object.
 * @param {number}  statusCode - HTTP status code (default 200).
 * @param {string}  message    - Human-readable message.
 * @param {object}  [data]     - Optional payload.
 */
const sendResponse = (res, statusCode = 200, message, user, token) => {
  const response = {
    success: true,
    message,
  };

  if (user !== null) {
    response.user = user;
  }
  if (token !== null) {
    response.token = token;
  }

  return res.status(statusCode).json(response);
};

export { sendResponse };
