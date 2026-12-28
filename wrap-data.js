/**
 * Wraps every list the API returns as { data: [...] }.
 *
 * Many real APIs answer this way, and TransformResponseInterceptor shows how to unwrap it.
 * The wrapping happens here, not in db.json, because json-server can only
 * update and delete items that are in plain arrays.
 */
module.exports = (req, res, next) => {
  const jsonp = res.jsonp.bind(res);
  res.jsonp = (body) => jsonp(req.method === 'GET' && Array.isArray(body) ? { data: body } : body);
  next();
};
