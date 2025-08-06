import mongoose, { Schema, Document } from 'mongoose';

export interface IMenuItem extends Document {
  _id: string;
  name: string;
  description: string;
  images: string[];
  category: string;
  subCategory?: string;
  
  // Pricing
  pricing: {
    basePrice: number;
    discountedPrice?: number;
    subscriptionPrice?: number;
    currency: string;
  };
  
  // Food details
  foodDetails: {
    type: 'vegetarian' | 'non-vegetarian' | 'vegan' | 'jain';
    spiceLevel: 'mild' | 'medium' | 'spicy';
    cuisine: string;
    servingSize: string;
    calories?: number;
    preparationTime: number; // in minutes
    ingredients: string[];
    allergens: string[];
  };
  
  // Nutritional information
  nutrition?: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
    sodium: number;
  };
  
  // Availability
  availability: {
    isAvailable: boolean;
    availableDays: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[];
    mealType: ('breakfast' | 'lunch' | 'dinner' | 'snacks')[];
    timeSlots: {
      start: string; // HH:MM format
      end: string;   // HH:MM format
    }[];
    maxOrdersPerDay?: number;
    currentOrdersToday: number;
  };
  
  // Ratings and reviews
  ratings: {
    average: number;
    count: number;
    breakdown: {
      1: number;
      2: number;
      3: number;
      4: number;
      5: number;
    };
  };
  
  // Customization options
  customizations: {
    name: string;
    options: {
      name: string;
      price: number;
      isDefault: boolean;
    }[];
    isRequired: boolean;
    maxSelections: number;
  }[];
  
  // Business metrics
  metrics: {
    totalOrders: number;
    popularity: number; // calculated score
    lastOrderedAt?: Date;
    profitMargin: number;
  };
  
  // SEO and marketing
  seo: {
    slug: string;
    metaTitle?: string;
    metaDescription?: string;
    tags: string[];
  };
  
  // Admin fields
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSchema = new Schema<IMenuItem>({
  name: {
    type: String,
    required: [true, 'Please provide item name'],
    trim: true,
    maxlength: [100, 'Item name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide item description'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  images: [{
    type: String,
    required: true
  }],
  category: {
    type: String,
    required: [true, 'Please specify category'],
    trim: true
  },
  subCategory: {
    type: String,
    trim: true
  },
  
  pricing: {
    basePrice: {
      type: Number,
      required: [true, 'Please provide base price'],
      min: [0, 'Price cannot be negative']
    },
    discountedPrice: {
      type: Number,
      min: [0, 'Discounted price cannot be negative'],
      validate: {
        validator: function(this: IMenuItem, value: number) {
          return !value || value < this.pricing.basePrice;
        },
        message: 'Discounted price must be less than base price'
      }
    },
    subscriptionPrice: {
      type: Number,
      min: [0, 'Subscription price cannot be negative']
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD']
    }
  },
  
  foodDetails: {
    type: {
      type: String,
      required: [true, 'Please specify food type'],
      enum: ['vegetarian', 'non-vegetarian', 'vegan', 'jain']
    },
    spiceLevel: {
      type: String,
      required: [true, 'Please specify spice level'],
      enum: ['mild', 'medium', 'spicy']
    },
    cuisine: {
      type: String,
      required: [true, 'Please specify cuisine'],
      trim: true
    },
    servingSize: {
      type: String,
      required: [true, 'Please specify serving size']
    },
    calories: {
      type: Number,
      min: [0, 'Calories cannot be negative']
    },
    preparationTime: {
      type: Number,
      required: [true, 'Please specify preparation time'],
      min: [1, 'Preparation time must be at least 1 minute']
    },
    ingredients: [{
      type: String,
      required: true,
      trim: true
    }],
    allergens: [{
      type: String,
      trim: true
    }]
  },
  
  nutrition: {
    protein: { type: Number, min: 0 },
    carbs: { type: Number, min: 0 },
    fat: { type: Number, min: 0 },
    fiber: { type: Number, min: 0 },
    sugar: { type: Number, min: 0 },
    sodium: { type: Number, min: 0 }
  },
  
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    availableDays: [{
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    mealType: [{
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snacks'],
      required: true
    }],
    timeSlots: [{
      start: {
        type: String,
        required: true,
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
      },
      end: {
        type: String,
        required: true,
        match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide valid time format (HH:MM)']
      }
    }],
    maxOrdersPerDay: {
      type: Number,
      min: [1, 'Max orders per day must be at least 1']
    },
    currentOrdersToday: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0,
      min: 0
    },
    breakdown: {
      1: { type: Number, default: 0, min: 0 },
      2: { type: Number, default: 0, min: 0 },
      3: { type: Number, default: 0, min: 0 },
      4: { type: Number, default: 0, min: 0 },
      5: { type: Number, default: 0, min: 0 }
    }
  },
  
  customizations: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    options: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      price: {
        type: Number,
        required: true,
        min: 0
      },
      isDefault: {
        type: Boolean,
        default: false
      }
    }],
    isRequired: {
      type: Boolean,
      default: false
    },
    maxSelections: {
      type: Number,
      default: 1,
      min: 1
    }
  }],
  
  metrics: {
    totalOrders: {
      type: Number,
      default: 0,
      min: 0
    },
    popularity: {
      type: Number,
      default: 0,
      min: 0
    },
    lastOrderedAt: Date,
    profitMargin: {
      type: Number,
      default: 0
    }
  },
  
  seo: {
    slug: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true
    },
    metaTitle: String,
    metaDescription: String,
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }]
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ 'foodDetails.type': 1 });
menuItemSchema.index({ 'availability.isAvailable': 1 });
menuItemSchema.index({ 'availability.mealType': 1 });
menuItemSchema.index({ 'ratings.average': -1 });
menuItemSchema.index({ 'metrics.popularity': -1 });
menuItemSchema.index({ isActive: 1 });
menuItemSchema.index({ isFeatured: 1 });
menuItemSchema.index({ 'seo.slug': 1 });
menuItemSchema.index({ 'seo.tags': 1 });

// Generate slug before saving
menuItemSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.seo.slug = this.name
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

// Calculate popularity score
menuItemSchema.methods.calculatePopularity = function() {
  const orderWeight = 0.4;
  const ratingWeight = 0.3;
  const recentOrderWeight = 0.3;
  
  const orderScore = Math.min(this.metrics.totalOrders / 100, 1) * orderWeight;
  const ratingScore = (this.ratings.average / 5) * ratingWeight;
  
  const daysSinceLastOrder = this.metrics.lastOrderedAt 
    ? (Date.now() - this.metrics.lastOrderedAt.getTime()) / (1000 * 60 * 60 * 24)
    : 365;
  const recentOrderScore = Math.max(0, 1 - (daysSinceLastOrder / 30)) * recentOrderWeight;
  
  this.metrics.popularity = (orderScore + ratingScore + recentOrderScore) * 100;
  return this.metrics.popularity;
};

// Update rating when a new review is added
menuItemSchema.methods.updateRating = function(newRating: number) {
  this.ratings.breakdown[newRating as keyof typeof this.ratings.breakdown]++;
  this.ratings.count++;
  
  const total = 
    (this.ratings.breakdown[1] * 1) +
    (this.ratings.breakdown[2] * 2) +
    (this.ratings.breakdown[3] * 3) +
    (this.ratings.breakdown[4] * 4) +
    (this.ratings.breakdown[5] * 5);
  
  this.ratings.average = Number((total / this.ratings.count).toFixed(1));
  
  return this.save();
};

export default mongoose.model<IMenuItem>('MenuItem', menuItemSchema); 