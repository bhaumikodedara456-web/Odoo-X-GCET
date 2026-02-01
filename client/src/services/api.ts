// Import types directly since shared schema is not available in frontend
interface User {
  id: number;
  role: 'customer' | 'vendor' | 'admin';
  name?: string;
  email?: string;
  password?: string;
  companyName?: string;
  gstin?: string;
  createdAt?: string;
}

interface InsertUser {
  role: 'customer' | 'vendor' | 'admin';
  name?: string;
  email?: string;
  password?: string;
  companyName?: string;
  gstin?: string;
}

interface Product {
  id: number;
  vendorId?: number;
  name?: string;
  description?: string;
  rentHour?: number;
  rentDay?: number;
  rentWeek?: number;
  quantity?: number;
  status?: 'published' | 'unpublished';
  createdAt?: string;
}

interface InsertProduct {
  vendorId?: number;
  name?: string;
  description?: string;
  rentHour?: number;
  rentDay?: number;
  rentWeek?: number;
  quantity?: number;
  status?: 'published' | 'unpublished';
}

interface Quotation {
  id: number;
  customerId?: number;
  totalAmount?: number;
  status?: 'draft' | 'confirmed';
  createdAt?: string;
}

interface InsertQuotation {
  customerId?: number;
  totalAmount?: number;
  status?: 'draft' | 'confirmed';
}

// Define new interfaces for additional tables
interface RentalOrder {
  id: number;
  quotationId?: number;
  customerId?: number;
  status?: 'confirmed' | 'picked' | 'returned' | 'completed';
  createdAt?: string;
}

interface InsertRentalOrder {
  quotationId?: number;
  customerId?: number;
  status?: 'confirmed' | 'picked' | 'returned' | 'completed';
}

interface Invoice {
  id: number;
  orderId?: number;
  totalAmount?: number;
  deposit?: number;
  gst?: number;
  lateFee?: number;
  status?: 'paid' | 'partially_paid' | 'unpaid';
  createdAt?: string;
}

interface InsertInvoice {
  orderId?: number;
  totalAmount?: number;
  deposit?: number;
  gst?: number;
  lateFee?: number;
  status?: 'paid' | 'partially_paid' | 'unpaid';
}

interface Payment {
  id: number;
  invoiceId?: number;
  paymentMode?: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  amount?: number;
  paymentStatus?: 'success' | 'pending' | 'failed';
  createdAt?: string;
}

interface InsertPayment {
  invoiceId?: number;
  paymentMode?: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  amount?: number;
  paymentStatus?: 'success' | 'pending' | 'failed';
}

interface PickupsReturns {
  id: number;
  orderId?: number;
  pickupDate?: string;
  returnDate?: string;
  actualReturnDate?: string;
  status?: 'picked' | 'returned' | 'late';
  createdAt?: string;
}

interface InsertPickupsReturns {
  orderId?: number;
  pickupDate?: string;
  returnDate?: string;
  actualReturnDate?: string;
  status?: 'picked' | 'returned' | 'late';
}

interface Report {
  id: number;
  reportType?: string;
  generatedBy?: number;
  createdAt?: string;
}

interface InsertReport {
  reportType?: string;
  generatedBy?: number;
}

const API_BASE_URL = '/api';

/**
 * Generic fetch wrapper with error handling
 */
async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(errorData || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

/**
 * User-related API functions
 */
export const userApi = {
  // getCurrentUser: (): Promise<User> => apiRequest('/user'),
  
  getUserById: (id: number): Promise<User> => apiRequest(`/users/${id}`),
  
  createUser: (userData: InsertUser): Promise<User> => 
    apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  
  updateUser: (id: number, userData: Partial<Omit<InsertUser, 'id'>>): Promise<User> =>
    apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),
  
  // Login function - authenticate user with email and password
  login: async (email: string, password: string): Promise<{ user: User } | null> => {
    // We'll send a POST request to a new authentication endpoint
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    
    if (response.ok) {
      return response.json();
    } else {
      return null;
    }
  },
  
  // Alternative login method - find user by email and password (for development)
  legacyLogin: async (email: string, password: string): Promise<User | null> => {
    const users: User[] = await apiRequest('/users');
    const user = users.find(u => u.email === email && u.password === password);
    return user || null;
  },
};

/**
 * Product-related API functions
 */
export const productApi = {
  getAllProducts: (vendorId?: number): Promise<Product[]> => {
    const query = vendorId ? `?vendorId=${vendorId}` : '';
    return apiRequest(`/products${query}`);
  },
  
  getProductById: (id: number): Promise<Product> => apiRequest(`/products/${id}`),
  
  createProduct: (productData: Omit<InsertProduct, 'id'>): Promise<Product> =>
    apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    }),
  
  updateProduct: (id: number, productData: Partial<InsertProduct>): Promise<Product> =>
    apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    }),
  
  deleteProduct: (id: number): Promise<void> =>
    apiRequest(`/products/${id}`, {
      method: 'DELETE',
    }),
};

/**
 * Quotation-related API functions
 */
export const quotationApi = {
  getAllQuotations: (customerId?: number): Promise<Quotation[]> => {
    const query = customerId ? `?customerId=${customerId}` : '';
    return apiRequest(`/quotations${query}`);
  },
  
  getQuotationById: (id: number): Promise<Quotation> => apiRequest(`/quotations/${id}`),
  
  createQuotation: (quotationData: Omit<InsertQuotation, 'id'>): Promise<Quotation> =>
    apiRequest('/quotations', {
      method: 'POST',
      body: JSON.stringify(quotationData),
    }),
  
  updateQuotation: (id: number, quotationData: Partial<Quotation>): Promise<Quotation> =>
    apiRequest(`/quotations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(quotationData),
    }),
};

/**
 * Rental Order-related API functions
 */
export const rentalOrderApi = {
  getAllRentalOrders: (customerId?: number): Promise<RentalOrder[]> => {
    const query = customerId ? `?customerId=${customerId}` : '';
    return apiRequest(`/rental-orders${query}`);
  },
  
  getRentalOrderById: (id: number): Promise<RentalOrder> => apiRequest(`/rental-orders/${id}`),
  
  createRentalOrder: (orderData: Omit<InsertRentalOrder, 'id'>): Promise<RentalOrder> =>
    apiRequest('/rental-orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),
  
  updateRentalOrder: (id: number, orderData: Partial<RentalOrder>): Promise<RentalOrder> =>
    apiRequest(`/rental-orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData),
    }),
};

/**
 * Invoice-related API functions
 */
export const invoiceApi = {
  getAllInvoices: (orderId?: number): Promise<Invoice[]> => {
    const query = orderId ? `?orderId=${orderId}` : '';
    return apiRequest(`/invoices${query}`);
  },
  
  getInvoiceById: (id: number): Promise<Invoice> => apiRequest(`/invoices/${id}`),
  
  createInvoice: (invoiceData: Omit<InsertInvoice, 'id'>): Promise<Invoice> =>
    apiRequest('/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    }),
  
  updateInvoice: (id: number, invoiceData: Partial<Invoice>): Promise<Invoice> =>
    apiRequest(`/invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(invoiceData),
    }),
};

/**
 * Payment-related API functions
 */
export const paymentApi = {
  getAllPayments: (invoiceId?: number): Promise<Payment[]> => {
    const query = invoiceId ? `?invoiceId=${invoiceId}` : '';
    return apiRequest(`/payments${query}`);
  },
  
  getPaymentById: (id: number): Promise<Payment> => apiRequest(`/payments/${id}`),
  
  createPayment: (paymentData: Omit<InsertPayment, 'id'>): Promise<Payment> =>
    apiRequest('/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    }),
  
  updatePayment: (id: number, paymentData: Partial<Payment>): Promise<Payment> =>
    apiRequest(`/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(paymentData),
    }),
};

/**
 * Pickup/Return-related API functions
 */
export const pickupsReturnsApi = {
  getAllPickupsReturns: (orderId?: number): Promise<PickupsReturns[]> => {
    const query = orderId ? `?orderId=${orderId}` : '';
    return apiRequest(`/pickups-returns${query}`);
  },
  
  getPickupReturnById: (id: number): Promise<PickupsReturns> => apiRequest(`/pickups-returns/${id}`),
  
  createPickupReturn: (pickupReturnData: Omit<InsertPickupsReturns, 'id'>): Promise<PickupsReturns> =>
    apiRequest('/pickups-returns', {
      method: 'POST',
      body: JSON.stringify(pickupReturnData),
    }),
  
  updatePickupReturn: (id: number, pickupReturnData: Partial<PickupsReturns>): Promise<PickupsReturns> =>
    apiRequest(`/pickups-returns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(pickupReturnData),
    }),
};

/**
 * Report-related API functions
 */
export const reportApi = {
  getAllReports: (): Promise<Report[]> => apiRequest('/reports'),
  
  getReportById: (id: number): Promise<Report> => apiRequest(`/reports/${id}`),
  
  createReport: (reportData: Omit<InsertReport, 'id'>): Promise<Report> =>
    apiRequest('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData),
    }),
  
  updateReport: (id: number, reportData: Partial<Report>): Promise<Report> =>
    apiRequest(`/reports/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reportData),
    }),
};

/**
 * Health check and database connection test
 */
export const healthApi = {
  checkHealth: (): Promise<{ status: string; timestamp: string }> => 
    apiRequest('/health'),
  
  checkDbConnection: (): Promise<{ status: string; testQueryResult: string }> => 
    apiRequest('/db-test'),
};