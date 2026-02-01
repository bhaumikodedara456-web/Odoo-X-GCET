import { storage } from './server/storage';

async function debugAuth() {
  console.log('=== DEBUG AUTHENTICATION ===');
  
  try {
    // Get all users to see what's in the DB
    console.log('\n1. Getting all users...');
    const allUsers = await storage.getAllUsers();
    console.log('All users in DB:', allUsers.map(u => ({
      id: u.id,
      email: u.email,
      role: u.role,
      password: u.password // This will show the hashed password
    })));
    
    // Test authentication with admin user
    console.log('\n2. Testing authentication with admin credentials...');
    const adminUser = await storage.authenticateUser('admin@rentalmanager.com', 'admin123');
    console.log('Admin authentication result:', adminUser ? 'SUCCESS' : 'FAILED');
    
    // Test authentication with test user
    console.log('\n3. Testing authentication with test user...');
    const testUser = await storage.authenticateUser('testuser@example.com', 'test123');
    console.log('Test user authentication result:', testUser ? 'SUCCESS' : 'FAILED');
    
    // Test manual password comparison
    console.log('\n4. Manual password verification test...');
    if (allUsers.length > 0) {
      const user = allUsers[0]; // Get first user
      console.log('Testing user:', user.email);
      
      // Skip manual bcrypt test for now since we don't have bcrypt import in this file
      console.log('Skipping manual bcrypt comparison - need to check in server environment');
    }
    
  } catch (error) {
    console.error('Debug error:', error);
  }
}

debugAuth();