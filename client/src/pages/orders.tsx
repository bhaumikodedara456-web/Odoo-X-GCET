import * as React from "react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  Package, 
  Calendar, 
  User, 
  CheckCircle, 
  Clock, 
  Truck,
  FileText,
  ArrowLeft,
  Search,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// Mock order data
const mockOrders = [
  {
    id: "ORD-2026-001",
    customer: "Neon Events",
    product: "Sony A7 IV Camera Kit",
    rentalStart: "2026-02-02T10:00:00",
    rentalEnd: "2026-02-05T18:00:00",
    status: "confirmed",
    totalAmount: 5400,
    deposit: 1000
  },
  {
    id: "ORD-2026-002",
    customer: "Studio Pro",
    product: "Aputure 300D II Light",
    rentalStart: "2026-02-03T09:00:00",
    rentalEnd: "2026-02-07T17:00:00",
    status: "picked",
    totalAmount: 3600,
    deposit: 800
  },
  {
    id: "ORD-2026-003",
    customer: "Event Masters",
    product: "JBL PartyBox 110",
    rentalStart: "2026-02-01T12:00:00",
    rentalEnd: "2026-02-04T20:00:00",
    status: "returned",
    totalAmount: 1950,
    deposit: 500
  }
];

export default function OrdersPage() {
  const [orders, setOrders] = useState(mockOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.product.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || order.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-blue-100 text-blue-800">Confirmed</Badge>;
      case "picked":
        return <Badge className="bg-yellow-100 text-yellow-800">Picked Up</Badge>;
      case "returned":
        return <Badge className="bg-green-100 text-green-800">Returned</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rental Orders</h1>
          <p className="text-gray-600">Manage and track all rental orders</p>
        </div>
        <Link to="/">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Rentals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Currently in use</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹42,500</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">96%</div>
            <p className="text-xs text-muted-foreground">On time returns</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant={filterStatus === "all" ? "default" : "outline"}
            onClick={() => setFilterStatus("all")}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            All
          </Button>
          <Button 
            variant={filterStatus === "confirmed" ? "default" : "outline"}
            onClick={() => setFilterStatus("confirmed")}
          >
            Confirmed
          </Button>
          <Button 
            variant={filterStatus === "picked" ? "default" : "outline"}
            onClick={() => setFilterStatus("picked")}
          >
            Picked
          </Button>
          <Button 
            variant={filterStatus === "returned" ? "default" : "outline"}
            onClick={() => setFilterStatus("returned")}
          >
            Returned
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order Management</CardTitle>
          <CardDescription>
            Track and manage all rental orders and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium">{order.id}</div>
                    <div className="text-sm text-gray-500">{order.customer}</div>
                    <div className="text-sm text-gray-500">{order.product}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-medium">₹{order.totalAmount.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Deposit: ₹{order.deposit}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(order.rentalStart).toLocaleDateString()} - {new Date(order.rentalEnd).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  {getStatusBadge(order.status)}
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </div>
            ))}
            
            {filteredOrders.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No orders found matching your criteria</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}