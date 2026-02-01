import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { users, products, quotations, rentalOrders, invoices, payments, pickupsReturns, reports } from "@shared/schema";
import { 
  authenticateToken, 
  requireAdmin, 
  requireVendor, 
  requireCustomer,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from "./auth";
// Removed simple-auth import, using storage.authenticateUser directly

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // put application routes here
  // prefix all routes with /api
  
  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });
  
  // User routes
  // GET user by ID - protected (admin only)
  app.get("/api/users/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id as string);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });
  
  // POST new user - PUBLIC (for registration)
  app.post("/api/users", async (req, res) => {
    try {
      const userData = req.body;
      const newUser = await storage.createUser(userData);
      res.status(201).json(newUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to create user" });
    }
  });
  
  // PUT update user - protected (admin only)
  app.put("/api/users/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id as string);
      const userData = req.body;
      const updatedUser = await storage.updateUser(userId, userData);
      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });
  
  // Product routes
  // GET all products - PUBLIC (for browsing)
  app.get("/api/products", async (req, res) => {
    try {
      const vendorId = req.query.vendorId ? parseInt(req.query.vendorId as string) : undefined;
      const productsList = await storage.getProducts(vendorId);
      res.json(productsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });
  
  // PUT update product - protected (vendors and admins only)
  app.put("/api/products/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const productId = parseInt(req.params.id as string);
      const productData = req.body;
      const updatedProduct = await storage.updateProduct(productId, productData);
      res.json(updatedProduct);
    } catch (error) {
      res.status(500).json({ error: "Failed to update product" });
    }
  });
  
  // DELETE product - protected (vendors and admins only)
  app.delete("/api/products/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const productId = parseInt(req.params.id as string);
      await storage.deleteProduct(productId);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });
  
  // GET product by ID - PUBLIC (for browsing)
  app.get("/api/products/:id", async (req, res) => {
    try {
      const productId = parseInt(req.params.id as string);
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });
  
  // POST new product - protected (vendors and admins only)
  app.post("/api/products", authenticateToken, requireVendor, async (req, res) => {
    try {
      const productData = req.body;
      // Ensure vendor_id is set to the authenticated user's ID
      const userId = (req as any).user?.userId; // Assuming the middleware sets this
      if (!productData.vendorId && (req as any).user) {
        productData.vendorId = (req as any).user.userId;
      }
      const newProduct = await storage.createProduct(productData);
      res.status(201).json(newProduct);
    } catch (error) {
      res.status(500).json({ error: "Failed to create product" });
    }
  });
  
  // Quotation routes
  // GET quotation by ID - protected (customers and vendors can view)
  app.get("/api/quotations/:id", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const quotationId = parseInt(req.params.id as string);
      const quotation = await storage.getQuotation(quotationId);
      if (!quotation) {
        return res.status(404).json({ error: "Quotation not found" });
      }
      res.json(quotation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quotation" });
    }
  });
  
  // GET all quotations - protected (customers and vendors can view)
  app.get("/api/quotations", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const customerId = req.query.customerId ? parseInt(req.query.customerId as string) : undefined;
      const quotationsList = await storage.getQuotations(customerId);
      res.json(quotationsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quotations" });
    }
  });
  
  // POST new quotation - protected (customers and vendors can create)
  app.post("/api/quotations", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const quotationData = req.body;
      const newQuotation = await storage.createQuotation(quotationData);
      res.status(201).json(newQuotation);
    } catch (error) {
      res.status(500).json({ error: "Failed to create quotation" });
    }
  });
  
  // Rental Order routes
  // GET rental order by ID - protected (customers can view)
  app.get("/api/rental-orders/:id", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id as string);
      const order = await storage.getRentalOrder(orderId);
      if (!order) {
        return res.status(404).json({ error: "Rental order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rental order" });
    }
  });
  
  // GET all rental orders - protected (customers can view)
  app.get("/api/rental-orders", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const customerId = req.query.customerId ? parseInt(req.query.customerId as string) : undefined;
      const ordersList = await storage.getRentalOrders(customerId);
      res.json(ordersList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rental orders" });
    }
  });
  
  // POST new rental order - protected (customers can create)
  app.post("/api/rental-orders", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const orderData = req.body;
      // Ensure customer_id is set to the authenticated user's ID
      if (!orderData.customerId && (req as any).user) {
        orderData.customerId = (req as any).user.userId;
      }
      const newOrder = await storage.createRentalOrder(orderData);
      res.status(201).json(newOrder);
    } catch (error) {
      res.status(500).json({ error: "Failed to create rental order" });
    }
  });
  
  // PUT update rental order - protected (vendors can update orders)
  app.put("/api/rental-orders/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id as string);
      const orderData = req.body;
      const updatedOrder = await storage.updateRentalOrder(orderId, orderData);
      res.json(updatedOrder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update rental order" });
    }
  });
  
  // DELETE rental order - protected (admin only)
  app.delete("/api/rental-orders/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id as string);
      await storage.deleteRentalOrder(orderId); // Assuming this method exists
      res.json({ message: "Rental order deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete rental order" });
    }
  });
  
  app.put("/api/rental-orders/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id as string);
      const orderData = req.body;
      const updatedOrder = await storage.updateRentalOrder(orderId, orderData);
      res.json(updatedOrder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update rental order" });
    }
  });
  
  // Invoice routes
  // GET invoice by ID - protected (customers can view)
  app.get("/api/invoices/:id", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const invoiceId = parseInt(req.params.id as string);
      const invoice = await storage.getInvoice(invoiceId);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoice" });
    }
  });
  
  // GET all invoices - protected (customers can view)
  app.get("/api/invoices", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const orderId = req.query.orderId ? parseInt(req.query.orderId as string) : undefined;
      const invoicesList = await storage.getInvoices(orderId);
      res.json(invoicesList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });
  
  app.post("/api/invoices", authenticateToken, requireVendor, async (req, res) => {
    try {
      const invoiceData = req.body;
      const newInvoice = await storage.createInvoice(invoiceData);
      res.status(201).json(newInvoice);
    } catch (error) {
      res.status(500).json({ error: "Failed to create invoice" });
    }
  });
  
  app.put("/api/invoices/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const invoiceId = parseInt(req.params.id as string);
      const invoiceData = req.body;
      const updatedInvoice = await storage.updateInvoice(invoiceId, invoiceData);
      res.json(updatedInvoice);
    } catch (error) {
      res.status(500).json({ error: "Failed to update invoice" });
    }
  });
  
  // Payment routes (protected)
  app.get("/api/payments/:id", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const paymentId = parseInt(req.params.id as string);
      const payment = await storage.getPayment(paymentId);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payment" });
    }
  });
  
  app.get("/api/payments", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const invoiceId = req.query.invoiceId ? parseInt(req.query.invoiceId as string) : undefined;
      const paymentsList = await storage.getPayments(invoiceId);
      res.json(paymentsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });
  
  app.post("/api/payments", authenticateToken, requireCustomer, async (req, res) => {
    try {
      const paymentData = req.body;
      const newPayment = await storage.createPayment(paymentData);
      res.status(201).json(newPayment);
    } catch (error) {
      res.status(500).json({ error: "Failed to create payment" });
    }
  });
  
  app.put("/api/payments/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const paymentId = parseInt(req.params.id as string);
      const paymentData = req.body;
      const updatedPayment = await storage.updatePayment(paymentId, paymentData);
      res.json(updatedPayment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update payment" });
    }
  });
  
  // Pickup/Return routes (protected)
  app.get("/api/pickups-returns/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const pickupReturnId = parseInt(req.params.id as string);
      const pickupReturn = await storage.getPickupReturn(pickupReturnId);
      if (!pickupReturn) {
        return res.status(404).json({ error: "Pickup/Return record not found" });
      }
      res.json(pickupReturn);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pickup/return record" });
    }
  });
  
  app.get("/api/pickups-returns", authenticateToken, requireVendor, async (req, res) => {
    try {
      const orderId = req.query.orderId ? parseInt(req.query.orderId as string) : undefined;
      const pickupsReturnsList = await storage.getPickupsReturns(orderId);
      res.json(pickupsReturnsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pickup/return records" });
    }
  });
  
  app.post("/api/pickups-returns", authenticateToken, requireVendor, async (req, res) => {
    try {
      const pickupReturnData = req.body;
      const newPickupReturn = await storage.createPickupReturn(pickupReturnData);
      res.status(201).json(newPickupReturn);
    } catch (error) {
      res.status(500).json({ error: "Failed to create pickup/return record" });
    }
  });
  
  app.put("/api/pickups-returns/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const pickupReturnId = parseInt(req.params.id as string);
      const pickupReturnData = req.body;
      const updatedPickupReturn = await storage.updatePickupReturn(pickupReturnId, pickupReturnData);
      res.json(updatedPickupReturn);
    } catch (error) {
      res.status(500).json({ error: "Failed to update pickup/return record" });
    }
  });
  
  // Report routes (protected - admin and vendor access)
  app.get("/api/reports/:id", authenticateToken, requireVendor, async (req, res) => {
    try {
      const reportId = parseInt(req.params.id as string);
      const report = await storage.getReport(reportId);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });
  
  app.get("/api/reports", authenticateToken, requireVendor, async (req, res) => {
    try {
      const reportsList = await storage.getReports();
      res.json(reportsList);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });
  
  app.post("/api/reports", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const reportData = req.body;
      const newReport = await storage.createReport(reportData);
      res.status(201).json(newReport);
    } catch (error) {
      res.status(500).json({ error: "Failed to create report" });
    }
  });
  
  app.put("/api/reports/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const reportId = parseInt(req.params.id as string);
      const reportData = req.body;
      const updatedReport = await storage.updateReport(reportId, reportData);
      res.json(updatedReport);
    } catch (error) {
      res.status(500).json({ error: "Failed to update report" });
    }
  });
  
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }
      
      const user = await storage.authenticateUser(email, password);
      
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      
      // Return user data for session storage
      res.json({
        user: user
      });
    } catch (error) {
      res.status(500).json({ error: "Authentication failed" });
    }
  });
  
  // Refresh token route
  app.post("/api/auth/refresh", async (req, res) => {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({ error: "Refresh token required" });
      }
      
      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return res.status(403).json({ error: "Invalid refresh token" });
      }
      
      // Generate new access token
      const newAccessToken = generateAccessToken({
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      });
      
      res.json({ accessToken: newAccessToken });
    } catch (error) {
      res.status(500).json({ error: "Token refresh failed" });
    }
  });
  
  // Logout route
  app.post("/api/auth/logout", authenticateToken, async (req, res) => {
    try {
      // In a real application, you might want to blacklist the token
      // For now, we'll just return success
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      res.status(500).json({ error: "Logout failed" });
    }
  });
  
  // Check database connection
  app.get("/api/db-test", async (_req, res) => {
    try {
      // Test with a simple query
      const testResult = await storage.getUser(1);
      res.json({ 
        status: "Database connected", 
        testQueryResult: testResult !== undefined ? "Success" : "No user found with id 1" 
      });
    } catch (error) {
      res.status(500).json({ error: "Database connection failed", details: (error as Error).message });
    }
  });

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}