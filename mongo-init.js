// MongoDB initialization script
db = db.getSiblingDB('banana-tiffin');

// Create application user
db.createUser({
  user: 'banana-app',
  pwd: 'banana-app-password',
  roles: [
    {
      role: 'readWrite',
      db: 'banana-tiffin'
    }
  ]
});

// Create collections with basic indexes
db.createCollection('users');
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 }, { unique: true });

db.createCollection('menuitems');
db.menuitems.createIndex({ category: 1 });
db.menuitems.createIndex({ 'foodDetails.type': 1 });
db.menuitems.createIndex({ isActive: 1 });

db.createCollection('orders');
db.orders.createIndex({ user: 1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ orderNumber: 1 }, { unique: true });
db.orders.createIndex({ createdAt: -1 });

db.createCollection('subscriptions');
db.subscriptions.createIndex({ user: 1 });
db.subscriptions.createIndex({ status: 1 });
db.subscriptions.createIndex({ 'schedule.deliveryDays': 1 });

db.createCollection('subscriptionplans');
db.subscriptionplans.createIndex({ isActive: 1 });

print('Database initialized successfully!'); 