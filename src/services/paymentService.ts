import Razorpay from 'razorpay';
import crypto from 'crypto';
import { logger } from '../utils/logger';

interface CreateOrderOptions {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

interface CreateSubscriptionOptions {
  planId: string;
  customerId: string;
  totalCount?: number;
  quantity?: number;
  notes?: Record<string, string>;
}

interface PaymentVerificationData {
  orderId: string;
  paymentId: string;
  signature: string;
}

interface RefundOptions {
  paymentId: string;
  amount?: number;
  speed?: 'normal' | 'optimum';
  notes?: Record<string, string>;
}

class PaymentService {
  private razorpay: Razorpay;

  constructor() {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials not found in environment variables');
    }

    this.razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    logger.info('Payment service initialized with Razorpay');
  }

  // Create an order for one-time payments
  async createOrder(options: CreateOrderOptions) {
    try {
      const orderOptions = {
        amount: Math.round(options.amount * 100), // Convert to paise
        currency: options.currency || 'INR',
        receipt: options.receipt || `receipt_${Date.now()}`,
        notes: options.notes || {}
      };

      const order = await this.razorpay.orders.create(orderOptions);
      
      logger.info(`Order created: ${order.id} for amount ${options.amount}`);
      
      return {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: order.status,
        created_at: order.created_at
      };
    } catch (error) {
      logger.error(`Error creating order: ${error}`);
      throw new Error('Failed to create payment order');
    }
  }

  // Verify payment signature
  verifyPaymentSignature(data: PaymentVerificationData): boolean {
    try {
      const body = data.orderId + '|' + data.paymentId;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(body)
        .digest('hex');

      const isValid = expectedSignature === data.signature;
      
      if (isValid) {
        logger.info(`Payment signature verified for order: ${data.orderId}`);
      } else {
        logger.warn(`Invalid payment signature for order: ${data.orderId}`);
      }

      return isValid;
    } catch (error) {
      logger.error(`Error verifying payment signature: ${error}`);
      return false;
    }
  }

  // Create customer for subscriptions
  async createCustomer(customerData: {
    name: string;
    email: string;
    contact: string;
    notes?: Record<string, string>;
  }) {
    try {
      const customer = await this.razorpay.customers.create({
        name: customerData.name,
        email: customerData.email,
        contact: customerData.contact,
        notes: customerData.notes || {}
      });

      logger.info(`Customer created: ${customer.id} for ${customerData.email}`);
      
      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        contact: customer.contact,
        created_at: customer.created_at
      };
    } catch (error) {
      logger.error(`Error creating customer: ${error}`);
      throw new Error('Failed to create customer');
    }
  }

  // Create subscription plan
  async createSubscriptionPlan(planData: {
    interval: number;
    period: 'daily' | 'weekly' | 'monthly' | 'yearly';
    item: {
      name: string;
      amount: number;
      currency?: string;
      description?: string;
    };
    notes?: Record<string, string>;
  }) {
    try {
      const plan = await this.razorpay.plans.create({
        interval: planData.interval,
        period: planData.period,
        item: {
          name: planData.item.name,
          amount: Math.round(planData.item.amount * 100), // Convert to paise
          currency: planData.item.currency || 'INR',
          description: planData.item.description
        },
        notes: planData.notes || {}
      });

      logger.info(`Subscription plan created: ${plan.id}`);
      
      return {
        id: plan.id,
        interval: plan.interval,
        period: plan.period,
        item: plan.item,
        created_at: plan.created_at
      };
    } catch (error) {
      logger.error(`Error creating subscription plan: ${error}`);
      throw new Error('Failed to create subscription plan');
    }
  }

  // Create subscription
  async createSubscription(options: CreateSubscriptionOptions) {
    try {
      const subscription = await this.razorpay.subscriptions.create({
        plan_id: options.planId,
        customer_id: options.customerId,
        total_count: options.totalCount,
        quantity: options.quantity || 1,
        notes: options.notes || {},
        notify: 1 // Send notifications
      });

      logger.info(`Subscription created: ${subscription.id} for customer ${options.customerId}`);
      
      return {
        id: subscription.id,
        plan_id: subscription.plan_id,
        customer_id: subscription.customer_id,
        status: subscription.status,
        current_start: subscription.current_start,
        current_end: subscription.current_end,
        created_at: subscription.created_at
      };
    } catch (error) {
      logger.error(`Error creating subscription: ${error}`);
      throw new Error('Failed to create subscription');
    }
  }

  // Cancel subscription
  async cancelSubscription(subscriptionId: string, cancelAtCycleEnd: boolean = false) {
    try {
      const subscription = await this.razorpay.subscriptions.cancel(subscriptionId, {
        cancel_at_cycle_end: cancelAtCycleEnd ? 1 : 0
      });

      logger.info(`Subscription cancelled: ${subscriptionId}`);
      
      return {
        id: subscription.id,
        status: subscription.status,
        cancelled_at: subscription.cancelled_at
      };
    } catch (error) {
      logger.error(`Error cancelling subscription: ${error}`);
      throw new Error('Failed to cancel subscription');
    }
  }

  // Pause subscription
  async pauseSubscription(subscriptionId: string, pauseAt?: number) {
    try {
      const options: any = { pause_at: 'now' };
      if (pauseAt) {
        options.pause_at = pauseAt;
      }

      const subscription = await this.razorpay.subscriptions.pause(subscriptionId, options);

      logger.info(`Subscription paused: ${subscriptionId}`);
      
      return {
        id: subscription.id,
        status: subscription.status,
        paused_at: subscription.paused_at
      };
    } catch (error) {
      logger.error(`Error pausing subscription: ${error}`);
      throw new Error('Failed to pause subscription');
    }
  }

  // Resume subscription
  async resumeSubscription(subscriptionId: string, resumeAt?: number) {
    try {
      const options: any = { resume_at: 'now' };
      if (resumeAt) {
        options.resume_at = resumeAt;
      }

      const subscription = await this.razorpay.subscriptions.resume(subscriptionId, options);

      logger.info(`Subscription resumed: ${subscriptionId}`);
      
      return {
        id: subscription.id,
        status: subscription.status,
        resumed_at: subscription.resumed_at
      };
    } catch (error) {
      logger.error(`Error resuming subscription: ${error}`);
      throw new Error('Failed to resume subscription');
    }
  }

  // Process refund
  async processRefund(options: RefundOptions) {
    try {
      const refundData: any = {
        payment_id: options.paymentId,
        speed: options.speed || 'normal',
        notes: options.notes || {}
      };

      if (options.amount) {
        refundData.amount = Math.round(options.amount * 100); // Convert to paise
      }

      const refund = await this.razorpay.payments.refund(options.paymentId, refundData);

      logger.info(`Refund processed: ${refund.id} for payment ${options.paymentId}`);
      
      return {
        id: refund.id,
        amount: refund.amount,
        currency: refund.currency,
        payment_id: refund.payment_id,
        status: refund.status,
        created_at: refund.created_at
      };
    } catch (error) {
      logger.error(`Error processing refund: ${error}`);
      throw new Error('Failed to process refund');
    }
  }

  // Get payment details
  async getPaymentDetails(paymentId: string) {
    try {
      const payment = await this.razorpay.payments.fetch(paymentId);
      
      return {
        id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        order_id: payment.order_id,
        method: payment.method,
        captured: payment.captured,
        created_at: payment.created_at
      };
    } catch (error) {
      logger.error(`Error fetching payment details: ${error}`);
      throw new Error('Failed to fetch payment details');
    }
  }

  // Get subscription details
  async getSubscriptionDetails(subscriptionId: string) {
    try {
      const subscription = await this.razorpay.subscriptions.fetch(subscriptionId);
      
      return {
        id: subscription.id,
        plan_id: subscription.plan_id,
        customer_id: subscription.customer_id,
        status: subscription.status,
        current_start: subscription.current_start,
        current_end: subscription.current_end,
        charge_at: subscription.charge_at,
        created_at: subscription.created_at,
        paid_count: subscription.paid_count,
        remaining_count: subscription.remaining_count
      };
    } catch (error) {
      logger.error(`Error fetching subscription details: ${error}`);
      throw new Error('Failed to fetch subscription details');
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      logger.error(`Error verifying webhook signature: ${error}`);
      return false;
    }
  }

  // Handle webhook events
  async handleWebhookEvent(event: any) {
    try {
      logger.info(`Webhook event received: ${event.event}`);

      switch (event.event) {
        case 'payment.captured':
          await this.handlePaymentCaptured(event.payload.payment.entity);
          break;
        
        case 'payment.failed':
          await this.handlePaymentFailed(event.payload.payment.entity);
          break;
        
        case 'subscription.charged':
          await this.handleSubscriptionCharged(event.payload.subscription.entity, event.payload.payment.entity);
          break;
        
        case 'subscription.cancelled':
          await this.handleSubscriptionCancelled(event.payload.subscription.entity);
          break;
        
        case 'subscription.paused':
          await this.handleSubscriptionPaused(event.payload.subscription.entity);
          break;
        
        case 'subscription.resumed':
          await this.handleSubscriptionResumed(event.payload.subscription.entity);
          break;
        
        default:
          logger.info(`Unhandled webhook event: ${event.event}`);
      }
    } catch (error) {
      logger.error(`Error handling webhook event: ${error}`);
      throw error;
    }
  }

  private async handlePaymentCaptured(payment: any) {
    // Update order status in database
    logger.info(`Payment captured: ${payment.id}`);
    // Implementation depends on your order model
  }

  private async handlePaymentFailed(payment: any) {
    // Update order status in database
    logger.info(`Payment failed: ${payment.id}`);
    // Implementation depends on your order model
  }

  private async handleSubscriptionCharged(subscription: any, payment: any) {
    // Create new order for subscription
    logger.info(`Subscription charged: ${subscription.id}`);
    // Implementation depends on your subscription and order models
  }

  private async handleSubscriptionCancelled(subscription: any) {
    // Update subscription status in database
    logger.info(`Subscription cancelled: ${subscription.id}`);
    // Implementation depends on your subscription model
  }

  private async handleSubscriptionPaused(subscription: any) {
    // Update subscription status in database
    logger.info(`Subscription paused: ${subscription.id}`);
    // Implementation depends on your subscription model
  }

  private async handleSubscriptionResumed(subscription: any) {
    // Update subscription status in database
    logger.info(`Subscription resumed: ${subscription.id}`);
    // Implementation depends on your subscription model
  }
}

export const paymentService = new PaymentService(); 