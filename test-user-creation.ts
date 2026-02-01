import { storage } from './server/storage';

async function testUserCreation() {
  try {
    console.log('Testing user creation...');
    
    // Test creating a new user
    const newUser = await storage.createUser({
      role: 'customer',
      name: 'Test User',
      email: 'test@example.com',
      password: 'test123',
      companyName: 'Test Company',
      gstin: 'GST1234567890'
    });
    
    console.log('User created successfully:', newUser);
    
    // Test authentication
    const authenticatedUser = await storage.authenticateUser('test@example.com', 'test123');
    console.log('Authentication test:', authenticatedUser ? 'SUCCESS' : 'FAILED');
    
    if (authenticatedUser) {
      console.log('Authenticated user:', authenticatedUser);
    }
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testUserCreation();