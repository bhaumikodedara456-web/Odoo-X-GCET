# Rental Management System

A comprehensive rental management system built with Node.js, React, and MySQL.

## Database Setup

### Prerequisites
- MySQL server installed and running
- Node.js and npm installed

### Steps to Connect to Database

1. **Create a copy of the environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Update the `.env` file with your MySQL credentials:**
   ```env
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=rental_management_system
   DB_PORT=3306
   DATABASE_URL=mysql://your_mysql_username:your_mysql_password@localhost:3306/rental_management_system
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Generate database migrations:**
   ```bash
   npm run db:generate
   ```

5. **Run the database setup script to create the database and tables:**
   ```bash
   npm run db:setup
   ```
   
   Alternatively, you can run migrations:
   ```bash
   npm run db:migrate
   ```

6. **Start the development server:**
   ```bash
   npm run dev
   ```

## API Endpoints

The system provides the following API endpoints:

- `GET /api/health` - Health check
- `GET /api/db-test` - Database connection test
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `GET /api/products` - Get all products (with optional vendorId query param)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `GET /api/quotations/:id` - Get quotation by ID
- `GET /api/quotations` - Get all quotations (with optional customerId query param)
- `POST /api/quotations` - Create new quotation

## Database Schema

The system uses the following tables:

- **users**: Stores user information (customers, vendors, admins)
- **products**: Stores rental product information
- **product_availability**: Tracks product availability dates
- **quotations**: Stores customer quotations
- **quotation_items**: Links products to quotations
- **rental_orders**: Tracks rental orders
- **invoices**: Manages billing information
- **payments**: Records payment transactions
- **pickups_returns**: Manages pickup and return logistics
- **reports**: Stores system reports

## Environment Variables

- `DB_HOST`: MySQL host (default: localhost)
- `DB_USER`: MySQL username (default: root)
- `DB_PASSWORD`: MySQL password
- `DB_NAME`: Database name (default: rental_management_system)
- `DB_PORT`: MySQL port (default: 3306)
- `DATABASE_URL`: Complete MySQL connection string

## Development

To run the application in development mode:

```bash
npm run dev
```

The client will be available at `http://localhost:5000` and the API will be accessible at `/api/*`.

## Troubleshooting

If you encounter database connection issues:

1. Verify that MySQL server is running
2. Check that your credentials in the `.env` file are correct
3. Ensure the database name matches what's in your `.env` file
4. Confirm that the MySQL port is correct (usually 3306)