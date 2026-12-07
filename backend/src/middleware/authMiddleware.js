const jwt = require('jsonwebtoken')

function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(401).json({
        message: 'Access token is required',
      })
    }

    const [type, token] = authHeader.split(' ')

    if (type !== 'Bearer' || !token) {
      return res.status(401).json({
        message: 'Invalid authorization format',
      })
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET,
    )

    req.user = decoded

    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Access token has expired',
      })
    }

    return res.status(401).json({
      message: 'Invalid access token',
    })
  }
}

module.exports = {
  authenticateToken,
}