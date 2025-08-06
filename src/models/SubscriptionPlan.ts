import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscriptionPlan extends Document {
  _id: string;
  name: string;
  description: string;
  features: string[];
  
  // Pricing
  pricing: {
    price: number;
    currency: string;
    billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    discountPercentage?: number;
    setupFee?: number;
  };
  
  // Plan configuration
  config: {
    mealsPerDay: number;
    mealsPerWeek: number;
    deliveryDays: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
    mealTypes: ('breakfast' | 'lunch' | 'dinner')[];
    maxSkipsPerMonth: number;
    advanceOrderDays: number;
    menuSelectionType: 'auto' | 'manual' | 'both';
  };
  
  // Availability
  isActive: boolean;
  isPopular: boolean;
  sortOrder: number;
  validFrom: Date;
  validUntil?: Date;
  
  // Restrictions
  restrictions: {
    minSubscriptionPeriod: number; // in days
    maxSubscriptionPeriod?: number; // in days
    serviceAreas: string[]; // pincodes
    userTypes: ('new' | 'existing' | 'premium')[];
  };
  
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionPlanSchema = new Schema<ISubscriptionPlan>({
  name: {
    type: String,
    required: [true, 'Please provide plan name'],
    trim: true,
    unique: true,
    maxlength: [100, 'Plan name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide plan description'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  features: [{
    type: String,
    required: true,
    trim: true
  }],
  
  pricing: {
    price: {
      type: Number,
      required: [true, 'Please provide plan price'],
      min: [0, 'Price cannot be negative']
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
    discountPercentage: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100%']
    },
    setupFee: {
      type: Number,
      min: [0, 'Setup fee cannot be negative'],
      default: 0
    }
  },
  
  config: {
    mealsPerDay: {
      type: Number,
      required: true,
      min: [1, 'Must have at least 1 meal per day']
    },
    mealsPerWeek: {
      type: Number,
      required: true,
      min: [1, 'Must have at least 1 meal per week']
    },
    deliveryDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: true
    }],
    mealTypes: [{
      type: String,
      enum: ['breakfast', 'lunch', 'dinner'],
      required: true
    }],
    maxSkipsPerMonth: {
      type: Number,
      default: 4,
      min: 0
    },
    advanceOrderDays: {
      type: Number,
      default: 1,
      min: 0
    },
    menuSelectionType: {
      type: String,
      enum: ['auto', 'manual', 'both'],
      default: 'auto'
    }
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  validFrom: {
    type: Date,
    default: Date.now
  },
  validUntil: Date,
  
  restrictions: {
    minSubscriptionPeriod: {
      type: Number,
      default: 7,
      min: 1
    },
    maxSubscriptionPeriod: {
      type: Number,
      min: 1
    },
    serviceAreas: [{
      type: String,
      trim: true
    }],
    userTypes: [{
      type: String,
      enum: ['new', 'existing', 'premium']
    }]
  }
}, {
  timestamps: true
});

// Indexes
subscriptionPlanSchema.index({ isActive: 1 });
subscriptionPlanSchema.index({ isPopular: 1 });
subscriptionPlanSchema.index({ sortOrder: 1 });
subscriptionPlanSchema.index({ 'pricing.billingCycle': 1 });
subscriptionPlanSchema.index({ 'restrictions.serviceAreas': 1 });

export default mongoose.model<ISubscriptionPlan>('SubscriptionPlan', subscriptionPlanSchema); 