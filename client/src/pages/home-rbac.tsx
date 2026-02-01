import * as React from "react";
import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BadgeIndianRupee,
  CalendarClock,
  ClipboardList,
  FileText,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  LayoutDashboard,
  Settings,
  User,
  ShoppingBag,
  History,
  Store,
  PieChart,
  LogOut,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  BarChart3,
  Shield,
  Users
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";

type Role = "Customer" | "Vendor" | "Admin";

interface Product {
  id: string;
  name: string;
  vendor: string;
  category: string;
  price: {
    hour: number;
    day: number;
    week: number;
  };
  qtyOnHand: number;
}

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

const products: Product[] = [
  {
    id: "1",
    name: "Professional Camera Kit",
    vendor: "Tech Rentals",
    category: "Electronics",
    price: { hour: 500, day: 2000, week: 10000 },
    qtyOnHand: 5
  },
  {
    id: "2",
    name: "Construction Power Tools",
    vendor: "Builder Supplies",
    category: "Tools",
    price: { hour: 300, day: 1200, week: 6000 },
    qtyOnHand: 3
  },
  {
    id: "3",
    name: "Event Sound System",
    vendor: "Audio Pro",
    category: "Audio",
    price: { hour: 800, day: 3000, week: 15000 },
    qtyOnHand: 2
  }
];

function Sidebar({ role, activePath }: { role: Role; activePath: string }) {
  const { hasRole } = useAuth();
  
  const customerNav = [
    { name: "Browse Products", path: "/", icon: ShoppingBag },
    { name: "My Quotations", path: "/quotations", icon: ClipboardList },
    { name: "My Orders", path: "/orders", icon: Package },
    { name: "Rental History", path: "/history", icon: History },
    { name: "My Portal", path: "/portal", icon: User },
  ];

  const vendorNav = [
    { name: "Inventory Management", path: "/inventory", icon: Package },
    { name: "Rental Orders", path: "/orders", icon: ClipboardList },
    { name: "Invoices & Payments", path: "/payments", icon: BadgeIndianRupee },
    { name: "Pickups & Returns", path: "/ops", icon: Truck },
    { name: "Vendor Analytics", path: "/analytics", icon: PieChart },
  ];

  const adminNav = [
    { name: "Global Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "User Management", path: "/admin/users", icon: Users },
    { name: "System Settings", path: "/admin/settings", icon: Settings },
    { name: "Business Reports", path: "/admin/reports", icon: PieChart },
  ];

  // Determine navigation based on actual user role
  const navItems = hasRole(["admin"]) ? adminNav : 
                   hasRole(["vendor"]) ? vendorNav : 
                   customerNav;

  return (
    <div className="flex h-full w-64 flex-col border-r bg-card/50 backdrop-blur-xl">
      <div className="flex items-center gap-3 p-6">
        <div className="grid size-9 place-items-center rounded-xl border bg-card shadow-xs">
          <Sparkles className="size-4 text-primary" strokeWidth={2.5} />
        </div>
        <div>
          <div className="font-serif text-[15px] tracking-tight">RentalFlow</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{role} Workspace</div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-1 py-2">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <button
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                  activePath === item.path ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="size-4" />
                {item.name}
              </button>
            </Link>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const { user, isAuthenticated, logout, hasRole } = useAuth();
  const [role, setRole] = useState<Role>(user?.role === "admin" ? "Admin" : user?.role === "vendor" ? "Vendor" : "Customer");
  const [search, setSearch] = useState("");

  // Filter products based on search
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar role={role} activePath={location} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b px-8 bg-card/30 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <h2 className="font-serif text-lg tracking-tight">
              {location === "/" ? "Marketplace" : location.slice(1).charAt(0).toUpperCase() + location.slice(2)}
            </h2>
            <Separator orientation="vertical" className="h-4" />
            {/* Only show role toggle for authenticated users who can switch roles */}
            {isAuthenticated && (
              <div className="flex items-center gap-2 rounded-full border bg-muted/50 p-1">
                {hasRole(["admin"]) && (
                  <button
                    onClick={() => setRole("Admin")}
                    className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                      role === "Admin" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Admin
                  </button>
                )}
                {hasRole(["vendor", "admin"]) && (
                  <button
                    onClick={() => setRole("Vendor")}
                    className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                      role === "Vendor" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Vendor
                  </button>
                )}
                <button
                  onClick={() => setRole("Customer")}
                  className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                    role === "Customer" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  Customer
                </button>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="capitalize">
                    {user?.role}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Welcome, {user?.name || user?.email || "User"}!
                  </span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full gap-2"
                  onClick={logout}
                >
                  <LogOut className="size-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm" className="rounded-full gap-2">
                    <User className="size-4" />
                    Login
                  </Button>
                </Link>
                <Link to="/account">
                  <Button size="sm" className="rounded-full gap-2">
                    <User className="size-4" />
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-5xl space-y-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location + role}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {/* Main Marketplace View */}
                {location === "/" && (
                  <div className="space-y-6">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <h1 className="font-serif text-3xl">Rental Catalog</h1>
                        <p className="text-sm text-muted-foreground">
                          {isAuthenticated 
                            ? "Browse our extensive equipment catalog with real-time availability." 
                            : "Explore available rental equipment. Create an account to book!"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input 
                          value={search} 
                          onChange={e => setSearch(e.target.value)} 
                          placeholder="Search products..." 
                          className="w-64 rounded-xl" 
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredProducts.map(p => (
                        <Card key={p.id} className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg">
                          <div className="aspect-video bg-muted relative overflow-hidden">
                            <div className="absolute inset-0 rf-grid opacity-20" />
                            <div className="absolute top-3 left-3">
                              <Badge className="rounded-full">{p.category}</Badge>
                            </div>
                          </div>
                          <div className="p-4 space-y-4">
                            <div>
                              <h3 className="font-serif text-lg">{p.name}</h3>
                              <p className="text-xs text-muted-foreground">by {p.vendor}</p>
                            </div>
                            <div className="flex justify-between items-end">
                              <div>
                                <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Per Day</p>
                                <p className="font-serif text-xl">{formatINR(p.price.day)}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Stock</p>
                                <p className={`text-xs font-medium ${p.qtyOnHand > 0 ? "text-emerald-500" : "text-destructive"}`}>
                                  {p.qtyOnHand} Available
                                </p>
                              </div>
                            </div>
                            <Button 
                              className="w-full rounded-xl" 
                              disabled={p.qtyOnHand <= 0 || !isAuthenticated}
                              onClick={() => {
                                if (!isAuthenticated) {
                                  window.location.href = "/login";
                                } else {
                                  // Navigate to quotations page
                                  window.location.href = "/quotations";
                                }
                              }}
                            >
                              {p.qtyOnHand <= 0 ? "Out of Stock" : 
                               !isAuthenticated ? "Login to Rent" : "Add to Quotation"}
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Dashboard */}
                {location === "/admin" && hasRole(["admin"]) && (
                  <div className="space-y-6">
                    <div>
                      <h1 className="font-serif text-3xl">Admin Dashboard</h1>
                      <p className="text-sm text-muted-foreground">System overview and management controls</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card className="p-6">
                        <h3 className="font-medium mb-2">Total Users</h3>
                        <p className="text-3xl font-serif">42</p>
                        <p className="text-sm text-muted-foreground">+12% from last month</p>
                      </Card>
                      <Card className="p-6">
                        <h3 className="font-medium mb-2">Active Rentals</h3>
                        <p className="text-3xl font-serif">18</p>
                        <p className="text-sm text-muted-foreground">Currently in progress</p>
                      </Card>
                      <Card className="p-6">
                        <h3 className="font-medium mb-2">Revenue</h3>
                        <p className="text-3xl font-serif">₹1.2L</p>
                        <p className="text-sm text-muted-foreground">This month</p>
                      </Card>
                    </div>
                  </div>
                )}

                {/* Vendor Dashboard */}
                {location === "/inventory" && hasRole(["vendor", "admin"]) && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl text-foreground">Rental Product Management</h1>
                        <p className="text-sm text-muted-foreground">Manage your rentable products and inventory.</p>
                      </div>
                      <Link to="/products">
                        <Button className="rounded-xl gap-2">
                          <Package className="size-4" />
                          Add New Product
                        </Button>
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Card className="p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">Total Items</h3>
                        <p className="text-2xl font-serif">124</p>
                        <p className="text-xs text-muted-foreground">Active in catalog</p>
                      </Card>
                      <Card className="p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">With Customers</h3>
                        <p className="text-2xl font-serif">48</p>
                        <p className="text-xs text-muted-foreground">Current rentals</p>
                      </Card>
                      <Card className="p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">Available</h3>
                        <p className="text-2xl font-serif">76</p>
                        <p className="text-xs text-muted-foreground">In warehouse</p>
                      </Card>
                      <Card className="p-4">
                        <h3 className="text-sm font-medium text-muted-foreground">In Maintenance</h3>
                        <p className="text-2xl font-serif">4</p>
                        <p className="text-xs text-muted-foreground">Requires service</p>
                      </Card>
                    </div>
                  </div>
                )}

                {/* Default message for unauthorized access */}
                {!hasRole(["admin"]) && location === "/admin" && (
                  <div className="flex flex-col items-center justify-center h-64">
                    <Shield className="size-16 text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-serif mb-2">Access Denied</h2>
                    <p className="text-muted-foreground">You need admin privileges to access this area.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}