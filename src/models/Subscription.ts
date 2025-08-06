import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscription extends Document {
  _id: string;
  user: mongoose.Types.ObjectId;
  plan: mongoose.Types.ObjectId;
  
  // Subscription details
  name: string;
  description?: string;
  
  // Schedule
  schedule: {
    frequency: 'daily' | 'weekly' | 'monthly';
    deliveryDays: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
    mealType: ('breakfast' | 'lunch' | 'dinner')[];
    deliveryTime: string; // HH:MM format
    skipDates: Date[]; // Dates when delivery should be skipped
  };
  
  // Menu selection
  menuSelection: {
    type: 'auto' | 'manual';
    selectedItems?: mongoose.Types.ObjectId[]; // For manual selection
    preferences?: {
      excludeIngredients: string[];
      preferredCuisines: string[];
      maxSpiceLevel: 'mild' | 'medium' | 'spicy';
    };
  };
  
  // Pricing and billing
  pricing: {
    planPrice: number;
    customPrice?: number; // If different from plan price
    currency: string;
    billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    nextBillingDate: Date;
    lastBilledDate?: Date;
    totalPaid: number;
    totalDue: number;
  };
  
  // Status and dates
  status: 'active' | 'paused' | 'cancelled' | 'expired' | 'pending';
  startDate: Date;
  endDate?: Date;
  pausedFrom?: Date;
  pausedUntil?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  
  // Auto-renewal
  autoRenew: boolean;
  renewalSettings: {
    renewalPeriod: number; // in days/months based on billing cycle
    notifyBeforeRenewal: number; // days before renewal
    maxAutoRenewals?: number;
    currentRenewals: number;
  };
  
  // Delivery address
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
    instructions?: string;
  };
  
  // Payment details
  payment: {
    method: 'razorpay' | 'wallet' | 'bank_transfer';
    razorpaySubscriptionId?: string;
    razorpayCustomerId?: string;
    defaultPaymentMethodId?: string;
    failedPaymentCount: number;
    lastPaymentStatus: 'success' | 'failed' | 'pending';
    lastPaymentDate?: Date;
    nextRetryDate?: Date;
  };
  
  // Order tracking
  orders: {
    orderId: mongoose.Types.ObjectId;
    deliveryDate: Date;
    status: 'scheduled' | 'delivered' | 'skipped' | 'failed';
    skippedReason?: string;
  }[];
  
  // Attendance and metrics
  attendance: {
    totalScheduled: number;
    totalDelivered: number;
    totalSkipped: number;
    deliveryRate: number; // percentage
    consecutiveDeliveries: number;
    lastDeliveryDate?: Date;
  };
  
  // Customer preferences and feedback
  feedback: {
    overallSatisfaction?: number; // 1-5 scale
    menuVariety?: number;
    deliveryTiming?: number;
    foodQuality?: number;
    lastFeedbackDate?: Date;
    suggestions?: string;
  };
  
  // Notifications
  notifications: {
    upcomingDelivery: boolean;
    paymentReminders: boolean;
    menuUpdates: boolean;
    pauseResumeConfirmation: boolean;
    renewalReminders: boolean;
  };
  
  // Special features
  features: {
    menuCustomization: boolean;
    deliveryTimeFlexibility: boolean;
    holidayPause: boolean;
    giftSubscription: boolean;
    familySharing: boolean;
  };
  
  // Admin tracking
  adminNotes?: string;
  createdBy?: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plan: {
    type: Schema.Types.ObjectId,
    ref: 'SubscriptionPlan',
    required: true
  },
  
  name: {
    type: String,
    required: [true, 'Please provide subscription name'],
    trim: true,
    maxlength: [100, 'Subscription name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  schedule: {
    frequency: {
      type: String,
      required: true,
      enum: ['daily', 'weekly', 'monthly']
    },
    deliveryDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: true
    }],
    mealType: [{
      type: String,
      enum: ['breakfast', 'lunch', 'dinner'],
      required: true
    }],
    deliveryTime: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
    },
    skipDates: [{
      type: Date
    }]
  },
  
  menuSelection: {
    type: {
      type: String,
      required: true,
      enum: ['auto', 'manual'],
      default: 'auto'
    },
    selectedItems: [{
      type: Schema.Types.ObjectId,
      ref: 'MenuItem'
    }],
    preferences: {
      excludeIngredients: [String],
      preferredCuisines: [String],
      maxSpiceLevel: {
        type: String,
        enum: ['mild', 'medium', 'spicy'],
        default: 'medium'
      }
    }
  },
  
  pricing: {
    planPrice: {
      type: Number,
      required: true,
      min: [0, 'Plan price cannot be negative']
    },
    customPrice: {
      type: Number,
      min: [0, 'Custom price cannot be negative']
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD']
    },
    billingCycle: {
      type: String,
      required: true,
      enum: ['weekly', 'monthly', 'quarterly', 'yearly']
    },
    nextBillingDate: {
      type: Date,
      required: true
    },
    lastBilledDate: Date,
    totalPaid: {
      type: Number,
      default: 0,
      min: 0
    },
    totalDue: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  
  status: {
    type: String,
    default: 'pending',
    enum: ['active', 'paused', 'cancelled', 'expired', 'pending']
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: Date,
  pausedFrom: Date,
  pausedUntil: Date,
  cancelledAt: Date,
  cancellationReason: String,
  
  autoRenew: {
    type: Boolean,
    default: true
  },
  renewalSettings: {
    renewalPeriod: {
      type: Number,
      required: true,
      min: 1
    },
    notifyBeforeRenewal: {
      type: Number,
      default: 3,
      min: 1
    },
    maxAutoRenewals: {
      type: Number,
      min: 1
    },
    currentRenewals: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    landmark: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    instructions: String
  },
  
  payment: {
    method: {
      type: String,
      required: true,
      enum: ['razorpay', 'wallet', 'bank_transfer']
    },
    razorpaySubscriptionId: String,
    razorpayCustomerId: String,
    defaultPaymentMethodId: String,
    failedPaymentCount: {
      type: Number,
      default: 0,
      min: 0
    },
    lastPaymentStatus: {
      type: String,
      enum: ['success', 'failed', 'pending'],
      default: 'pending'
    },
    lastPaymentDate: Date,
    nextRetryDate: Date
  },
  
  orders: [{
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true
    },
    deliveryDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      required: true,
      enum: ['scheduled', 'delivered', 'skipped', 'failed']
    },
    skippedReason: String
  }],
  
  attendance: {
    totalScheduled: {
      type: Number,
      default: 0,
      min: 0
    },
    totalDelivered: {
      type: Number,
      default: 0,
      min: 0
    },
    totalSkipped: {
      type: Number,
      default: 0,
      min: 0
    },
    deliveryRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    consecutiveDeliveries: {
      type: Number,
      default: 0,
      min: 0
    },
    lastDeliveryDate: Date
  },
  
  feedback: {
    overallSatisfaction: {
      type: Number,
      min: 1,
      max: 5
    },
    menuVariety: {
      type: Number,
      min: 1,
      max: 5
    },
    deliveryTiming: {
      type: Number,
      min: 1,
      max: 5
    },
    foodQuality: {
      type: Number,
      min: 1,
      max: 5
    },
    lastFeedbackDate: Date,
    suggestions: String
  },
  
  notifications: {
    upcomingDelivery: { type: Boolean, default: true },
    paymentReminders: { type: Boolean, default: true },
    menuUpdates: { type: Boolean, default: false },
    pauseResumeConfirmation: { type: Boolean, default: true },
    renewalReminders: { type: Boolean, default: true }
  },
  
  features: {
    menuCustomization: { type: Boolean, default: false },
    deliveryTimeFlexibility: { type: Boolean, default: false },
    holidayPause: { type: Boolean, default: true },
    giftSubscription: { type: Boolean, default: false },
    familySharing: { type: Boolean, default: false }
  },
  
  adminNotes: String,
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  lastModifiedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes for better performance
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ plan: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ 'pricing.nextBillingDate': 1 });
subscriptionSchema.index({ 'schedule.deliveryDays': 1 });
subscriptionSchema.index({ startDate: 1 });
subscriptionSchema.index({ endDate: 1 });
subscriptionSchema.index({ 'deliveryAddress.pincode': 1 });

// Calculate delivery rate when attendance changes
subscriptionSchema.pre('save', function(next) {
  if (this.isModified('attendance')) {
    const { totalScheduled, totalDelivered } = this.attendance;
    this.attendance.deliveryRate = totalScheduled > 0 
      ? Math.round((totalDelivered / totalScheduled) * 100) 
      : 0;
  }
  next();
});

// Check if subscription is active
subscriptionSchema.methods.isActive = function(): boolean {
  return this.status === 'active' && 
         (!this.endDate || this.endDate > new Date()) &&
         (!this.pausedFrom || this.pausedUntil < new Date());
};

// Pause subscription
subscriptionSchema.methods.pause = function(until: Date, reason?: string) {
  this.status = 'paused';
  this.pausedFrom = new Date();
  this.pausedUntil = until;
  if (reason) {
    this.adminNotes = (this.adminNotes || '') + `\nPaused: ${reason}`;
  }
  return this.save();
};

// Resume subscription
subscriptionSchema.methods.resume = function() {
  this.status = 'active';
  this.pausedFrom = undefined;
  this.pausedUntil = undefined;
  return this.save();
};

// Cancel subscription
subscriptionSchema.methods.cancel = function(reason?: string) {
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  this.autoRenew = false;
  return this.save();
};

// Add skip date
subscriptionSchema.methods.addSkipDate = function(date: Date) {
  if (!this.schedule.skipDates.some(skipDate => skipDate.getTime() === date.getTime())) {
    this.schedule.skipDates.push(date);
    return this.save();
  }
  return Promise.resolve(this);
};

// Remove skip date
subscriptionSchema.methods.removeSkipDate = function(date: Date) {
  this.schedule.skipDates = this.schedule.skipDates.filter(
    skipDate => skipDate.getTime() !== date.getTime()
  );
  return this.save();
};

// Calculate next billing date
subscriptionSchema.methods.calculateNextBillingDate = function() {
  const current = this.pricing.nextBillingDate || new Date();
  const { billingCycle } = this.pricing;
  
  switch (billingCycle) {
    case 'weekly':
      return new Date(current.getTime() + (7 * 24 * 60 * 60 * 1000));
    case 'monthly':
      return new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
    case 'quarterly':
      return new Date(current.getFullYear(), current.getMonth() + 3, current.getDate());
    case 'yearly':
      return new Date(current.getFullYear() + 1, current.getMonth(), current.getDate());
    default:
      return new Date(current.getTime() + (30 * 24 * 60 * 60 * 1000));
  }
};

export default mongoose.model<ISubscription>('Subscription', subscriptionSchema); 