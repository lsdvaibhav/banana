import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  rateOrder,
  repeatOrder,
  getOrderTracking,
  calculateOrderPrice
} from '../controllers/orderController';
import { protect, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = express.Router();

// Calculate order price (before placing order)
router.post('/calculate-price', protect, [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.menuItem').isMongoId().withMessage('Valid menu item ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('deliveryAddress.pincode').matches(/^[1-9][0-9]{5}$/).withMessage('Valid pincode is required')
], validate, calculateOrderPrice);

// Create new order
router.post('/', protect, [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.menuItem').isMongoId().withMessage('Valid menu item ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('delivery.address.street').notEmpty().withMessage('Street address is required'),
  body('delivery.address.city').notEmpty().withMessage('City is required'),
  body('delivery.address.state').notEmpty().withMessage('State is required'),
  body('delivery.address.pincode').matches(/^[1-9][0-9]{5}$/).withMessage('Valid pincode is required'),
  body('delivery.deliveryDate').isISO8601().withMessage('Valid delivery date is required'),
  body('delivery.deliveryTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid delivery time is required'),
  body('payment.method').isIn(['cod', 'razorpay', 'wallet']).withMessage('Valid payment method is required')
], validate, createOrder);

// Get user's orders
router.get('/', protect, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('status').optional().isIn(['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']),
  query('dateFrom').optional().isISO8601(),
  query('dateTo').optional().isISO8601()
], validate, getOrders);

// Get order by ID
router.get('/:id', protect, [
  param('id').isMongoId().withMessage('Valid order ID is required')
], validate, getOrderById);

// Update order status (admin/delivery only)
router.patch('/:id/status', protect, authorize('admin', 'delivery'), [
  param('id').isMongoId().withMessage('Valid order ID is required'),
  body('status').isIn(['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']).withMessage('Valid status is required'),
  body('note').optional().isString()
], validate, updateOrderStatus);

// Cancel order
router.patch('/:id/cancel', protect, [
  param('id').isMongoId().withMessage('Valid order ID is required'),
  body('reason').optional().isString()
], validate, cancelOrder);

// Rate order
router.post('/:id/rate', protect, [
  param('id').isMongoId().withMessage('Valid order ID is required'),
  body('rating.overall').isInt({ min: 1, max: 5 }).withMessage('Overall rating must be 1-5'),
  body('rating.food').isInt({ min: 1, max: 5 }).withMessage('Food rating must be 1-5'),
  body('rating.delivery').isInt({ min: 1, max: 5 }).withMessage('Delivery rating must be 1-5'),
  body('rating.packaging').isInt({ min: 1, max: 5 }).withMessage('Packaging rating must be 1-5'),
  body('rating.comment').optional().isString()
], validate, rateOrder);

// Repeat order
router.post('/:id/repeat', protect, [
  param('id').isMongoId().withMessage('Valid order ID is required'),
  body('delivery.deliveryDate').isISO8601().withMessage('Valid delivery date is required'),
  body('delivery.deliveryTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid delivery time is required')
], validate, repeatOrder);

// Get order tracking
router.get('/:id/tracking', protect, [
  param('id').isMongoId().withMessage('Valid order ID is required')
], validate, getOrderTracking);

export default router; 