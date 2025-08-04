/**
 * Middleware for logging response status code, method, URL, and body when sending a response.
 *
 * Overrides the 'send' method of the response object to log the response details
 * before sending the response to the client.
 *
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 * @param {function} next - The next middleware or route handler function.
 */
export const middlewareResponseBodyLogging = (req, res, next) => {
  const path = req.path ? req.path : 'null';
  const method = req.method ? req.method : 'null';
  console.log(`---`);
  console.log(`path: ${path}, method: ${method}`);
  let _send = res.send;

  res.send = function (body) {
    console.log(`code: ${res.statusCode}, method: ${res.req.method}, url: ${res.req.url}`);

    // Try to parse body into JSON if it's a string
    let parsedBody;
    if (typeof body === 'string') {
      try {
        if (body !== 'Forbidden') {
          parsedBody = JSON.parse(body);
        }
      } catch (error) {
        console.error('Error parsing response body:', error);
        parsedBody = null;
      }
    } else {
      parsedBody = body;
    }

    if (parsedBody && parsedBody.errors) {
      console.log('errors:', JSON.stringify(parsedBody.errors));
    }
    else {
      console.log('body:', body);
    }
    _send.call(res, body);
  };

  next();
};