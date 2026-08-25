import express from 'express'
import { register, login, logout } from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import User from '../models/user.model.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/logout', logout)

router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user).select('-password')
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }
        res.json({
            success: true,
            user: { id: user._id, name: user.name, email: user.email }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
})

export default router