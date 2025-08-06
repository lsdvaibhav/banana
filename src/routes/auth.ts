import express from 'express';
import { body } from 'express-validator';
import {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendEmailVerification,
  verifyPhone,
  requestPhoneVerification
} from '../controllers/authController';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = express.Router();

// Registration
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Please provide a valid Indian phone number'),
  body('profile.address.street').notEmpty().withMessage('Street address is required'),
  body('profile.address.city').notEmpty().withMessage('City is required'),
  body('profile.address.state').notEmpty().withMessage('State is required'),
  body('profile.address.pincode').matches(/^[1-9][0-9]{5}$/).withMessage('Please provide a valid pincode')
], validate, register);

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], validate, login);

// Logout
router.post('/logout', protect, logout);

// Get current user profile
router.get('/profile', protect, getProfile);

// Update profile
router.put('/profile', protect, [
  body('name').optional().trim().isLength({ min: 2, max: 50 }),
  body('phone').optional().matches(/^[6-9]\d{9}$/),
  body('profile.address.street').optional().notEmpty(),
  body('profile.address.city').optional().notEmpty(),
  body('profile.address.state').optional().notEmpty(),
  body('profile.address.pincode').optional().matches(/^[1-9][0-9]{5}$/)
], validate, updateProfile);

// Password reset
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email')
], validate, forgotPassword);

router.post('/reset-password', [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
], validate, resetPassword);

// Email verification
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', protect, resendEmailVerification);

// Phone verification
router.post('/request-phone-verification', protect, requestPhoneVerification);
router.post('/verify-phone', protect, [
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], validate, verifyPhone);

export default router; 