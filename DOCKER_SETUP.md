# 🐳 Docker Setup Guide for Banana Tiffin Platform

## Quick Start with Docker

### Prerequisites
- Docker Desktop (for macOS/Windows) or Docker Engine (for Linux)
- Docker Compose (usually included with Docker Desktop)

### 🚀 One-Command Setup

```bash
# Build and start all services
docker-compose up --build
```

This will start:
- **MongoDB** on port 27017
- **Redis** on port 6379
- **Backend API** on port 5000
- **Frontend** on port 3000

## 📋 Individual Service Commands

### Start All Services
```bash
docker-compose up -d
```

### Build and Start (for first time or after code changes)
```bash
docker-compose up --build
```

### Stop All Services
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Rebuild Specific Service
```bash
# Backend only
docker-compose build backend
docker-compose up -d backend

# Frontend only
docker-compose build frontend
docker-compose up -d frontend
```

## 🔧 Development with Docker

### Live Reload Development
For development with live reload, use the regular npm commands instead:
```bash
# Development mode (without Docker)
npm run dev

# Production mode (with Docker)
docker-compose up
```

### Access Services
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Backend Health**: http://localhost:5000/health
- **MongoDB**: mongodb://localhost:27017
- **Redis**: redis://localhost:6379

## 📦 Docker Services Overview

### 🍃 MongoDB (Database)
- **Image**: mongo:7.0
- **Port**: 27017
- **Credentials**: admin/password123
- **Database**: banana-tiffin
- **Data Persistence**: Yes (Docker volume)

### 🔴 Redis (Cache)
- **Image**: redis:7-alpine
- **Port**: 6379
- **Data Persistence**: Yes (Docker volume)

### ⚙️ Backend (Node.js API)
- **Build**: Custom Dockerfile
- **Port**: 5000
- **Environment**: Production
- **Health Check**: Built-in
- **Log Persistence**: Yes (./logs mounted)

### 🎨 Frontend (React + Nginx)
- **Build**: Multi-stage Dockerfile
- **Port**: 3000 (mapped to 80 in container)
- **Server**: Nginx
- **API Proxy**: Configured for backend communication

## 🔍 Monitoring & Debugging

### Health Checks
```bash
# Check all container status
docker-compose ps

# Check backend health
curl http://localhost:5000/health

# Check frontend
curl http://localhost:3000
```

### Access Container Shells
```bash
# Backend container
docker-compose exec backend sh

# MongoDB container
docker-compose exec mongodb mongosh

# Frontend container
docker-compose exec frontend sh
```

### Database Access
```bash
# Connect to MongoDB
docker-compose exec mongodb mongosh -u admin -p password123 --authenticationDatabase admin

# Use application database
use banana-tiffin

# Check collections
show collections
```

## 🚨 Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Check what's using the port
lsof -ti:3000 -ti:5000 -ti:27017

# Stop conflicting services
docker-compose down
sudo pkill -f "node\|mongod"
```

**2. Build Failures**
```bash
# Clean build cache
docker system prune -a

# Rebuild from scratch
docker-compose build --no-cache
```

**3. Database Connection Issues**
```bash
# Check MongoDB logs
docker-compose logs mongodb

# Reset database
docker-compose down -v
docker-compose up --build
```

**4. Permission Issues (Linux)**
```bash
# Fix file permissions
sudo chown -R $USER:$USER .
sudo chmod -R 755 .
```

## 🔄 Data Management

### Backup Database
```bash
# Create backup
docker-compose exec mongodb mongodump --db banana-tiffin --out /data/backup

# Copy backup to host
docker cp banana-mongodb:/data/backup ./mongodb-backup
```

### Restore Database
```bash
# Copy backup to container
docker cp ./mongodb-backup banana-mongodb:/data/restore

# Restore database
docker-compose exec mongodb mongorestore --db banana-tiffin /data/restore/banana-tiffin
```

### Reset All Data
```bash
# Stop and remove volumes
docker-compose down -v

# Restart fresh
docker-compose up --build
```

## 📈 Production Deployment

### Environment Variables
Create a `.env.production` file:
```env
NODE_ENV=production
MONGODB_URI=mongodb://admin:your-strong-password@mongodb:27017/banana-tiffin?authSource=admin
JWT_SECRET=your-super-secret-production-jwt-key
RAZORPAY_KEY_ID=your-production-razorpay-key
RAZORPAY_KEY_SECRET=your-production-razorpay-secret
```

### Production Deployment
```bash
# Use production environment
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Or with environment file
docker-compose --env-file .env.production up -d
```

### SSL/HTTPS Setup
For production, add an nginx reverse proxy or use services like:
- Cloudflare
- Let's Encrypt with certbot
- AWS ALB/CloudFront
- Traefik

## 🛠️ Customization

### Modify Docker Configuration

**Add Environment Variables:**
Edit `docker-compose.yml`:
```yaml
backend:
  environment:
    - YOUR_NEW_VAR=value
```

**Change Ports:**
```yaml
backend:
  ports:
    - "8000:5000"  # External:Internal
```

**Add Volumes:**
```yaml
backend:
  volumes:
    - ./custom-config:/app/config
```

## 📊 Monitoring & Logs

### Container Stats
```bash
# Real-time stats
docker stats

# Specific container
docker stats banana-backend
```

### Log Management
```bash
# Tail logs
docker-compose logs -f --tail=100

# Save logs to file
docker-compose logs > application.log

# Filter logs
docker-compose logs backend | grep ERROR
```

## 🔧 Development Tips

### Quick Commands
```bash
# Restart just backend after code changes
docker-compose restart backend

# Update frontend after changes
docker-compose build frontend && docker-compose up -d frontend

# Check environment variables
docker-compose exec backend printenv
```

### Debug Mode
```bash
# Run backend in debug mode
docker-compose exec backend npm run dev

# Check MongoDB data
docker-compose exec mongodb mongosh banana-tiffin --eval "db.users.find().pretty()"
```

---

## 🎯 Next Steps

1. **Test the Platform**: Visit http://localhost:3000
2. **Check API**: Test http://localhost:5000/health
3. **Monitor Logs**: Use `docker-compose logs -f`
4. **Configure Payments**: Add your Razorpay credentials
5. **Add Content**: Use admin panel to add menu items
6. **Deploy**: Push to production when ready

**Happy Dockerizing! 🍌🐳** 