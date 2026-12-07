const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const {
    generateAccessToken,
    generateRefreshToken,
} = require('../utils/token')

// Temporary users array
const users = [{
    "id": 1,
    "email":"abc@123",
    "password": bcrypt.hashSync("12345678", 10)
}]

async function signup(req, res) {
    try {
        const { name, email, password } = req.body

        // 1. Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required',
            })
        }

        // 2. Check if user already exists
        const existingUser = users.find((user) => user.email === email)

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists',
            })
        }

        // 3. Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // 4. Create user
        const user = {
            id: users.length + 1,
            name,
            email,
            password: hashedPassword,
        }

        // 5. Save user
        users.push(user)

        // 6. Send response
        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        })
    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Server error',
        })
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required',
            })
        }

        console.log('Users:', users) // Log the users array for debugging

        // 2. Find user
        const user = users.find((user) => user.email === email)

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password',
            })
        }

        // 3. Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password,
        )

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Invalid email or password',
            })
        }

        // 4. Login successful
        const accessToken = generateAccessToken(user)
        const refreshToken = generateRefreshToken(user)

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 10 * 60 * 1000,
        })

        return res.status(200).json({
            message: 'Login successful',

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },

            accessToken,
        })
    } catch (error) {
        console.error(error)

        return res.status(500).json({
            message: 'Server error',
        })
    }
}

function refreshAccessToken(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
      return res.status(401).json({
        message: 'Refresh token is missing',
      })
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
    )

    const user = users.find((user) => user.id === decoded.id)

    if (!user) {
      return res.status(401).json({
        message: 'User not found',
      })
    }

    const accessToken = generateAccessToken(user)

    return res.status(200).json({
      accessToken,
    })
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Refresh token has expired',
      })
    }

    return res.status(401).json({
      message: 'Invalid refresh token',
    })
  }
}

function logout(req, res) {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
  })

  return res.status(200).json({
    message: 'Logout successful',
  })
}

module.exports = {
    signup,
    login,
    refreshAccessToken,
    logout,
}
