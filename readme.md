# 🍌 Banana - Comprehensive Tiffin Delivery Platform

A full-stack lunch tiffin delivery platform built with Node.js, Express, MongoDB, React, and TypeScript. Features include order management, subscriptions, payment integration, delivery tracking, and comprehensive admin dashboard.

## 🚀 Features

### 🛍️ Core Features
- **User Registration & Authentication** - JWT-based auth with email/phone verification
- **Menu Management** - Browse menu with filters, search, categories, and nutritional info
- **Order Management** - Place orders, track delivery, rate orders, repeat orders
- **Subscription System** - Recurring tiffin subscriptions with flexible scheduling
- **Payment Integration** - Razorpay integration for payments and subscriptions
- **Wishlist & Recent Orders** - Save favorites and quick reorder
- **Delivery Tracking** - Real-time order tracking with status updates
- **User Profiles** - Manage addresses, preferences, and notification settings

### 💼 Business Features
- **Attendance Tracking** - Track subscription delivery attendance
- **Billing Management** - Automated billing for subscriptions
- **Form Management** - Customer feedback and order customization forms
- **Monitoring & Analytics** - System health monitoring and business metrics
- **Admin Dashboard** - Comprehensive admin panel for order and user management

### 🛡️ Technical Features
- **Real-time Updates** - Socket.IO for live order tracking
- **Security** - Rate limiting, input validation, secure headers
- **Monitoring** - Winston logging, system metrics, error tracking
- **Responsive Design** - Mobile-first design with Tailwind CSS
- **Type Safety** - Full TypeScript implementation
- **Data Validation** - Comprehensive server-side validation

## 🏗️ Architecture

```
banana-tiffin-platform/
├── src/                          # Backend source
│   ├── config/                   # Database & app configuration
│   ├── controllers/              # Route controllers
│   ├── middleware/               # Authentication, validation, error handling
│   ├── models/                   # MongoDB schemas
│   ├── routes/                   # API routes
│   ├── services/                 # Business logic services
│   └── utils/                    # Utilities and helpers
├── client/                       # React frontend
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── pages/                # Page components
│   │   ├── contexts/             # React contexts
│   │   ├── services/             # API services
│   │   ├── store/                # Redux store
│   │   └── utils/                # Frontend utilities
│   └── public/                   # Static assets
└── logs/                         # Application logs
```

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcrypt
- **Payment**: Razorpay integration
- **Validation**: express-validator
- **Logging**: Winston
- **Scheduling**: node-cron
- **Real-time**: Socket.IO

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **State Management**: Redux Toolkit + React Query
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form
- **UI Components**: Headless UI
- **Notifications**: React Hot Toast
- **Charts**: Recharts

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5.0 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd banana-tiffin-platform
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client && npm install
```

### 3. Environment Setup
Create `.env` file in the root directory:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/banana-tiffin
MONGODB_TEST_URI=mongodb://localhost:27017/banana-tiffin-test

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Razorpay
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-email-password

# Frontend URL
CLIENT_URL=http://localhost:3000

# Admin
ADMIN_EMAIL=admin@banana-tiffin.com
ADMIN_PASSWORD=admin123
```

### 4. Database Setup
```bash
# Start MongoDB service
sudo systemctl start mongod

# The application will automatically create collections on first run
```

### 5. Start Development Servers
```bash
# Start both backend and frontend
npm run dev

# Or start individually:
# Backend only: npm run dev:server
# Frontend only: npm run dev:client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## 📖 API Documentation

### Authentication
```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/logout       # User logout
GET  /api/auth/profile      # Get user profile
PUT  /api/auth/profile      # Update user profile
POST /api/auth/forgot-password   # Password reset request
POST /api/auth/reset-password    # Reset password
```

### Menu
```
GET  /api/menu              # Get all menu items
GET  /api/menu/:id          # Get menu item by ID
GET  /api/menu/search       # Search menu items
GET  /api/menu/categories   # Get menu categories
```

### Orders
```
POST /api/orders/calculate-price  # Calculate order price
POST /api/orders                  # Create new order
GET  /api/orders                  # Get user orders
GET  /api/orders/:id              # Get order by ID
PATCH /api/orders/:id/cancel      # Cancel order
POST /api/orders/:id/rate         # Rate order
POST /api/orders/:id/repeat       # Repeat order
GET  /api/orders/:id/tracking     # Get order tracking
```

### Subscriptions
```
GET  /api/subscriptions/plans     # Get subscription plans
POST /api/subscriptions           # Create subscription
GET  /api/subscriptions           # Get user subscriptions
GET  /api/subscriptions/:id       # Get subscription by ID
PATCH /api/subscriptions/:id/pause    # Pause subscription
PATCH /api/subscriptions/:id/resume   # Resume subscription
PATCH /api/subscriptions/:id/cancel   # Cancel subscription
```

### Admin (Protected)
```
GET  /api/admin/dashboard     # Dashboard statistics
GET  /api/admin/users         # Get all users
GET  /api/admin/orders        # Get all orders
PATCH /api/admin/orders/:id/status  # Update order status
POST /api/admin/menu          # Create menu item
PUT  /api/admin/menu/:id      # Update menu item
DELETE /api/admin/menu/:id    # Delete menu item
GET  /api/admin/metrics       # System metrics
```

## 🔧 Configuration

### MongoDB Indexes
The application automatically creates necessary indexes for optimal performance:
- User email and phone indexes
- Order status and date indexes
- Menu item category and availability indexes
- Subscription status and delivery date indexes

### Payment Configuration
1. Sign up for Razorpay account
2. Get API keys from Razorpay dashboard
3. Update environment variables
4. Configure webhook endpoints for automated payment handling

### Email Configuration
Configure SMTP settings for:
- Order confirmations
- Password reset emails
- Subscription notifications
- Delivery updates

## 🚀 Production Deployment

### 1. Build the Application
```bash
npm run build
```

### 2. Environment Variables
Set production environment variables:
```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-production-jwt-secret
# ... other production configs
```

### 3. Process Management
Use PM2 for production process management:
```bash
npm install -g pm2
pm2 start dist/server.js --name banana-tiffin
pm2 save
pm2 startup
```

### 4. Reverse Proxy
Configure Nginx for serving static files and reverse proxy:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        try_files $uri $uri/ /index.html;
        root /path/to/client/build;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📊 Monitoring

The application includes comprehensive monitoring:

### System Metrics
- Memory usage
- CPU utilization
- Database connections
- Response times
- Error rates

### Business Metrics
- Order volume
- Revenue tracking
- User engagement
- Subscription metrics
- Delivery performance

### Logging
- Structured logging with Winston
- Error tracking and alerting
- Performance monitoring
- User activity logs

## 🧪 Testing

```bash
# Run backend tests
npm test

# Run frontend tests
cd client && npm test

# Run with coverage
npm run test:coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- Email: support@banana-tiffin.com
- Documentation: [Link to detailed docs]
- Issues: [GitHub Issues](https://github.com/your-repo/issues)

## 🏆 Features Roadmap

- [ ] Mobile app (React Native)
- [ ] AI-powered menu recommendations
- [ ] Voice ordering integration
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Integration with third-party delivery services
- [ ] Loyalty program
- [ ] Referral system

---

Built with ❤️ by the Banana Team  