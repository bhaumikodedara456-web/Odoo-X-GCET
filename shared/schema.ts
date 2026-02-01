import { mysqlTable, int, varchar, decimal, text, timestamp } from "drizzle-orm/mysql-core";
import { mysqlEnum } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  role: mysqlEnum("role", ["customer", "vendor", "admin"]).notNull(),
  name: varchar("name", { length: 100 }),
  email: varchar("email", { length: 100 }).unique(),
  password: varchar("password", { length: 255 }),
  companyName: varchar("company_name", { length: 100 }),
  gstin: varchar("gstin", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Products table
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  vendorId: int("vendor_id"),
  name: varchar("name", { length: 100 }),
  description: text("description"),
  rentHour: decimal("rent_hour", { precision: 10, scale: 2 }),
  rentDay: decimal("rent_day", { precision: 10, scale: 2 }),
  rentWeek: decimal("rent_week", { precision: 10, scale: 2 }),
  quantity: int("quantity"),
  status: mysqlEnum("status", ["published", "unpublished"]).default("published"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Product availability table
export const productAvailability = mysqlTable("product_availability", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("product_id"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  status: mysqlEnum("status", ["available", "reserved", "with_customer"]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quotations table
export const quotations = mysqlTable("quotations", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customer_id"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  status: mysqlEnum("status", ["draft", "confirmed"]).default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quotation items table
export const quotationItems = mysqlTable("quotation_items", {
  id: int("id").autoincrement().primaryKey(),
  quotationId: int("quotation_id"),
  productId: int("product_id"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  price: decimal("price", { precision: 10, scale: 2 }),
});

// Rental orders table
export const rentalOrders = mysqlTable("rental_orders", {
  id: int("id").autoincrement().primaryKey(),
  quotationId: int("quotation_id"),
  customerId: int("customer_id"),
  status: mysqlEnum("status", ["confirmed", "picked", "returned", "completed"]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Invoices table
export const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("order_id"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  deposit: decimal("deposit", { precision: 10, scale: 2 }),
  gst: decimal("gst", { precision: 10, scale: 2 }),
  lateFee: decimal("late_fee", { precision: 10, scale: 2 }).default("0"),
  status: mysqlEnum("status", ["paid", "partially_paid", "unpaid"]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payments table
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoice_id"),
  paymentMode: mysqlEnum("payment_mode", ["upi", "card", "netbanking", "wallet", "cod"]),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  paymentStatus: mysqlEnum("payment_status", ["success", "pending", "failed"]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Pickups and returns table
export const pickupsReturns = mysqlTable("pickups_returns", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("order_id"),
  pickupDate: timestamp("pickup_date"),
  returnDate: timestamp("return_date"),
  actualReturnDate: timestamp("actual_return_date"),
  status: mysqlEnum("status", ["picked", "returned", "late"]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reports table
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  reportType: varchar("report_type", { length: 50 }),
  generatedBy: int("generated_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Export schemas
export const insertUserSchema = createInsertSchema(users);
export const insertProductSchema = createInsertSchema(products);
export const insertQuotationSchema = createInsertSchema(quotations);
export const insertRentalOrderSchema = createInsertSchema(rentalOrders);
export const insertInvoiceSchema = createInsertSchema(invoices);
export const insertPaymentSchema = createInsertSchema(payments);
export const insertPickupsReturnsSchema = createInsertSchema(pickupsReturns);
export const insertReportSchema = createInsertSchema(reports);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertQuotation = z.infer<typeof insertQuotationSchema>;
export type InsertRentalOrder = z.infer<typeof insertRentalOrderSchema>;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertPickupsReturns = z.infer<typeof insertPickupsReturnsSchema>;
export type InsertReport = z.infer<typeof insertReportSchema>;

export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Quotation = typeof quotations.$inferSelect;
export type RentalOrder = typeof rentalOrders.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type PickupsReturns = typeof pickupsReturns.$inferSelect;
export type Report = typeof reports.$inferSelect;