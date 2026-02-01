import * as React from "react";
import { useMemo, useState, useEffect } from "react";
import { Link, Switch, Route, useLocation } from "wouter";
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
  Shield
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Role = "Customer" | "Vendor" | "Admin";

type RentalPeriod = "hour" | "day" | "week";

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
  reserved: Array<{ start: string; end: string; qty: number }>;
  attributes: Array<{ key: string; value: string }>;
}

type CartLine = {
  productId: string;
  qty: number;
};

type Quotation = {
  id: string;
  createdAt: string;
  customerName: string;
  rentalStart: string;
  rentalEnd: string;
  period: RentalPeriod;
  lines: Array<{
    productId: string;
    name: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  total: number;
  status: "Draft" | "Sent" | "Confirmed";
};

type Invoice = {
  id: string;
  quotationId: string;
  createdAt: string;
  amount: number;
  paid: number;
  status: "Draft" | "Partially Paid" | "Paid";
  securityDeposit: number;
};

type PickupReturn = {
  quotationId: string;
  pickupStatus: "Pending" | "Picked Up";
  returnStatus: "Not Due" | "Due" | "Returned" | "Late";
};

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function daysBetween(startISO: string, endISO: string) {
  const s = new Date(startISO);
  const e = new Date(endISO);
  const ms = Math.max(0, e.getTime() - s.getTime());
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

function isOverlapping(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  const aS = new Date(aStart).getTime();
  const aE = new Date(aEnd).getTime();
  const bS = new Date(bStart).getTime();
  const bE = new Date(bEnd).getTime();
  return aS < bE && bS < aE;
}

function computeAvailableQty(product: Product, start: string, end: string) {
  const reservedInRange = product.reserved
    .filter((r) => isOverlapping(r.start, r.end, start, end))
    .reduce((sum, r) => sum + r.qty, 0);
  return Math.max(0, product.qtyOnHand - reservedInRange);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

function Sidebar({ role, activePath }: { role: Role; activePath: string }) {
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
    { name: "User Management", path: "/admin/users", icon: User },
    { name: "System Settings", path: "/admin/settings", icon: Settings },
    { name: "Business Reports", path: "/admin/reports", icon: PieChart },
  ];

  const userRole = localStorage.getItem("userRole");
  const navItems = role === "Customer" ? customerNav : role === "Vendor" ? vendorNav : (userRole === "admin" ? adminNav : customerNav);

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

      <div className="border-t p-4">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="size-8">
            <AvatarImage src="" />
            <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
              {role[0]}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium">Demo {role}</div>
            <div className="truncate text-[10px] text-muted-foreground">{role.toLowerCase()}@rentalflow.com</div>
          </div>
          <LogOut className="size-3 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint, icon, testId }: { label: string; value: string; hint: string; icon: React.ReactNode; testId: string }) {
  return (
    <Card className="group relative overflow-hidden rounded-2xl border bg-card/70 p-4 shadow-sm transition hover:shadow" data-testid={testId}>
      <div className="pointer-events-none absolute inset-0 rf-grid opacity-60" />
      <div className="pointer-events-none absolute inset-0 rf-noise opacity-60" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="mt-1 font-serif text-xl tracking-tight">{value}</div>
          <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
        </div>
        <div className="grid size-10 place-items-center rounded-xl border bg-background/70 shadow-xs">{icon}</div>
      </div>
    </Card>
  );
}

export default function Home() {
  const [location] = useLocation();
  const [role, setRole] = useState<Role>("Customer");
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Check authentication status
  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated") === "true";
    setIsAuthenticated(authStatus);
  }, []);

  // Shared State
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<RentalPeriod>("day");
  const [rentalStart, setRentalStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [rentalEnd, setRentalEnd] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    d.setHours(18, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const [cart, setCart] = useState<CartLine[]>([]);
  const [quote, setQuote] = useState<Quotation | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [pickupReturn, setPickupReturn] = useState<PickupReturn | null>(null);

  const products = useMemo(() => [
    {
      id: "cam-sony-a7",
      name: "Sony A7 IV Camera Kit",
      vendor: "Aperture Rentals",
      category: "Cameras",
      price: { hour: 450, day: 1800, week: 9800 },
      qtyOnHand: 6,
      reserved: [{ start: new Date(Date.now() + 86400000 * 2).toISOString(), end: new Date(Date.now() + 86400000 * 3).toISOString(), qty: 2 }],
      attributes: [{ key: "Brand", value: "Sony" }, { key: "Condition", value: "Like New" }, { key: "Mount", value: "E" }],
    },
    {
      id: "light-aputure",
      name: "Aputure 300D II Light",
      vendor: "Studio Supply Co.",
      category: "Lighting",
      price: { hour: 220, day: 900, week: 5200 },
      qtyOnHand: 10,
      reserved: [{ start: new Date(Date.now() + 86400000 * 1).toISOString(), end: new Date(Date.now() + 86400000 * 5).toISOString(), qty: 4 }],
      attributes: [{ key: "Brand", value: "Aputure" }, { key: "Power", value: "300W" }, { key: "Type", value: "COB" }],
    },
    {
      id: "speaker-jbl",
      name: "JBL PartyBox 110",
      vendor: "EventGear",
      category: "Audio",
      price: { hour: 160, day: 650, week: 3600 },
      qtyOnHand: 8,
      reserved: [],
      attributes: [{ key: "Brand", value: "JBL" }, { key: "Color", value: "Black" }, { key: "Watts", value: "160W" }],
    },
    {
      id: "drill-makita",
      name: "Makita Cordless Drill Set",
      vendor: "ToolHub",
      category: "Tools",
      price: { hour: 90, day: 360, week: 1900 },
      qtyOnHand: 12,
      reserved: [{ start: new Date(Date.now() + 86400000 * 3).toISOString(), end: new Date(Date.now() + 86400000 * 7).toISOString(), qty: 7 }],
      attributes: [{ key: "Brand", value: "Makita" }, { key: "Voltage", value: "18V" }, { key: "Kit", value: "2 Batteries" }],
    },
    {
      id: "drone-dji",
      name: "DJI Mavic Air 2S",
      vendor: "AerialPro Rentals",
      category: "Drones",
      price: { hour: 800, day: 3200, week: 18000 },
      qtyOnHand: 5,
      reserved: [{ start: new Date(Date.now() + 86400000 * 2).toISOString(), end: new Date(Date.now() + 86400000 * 4).toISOString(), qty: 2 }],
      attributes: [{ key: "Brand", value: "DJI" }, { key: "Camera", value: "1-inch CMOS" }, { key: "Flight Time", value: "31 mins" }],
    },
    {
      id: "monitor-dell",
      name: 'Dell UltraSharp 27" 4K',
      vendor: "DisplayTech",
      category: "Displays",
      price: { hour: 150, day: 600, week: 3200 },
      qtyOnHand: 15,
      reserved: [],
      attributes: [{ key: "Brand", value: "Dell" }, { key: "Resolution", value: "4K UHD" }, { key: "Size", value: "27-inch" }],
    },
    {
      id: "printer-epson",
      name: "Epson EcoTank Photo Printer",
      vendor: "Office Solutions",
      category: "Printers",
      price: { hour: 120, day: 480, week: 2500 },
      qtyOnHand: 8,
      reserved: [{ start: new Date(Date.now() + 86400000 * 1).toISOString(), end: new Date(Date.now() + 86400000 * 3).toISOString(), qty: 3 }],
      attributes: [{ key: "Brand", value: "Epson" }, { key: "Type", value: "Ink Tank" }, { key: "Features", value: "Wireless, Scan, Copy" }],
    },
  ], []);

  const cartDetails = useMemo(() => {
    const lines = cart.map(line => {
      const p = products.find(x => x.id === line.productId);
      if (!p) return null;
      const available = computeAvailableQty(p, rentalStart, rentalEnd);
      return {
        ...line,
        name: p.name,
        vendor: p.vendor,
        unitPrice: p.price[period],
        available,
        valid: line.qty <= available,
        lineTotal: p.price[period] * (period === "day" ? daysBetween(rentalStart, rentalEnd) : 1) * line.qty,
      };
    }).filter(Boolean) as any[];
    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    return { lines, subtotal };
  }, [cart, products, rentalStart, rentalEnd, period]);

  const quoteTotals = useMemo(() => {
    const gstPercent = 18;
    const gstAmount = Math.round((cartDetails.subtotal * gstPercent) / 100);
    return { gstPercent, gstAmount, total: cartDetails.subtotal + gstAmount };
  }, [cartDetails.subtotal]);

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
                {(["Customer", "Vendor", "Admin"] as Role[]).map(r => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={`rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider transition ${
                      role === r ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">
                  Welcome, {localStorage.getItem("userEmail") || "User"}!
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full gap-2"
                  onClick={() => {
                    localStorage.removeItem("isAuthenticated");
                    localStorage.removeItem("userEmail");
                    localStorage.removeItem("userRole");
                    setIsAuthenticated(false);
                    window.location.href = "/";
                  }}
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
                {/* Module-Specific Content Implementation */}
                  {location === "/" && (
                    <div className="space-y-6">
                      {isAuthenticated ? (
                        // Show dashboard modules when authenticated
                        <div className="space-y-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h1 className="font-serif text-3xl">Dashboard</h1>
                              <p className="text-sm text-muted-foreground">Welcome back, {localStorage.getItem("userEmail") || "User"}!</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {role === "Customer" && (
                              <>
                                <Link to="/quotations">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <ClipboardList className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">My Quotations</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">View and manage your rental quotations</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/orders">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <Package className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">My Orders</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Track your confirmed rental orders</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/history">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <History className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Rental History</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">View your past rental activities</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/portal">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <User className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">My Portal</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Manage your account and profile</p>
                                    </div>
                                  </Card>
                                </Link>
                              </>
                            )}
                            
                            {role === "Vendor" && (
                              <>
                                <Link to="/inventory">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <Package className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Inventory</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Manage your rental products</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/orders">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <ClipboardList className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Rental Orders</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">View and manage rental orders</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/payments">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <BadgeIndianRupee className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Payments</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Track invoices and payments</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/ops">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <Truck className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Operations</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Manage pickups and returns</p>
                                    </div>
                                  </Card>
                                </Link>
                              </>
                            )}
                            
                            {role === "Admin" && (
                              <>
                                <Link to="/admin">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <LayoutDashboard className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Dashboard</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Global system overview</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/admin/users">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <User className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Users</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Manage system users</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/admin/settings">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <Settings className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Settings</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">System configuration</p>
                                    </div>
                                  </Card>
                                </Link>
                                
                                <Link to="/admin/reports">
                                  <Card className="group overflow-hidden rounded-2xl border bg-card/50 transition-all hover:border-primary/50 hover:shadow-lg cursor-pointer">
                                    <div className="p-6">
                                      <div className="flex items-center gap-3 mb-3">
                                        <PieChart className="size-6 text-primary" />
                                        <h3 className="font-serif text-lg">Reports</h3>
                                      </div>
                                      <p className="text-sm text-muted-foreground">Business analytics</p>
                                    </div>
                                  </Card>
                                </Link>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        // Show product browsing when not authenticated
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
                              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-64 rounded-xl" />
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {products.map(p => {
                              const available = computeAvailableQty(p, rentalStart, rentalEnd);
                              const inCart = cart.find(c => c.productId === p.id);
                              return (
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
                                        <p className={`text-xs font-medium ${available > 0 ? "text-emerald-500" : "text-destructive"}`}>
                                          {available} Available
                                        </p>
                                      </div>
                                    </div>
                                    <Button 
                                      className="w-full rounded-xl" 
                                      disabled={available <= 0 || !isAuthenticated}
                                      onClick={() => {
                                        if (!isAuthenticated) {
                                          // Show alert and redirect to login after 1 second
                                          alert("Please login to book equipment for rent!");
                                          setTimeout(() => {
                                            window.location.href = "/login";
                                          }, 1000);
                                        } else {
                                          setCart(prev => [...prev, { productId: p.id, qty: 1 }]);
                                          window.location.href = "/quotations";
                                        }
                                      }}
                                    >
                                      {available <= 0 ? "Out of Stock" : 
                                       !isAuthenticated ? "Login to Rent" : "Add to Quotation"}
                                    </Button>
                                  </div>
                                </Card>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                {location === "/inventory" && (isAuthenticated && (role === "Vendor" || role === "Admin")) && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl text-foreground">Rental Product Management</h1>
                        <p className="text-sm text-muted-foreground">Manage your rentable products, variants, and pricing tiers.</p>
                      </div>
                      <Link to="/products">
                        <Button className="rounded-xl gap-2">
                          <Package className="size-4" />
                          Add New Product
                        </Button>
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <StatCard label="Total Items" value="124" hint="Active in catalog" icon={<Package className="size-4 text-primary" />} testId="inv-1" />
                      <StatCard label="With Customers" value="48" hint="Current rentals" icon={<User className="size-4 text-primary" />} testId="inv-2" />
                      <StatCard label="Available" value="76" hint="In warehouse" icon={<CheckCircle2 className="size-4 text-emerald-500" />} testId="inv-3" />
                      <StatCard label="In Maintenance" value="4" hint="Requires service" icon={<AlertCircle className="size-4 text-amber-500" />} testId="inv-4" />
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <h3 className="font-serif text-lg mb-4">Core Functional Modules: Products</h3>
                        <div className="space-y-4">
                          {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-xl border bg-background/50">
                              <div className="flex items-center gap-4">
                                <div className="size-10 rounded-lg bg-muted flex items-center justify-center">
                                  <Package className="size-5 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium">Product Group {i}</p>
                                  <p className="text-xs text-muted-foreground">Rentable • Hourly/Daily/Weekly Tiers</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-8">
                                <div className="text-right">
                                  <p className="text-xs font-medium">Variants</p>
                                  <p className="text-xs text-muted-foreground">Color, Brand</p>
                                </div>
                                <Button variant="outline" size="sm" className="rounded-full">Manage</Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/orders" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Rental Quotations & Orders</h1>
                        <p className="text-sm text-muted-foreground">Track the lifecycle from Draft → Sent → Confirmed.</p>
                      </div>
                      <div className="flex items-center gap-2 bg-muted p-1 rounded-full">
                        <Button variant="ghost" size="sm" className="rounded-full text-xs">All Orders</Button>
                        <Button variant="secondary" size="sm" className="rounded-full text-xs">Active Reservations</Button>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-4 gap-4 mb-4">
                         <div className="rounded-2xl border p-4 bg-primary/5 border-primary/20">
                            <p className="text-xs text-primary font-medium mb-1">1. Quotation</p>
                            <p className="text-[10px] text-muted-foreground">Cart created by customer, editable until confirmed.</p>
                         </div>
                         <ChevronRight className="size-4 self-center text-muted-foreground" />
                         <div className="rounded-2xl border p-4 bg-muted/50">
                            <p className="text-xs font-medium mb-1">2. Rental Order</p>
                            <p className="text-[10px] text-muted-foreground">Confirmed agreement, reserves stock automatically.</p>
                         </div>
                      </div>
                      <Card className="rounded-2xl border bg-card/50 overflow-hidden">
                        <div className="p-0">
                          <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/30">
                              <tr>
                                <th className="px-6 py-4 font-medium">Order ID</th>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Rental Period</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              <tr>
                                <td className="px-6 py-4 font-mono text-xs">ORD-2026-001</td>
                                <td className="px-6 py-4">Neon Events</td>
                                <td className="px-6 py-4 text-xs">Feb 02 - Feb 05</td>
                                <td className="px-6 py-4"><Badge variant="secondary" className="rounded-full">Confirmed</Badge></td>
                                <td className="px-6 py-4 text-right"><Button variant="ghost" size="sm">View</Button></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </Card>
                    </div>
                  </div>
                )}

                {location === "/quotations" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">My Quotations</h1>
                        <p className="text-sm text-muted-foreground">Manage your rental quotations and requests.</p>
                      </div>
                      <Button className="rounded-xl gap-2">
                        <ClipboardList className="size-4" />
                        New Quotation
                      </Button>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Quotation management system coming soon...</p>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/history" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Rental History</h1>
                        <p className="text-sm text-muted-foreground">View your past rental activities and records.</p>
                      </div>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Rental history tracking system coming soon...</p>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/portal" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">My Portal</h1>
                        <p className="text-sm text-muted-foreground">Manage your account and preferences.</p>
                      </div>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">User portal management system coming soon...</p>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/availability" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Product Availability</h1>
                        <p className="text-sm text-muted-foreground">Manage product availability and reservations.</p>
                      </div>
                      <Button className="rounded-xl gap-2">
                        <Calendar className="size-4" />
                        Add Availability
                      </Button>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Product availability management system coming soon...</p>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/products" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Product Management</h1>
                        <p className="text-sm text-muted-foreground">Manage your rental products and inventory.</p>
                      </div>
                      <Link to="/products">
                        <Button className="rounded-xl gap-2">
                          <Package className="size-4" />
                          Add New Product
                        </Button>
                      </Link>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Product management system with full CRUD operations.</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/products">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <Package className="size-4 mr-2" />
                              Manage Products
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/reports" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Reports & Analytics</h1>
                        <p className="text-sm text-muted-foreground">Generate and view business reports.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="rounded-2xl border bg-card/50 p-6 cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="flex items-center gap-3">
                          <BarChart3 className="size-8 text-blue-500" />
                          <div>
                            <h3 className="font-medium">Rental Summary</h3>
                            <p className="text-sm text-muted-foreground">View rental performance</p>
                          </div>
                        </div>
                      </Card>
                      <Card className="rounded-2xl border bg-card/50 p-6 cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="flex items-center gap-3">
                          <PieChart className="size-8 text-green-500" />
                          <div>
                            <h3 className="font-medium">Revenue Report</h3>
                            <p className="text-sm text-muted-foreground">Financial analytics</p>
                          </div>
                        </div>
                      </Card>
                      <Card className="rounded-2xl border bg-card/50 p-6 cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="flex items-center gap-3">
                          <FileText className="size-8 text-purple-500" />
                          <div>
                            <h3 className="font-medium">Customer Activity</h3>
                            <p className="text-sm text-muted-foreground">User engagement metrics</p>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                )}

                {location === "/payments" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Invoices & Payments</h1>
                        <p className="text-sm text-muted-foreground">Manage payment transactions and invoices.</p>
                      </div>
                      <Button className="rounded-xl gap-2">
                        <BadgeIndianRupee className="size-4" />
                        Record Payment
                      </Button>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Payment processing and invoicing system coming soon...</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/payments">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <BadgeIndianRupee className="size-4 mr-2" />
                              Manage Payments
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/ops" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Pickups & Returns</h1>
                        <p className="text-sm text-muted-foreground">Manage rental pickup and return operations.</p>
                      </div>
                      <Button className="rounded-xl gap-2">
                        <Truck className="size-4" />
                        Schedule Operation
                      </Button>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Operations management for pickups and returns coming soon...</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/ops">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <Truck className="size-4 mr-2" />
                              Manage Operations
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/analytics" && isAuthenticated && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Analytics & Insights</h1>
                        <p className="text-sm text-muted-foreground">Track business performance and trends.</p>
                      </div>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Business analytics and insights dashboard coming soon...</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/analytics">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <PieChart className="size-4 mr-2" />
                              View Analytics
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/admin" && isAuthenticated && role === "Admin" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Global Dashboard</h1>
                        <p className="text-sm text-muted-foreground">Admin control panel for system management.</p>
                      </div>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Administrative dashboard for global system management.</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                          <Link to="/admin/users">
                            <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow">
                              <div className="flex items-center gap-3">
                                <User className="size-8 text-blue-500" />
                                <div>
                                  <h3 className="font-medium">User Management</h3>
                                  <p className="text-sm text-muted-foreground">Manage all users</p>
                                </div>
                              </div>
                            </Card>
                          </Link>
                          <Link to="/admin/settings">
                            <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow">
                              <div className="flex items-center gap-3">
                                <Settings className="size-8 text-purple-500" />
                                <div>
                                  <h3 className="font-medium">System Settings</h3>
                                  <p className="text-sm text-muted-foreground">Configure system</p>
                                </div>
                              </div>
                            </Card>
                          </Link>
                          <Link to="/admin/reports">
                            <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow">
                              <div className="flex items-center gap-3">
                                <PieChart className="size-8 text-green-500" />
                                <div>
                                  <h3 className="font-medium">Business Reports</h3>
                                  <p className="text-sm text-muted-foreground">Generate reports</p>
                                </div>
                              </div>
                            </Card>
                          </Link>
                          <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow">
                            <div className="flex items-center gap-3">
                              <Shield className="size-8 text-red-500" />
                              <div>
                                <h3 className="font-medium">Security</h3>
                                <p className="text-sm text-muted-foreground">Manage security</p>
                              </div>
                            </div>
                          </Card>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/admin/users" && isAuthenticated && role === "Admin" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">User Management</h1>
                        <p className="text-sm text-muted-foreground">Manage all users in the system.</p>
                      </div>
                      <Button className="rounded-xl gap-2">
                        <User className="size-4" />
                        Add New User
                      </Button>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">User management system with full CRUD operations.</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/admin/users">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <User className="size-4 mr-2" />
                              Manage Users
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/admin/settings" && isAuthenticated && role === "Admin" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">System Settings</h1>
                        <p className="text-sm text-muted-foreground">Configure system-wide settings.</p>
                      </div>
                      <Button className="rounded-xl gap-2">
                        <Settings className="size-4" />
                        Save Settings
                      </Button>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">System configuration panel with general and security settings.</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/admin/settings">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <Settings className="size-4 mr-2" />
                              Configure Settings
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {location === "/admin/reports" && isAuthenticated && role === "Admin" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="font-serif text-3xl">Business Reports</h1>
                        <p className="text-sm text-muted-foreground">Generate business analytics.</p>
                      </div>
                    </div>
                    <Card className="rounded-2xl border bg-card/50">
                      <div className="p-6">
                        <p className="text-center text-muted-foreground">Business intelligence and reporting tools.</p>
                        <div className="mt-4 flex justify-center">
                          <Link to="/admin/reports">
                            <Button className="bg-blue-600 hover:bg-blue-700">
                              <FileText className="size-4 mr-2" />
                              Generate Reports
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  </div>
                )}

                {/* Default content for other routes as placeholders */}
                {!["/", "/inventory", "/orders", "/quotations", "/history", "/portal", "/availability", "/reports", "/products", "/payments", "/ops", "/analytics", "/admin", "/admin/users", "/admin/settings", "/admin/reports", "/admin/customers", "/admin/add-product"].includes(location) && (
                  <div className="flex h-96 flex-col items-center justify-center text-center">
                    <div className="grid size-16 place-items-center rounded-2xl bg-muted mb-4">
                      <LayoutDashboard className="size-8 text-muted-foreground" />
                    </div>
                    <h2 className="font-serif text-2xl">Module: {location.slice(1)}</h2>
                    <p className="text-muted-foreground max-w-sm mt-2">
                      Implementing {role}-specific views for {location.slice(1).replace('-', ' ')} according to business modules.
                    </p>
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
