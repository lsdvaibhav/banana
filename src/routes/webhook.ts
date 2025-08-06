import express from 'express';
import crypto from 'crypto';
import { logger } from '../utils/logger';

const router = express.Router();

// Razorpay webhook handler
router.post('/razorpay', async (req, res) => {
  try {
    const body = JSON.stringify(req.body);
    const signature = req.headers['x-razorpay-signature'] as string;
    
    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      logger.warn('Invalid Razorpay webhook signature');
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }

    const event = req.body;
    logger.info(`Razorpay webhook received: ${event.event}`);

    // Handle different webhook events
    switch (event.event) {
      case 'payment.captured':
        // Handle successful payment
        logger.info(`Payment captured: ${event.payload.payment.entity.id}`);
        break;
      
      case 'payment.failed':
        // Handle failed payment
        logger.info(`Payment failed: ${event.payload.payment.entity.id}`);
        break;
      
      case 'subscription.charged':
        // Handle subscription charge
        logger.info(`Subscription charged: ${event.payload.subscription.entity.id}`);
        break;
      
      case 'subscription.cancelled':
        // Handle subscription cancellation
        logger.info(`Subscription cancelled: ${event.payload.subscription.entity.id}`);
        break;
      
      default:
        logger.info(`Unhandled Razorpay event: ${event.event}`);
    }

    res.json({ success: true });
  } catch (error) {
    logger.error(`Razorpay webhook error: ${error}`);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
});

// SMS delivery webhook (for notification services)
router.post('/sms-delivery', async (req, res) => {
  try {
    const { messageId, status, phoneNumber } = req.body;
    
    logger.info(`SMS delivery status: ${messageId} - ${status} to ${phoneNumber}`);
    
    // Update SMS delivery status in database
    // Implementation would update notification status
    
    res.json({ success: true });
  } catch (error) {
    logger.error(`SMS webhook error: ${error}`);
    res.status(500).json({ success: false, message: 'SMS webhook processing failed' });
  }
});

// Email delivery webhook (for email services)
router.post('/email-delivery', async (req, res) => {
  try {
    const { messageId, status, email, event } = req.body;
    
    logger.info(`Email ${event}: ${messageId} - ${status} to ${email}`);
    
    // Update email delivery status in database
    // Implementation would update notification status
    
    res.json({ success: true });
  } catch (error) {
    logger.error(`Email webhook error: ${error}`);
    res.status(500).json({ success: false, message: 'Email webhook processing failed' });
  }
});

export default router; 