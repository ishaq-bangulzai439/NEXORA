/** Standard success response helper. */
export function success(res, data = {}, statusCode = 200) {
  return res.status(statusCode).json({ success: true, ...data });
}

/** Standard error response helper. */
export function failure(res, message = "Request failed", statusCode = 500, extra = {}) {
  return res.status(statusCode).json({ success: false, message, ...extra });
}
