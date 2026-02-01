import { storage } from './server/storage';

async function createTestUsers() {
  try {
    // Create test vendor user
    const vendorUser = await storage.createUser({
      role: 'vendor',
      name: 'Test Vendor',
      email: 'vendor@test.com',
      password: 'vendor123',
      companyName: 'Test Vendor Company',
      gstin: 'GST1234567890'
    });
    console.log('Created vendor user:', vendorUser);

    // Create test customer user
    const customerUser = await storage.createUser({
      role: 'customer',
      name: 'Test Customer',
      email: 'customer@test.com',
      password: 'customer123',
      companyName: 'Test Customer Company',
      gstin: 'GST0987654321'
    });
    console.log('Created customer user:', customerUser);

    console.log('Test users created successfully!');
  } catch (error) {
    console.error('Error creating test users:', error);
  }
}

// Run the function
createTestUsers();