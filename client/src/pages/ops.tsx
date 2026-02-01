import * as React from "react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  Truck, 
  CalendarClock, 
  Search, 
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  Calendar,
  Package
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PickupReturn {
  id: number;
  orderId?: number;
  pickupDate?: string;
  returnDate?: string;
  actualReturnDate?: string;
  status?: 'pending' | 'picked' | 'returned' | 'late';
  createdAt?: string;
}

export default function OpsPage() {
  const [pickupsReturns, setPickupsReturns] = useState<PickupReturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  // Mock data for pickups/returns
  const mockPickupsReturns: PickupReturn[] = [
    {
      id: 1,
      orderId: 1,
      pickupDate: '2024-01-16T10:00:00Z',
      returnDate: '2024-01-20T18:00:00Z',
      actualReturnDate: '',
      status: 'picked',
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      orderId: 2,
      pickupDate: '2024-01-17T10:00:00Z',
      returnDate: '2024-01-21T18:00:00Z',
      actualReturnDate: '',
      status: 'pending',
      createdAt: '2024-01-14T14:20:00Z'
    },
    {
      id: 3,
      orderId: 3,
      pickupDate: '2024-01-12T10:00:00Z',
      returnDate: '2024-01-16T18:00:00Z',
      actualReturnDate: '2024-01-16T17:30:00Z',
      status: 'returned',
      createdAt: '2024-01-11T09:15:00Z'
    },
    {
      id: 4,
      orderId: 4,
      pickupDate: '2024-01-10T10:00:00Z',
      returnDate: '2024-01-14T18:00:00Z',
      actualReturnDate: '2024-01-15T10:00:00Z',
      status: 'late',
      createdAt: '2024-01-09T16:45:00Z'
    },
    {
      id: 5,
      orderId: 5,
      pickupDate: '2024-01-18T10:00:00Z',
      returnDate: '2024-01-22T18:00:00Z',
      actualReturnDate: '',
      status: 'pending',
      createdAt: '2024-01-17T11:30:00Z'
    }
  ];

  useEffect(() => {
    loadPickupsReturns();
  }, []);

  const loadPickupsReturns = async () => {
    try {
      // In a real app, this would fetch from the API
      setPickupsReturns(mockPickupsReturns);
      setLoading(false);
    } catch (error) {
      console.error("Error loading pickups/returns:", error);
      setPickupsReturns(mockPickupsReturns);
      setLoading(false);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'picked': return 'bg-blue-100 text-blue-800';
      case 'returned': return 'bg-green-100 text-green-800';
      case 'late': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'picked': return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case 'returned': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'late': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const filteredPickupsReturns = pickupsReturns.filter(pr => {
    const matchesSearch = pr.orderId?.toString().includes(searchTerm);
    const matchesFilter = filterStatus === "all" || pr.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading operations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Pickups & Returns</h1>
            <p className="text-gray-600 mt-2">Manage rental pickup and return operations</p>
          </div>
          <Button className="bg-green-600 hover:bg-green-700">
            <Calendar className="w-4 h-4 mr-2" />
            Schedule Operation
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Scheduled Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-blue-600">Pickups & Returns</p>
            </CardContent>
          </Card>
          
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-green-600">Successfully returned</p>
            </CardContent>
          </Card>
          
          <Card className="bg-yellow-50 border-yellow-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-yellow-700">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-yellow-600">Awaiting action</p>
            </CardContent>
          </Card>
          
          <Card className="bg-red-50 border-red-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Late Returns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-red-600">Overdue items</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by order ID..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="picked">Picked Up</SelectItem>
                <SelectItem value="returned">Returned</SelectItem>
                <SelectItem value="late">Late</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Order ID</th>
                  <th className="px-6 py-4 font-medium">Pickup Date</th>
                  <th className="px-6 py-4 font-medium">Return Date</th>
                  <th className="px-6 py-4 font-medium">Actual Return</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredPickupsReturns.map(pr => (
                  <tr key={pr.id} className="hover:bg-muted/20">
                    <td className="px-6 py-4 font-mono text-xs">ORD-{pr.orderId}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="w-4 h-4 text-muted-foreground" />
                        {new Date(pr.pickupDate || '').toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        {new Date(pr.returnDate || '').toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {pr.actualReturnDate ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          {new Date(pr.actualReturnDate).toLocaleDateString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(pr.status)}
                        <Badge className={`${getStatusColor(pr.status)} capitalize`}>
                          {pr.status === 'picked' ? 'Picked Up' : 
                           pr.status === 'returned' ? 'Returned' : 
                           pr.status === 'late' ? 'Late' : 
                           pr.status}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm">
                        {pr.status === 'pending' ? 'Mark Picked' : 
                         pr.status === 'picked' ? 'Mark Returned' : 
                         'View Details'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {filteredPickupsReturns.length === 0 && (
          <Card className="text-center py-12 mt-6">
            <CardContent>
              <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No operations found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || filterStatus !== "all" 
                  ? "Try adjusting your search or filter criteria." 
                  : "No pickup/return operations scheduled yet."}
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