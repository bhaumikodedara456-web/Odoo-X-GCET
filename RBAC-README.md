# Rental Manager - RBAC Implementation

## Overview
This project implements a complete Role-Based Access Control (RBAC) system for the Rental Manager application with three user roles:
- **Admin**: Full system access and management capabilities
- **Vendor**: Product and order management capabilities
- **Customer**: Product browsing and rental capabilities

## Features Implemented

### 1. JWT-Based Authentication
- Secure token-based authentication
- Access token with 24-hour expiration
- Refresh token with 7-day expiration
- Automatic token refresh mechanism

### 2. Role-Based Authorization
- **Admin**: Can access all system features including user management, system settings, and reports
- **Vendor**: Can manage products, view orders, create invoices, and access reports
- **Customer**: Can browse products, create quotations, and view their orders

### 3. Protected Routes
- All sensitive routes require authentication
- Role-specific access control for different sections
- Proper error handling for unauthorized access

### 4. Frontend Integration
- React Context API for authentication state management
- Role-based navigation menus
- Conditional UI rendering based on user permissions
- Protected route components

## Test Credentials

### Admin User
- **Email**: admin@rentalmanager.com
- **Password**: admin123
- **Access**: Full system access

### Vendor User
- **Email**: vendor@test.com
- **Password**: vendor123
- **Access**: Product management, order processing, reports

### Customer User
- **Email**: customer@test.com
- **Password**: customer123
- **Access**: Product browsing, quotations, order history

## Testing the RBAC System

### 1. Start the Application
```bash
npm run dev
```

### 2. Test Different User Roles

#### Admin Testing
1. Navigate to http://localhost:5000
2. Login with admin credentials
3. Verify access to:
   - Admin Dashboard (/admin)
   - User Management (/admin/users)
   - System Settings (/admin/settings)
   - Business Reports (/admin/reports)
4. Try accessing vendor/customer features - should work

#### Vendor Testing
1. Logout from admin account
2. Login with vendor@test.com / vendor123
3. Verify access to:
   - Inventory Management (/inventory)
   - Rental Orders (/orders)
   - Invoices & Payments (/payments)
   - Pickups & Returns (/ops)
   - Vendor Analytics (/analytics)
4. Try accessing admin features - should be denied
5. Try accessing customer features - should work

#### Customer Testing
1. Logout from vendor account
2. Login with customer@test.com / customer123
3. Verify access to:
   - Product browsing (homepage)
   - My Quotations (/quotations)
   - My Orders (/orders)
   - Rental History (/history)
   - My Portal (/portal)
4. Try accessing vendor/admin features - should be denied

### 3. Test Role-Based Navigation
- Each user role sees different navigation options
- Role toggle is only available to users with multiple roles
- Admin can switch between Admin/Vendor/Customer views
- Vendor can switch between Vendor/Customer views
- Customer only sees Customer view

### 4. Test Unauthorized Access
- Try accessing protected routes without login
- Should redirect to login page
- Try accessing admin routes with non-admin user
- Should show access denied message

## API Security Features

### Authentication Endpoints
- `POST /api/auth/login` - User login with JWT token generation
- `POST /api/auth/refresh` - Token refresh endpoint
- `POST /api/auth/logout` - Logout endpoint

### Protected API Routes
All API routes now require:
- Valid JWT access token in Authorization header
- Proper role-based permissions
- Automatic 401/403 error responses for unauthorized access

### Role Permissions Matrix

| Feature | Admin | Vendor | Customer |
|---------|-------|--------|----------|
| User Management | ✅ | ❌ | ❌ |
| Product Management | ✅ | ✅ | ❌ |
| Order Management | ✅ | ✅ | ✅ |
| Invoice Creation | ✅ | ✅ | ❌ |
| Report Access | ✅ | ✅ | ❌ |
| System Settings | ✅ | ❌ | ❌ |
| Quotation Creation | ✅ | ✅ | ✅ |

## Implementation Details

### Backend
- **Authentication**: JWT tokens with bcrypt password hashing
- **Authorization**: Middleware-based role checking
- **Database**: MySQL with Drizzle ORM
- **Security**: Password hashing, token expiration, secure headers

### Frontend
- **State Management**: React Context API
- **Routing**: Wouter with protected routes
- **UI Components**: Shadcn/ui component library
- **Authentication**: Custom hooks and context providers

### Security Features
- Password hashing with bcrypt
- JWT token expiration and refresh
- Role-based access control
- Protected API endpoints
- Secure localStorage usage
- Proper error handling

## Development Notes

### Environment Variables
Make sure your `.env` file includes:
```
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=rental_management_system
DB_PORT=3306
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
```

### Database Setup
The system automatically creates a default admin user and test users on first run.

### Testing
- All authentication flows are tested
- Role-based access is properly enforced
- Error handling for unauthorized access works correctly

## Next Steps
- Add more granular permissions
- Implement audit logging
- Add multi-factor authentication
- Implement session management
- Add user profile management