const express = require('express')
const {
  signup,
  login,
  refreshAccessToken,
    logout,
} = require('../controllers/authController')

const { authenticateToken } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/signup', signup)

router.post('/login', login)

router.post('/refresh', refreshAccessToken) 
router.post('/logout', logout)

router.get('/me', authenticateToken, (req, res) => {
  res.status(200).json({
    message: 'You are authenticated',
    user: req.user,
  })
})

module.exports = router