import * as React from "react";
import { useState } from "react";
import { Link } from "wouter";
import { 
  History, 
  Calendar, 
  Package, 
  IndianRupee, 
  ArrowLeft,
  Search,
  CalendarDays
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Mock history data
const mockHistory = [
  {
    id: "HIST-2026-001",
    date: "2026-01-28",
    action: "Order Confirmed",
    product: "Sony A7 IV Camera Kit",
    customer: "Neon Events",
    amount: 5400,
    status: "completed"
  },
  {
    id: "HIST-2026-002",
    date: "2026-01-27",
    action: "Equipment Picked Up",
    product: "Aputure 300D II Light",
    customer: "Studio Pro",
    amount: 3600,
    status: "in-progress"
  },
  {
    id: "HIST-2026-003",
    date: "2026-01-26",
    action: "Order Returned",
    product: "JBL PartyBox 110",
    customer: "Event Masters",
    amount: 1950,
    status: "completed"
  },
  {
    id: "HIST-2026-004",
    date: "2026-01-25",
    action: "Payment Received",
    product: "Makita Cordless Drill Set",
    customer: "Construction Co.",
    amount: 1080,
    status: "completed"
  },
  {
    id: "HIST-2026-005",
    date: "2026-01-24",
    action: "Quotation Created",
    product: "DJI Mavic Air 2S",
    customer: "Aerial Photography",
    amount: 9600,
    status: "pending"
  }
];

export default function HistoryPage() {
  const [history, setHistory] = useState(mockHistory);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory = history.filter(item => 
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.action.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rental History</h1>
          <p className="text-gray-600">View all past rental activities and transactions</p>
        </div>
        <Link to="/">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">+23% from last month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹2,34,500</div>
            <p className="text-xs text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Rentals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Currently ongoing</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Button variant="outline" className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4" />
          Filter by Date
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity History</CardTitle>
          <CardDescription>
            Complete timeline of all rental activities and transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredHistory.map((item, index) => (
              <div key={item.id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium">{item.action}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {item.product} • {item.customer}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(item.date).toLocaleDateString('en-IN', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-medium text-green-600">₹{item.amount.toLocaleString()}</div>
                      <Badge className={`mt-2 ${getStatusColor(item.status)}`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                    <History className="w-3 h-3" />
                    <span>ID: {item.id}</span>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredHistory.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <History className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No history records found matching your search</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}