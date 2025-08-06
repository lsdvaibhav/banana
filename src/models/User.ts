import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  avatar?: string;
  role: 'user' | 'admin' | 'delivery';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  
  // Profile details
  profile: {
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
    preferences: {
      foodType: ('vegetarian' | 'non-vegetarian' | 'vegan' | 'jain')[];
      spiceLevel: 'mild' | 'medium' | 'spicy';
      allergies: string[];
      deliveryInstructions?: string;
    };
  };
  
  // Subscription and billing
  subscription?: {
    planId: mongoose.Types.ObjectId;
    status: 'active' | 'paused' | 'cancelled';
    startDate: Date;
    endDate: Date;
    autoRenew: boolean;
  };
  
  // Order history and preferences
  orderHistory: mongoose.Types.ObjectId[];
  wishlist: mongoose.Types.ObjectId[];
  recentOrders: mongoose.Types.ObjectId[];
  
  // Attendance tracking (for subscription users)
  attendance: {
    date: Date;
    status: 'present' | 'absent' | 'holiday';
    orderId?: mongoose.Types.ObjectId;
  }[];
  
  // Billing information
  billing: {
    razorpayCustomerId?: string;
    savedCards: {
      cardId: string;
      last4: string;
      brand: string;
      isDefault: boolean;
    }[];
    defaultPaymentMethod?: string;
  };
  
  // Notifications
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    orderUpdates: boolean;
    promotional: boolean;
  };
  
  // Security
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  emailVerificationToken?: string;
  phoneVerificationOTP?: string;
  phoneVerificationOTPExpire?: Date;
  twoFactorSecret?: string;
  isTwoFactorEnabled: boolean;
  
  // Tracking
  lastLogin?: Date;
  loginCount: number;
  createdAt: Date;
  updatedAt: Date;
  
  // Methods
  matchPassword(enteredPassword: string): Promise<boolean>;
  generateAuthToken(): string;
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number']
  },
  avatar: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'delivery'],
    default: 'user'
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  profile: {
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true, match: [/^[1-9][0-9]{5}$/, 'Please provide a valid pincode'] },
      landmark: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    },
    preferences: {
      foodType: [{
        type: String,
        enum: ['vegetarian', 'non-vegetarian', 'vegan', 'jain']
      }],
      spiceLevel: {
        type: String,
        enum: ['mild', 'medium', 'spicy'],
        default: 'medium'
      },
      allergies: [String],
      deliveryInstructions: String
    }
  },
  
  subscription: {
    planId: { type: Schema.Types.ObjectId, ref: 'SubscriptionPlan' },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled'],
      default: 'active'
    },
    startDate: Date,
    endDate: Date,
    autoRenew: { type: Boolean, default: true }
  },
  
  orderHistory: [{ type: Schema.Types.ObjectId, ref: 'Order' }],
  wishlist: [{ type: Schema.Types.ObjectId, ref: 'MenuItem' }],
  recentOrders: [{ type: Schema.Types.ObjectId, ref: 'Order' }],
  
  attendance: [{
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: ['present', 'absent', 'holiday'],
      required: true
    },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' }
  }],
  
  billing: {
    razorpayCustomerId: String,
    savedCards: [{
      cardId: { type: String, required: true },
      last4: { type: String, required: true },
      brand: { type: String, required: true },
      isDefault: { type: Boolean, default: false }
    }],
    defaultPaymentMethod: String
  },
  
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
    promotional: { type: Boolean, default: false }
  },
  
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  emailVerificationToken: String,
  phoneVerificationOTP: String,
  phoneVerificationOTPExpire: Date,
  twoFactorSecret: String,
  isTwoFactorEnabled: { type: Boolean, default: false },
  
  lastLogin: Date,
  loginCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ 'profile.address.pincode': 1 });
userSchema.index({ 'subscription.status': 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
    return;
  }
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password method
userSchema.methods.matchPassword = async function(enteredPassword: string): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate auth token method
userSchema.methods.generateAuthToken = function(): string {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { 
      id: this._id,
      email: this.email,
      role: this.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Update recent orders when a new order is added
userSchema.methods.addToRecentOrders = function(orderId: mongoose.Types.ObjectId) {
  // Remove if already exists
  this.recentOrders = this.recentOrders.filter(id => !id.equals(orderId));
  
  // Add to beginning
  this.recentOrders.unshift(orderId);
  
  // Keep only last 10 recent orders
  if (this.recentOrders.length > 10) {
    this.recentOrders = this.recentOrders.slice(0, 10);
  }
  
  return this.save();
};

export default mongoose.model<IUser>('User', userSchema); 