const jwt = require('jsonwebtoken')
const crypto = require('crypto')

function generateAccessToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: '3m',
      jwtid: crypto.randomUUID(),
    },
  )
}

function generateRefreshToken(user) {
  return jwt.sign(
    {
      id: user.id,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: '10m',
    },
  )
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
}