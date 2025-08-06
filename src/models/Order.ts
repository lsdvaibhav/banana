import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  _id: string;
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  
  // Order items
  items: {
    menuItem: mongoose.Types.ObjectId;
    quantity: number;
    price: number;
    customizations: {
      name: string;
      selectedOptions: string[];
      additionalPrice: number;
    }[];
    specialInstructions?: string;
  }[];
  
  // Pricing
  pricing: {
    subtotal: number;
    taxes: number;
    deliveryFee: number;
    discount: number;
    total: number;
    currency: string;
  };
  
  // Delivery details
  delivery: {
    address: {
      street: string;
      city: string;
      state: string;
      pincode: string;
      landmark?: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
    };
    deliveryDate: Date;
    deliveryTime: string; // HH:MM format
    deliveryInstructions?: string;
    deliveryPartner?: mongoose.Types.ObjectId;
    estimatedDeliveryTime?: Date;
    actualDeliveryTime?: Date;
  };
  
  // Payment details
  payment: {
    method: 'cod' | 'razorpay' | 'wallet' | 'subscription';
    status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partial_refund';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    transactionId?: string;
    paidAmount: number;
    paidAt?: Date;
    refundAmount?: number;
    refundReason?: string;
    refundedAt?: Date;
  };
  
  // Order status and tracking
  status: 'placed' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'refunded';
  trackingHistory: {
    status: string;
    timestamp: Date;
    note?: string;
    location?: {
      lat: number;
      lng: number;
    };
  }[];
  
  // Subscription related
  subscriptionId?: mongoose.Types.ObjectId;
  isSubscriptionOrder: boolean;
  
  // Customer interaction
  rating?: {
    overall: number;
    food: number;
    delivery: number;
    packaging: number;
    comment?: string;
    images?: string[];
    ratedAt: Date;
  };
  
  // Business metrics
  metrics: {
    preparationTime?: number; // in minutes
    deliveryTime?: number; // in minutes
    customerSatisfaction?: number;
  };
  
  // Special flags
  isGift: boolean;
  giftMessage?: string;
  isRepeatedOrder: boolean;
  originalOrderId?: mongoose.Types.ObjectId;
  
  // Admin notes
  adminNotes?: string;
  internalStatus?: string;
  
  // Timestamps
  placedAt: Date;
  confirmedAt?: Date;
  cancelledAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  items: [{
    menuItem: {
      type: Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    customizations: [{
      name: {
        type: String,
        required: true
      },
      selectedOptions: [{
        type: String,
        required: true
      }],
      additionalPrice: {
        type: Number,
        default: 0,
        min: 0
      }
    }],
    specialInstructions: String
  }],
  
  pricing: {
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    taxes: {
      type: Number,
      default: 0,
      min: 0
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0
    },
    discount: {
      type: Number,
      default: 0,
      min: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD']
    }
  },
  
  delivery: {
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      landmark: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    },
    deliveryDate: {
      type: Date,
      required: true
    },
    deliveryTime: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
    },
    deliveryInstructions: String,
    deliveryPartner: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    estimatedDeliveryTime: Date,
    actualDeliveryTime: Date
  },
  
  payment: {
    method: {
      type: String,
      required: true,
      enum: ['cod', 'razorpay', 'wallet', 'subscription']
    },
    status: {
      type: String,
      default: 'pending',
      enum: ['pending', 'paid', 'failed', 'refunded', 'partial_refund']
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    transactionId: String,
    paidAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    paidAt: Date,
    refundAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    refundReason: String,
    refundedAt: Date
  },
  
  status: {
    type: String,
    default: 'placed',
    enum: ['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled', 'refunded']
  },
  
  trackingHistory: [{
    status: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String,
    location: {
      lat: Number,
      lng: Number
    }
  }],
  
  subscriptionId: {
    type: Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  isSubscriptionOrder: {
    type: Boolean,
    default: false
  },
  
  rating: {
    overall: {
      type: Number,
      min: 1,
      max: 5
    },
    food: {
      type: Number,
      min: 1,
      max: 5
    },
    delivery: {
      type: Number,
      min: 1,
      max: 5
    },
    packaging: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    images: [String],
    ratedAt: Date
  },
  
  metrics: {
    preparationTime: {
      type: Number,
      min: 0
    },
    deliveryTime: {
      type: Number,
      min: 0
    },
    customerSatisfaction: {
      type: Number,
      min: 0,
      max: 10
    }
  },
  
  isGift: {
    type: Boolean,
    default: false
  },
  giftMessage: String,
  isRepeatedOrder: {
    type: Boolean,
    default: false
  },
  originalOrderId: {
    type: Schema.Types.ObjectId,
    ref: 'Order'
  },
  
  adminNotes: String,
  internalStatus: String,
  
  placedAt: {
    type: Date,
    default: Date.now
  },
  confirmedAt: Date,
  cancelledAt: Date,
  deliveredAt: Date
}, {
  timestamps: true
});

// Indexes for better performance
orderSchema.index({ user: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ 'delivery.deliveryDate': 1 });
orderSchema.index({ 'delivery.deliveryPartner': 1 });
orderSchema.index({ subscriptionId: 1 });
orderSchema.index({ isSubscriptionOrder: 1 });
orderSchema.index({ placedAt: -1 });
orderSchema.index({ 'delivery.address.pincode': 1 });

// Generate order number before saving
orderSchema.pre('save', function(next) {
  if (this.isNew && !this.orderNumber) {
    const prefix = 'BT';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.orderNumber = `${prefix}${timestamp}${random}`;
    
    // Add initial tracking entry
    this.trackingHistory.push({
      status: 'placed',
      timestamp: new Date(),
      note: 'Order placed successfully'
    });
  }
  next();
});

// Update tracking history when status changes
orderSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.trackingHistory.push({
      status: this.status,
      timestamp: new Date(),
      note: `Order status updated to ${this.status}`
    });
    
    // Update specific timestamp fields
    switch (this.status) {
      case 'confirmed':
        this.confirmedAt = new Date();
        break;
      case 'cancelled':
        this.cancelledAt = new Date();
        break;
      case 'delivered':
        this.deliveredAt = new Date();
        break;
    }
  }
  next();
});

// Calculate metrics when order is delivered
orderSchema.methods.calculateMetrics = function() {
  if (this.status === 'delivered' && this.confirmedAt && this.deliveredAt) {
    const totalTime = this.deliveredAt.getTime() - this.confirmedAt.getTime();
    this.metrics.deliveryTime = Math.round(totalTime / (1000 * 60)); // in minutes
    
    if (this.trackingHistory.some(track => track.status === 'preparing')) {
      const preparingTime = this.trackingHistory.find(track => track.status === 'preparing');
      const readyTime = this.trackingHistory.find(track => track.status === 'ready');
      
      if (preparingTime && readyTime) {
        const prepTime = readyTime.timestamp.getTime() - preparingTime.timestamp.getTime();
        this.metrics.preparationTime = Math.round(prepTime / (1000 * 60));
      }
    }
  }
  
  return this.save();
};

// Check if order can be cancelled
orderSchema.methods.canBeCancelled = function(): boolean {
  const cancellableStatuses = ['placed', 'confirmed'];
  return cancellableStatuses.includes(this.status);
};

// Check if order can be rated
orderSchema.methods.canBeRated = function(): boolean {
  return this.status === 'delivered' && !this.rating;
};

export default mongoose.model<IOrder>('Order', orderSchema); 