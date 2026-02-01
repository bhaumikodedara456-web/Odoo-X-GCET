import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

async function testConnection() {
  console.log('Testing database connection...');
  
  try {
    // Use environment variables or defaults
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'rental_management_system',
      port: parseInt(process.env.DB_PORT || '3306'),
    });
    
    console.log('Connected to MySQL database successfully!');
    
    // Test a simple query
    const [rows] = await connection.execute('SELECT 1 + 1 AS solution');
    console.log('Test query result:', rows);
    
    // Create the database if it doesn't exist
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'rental_management_system'}\``);
    console.log('Database checked/created successfully!');
    
    await connection.end();
    console.log('Connection closed.');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
}

testConnection();