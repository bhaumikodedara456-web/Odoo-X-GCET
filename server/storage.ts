import { eq, and, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import {
  users,
  products,
  quotations,
  quotationItems,
  rentalOrders,
  invoices,
  payments,
  pickupsReturns,
  productAvailability,
  reports,
  type InsertUser,
  type InsertProduct,
  type InsertQuotation,
  type InsertRentalOrder,
  type InsertInvoice,
  type InsertPayment,
  type InsertPickupsReturns,
  type InsertReport,
  type User,
  type Product,
  type Quotation,
  type RentalOrder,
  type Invoice,
  type Payment,
  type PickupsReturns,
  type Report
} from "@shared/schema";

// Database connection
const connection = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "rental_management_system",
  port: parseInt(process.env.DB_PORT || "3306"),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const db = drizzle(connection);

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  
  // Product methods
  getProduct(id: number): Promise<Product | undefined>;
  getProducts(vendorId?: number): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
  
  // Quotation methods
  getQuotation(id: number): Promise<Quotation | undefined>;
  getQuotations(customerId?: number): Promise<Quotation[]>;
  createQuotation(quotation: InsertQuotation): Promise<Quotation>;
  updateQuotation(id: number, quotation: Partial<InsertQuotation>): Promise<Quotation>;
  deleteQuotation(id: number): Promise<void>;
  
  // Availability methods
  checkProductAvailability(productId: number, startDate: Date, endDate: Date): Promise<boolean>;
  createProductAvailability(productId: number, startDate: Date, endDate: Date, status: string): Promise<any>;
  
  // Rental order methods
  getRentalOrder(id: number): Promise<RentalOrder | undefined>;
  getRentalOrders(customerId?: number): Promise<RentalOrder[]>;
  createRentalOrder(order: InsertRentalOrder): Promise<RentalOrder>;
  updateRentalOrder(id: number, order: Partial<InsertRentalOrder>): Promise<RentalOrder>;
  deleteRentalOrder(id: number): Promise<void>;
  
  // Invoice methods
  getInvoice(id: number): Promise<Invoice | undefined>;
  getInvoices(orderId?: number): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: number, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: number): Promise<void>;
  
  // Payment methods
  getPayment(id: number): Promise<Payment | undefined>;
  getPayments(invoiceId?: number): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, payment: Partial<InsertPayment>): Promise<Payment>;
  
  // Pickup/Return methods
  getPickupReturn(id: number): Promise<PickupsReturns | undefined>;
  getPickupsReturns(orderId?: number): Promise<PickupsReturns[]>;
  createPickupReturn(pickupReturn: InsertPickupsReturns): Promise<PickupsReturns>;
  updatePickupReturn(id: number, pickupReturn: Partial<InsertPickupsReturns>): Promise<PickupsReturns>;
  
  // Report methods
  getReport(id: number): Promise<Report | undefined>;
  getReports(): Promise<Report[]>;
  createReport(report: InsertReport): Promise<Report>;
  updateReport(id: number, report: Partial<InsertReport>): Promise<Report>;
  
  // User methods
  getAllUsers(): Promise<User[]>;
  
  // Authentication methods
  authenticateUser(email: string, password: string): Promise<User | undefined>;
}

export class MySQLStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    try {
      // Validate required fields
      if (!insertUser.email) {
        throw new Error('Email is required');
      }
      if (!insertUser.role) {
        throw new Error('Role is required');
      }
      
      // Check if user with this email already exists
      const existingUser = await this.getUserByEmail(insertUser.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      
      // Hash the password before storing
      const hashedPassword = insertUser.password ? await bcrypt.hash(insertUser.password, 10) : undefined;
      const userWithHashedPassword = { ...insertUser, password: hashedPassword };
      
      // Insert the user
      await db.insert(users).values(userWithHashedPassword).execute();
      
      // Get the user by email to confirm creation
      const createdUser = await this.getUserByEmail(insertUser.email);
      if (!createdUser) {
        throw new Error('Failed to retrieve created user');
      }
      
      return createdUser;
    } catch (error) {
      console.error('Error creating user:', error);
      // Re-throw the original error if it's a validation error, otherwise general error
      if ((error as Error).message.includes('already exists')) {
        throw error;
      }
      throw new Error('Failed to create user: ' + (error as Error).message);
    }
  }

  async updateUser(id: number, user: Partial<InsertUser>): Promise<User> {
    // If password is being updated, hash it
    if (user.password) {
      user.password = await bcrypt.hash(user.password, 10);
    }
    
    await db.update(users).set(user).where(eq(users.id, id)).execute();
    const updatedUser = await this.getUser(id);
    if (!updatedUser) {
      throw new Error('Failed to retrieve updated user');
    }
    return updatedUser;
  }

  // Product methods
  async getProduct(id: number): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id));
    return result[0];
  }

  async getProducts(vendorId?: number): Promise<Product[]> {
    if (vendorId !== undefined) {
      return await db.select().from(products).where(eq(products.vendorId, vendorId));
    }
    return await db.select().from(products);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    await db.insert(products).values(insertProduct).execute();
    
    // Get the product by name to retrieve the full record with ID
    if (!insertProduct.name) {
      throw new Error('Product name is required to create product');
    }
    const [createdProduct] = await db.select().from(products).where(eq(products.name, insertProduct.name)).orderBy(products.id).limit(1);
    
    if (!createdProduct) {
      throw new Error('Failed to retrieve created product');
    }
    return createdProduct;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product> {
    await db.update(products).set(product).where(eq(products.id, id)).execute();
    const updatedProduct = await this.getProduct(id);
    if (!updatedProduct) {
      throw new Error('Failed to retrieve updated product');
    }
    return updatedProduct;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id)).execute();
  }

  // Quotation methods
  async getQuotation(id: number): Promise<Quotation | undefined> {
    const result = await db.select().from(quotations).where(eq(quotations.id, id));
    return result[0];
  }

  async getQuotations(customerId?: number): Promise<Quotation[]> {
    if (customerId !== undefined) {
      return await db.select().from(quotations).where(eq(quotations.customerId, customerId));
    }
    return await db.select().from(quotations);
  }

  async createQuotation(insertQuotation: InsertQuotation): Promise<Quotation> {
    await db.insert(quotations).values(insertQuotation).execute();
    
    // Get the quotation by customerId and creation time to retrieve the full record with ID
    if (!insertQuotation.customerId) {
      throw new Error('Customer ID is required to create quotation');
    }
    const [createdQuotation] = await db.select().from(quotations).where(eq(quotations.customerId, insertQuotation.customerId)).orderBy(quotations.id).limit(1);
    
    if (!createdQuotation) {
      throw new Error('Failed to retrieve created quotation');
    }
    return createdQuotation;
  }

  async updateQuotation(id: number, quotation: Partial<InsertQuotation>): Promise<Quotation> {
    await db.update(quotations).set(quotation).where(eq(quotations.id, id)).execute();
    const updatedQuotation = await this.getQuotation(id);
    if (!updatedQuotation) {
      throw new Error('Failed to retrieve updated quotation');
    }
    return updatedQuotation;
  }

  async deleteQuotation(id: number): Promise<void> {
    await db.delete(quotations).where(eq(quotations.id, id)).execute();
  }

  // Availability methods
  async checkProductAvailability(productId: number, startDate: Date, endDate: Date): Promise<boolean> {
    const result = await db.select().from(productAvailability)
      .where(and(
        eq(productAvailability.productId, productId),
        lte(productAvailability.startDate, endDate),
        gte(productAvailability.endDate, startDate)
      ));
    return result.length === 0; // If no overlapping reservations, it's available
  }

  async createProductAvailability(productId: number, startDate: Date, endDate: Date, status: string): Promise<any> {
    // Validate status is one of the allowed values
    const validStatuses = ['available', 'reserved', 'with_customer'] as const;
    if (!validStatuses.includes(status as any)) {
      throw new Error(`Invalid status: ${status}. Must be one of: ${validStatuses.join(', ')}`);
    }
    
    await db.insert(productAvailability)
      .values({
        productId,
        startDate,
        endDate,
        status: status as 'available' | 'reserved' | 'with_customer'
      })
      .execute();
    
    // Get the availability by product ID and creation time to retrieve the full record with ID
    const [createdAvailability] = await db.select().from(productAvailability).where(eq(productAvailability.productId, productId)).orderBy(productAvailability.id).limit(1);
    return createdAvailability;
  }

  // Rental order methods
  async getRentalOrder(id: number): Promise<RentalOrder | undefined> {
    const result = await db.select().from(rentalOrders).where(eq(rentalOrders.id, id));
    return result[0];
  }

  async getRentalOrders(customerId?: number): Promise<RentalOrder[]> {
    if (customerId !== undefined) {
      return await db.select().from(rentalOrders).where(eq(rentalOrders.customerId, customerId));
    }
    return await db.select().from(rentalOrders);
  }

  async createRentalOrder(order: InsertRentalOrder): Promise<RentalOrder> {
    await db.insert(rentalOrders).values(order).execute();
    
    // Get the order by customerId and creation time to retrieve the full record with ID
    if (!order.customerId) {
      throw new Error('Customer ID is required to create order');
    }
    const [createdOrder] = await db.select().from(rentalOrders).where(eq(rentalOrders.customerId, order.customerId)).orderBy(rentalOrders.id).limit(1);
    
    if (!createdOrder) {
      throw new Error('Failed to retrieve created order');
    }
    return createdOrder;
  }

  async updateRentalOrder(id: number, order: Partial<InsertRentalOrder>): Promise<RentalOrder> {
    await db.update(rentalOrders).set(order).where(eq(rentalOrders.id, id)).execute();
    const updatedOrder = await this.getRentalOrder(id);
    if (!updatedOrder) {
      throw new Error('Failed to retrieve updated order');
    }
    return updatedOrder;
  }

  async deleteRentalOrder(id: number): Promise<void> {
    await db.delete(rentalOrders).where(eq(rentalOrders.id, id)).execute();
  }

  // Invoice methods
  async getInvoice(id: number): Promise<Invoice | undefined> {
    const result = await db.select().from(invoices).where(eq(invoices.id, id));
    return result[0];
  }

  async getInvoices(orderId?: number): Promise<Invoice[]> {
    if (orderId !== undefined) {
      return await db.select().from(invoices).where(eq(invoices.orderId, orderId));
    }
    return await db.select().from(invoices);
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    await db.insert(invoices).values(invoice).execute();
    
    // Get the invoice by orderId and creation time to retrieve the full record with ID
    if (!invoice.orderId) {
      throw new Error('Order ID is required to create invoice');
    }
    const [createdInvoice] = await db.select().from(invoices).where(eq(invoices.orderId, invoice.orderId)).orderBy(invoices.id).limit(1);
    
    if (!createdInvoice) {
      throw new Error('Failed to retrieve created invoice');
    }
    return createdInvoice;
  }

  async updateInvoice(id: number, invoice: Partial<InsertInvoice>): Promise<Invoice> {
    await db.update(invoices).set(invoice).where(eq(invoices.id, id)).execute();
    const updatedInvoice = await this.getInvoice(id);
    if (!updatedInvoice) {
      throw new Error('Failed to retrieve updated invoice');
    }
    return updatedInvoice;
  }

  async deleteInvoice(id: number): Promise<void> {
    await db.delete(invoices).where(eq(invoices.id, id)).execute();
  }

  // Payment methods
  async getPayment(id: number): Promise<Payment | undefined> {
    const result = await db.select().from(payments).where(eq(payments.id, id));
    return result[0];
  }

  async getPayments(invoiceId?: number): Promise<Payment[]> {
    if (invoiceId !== undefined) {
      return await db.select().from(payments).where(eq(payments.invoiceId, invoiceId));
    }
    return await db.select().from(payments);
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    await db.insert(payments).values(payment).execute();
    
    // Get the payment by invoiceId and creation time to retrieve the full record with ID
    if (!payment.invoiceId) {
      throw new Error('Invoice ID is required to create payment');
    }
    const [createdPayment] = await db.select().from(payments).where(eq(payments.invoiceId, payment.invoiceId)).orderBy(payments.id).limit(1);
    
    if (!createdPayment) {
      throw new Error('Failed to retrieve created payment');
    }
    return createdPayment;
  }

  async updatePayment(id: number, payment: Partial<InsertPayment>): Promise<Payment> {
    await db.update(payments).set(payment).where(eq(payments.id, id)).execute();
    const updatedPayment = await this.getPayment(id);
    if (!updatedPayment) {
      throw new Error('Failed to retrieve updated payment');
    }
    return updatedPayment;
  }

  // Pickup/Return methods
  async getPickupReturn(id: number): Promise<PickupsReturns | undefined> {
    const result = await db.select().from(pickupsReturns).where(eq(pickupsReturns.id, id));
    return result[0];
  }

  async getPickupsReturns(orderId?: number): Promise<PickupsReturns[]> {
    if (orderId !== undefined) {
      return await db.select().from(pickupsReturns).where(eq(pickupsReturns.orderId, orderId));
    }
    return await db.select().from(pickupsReturns);
  }

  async createPickupReturn(pickupReturn: InsertPickupsReturns): Promise<PickupsReturns> {
    await db.insert(pickupsReturns).values(pickupReturn).execute();
    
    // Get the pickup return by orderId and creation time to retrieve the full record with ID
    if (!pickupReturn.orderId) {
      throw new Error('Order ID is required to create pickup return');
    }
    const [createdPickupReturn] = await db.select().from(pickupsReturns).where(eq(pickupsReturns.orderId, pickupReturn.orderId)).orderBy(pickupsReturns.id).limit(1);
    
    if (!createdPickupReturn) {
      throw new Error('Failed to retrieve created pickup return');
    }
    return createdPickupReturn;
  }

  async updatePickupReturn(id: number, pickupReturn: Partial<InsertPickupsReturns>): Promise<PickupsReturns> {
    await db.update(pickupsReturns).set(pickupReturn).where(eq(pickupsReturns.id, id)).execute();
    const updatedPickupReturn = await this.getPickupReturn(id);
    if (!updatedPickupReturn) {
      throw new Error('Failed to retrieve updated pickup return');
    }
    return updatedPickupReturn;
  }

  // Report methods
  async getReport(id: number): Promise<Report | undefined> {
    const result = await db.select().from(reports).where(eq(reports.id, id));
    return result[0];
  }

  async getReports(): Promise<Report[]> {
    return await db.select().from(reports);
  }

  async createReport(report: InsertReport): Promise<Report> {
    await db.insert(reports).values(report).execute();
    
    // Get the report by reportType and creation time to retrieve the full record with ID
    if (!report.reportType) {
      throw new Error('Report type is required to create report');
    }
    const [createdReport] = await db.select().from(reports).where(eq(reports.reportType, report.reportType)).orderBy(reports.id).limit(1);
    
    if (!createdReport) {
      throw new Error('Failed to retrieve created report');
    }
    return createdReport;
  }

  async updateReport(id: number, report: Partial<InsertReport>): Promise<Report> {
    await db.update(reports).set(report).where(eq(reports.id, id)).execute();
    const updatedReport = await this.getReport(id);
    if (!updatedReport) {
      throw new Error('Failed to retrieve updated report');
    }
    return updatedReport;
  }

  // Authentication methods
  async authenticateUser(email: string, password: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    
    if (user && user.password) {
      // First try bcrypt comparison (for hashed passwords)
      const isBcryptValid = await bcrypt.compare(password, user.password);
      if (isBcryptValid) {
        return user;
      }
      
      // Fallback: direct comparison for plain text passwords (for backward compatibility)
      if (user.password === password) {
        return user;
      }
    }
    
    return undefined;
  }
  
  // Method to create default admin user if not exists
  async ensureDefaultAdmin(): Promise<User> {
    // Check if the specific default admin user exists
    const [existingAdmin] = await db.select().from(users).where(eq(users.email, 'admin@rentalmanager.com'));
    
    if (existingAdmin) {
      console.log('Default admin user already exists');
      return existingAdmin;
    }
    
    // Create default admin user
    const defaultAdmin = {
      role: 'admin' as const,
      name: 'Admin User',
      email: 'admin@rentalmanager.com',
      password: 'admin123', // Default password
      companyName: 'Rental Management',
      gstin: undefined
    };
    
    // Hash the password before storing
    const hashedPassword = await bcrypt.hash(defaultAdmin.password, 10);
    
    // Insert the admin user with hashed password
    const result = await db.insert(users).values({
      ...defaultAdmin,
      password: hashedPassword
    }).execute();
    
    // Get the created admin user
    const [createdAdmin] = await db.select().from(users).where(eq(users.email, defaultAdmin.email));
    
    if (!createdAdmin) {
      throw new Error('Failed to create default admin user');
    }
    
    console.log('Default admin user created successfully');
    console.log('Email: admin@rentalmanager.com');
    console.log('Password: admin123');
    
    return createdAdmin;
  }
}

export const storage = new MySQLStorage();