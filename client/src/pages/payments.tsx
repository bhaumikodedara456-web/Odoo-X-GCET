import * as React from "react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  BadgeIndianRupee, 
  Plus, 
  Search, 
  Filter,
  CreditCard,
  Wallet,
  Banknote,
  Smartphone,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Payment {
  id: number;
  invoiceId?: number;
  amount?: number;
  paymentMode?: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  paymentStatus?: 'success' | 'pending' | 'failed';
  createdAt?: string;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  // Mock data for payments
  const mockPayments: Payment[] = [
    {
      id: 1,
      invoiceId: 1,
      amount: 15000,
      paymentMode: 'upi',
      paymentStatus: 'success',
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      invoiceId: 2,
      amount: 8500,
      paymentMode: 'card',
      paymentStatus: 'success',
      createdAt: '2024-01-14T14:20:00Z'
    },
    {
      id: 3,
      invoiceId: 3,
      amount: 12000,
      paymentMode: 'netbanking',
      paymentStatus: 'pending',
      createdAt: '2024-01-13T09:15:00Z'
    },
    {
      id: 4,
      invoiceId: 4,
      amount: 5600,
      paymentMode: 'wallet',
      paymentStatus: 'failed',
      createdAt: '2024-01-12T16:45:00Z'
    },
    {
      id: 5,
      invoiceId: 5,
      amount: 22000,
      paymentMode: 'upi',
      paymentStatus: 'success',
      createdAt: '2024-01-11T11:30:00Z'
    }
  ];

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      // In a real app, this would fetch from the API
      setPayments(mockPayments);
      setLoading(false);
    } catch (error) {
      console.error("Error loading payments:", error);
      setPayments(mockPayments);
      setLoading(false);
    }
  };

  const getPaymentModeIcon = (mode?: string) => {
    switch (mode) {
      case 'upi': return <Smartphone className="w-4 h-4 text-green-600" />;
      case 'card': return <CreditCard className="w-4 h-4 text-blue-600" />;
      case 'netbanking': return <Banknote className="w-4 h-4 text-purple-600" />;
      case 'wallet': return <Wallet className="w-4 h-4 text-orange-600" />;
      case 'cod': return <Banknote className="w-4 h-4 text-red-600" />;
      default: return <CreditCard className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPaymentStatusColor = (status?: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusIcon = (status?: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'failed': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.invoiceId?.toString().includes(searchTerm) || 
                         payment.amount?.toString().includes(searchTerm);
    const matchesFilter = filterStatus === "all" || payment.paymentStatus === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading payments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Invoices & Payments</h1>
            <p className="text-gray-600 mt-2">Manage payment transactions and invoices</p>
          </div>
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Record Payment
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹53,100</div>
              <p className="text-xs text-green-600">Last 30 days</p>
            </CardContent>
          </Card>
          
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Successful</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4</div>
              <p className="text-xs text-blue-600">Transactions</p>
            </CardContent>
          </Card>
          
          <Card className="bg-yellow-50 border-yellow-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-yellow-700">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-yellow-600">Awaiting payment</p>
            </CardContent>
          </Card>
          
          <Card className="bg-red-50 border-red-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Failed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-red-600">Transactions</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by invoice ID or amount..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="w-full sm:w-48">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Invoice ID</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Payment Method</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredPayments.map(payment => (
                  <tr key={payment.id} className="hover:bg-muted/20">
                    <td className="px-6 py-4 font-mono text-xs">INV-{payment.invoiceId}</td>
                    <td className="px-6 py-4 font-medium">₹{payment.amount?.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getPaymentModeIcon(payment.paymentMode)}
                        <span className="capitalize">{payment.paymentMode}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getPaymentStatusIcon(payment.paymentStatus)}
                        <Badge className={`${getPaymentStatusColor(payment.paymentStatus)} capitalize`}>
                          {payment.paymentStatus}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(payment.createdAt || '').toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {filteredPayments.length === 0 && (
          <Card className="text-center py-12 mt-6">
            <CardContent>
              <BadgeIndianRupee className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No payments found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || filterStatus !== "all" 
                  ? "Try adjusting your search or filter criteria." 
                  : "No payment transactions recorded yet."}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 flex justify-center">
          <Link to="/">
            <Button variant="outline">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}