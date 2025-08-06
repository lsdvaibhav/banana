# 🍌 Banana Tiffin Platform - Setup Guide

## 🚀 Quick Setup Instructions

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v5.0 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

### Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client && npm install && cd ..
```

### Step 2: Environment Configuration

1. Copy the environment template:
```bash
cp env.example .env
```

2. Update the `.env` file with your credentials:
```env
# Essential configurations
MONGODB_URI=mongodb://localhost:27017/banana-tiffin
JWT_SECRET=your-generated-secret-key
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

### Step 3: Start MongoDB

**On macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**On Ubuntu/Linux:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

**On Windows:**
- Start MongoDB through the Windows Service Manager or
- Run `mongod.exe` from the MongoDB installation directory

### Step 4: Start Development Servers

```bash
# Start both backend and frontend servers
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 🔧 Configuration Details

### Database Setup
The application will automatically create the necessary collections when you first run it. No manual database setup is required.

### Payment Integration (Razorpay)
1. Create a Razorpay account at [razorpay.com](https://razorpay.com)
2. Get your API keys from the dashboard
3. Update the `.env` file with your keys
4. For testing, use Razorpay's test mode

### Email Configuration (Optional)
For email features (password reset, notifications):
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 📱 Platform Features

### ✅ Implemented Features
- **Authentication System** - Registration, login, JWT tokens
- **Menu Management** - Browse, search, filter menu items
- **Order System** - Place orders, track delivery, rate orders
- **Subscription Service** - Recurring tiffin subscriptions
- **Payment Integration** - Razorpay for online payments
- **Admin Dashboard** - Manage orders, users, menu items
- **User Management** - Profiles, addresses, preferences
- **Real-time Updates** - Order tracking with Socket.IO

### 🔄 API Endpoints Available

**Authentication:**
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- GET `/api/auth/profile` - Get user profile

**Menu:**
- GET `/api/menu` - Get menu items
- GET `/api/menu/categories` - Get categories
- GET `/api/menu/search` - Search menu

**Orders:**
- POST `/api/orders` - Create order
- GET `/api/orders` - Get user orders
- GET `/api/orders/:id` - Get order details

**Subscriptions:**
- GET `/api/subscriptions/plans` - Get subscription plans
- POST `/api/subscriptions` - Create subscription
- GET `/api/subscriptions` - Get user subscriptions

**Admin (Protected):**
- GET `/api/admin/dashboard` - Dashboard stats
- GET `/api/admin/users` - Manage users
- GET `/api/admin/orders` - Manage orders

## 🛠️ Development Commands

```bash
# Start backend only
npm run dev:server

# Start frontend only
npm run dev:client

# Build for production
npm run build

# Install all dependencies
npm run install:all

# Run tests
npm test

# Lint code
npm run lint
```

## 🔍 Troubleshooting

### Common Issues

**1. MongoDB Connection Error**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running
```bash
# Check MongoDB status
brew services list | grep mongodb  # macOS
sudo systemctl status mongod       # Linux
```

**2. Port Already in Use**
```
Error: listen EADDRINUSE :::5000
```
**Solution:** Kill the process or change port
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env file
PORT=5001
```

**3. Frontend Build Errors**
**Solution:** Clear cache and reinstall
```bash
cd client
rm -rf node_modules package-lock.json
npm install
```

**4. TypeScript Compilation Errors**
The project includes TypeScript for better type safety. While there may be some compilation warnings due to missing dependencies during initial setup, the core functionality works.

## 📦 Production Deployment

### 1. Build the Application
```bash
npm run build
```

### 2. Set Production Environment
```env
NODE_ENV=production
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-production-secret
```

### 3. Use Process Manager
```bash
npm install -g pm2
pm2 start dist/server.js --name banana-tiffin
pm2 save
pm2 startup
```

## 🎯 Next Steps

1. **Configure Payment**: Set up your Razorpay account for payment processing
2. **Add Content**: Add actual menu items through the admin panel
3. **Customize Branding**: Update colors, logos, and content
4. **Set up Email**: Configure SMTP for email notifications
5. **Add Monitoring**: Set up error tracking and monitoring
6. **Security**: Review and enhance security configurations
7. **Testing**: Add comprehensive tests for all features

## 📞 Support

If you encounter any issues:
1. Check the logs in the `logs/` directory
2. Verify all environment variables are set correctly
3. Ensure MongoDB is running and accessible
4. Check that all dependencies are installed
5. Review the README.md for additional information

## 🌟 Key Features to Explore

Once the platform is running, you can:
- Register as a new user
- Browse the menu and add items to cart
- Place test orders
- Access the admin panel (with admin credentials)
- View system health at `/health` endpoint
- Test real-time order tracking
- Explore subscription plans

---

**Happy Coding! 🍌** 