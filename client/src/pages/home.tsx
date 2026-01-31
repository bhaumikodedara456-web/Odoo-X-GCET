import { useMemo, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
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
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Role = "Customer" | "Vendor" | "Admin";

type RentalPeriod = "hour" | "day" | "week";

type Product = {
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
};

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

function TopNav({ role, onRoleChange }: { role: Role; onRoleChange: (r: Role) => void }) {
  return (
    <div className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className="grid size-9 place-items-center rounded-xl border bg-card shadow-xs"
            data-testid="img-brand-mark"
          >
            <Sparkles className="size-4 text-primary" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="font-serif text-[15px] tracking-tight" data-testid="text-app-title">
              RentalFlow
            </div>
            <div className="text-xs text-muted-foreground" data-testid="text-app-subtitle">
              Quotation → Order → Invoice → Return
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Badge variant="secondary" className="rounded-full" data-testid="badge-environment">
            Prototype
          </Badge>
          <Separator orientation="vertical" className="h-7" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground" data-testid="text-role-label">
              Viewing as
            </span>
            <div className="inline-flex rounded-full border bg-card p-1 shadow-xs">
              {(["Customer", "Vendor", "Admin"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onRoleChange(r)}
                  className={
                    "rounded-full px-3 py-1 text-xs transition " +
                    (role === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")
                  }
                  data-testid={`button-role-${r.toLowerCase()}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/" data-testid="link-home">
            <Button size="sm" variant="secondary" className="rounded-full">
              Portal
            </Button>
          </Link>
          <Button
            size="sm"
            className="rounded-full"
            data-testid="button-primary-cta"
            onClick={() => {
              const el = document.getElementById("flow");
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            View flow
            <ArrowRight className="ml-2 size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  testId,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  testId: string;
}) {
  return (
    <Card
      className="group relative overflow-hidden rounded-2xl border bg-card/70 p-4 shadow-sm transition hover:shadow"
      data-testid={testId}
    >
      <div className="pointer-events-none absolute inset-0 rf-grid opacity-60" />
      <div className="pointer-events-none absolute inset-0 rf-noise opacity-60" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-muted-foreground" data-testid={`${testId}-label`}>
            {label}
          </div>
          <div className="mt-1 font-serif text-xl tracking-tight" data-testid={`${testId}-value`}>
            {value}
          </div>
          <div className="mt-1 text-xs text-muted-foreground" data-testid={`${testId}-hint`}>
            {hint}
          </div>
        </div>
        <div className="grid size-10 place-items-center rounded-xl border bg-background/70 shadow-xs">{icon}</div>
      </div>
    </Card>
  );
}

export default function Home() {
  const [role, setRole] = useState<Role>("Customer");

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

  const products = useMemo<Product[]>(
    () => [
      {
        id: "cam-sony-a7",
        name: "Sony A7 IV Camera Kit",
        vendor: "Aperture Rentals",
        category: "Cameras",
        price: { hour: 450, day: 1800, week: 9800 },
        qtyOnHand: 6,
        reserved: [
          {
            start: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
            end: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
            qty: 2,
          },
        ],
        attributes: [
          { key: "Brand", value: "Sony" },
          { key: "Condition", value: "Like New" },
          { key: "Mount", value: "E" },
        ],
      },
      {
        id: "light-aputure",
        name: "Aputure 300D II Light",
        vendor: "Studio Supply Co.",
        category: "Lighting",
        price: { hour: 220, day: 900, week: 5200 },
        qtyOnHand: 10,
        reserved: [
          {
            start: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1).toISOString(),
            end: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
            qty: 4,
          },
        ],
        attributes: [
          { key: "Brand", value: "Aputure" },
          { key: "Power", value: "300W" },
          { key: "Type", value: "COB" },
        ],
      },
      {
        id: "speaker-jbl",
        name: "JBL PartyBox 110",
        vendor: "EventGear",
        category: "Audio",
        price: { hour: 160, day: 650, week: 3600 },
        qtyOnHand: 8,
        reserved: [],
        attributes: [
          { key: "Brand", value: "JBL" },
          { key: "Color", value: "Black" },
          { key: "Watts", value: "160W" },
        ],
      },
      {
        id: "drill-makita",
        name: "Makita Cordless Drill Set",
        vendor: "ToolHub",
        category: "Tools",
        price: { hour: 90, day: 360, week: 1900 },
        qtyOnHand: 12,
        reserved: [
          {
            start: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
            end: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
            qty: 7,
          },
        ],
        attributes: [
          { key: "Brand", value: "Makita" },
          { key: "Voltage", value: "18V" },
          { key: "Kit", value: "2 Batteries" },
        ],
      },
    ],
    [],
  );

  const filteredProducts = useMemo(() => {
    const s = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!s) return true;
      return p.name.toLowerCase().includes(s) || p.vendor.toLowerCase().includes(s) || p.category.toLowerCase().includes(s);
    });
  }, [products, search]);

  const cartDetails = useMemo(() => {
    const lines = cart
      .map((line) => {
        const p = products.find((x) => x.id === line.productId);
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
      })
      .filter(Boolean) as Array<
      CartLine & {
        name: string;
        vendor: string;
        unitPrice: number;
        available: number;
        valid: boolean;
        lineTotal: number;
      }
    >;

    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    return { lines, subtotal };
  }, [cart, products, rentalStart, rentalEnd, period]);

  const quoteTotals = useMemo(() => {
    const gstPercent = 18;
    const gstAmount = Math.round((cartDetails.subtotal * gstPercent) / 100);
    const total = cartDetails.subtotal + gstAmount;
    return { gstPercent, gstAmount, total };
  }, [cartDetails.subtotal]);

  const isCartValid = cartDetails.lines.length > 0 && cartDetails.lines.every((l) => l.valid);

  const headline =
    role === "Customer"
      ? "Rent what you need, exactly when you need it."
      : role === "Vendor"
        ? "Operate rentals like a modern ops team."
        : "See the business end-to-end—cleanly.";

  const subhead =
    role === "Customer"
      ? "Browse products, build a quotation, confirm the order, pay an invoice, and track pickup/return—all in one flow."
      : role === "Vendor"
        ? "Manage inventory, prevent overbooking with reservations, and track pickups/returns with a single timeline."
        : "Admin dashboards and settings mockups—ready to be wired to real data when you graduate to a full app.";

  return (
    <div className="min-h-screen">
      <TopNav role={role} onRoleChange={setRole} />

      <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className="grid gap-8"
        >
          <section className="grid gap-6 md:grid-cols-[1.1fr_.9fr] md:items-end">
            <div>
              <Badge
                className="rounded-full border bg-card/70 text-foreground"
                variant="secondary"
                data-testid="badge-feature-pill"
              >
                <ShieldCheck className="mr-2 size-4" /> Reservation logic • GST-ready invoices • Partial payments
              </Badge>
              <h1
                className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight md:text-5xl"
                data-testid="text-hero-title"
              >
                {headline}
              </h1>
              <p className="mt-3 max-w-prose text-base text-muted-foreground" data-testid="text-hero-subtitle">
                {subhead}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button
                  className="rounded-full"
                  data-testid="button-start-quote"
                  onClick={() => {
                    const el = document.getElementById("catalog");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  Start a quotation
                  <ArrowRight className="ml-2 size-4" />
                </Button>
                <Button
                  variant="secondary"
                  className="rounded-full"
                  data-testid="button-jump-invoice"
                  onClick={() => {
                    const el = document.getElementById("flow");
                    el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  See lifecycle
                </Button>
              </div>
            </div>

            <div className="grid gap-3 md:justify-items-end">
              <div className="grid w-full grid-cols-2 gap-3">
                <StatCard
                  label="Quotation lead time"
                  value="~2 mins"
                  hint="From cart to sent quote"
                  icon={<ClipboardList className="size-4 text-primary" strokeWidth={2.4} />}
                  testId="card-stat-quote"
                />
                <StatCard
                  label="Overbooking risk"
                  value="Blocked"
                  hint="Reservations enforce availability"
                  icon={<CalendarClock className="size-4 text-accent" strokeWidth={2.4} />}
                  testId="card-stat-overbooking"
                />
                <StatCard
                  label="Invoice"
                  value="GST + Deposit"
                  hint="Partial and full payments"
                  icon={<FileText className="size-4 text-primary" strokeWidth={2.4} />}
                  testId="card-stat-invoice"
                />
                <StatCard
                  label="Return"
                  value="Auto fees"
                  hint="Late returns add charges"
                  icon={<Truck className="size-4 text-accent" strokeWidth={2.4} />}
                  testId="card-stat-return"
                />
              </div>
              <div className="text-xs text-muted-foreground" data-testid="text-disclaimer">
                This is a frontend-only prototype (state lives in the browser).
              </div>
            </div>
          </section>

          <section id="catalog" className="grid gap-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="font-serif text-2xl tracking-tight" data-testid="text-catalog-title">
                  Product catalog
                </div>
                <div className="text-sm text-muted-foreground" data-testid="text-catalog-subtitle">
                  Pick dates, choose pricing unit, then add items to your quotation.
                </div>
              </div>

              <div className="flex flex-col gap-2 md:flex-row md:items-center">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products, vendors, categories…"
                    className="w-full rounded-full pl-9 md:w-[320px]"
                    data-testid="input-search"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground" data-testid="text-period-label">
                      Pricing
                    </span>
                    <div className="inline-flex rounded-full border bg-card p-1 shadow-xs">
                      {([
                        { id: "hour", label: "Hourly" },
                        { id: "day", label: "Daily" },
                        { id: "week", label: "Weekly" },
                      ] as Array<{ id: RentalPeriod; label: string }>).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPeriod(p.id)}
                          className={
                            "rounded-full px-3 py-1 text-xs transition " +
                            (period === p.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")
                          }
                          data-testid={`button-period-${p.id}`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Card className="rounded-2xl border bg-card p-4 shadow-sm">
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
                <div>
                  <label className="text-xs text-muted-foreground" data-testid="label-start">
                    Rental start
                  </label>
                  <Input
                    type="datetime-local"
                    value={rentalStart}
                    onChange={(e) => setRentalStart(e.target.value)}
                    className="mt-1 rounded-xl"
                    data-testid="input-rental-start"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground" data-testid="label-end">
                    Rental end
                  </label>
                  <Input
                    type="datetime-local"
                    value={rentalEnd}
                    onChange={(e) => setRentalEnd(e.target.value)}
                    className="mt-1 rounded-xl"
                    data-testid="input-rental-end"
                  />
                </div>
                <Button
                  variant="secondary"
                  className="rounded-xl"
                  data-testid="button-reset-flow"
                  onClick={() => {
                    setCart([]);
                    setQuote(null);
                    setInvoice(null);
                    setPickupReturn(null);
                  }}
                >
                  Reset flow
                </Button>
              </div>
            </Card>

            <div className="grid gap-3 md:grid-cols-2">
              {filteredProducts.map((p) => {
                const available = computeAvailableQty(p, rentalStart, rentalEnd);
                const inCart = cart.find((c) => c.productId === p.id);
                const qty = inCart?.qty ?? 0;

                const canAdd = available > 0;
                const isBlocked = available === 0;

                return (
                  <Card
                    key={p.id}
                    className="relative overflow-hidden rounded-2xl border bg-card/80 p-4 shadow-sm"
                    data-testid={`card-product-${p.id}`}
                  >
                    <div className="pointer-events-none absolute inset-0 rf-grid opacity-50" />
                    <div className="pointer-events-none absolute inset-0 rf-noise opacity-40" />
                    <div className="relative">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div
                            className="truncate font-serif text-lg tracking-tight"
                            data-testid={`text-product-name-${p.id}`}
                          >
                            {p.name}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="rounded-full" data-testid={`badge-category-${p.id}`}>
                              {p.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground" data-testid={`text-vendor-${p.id}`}>
                              {p.vendor}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold" data-testid={`text-price-${p.id}`}>
                            {formatINR(p.price[period])}
                            <span className="ml-1 text-xs font-normal text-muted-foreground">/{period}</span>
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground" data-testid={`text-availability-${p.id}`}>
                            Available:{" "}
                            <span className={isBlocked ? "text-destructive" : "text-foreground"}>{available}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid gap-2">
                        <div className="flex flex-wrap gap-2">
                          {p.attributes.map((a) => (
                            <span
                              key={a.key}
                              className="rounded-full border bg-background/70 px-2 py-1 text-xs text-muted-foreground"
                              data-testid={`text-attr-${p.id}-${a.key.toLowerCase()}`}
                            >
                              <span className="text-foreground">{a.key}:</span> {a.value}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="rounded-full"
                              data-testid={`button-decrement-${p.id}`}
                              onClick={() => {
                                setCart((prev) => {
                                  const next = prev
                                    .map((l) =>
                                      l.productId === p.id ? { ...l, qty: clamp(l.qty - 1, 0, 999) } : l,
                                    )
                                    .filter((l) => l.qty > 0);
                                  return next;
                                });
                              }}
                              disabled={qty === 0}
                            >
                              −
                            </Button>
                            <div className="min-w-10 text-center text-sm" data-testid={`text-qty-${p.id}`}>
                              {qty}
                            </div>
                            <Button
                              size="sm"
                              className="rounded-full"
                              data-testid={`button-increment-${p.id}`}
                              onClick={() => {
                                if (!canAdd) return;
                                setCart((prev) => {
                                  const existing = prev.find((l) => l.productId === p.id);
                                  if (!existing) return [...prev, { productId: p.id, qty: 1 }];
                                  return prev.map((l) =>
                                    l.productId === p.id ? { ...l, qty: clamp(l.qty + 1, 0, 999) } : l,
                                  );
                                });
                              }}
                              disabled={isBlocked}
                            >
                              Add
                            </Button>
                          </div>

                          <div className="text-xs text-muted-foreground" data-testid={`text-linehint-${p.id}`}>
                            <Package className="mr-1 inline-block size-4" /> Qty on hand: {p.qtyOnHand}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <section id="flow" className="grid gap-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-serif text-2xl tracking-tight" data-testid="text-flow-title">
                  Rental lifecycle
                </div>
                <div className="text-sm text-muted-foreground" data-testid="text-flow-subtitle">
                  A guided prototype of quotation → order → invoice → pickup/return.
                </div>
              </div>
              <Badge variant="secondary" className="rounded-full" data-testid="badge-flow-state">
                In-memory demo
              </Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="rounded-2xl border bg-card p-5 shadow-sm" data-testid="card-quotation">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="grid size-9 place-items-center rounded-xl border bg-muted">
                        <ClipboardList className="size-4 text-primary" strokeWidth={2.4} />
                      </div>
                      <div>
                        <div className="font-semibold" data-testid="text-quote-heading">
                          Quotation
                        </div>
                        <div className="text-xs text-muted-foreground" data-testid="text-quote-desc">
                          Editable until confirmation
                        </div>
                      </div>
                    </div>
                  </div>
                  <Badge
                    className="rounded-full"
                    variant={quote?.status === "Confirmed" ? "default" : "secondary"}
                    data-testid="status-quote"
                  >
                    {quote?.status ?? "Not created"}
                  </Badge>
                </div>

                <div className="mt-4 grid gap-3">
                  <div className="rounded-xl border bg-background p-3" data-testid="panel-quote-lines">
                    {cartDetails.lines.length === 0 ? (
                      <div className="text-sm text-muted-foreground" data-testid="text-empty-quote">
                        Add items from the catalog to build a quotation.
                      </div>
                    ) : (
                      <div className="grid gap-2">
                        {cartDetails.lines.map((l) => (
                          <div
                            key={l.productId}
                            className="flex items-start justify-between gap-3"
                            data-testid={`row-quote-line-${l.productId}`}
                          >
                            <div className="min-w-0">
                              <div
                                className="truncate text-sm font-medium"
                                data-testid={`text-line-name-${l.productId}`}
                              >
                                {l.name}
                              </div>
                              <div
                                className="text-xs text-muted-foreground"
                                data-testid={`text-line-meta-${l.productId}`}
                              >
                                {l.qty} × {formatINR(l.unitPrice)} • Available {l.available}
                                {!l.valid ? <span className="ml-2 text-destructive">Overbooked</span> : null}
                              </div>
                            </div>
                            <div className="text-sm font-semibold" data-testid={`text-line-total-${l.productId}`}>
                              {formatINR(l.lineTotal)}
                            </div>
                          </div>
                        ))}
                        <Separator />
                        <div className="flex items-center justify-between text-sm" data-testid="row-quote-subtotal">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span className="font-semibold" data-testid="text-subtotal">
                            {formatINR(cartDetails.subtotal)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm" data-testid="row-quote-gst">
                          <span className="text-muted-foreground">GST ({quoteTotals.gstPercent}%)</span>
                          <span className="font-semibold" data-testid="text-gst">
                            {formatINR(quoteTotals.gstAmount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between" data-testid="row-quote-total">
                          <span className="text-sm text-muted-foreground">Total</span>
                          <span className="font-serif text-lg" data-testid="text-total">
                            {formatINR(quoteTotals.total)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-2 md:grid-cols-2">
                    <Button
                      className="rounded-xl"
                      data-testid="button-create-quote"
                      disabled={!isCartValid}
                      onClick={() => {
                        const now = new Date();
                        const id = `Q-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
                        const q: Quotation = {
                          id,
                          createdAt: now.toISOString(),
                          customerName: "Neon Events",
                          rentalStart,
                          rentalEnd,
                          period,
                          lines: cartDetails.lines.map((l) => ({
                            productId: l.productId,
                            name: l.name,
                            qty: l.qty,
                            unitPrice: l.unitPrice,
                            lineTotal: l.lineTotal,
                          })),
                          subtotal: cartDetails.subtotal,
                          gstPercent: quoteTotals.gstPercent,
                          gstAmount: quoteTotals.gstAmount,
                          total: quoteTotals.total,
                          status: "Draft",
                        };
                        setQuote(q);
                        setInvoice(null);
                        setPickupReturn(null);
                      }}
                    >
                      Create quotation
                    </Button>
                    <Button
                      variant="secondary"
                      className="rounded-xl"
                      data-testid="button-send-quote"
                      disabled={!quote || quote.status !== "Draft"}
                      onClick={() => {
                        if (!quote) return;
                        setQuote({ ...quote, status: "Sent" });
                      }}
                    >
                      Send
                    </Button>
                    <Button
                      variant="secondary"
                      className="rounded-xl"
                      data-testid="button-confirm-quote"
                      disabled={!quote || quote.status === "Confirmed" || !isCartValid}
                      onClick={() => {
                        if (!quote) return;
                        const confirmed = { ...quote, status: "Confirmed" } as Quotation;
                        setQuote(confirmed);

                        const deposit = Math.round(confirmed.total * 0.2);
                        const inv: Invoice = {
                          id: `INV-${confirmed.id}`,
                          quotationId: confirmed.id,
                          createdAt: new Date().toISOString(),
                          amount: confirmed.total,
                          paid: 0,
                          status: "Draft",
                          securityDeposit: deposit,
                        };
                        setInvoice(inv);

                        setPickupReturn({
                          quotationId: confirmed.id,
                          pickupStatus: "Pending",
                          returnStatus: "Not Due",
                        });
                      }}
                    >
                      Confirm (reserve stock)
                    </Button>
                    <Button
                      variant="secondary"
                      className="rounded-xl"
                      data-testid="button-clear-quote"
                      onClick={() => {
                        setQuote(null);
                        setInvoice(null);
                        setPickupReturn(null);
                      }}
                    >
                      Clear
                    </Button>
                  </div>

                  {quote && (
                    <div
                      className="rounded-xl border bg-muted/50 p-3 text-xs text-muted-foreground"
                      data-testid="text-quote-meta"
                    >
                      Quote <span className="text-foreground">{quote.id}</span> • Rental period{" "}
                      <span className="text-foreground">
                        {new Date(quote.rentalStart).toLocaleString()} → {new Date(quote.rentalEnd).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </Card>

              <Card className="rounded-2xl border bg-card p-5 shadow-sm" data-testid="card-invoice">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="grid size-9 place-items-center rounded-xl border bg-muted">
                      <BadgeIndianRupee className="size-4 text-accent" strokeWidth={2.4} />
                    </div>
                    <div>
                      <div className="font-semibold" data-testid="text-invoice-heading">
                        Invoice & payment
                      </div>
                      <div className="text-xs text-muted-foreground" data-testid="text-invoice-desc">
                        Draft → partial/full payment
                      </div>
                    </div>
                  </div>
                  <Badge
                    className="rounded-full"
                    variant={invoice?.status === "Paid" ? "default" : "secondary"}
                    data-testid="status-invoice"
                  >
                    {invoice?.status ?? "No invoice"}
                  </Badge>
                </div>

                <div className="mt-4 grid gap-3">
                  <div className="rounded-xl border bg-background p-3" data-testid="panel-invoice-details">
                    {!invoice ? (
                      <div className="text-sm text-muted-foreground" data-testid="text-empty-invoice">
                        Confirm a quotation to generate a draft invoice.
                      </div>
                    ) : (
                      <div className="grid gap-2">
                        <div className="flex items-center justify-between" data-testid="row-invoice-total">
                          <span className="text-sm text-muted-foreground">Invoice total</span>
                          <span className="font-serif text-lg" data-testid="text-invoice-amount">
                            {formatINR(invoice.amount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between" data-testid="row-invoice-deposit">
                          <span className="text-sm text-muted-foreground">Security deposit (20%)</span>
                          <span className="font-semibold" data-testid="text-invoice-deposit">
                            {formatINR(invoice.securityDeposit)}
                          </span>
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between" data-testid="row-invoice-paid">
                          <span className="text-sm text-muted-foreground">Paid</span>
                          <span className="font-semibold" data-testid="text-invoice-paid">
                            {formatINR(invoice.paid)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between" data-testid="row-invoice-due">
                          <span className="text-sm text-muted-foreground">Due</span>
                          <span className="font-semibold" data-testid="text-invoice-due">
                            {formatINR(Math.max(0, invoice.amount + invoice.securityDeposit - invoice.paid))}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-2 md:grid-cols-2">
                    <Button
                      className="rounded-xl"
                      data-testid="button-pay-deposit"
                      disabled={!invoice || invoice.status === "Paid"}
                      onClick={() => {
                        if (!invoice) return;
                        const nextPaid = Math.min(invoice.amount + invoice.securityDeposit, invoice.paid + invoice.securityDeposit);
                        const status: Invoice["status"] =
                          nextPaid >= invoice.amount + invoice.securityDeposit ? "Paid" : "Partially Paid";
                        setInvoice({ ...invoice, paid: nextPaid, status });
                      }}
                    >
                      Pay deposit
                    </Button>
                    <Button
                      variant="secondary"
                      className="rounded-xl"
                      data-testid="button-pay-full"
                      disabled={!invoice || invoice.status === "Paid"}
                      onClick={() => {
                        if (!invoice) return;
                        const nextPaid = invoice.amount + invoice.securityDeposit;
                        setInvoice({ ...invoice, paid: nextPaid, status: "Paid" });
                      }}
                    >
                      Pay full
                    </Button>
                  </div>

                  {invoice && (
                    <div
                      className="rounded-xl border bg-muted/50 p-3 text-xs text-muted-foreground"
                      data-testid="text-invoice-meta"
                    >
                      Invoice <span className="text-foreground">{invoice.id}</span> • From quote{" "}
                      <span className="text-foreground">{invoice.quotationId}</span>
                    </div>
                  )}
                </div>
              </Card>

              <Card className="rounded-2xl border bg-card p-5 shadow-sm md:col-span-2" data-testid="card-operations">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="grid size-9 place-items-center rounded-xl border bg-muted">
                      <Truck className="size-4 text-primary" strokeWidth={2.4} />
                    </div>
                    <div>
                      <div className="font-semibold" data-testid="text-ops-heading">
                        Pickup & return
                      </div>
                      <div className="text-xs text-muted-foreground" data-testid="text-ops-desc">
                        Stock moves “With Customer” then returns.
                      </div>
                    </div>
                  </div>
                  <Badge className="rounded-full" variant="secondary" data-testid="status-ops">
                    {pickupReturn ? "Tracking" : "Not started"}
                  </Badge>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <Card className="rounded-2xl border bg-background p-4" data-testid="card-pickup">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold" data-testid="text-pickup-title">
                          Pickup
                        </div>
                        <div className="text-xs text-muted-foreground" data-testid="text-pickup-subtitle">
                          Generated on confirmation
                        </div>
                      </div>
                      <Badge className="rounded-full" variant="secondary" data-testid="status-pickup">
                        {pickupReturn?.pickupStatus ?? "—"}
                      </Badge>
                    </div>

                    <div className="mt-3 text-xs text-muted-foreground" data-testid="text-pickup-instructions">
                      Vendor instructions: verify ID, inspect items, capture deposit receipt.
                    </div>

                    <Button
                      className="mt-3 w-full rounded-xl"
                      data-testid="button-mark-pickedup"
                      disabled={!pickupReturn || pickupReturn.pickupStatus === "Picked Up" || invoice?.status !== "Paid"}
                      onClick={() => {
                        if (!pickupReturn) return;
                        setPickupReturn({ ...pickupReturn, pickupStatus: "Picked Up", returnStatus: "Not Due" });
                      }}
                    >
                      Mark picked up
                    </Button>
                    <div className="mt-2 text-xs text-muted-foreground" data-testid="text-pickup-note">
                      Requires invoice paid in this demo.
                    </div>
                  </Card>

                  <Card className="rounded-2xl border bg-background p-4" data-testid="card-return">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold" data-testid="text-return-title">
                          Return
                        </div>
                        <div className="text-xs text-muted-foreground" data-testid="text-return-subtitle">
                          Due at rental end
                        </div>
                      </div>
                      <Badge className="rounded-full" variant="secondary" data-testid="status-return">
                        {pickupReturn?.returnStatus ?? "—"}
                      </Badge>
                    </div>

                    <div className="mt-3 text-xs text-muted-foreground" data-testid="text-return-info">
                      Late fee: 5% of rental total per day (demo).
                    </div>

                    <div className="mt-3 grid gap-2">
                      <Button
                        variant="secondary"
                        className="w-full rounded-xl"
                        data-testid="button-set-due"
                        disabled={!pickupReturn || pickupReturn.pickupStatus !== "Picked Up"}
                        onClick={() => {
                          if (!pickupReturn) return;
                          setPickupReturn({ ...pickupReturn, returnStatus: "Due" });
                        }}
                      >
                        Set as due
                      </Button>
                      <Button
                        className="w-full rounded-xl"
                        data-testid="button-mark-returned"
                        disabled={!pickupReturn || pickupReturn.returnStatus === "Returned" || pickupReturn.pickupStatus !== "Picked Up"}
                        onClick={() => {
                          if (!pickupReturn || !quote) return;
                          const now = new Date();
                          const due = new Date(quote.rentalEnd);
                          const lateDays = Math.max(0, Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)));
                          const lateFee = Math.round(quote.total * 0.05 * lateDays);

                          setPickupReturn({ ...pickupReturn, returnStatus: lateDays > 0 ? "Late" : "Returned" });

                          if (lateFee > 0 && invoice) {
                            const nextAmount = invoice.amount + lateFee;
                            const status: Invoice["status"] =
                              invoice.paid >= nextAmount + invoice.securityDeposit
                                ? "Paid"
                                : invoice.paid > 0
                                  ? "Partially Paid"
                                  : "Draft";
                            setInvoice({ ...invoice, amount: nextAmount, status });
                          }
                        }}
                      >
                        Mark returned
                      </Button>
                    </div>

                    <div className="mt-2 text-xs text-muted-foreground" data-testid="text-return-note">
                      In a full app, this would also post a stock move.
                    </div>
                  </Card>

                  <Card className="rounded-2xl border bg-background p-4" data-testid="card-summary">
                    <div className="text-sm font-semibold" data-testid="text-summary-title">
                      Summary
                    </div>
                    <div className="mt-3 grid gap-2 text-sm">
                      <div className="flex items-center justify-between" data-testid="row-summary-quote">
                        <span className="text-muted-foreground">Quote</span>
                        <span className="font-semibold" data-testid="text-summary-quote">
                          {quote?.id ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="row-summary-invoice">
                        <span className="text-muted-foreground">Invoice</span>
                        <span className="font-semibold" data-testid="text-summary-invoice">
                          {invoice?.id ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="row-summary-pickup">
                        <span className="text-muted-foreground">Pickup</span>
                        <span className="font-semibold" data-testid="text-summary-pickup">
                          {pickupReturn?.pickupStatus ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="row-summary-return">
                        <span className="text-muted-foreground">Return</span>
                        <span className="font-semibold" data-testid="text-summary-return">
                          {pickupReturn?.returnStatus ?? "—"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl border bg-muted/50 p-3 text-xs text-muted-foreground" data-testid="text-summary-hint">
                      Tip: Confirm the quote, pay the invoice, then mark pickup.
                    </div>
                  </Card>
                </div>
              </Card>
            </div>
          </section>

          <section className="grid gap-4">
            <div className="font-serif text-2xl tracking-tight" data-testid="text-dash-title">
              Dashboards (mock)
            </div>
            <Tabs defaultValue="vendor" className="w-full" data-testid="tabs-dashboards">
              <TabsList className="grid w-full grid-cols-3 rounded-2xl" data-testid="tabslist-dashboards">
                <TabsTrigger value="vendor" data-testid="tab-vendor">
                  Vendor
                </TabsTrigger>
                <TabsTrigger value="admin" data-testid="tab-admin">
                  Admin
                </TabsTrigger>
                <TabsTrigger value="customer" data-testid="tab-customer">
                  Customer
                </TabsTrigger>
              </TabsList>
              <TabsContent value="vendor" className="mt-4" data-testid="tabcontent-vendor">
                <div className="grid gap-3 md:grid-cols-3">
                  <StatCard
                    label="Earnings (30d)"
                    value={formatINR(168400)}
                    hint="Across 42 orders"
                    icon={<BadgeIndianRupee className="size-4 text-accent" strokeWidth={2.4} />}
                    testId="card-vendor-earnings"
                  />
                  <StatCard
                    label="Pickups today"
                    value="6"
                    hint="2 pending"
                    icon={<Truck className="size-4 text-primary" strokeWidth={2.4} />}
                    testId="card-vendor-pickups"
                  />
                  <StatCard
                    label="Returns due"
                    value="4"
                    hint="1 late"
                    icon={<CalendarClock className="size-4 text-primary" strokeWidth={2.4} />}
                    testId="card-vendor-returns"
                  />
                </div>
              </TabsContent>
              <TabsContent value="admin" className="mt-4" data-testid="tabcontent-admin">
                <div className="grid gap-3 md:grid-cols-3">
                  <StatCard
                    label="Total rental revenue"
                    value={formatINR(1240200)}
                    hint="Year-to-date"
                    icon={<BadgeIndianRupee className="size-4 text-accent" strokeWidth={2.4} />}
                    testId="card-admin-revenue"
                  />
                  <StatCard
                    label="Most rented"
                    value="Aputure 300D"
                    hint="Top product this month"
                    icon={<Sparkles className="size-4 text-primary" strokeWidth={2.4} />}
                    testId="card-admin-top"
                  />
                  <StatCard
                    label="Active vendors"
                    value="18"
                    hint="Across 5 cities"
                    icon={<Package className="size-4 text-primary" strokeWidth={2.4} />}
                    testId="card-admin-vendors"
                  />
                </div>
              </TabsContent>
              <TabsContent value="customer" className="mt-4" data-testid="tabcontent-customer">
                <div className="grid gap-3 md:grid-cols-3">
                  <StatCard
                    label="Upcoming rentals"
                    value="1"
                    hint="Pickup tomorrow"
                    icon={<Truck className="size-4 text-primary" strokeWidth={2.4} />}
                    testId="card-customer-upcoming"
                  />
                  <StatCard
                    label="Invoices"
                    value="2"
                    hint="1 paid"
                    icon={<FileText className="size-4 text-accent" strokeWidth={2.4} />}
                    testId="card-customer-invoices"
                  />
                  <StatCard
                    label="Saved addresses"
                    value="3"
                    hint="For faster checkout"
                    icon={<Package className="size-4 text-primary" strokeWidth={2.4} />}
                    testId="card-customer-addresses"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </section>

          <footer className="pt-8 text-xs text-muted-foreground" data-testid="text-footer">
            Built as a mockup for a Rental Management System. For real authentication, inventory, invoicing and reporting, this prototype can be upgraded to a full-stack app.
          </footer>
        </motion.div>
      </main>
    </div>
  );
}
