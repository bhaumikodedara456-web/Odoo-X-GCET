import * as React from "react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  Package, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  User,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Product {
  id: number;
  name?: string;
  vendorId?: number;
  description?: string;
  rentHour?: number;
  rentDay?: number;
  rentWeek?: number;
  quantity?: number;
  reserved?: number;
  status?: 'published' | 'unpublished';
  createdAt?: string;
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  // Mock data for products
  const mockProducts: Product[] = [
    {
      id: 1,
      name: "Sony A7 IV Camera Kit",
      description: "Professional mirrorless camera with lenses",
      rentHour: 450,
      rentDay: 1800,
      rentWeek: 9800,
      quantity: 6,
      reserved: 2,
      status: "published",
      vendorId: 1
    },
    {
      id: 2,
      name: "Aputure 300D II Light",
      description: "Professional LED lighting panel",
      rentHour: 220,
      rentDay: 900,
      rentWeek: 5200,
      quantity: 10,
      reserved: 4,
      status: "published",
      vendorId: 2
    },
    {
      id: 3,
      name: "JBL PartyBox 110",
      description: "Portable Bluetooth speaker system",
      rentHour: 160,
      rentDay: 650,
      rentWeek: 3600,
      quantity: 8,
      reserved: 0,
      status: "published",
      vendorId: 3
    },
    {
      id: 4,
      name: "Makita Cordless Drill Set",
      description: "Professional power drill kit",
      rentHour: 90,
      rentDay: 360,
      rentWeek: 1900,
      quantity: 12,
      reserved: 7,
      status: "published",
      vendorId: 4
    },
    {
      id: 5,
      name: "DJI Mavic Air 2S",
      description: "Professional drone with camera",
      rentHour: 800,
      rentDay: 3200,
      rentWeek: 18000,
      quantity: 5,
      reserved: 2,
      status: "published",
      vendorId: 5
    }
  ];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      // In a real app, this would fetch from the API
      setProducts(mockProducts);
      setLoading(false);
    } catch (error) {
      console.error("Error loading products:", error);
      setProducts(mockProducts);
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = (product.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase())) || false;
    const matchesFilter = filterStatus === "all" || product.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const availableProducts = filteredProducts.filter(p => p.quantity && p.reserved ? p.quantity - p.reserved : p.quantity || 0 > 0);
  const unavailableProducts = filteredProducts.filter(p => p.quantity && p.reserved ? p.quantity - p.reserved : p.quantity || 0 <= 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
            <p className="text-gray-600 mt-2">Manage your rental products and inventory</p>
          </div>
          <Link to="/products">
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Add New Product
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
              <p className="text-xs text-blue-600">Active in catalog</p>
            </CardContent>
          </Card>
          
          <Card className="bg-emerald-50 border-emerald-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-emerald-700">Available</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{availableProducts.length}</div>
              <p className="text-xs text-emerald-600">Ready for rent</p>
            </CardContent>
          </Card>
          
          <Card className="bg-amber-50 border-amber-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-amber-700">With Customers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{unavailableProducts.length}</div>
              <p className="text-xs text-amber-600">Currently rented</p>
            </CardContent>
          </Card>
          
          <Card className="bg-purple-50 border-purple-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-purple-600">Needs service</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search products..."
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
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="unpublished">Unpublished</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => {
            const available = product.quantity && product.reserved ? product.quantity - product.reserved : product.quantity || 0;
            return (
              <Card key={product.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{product.name || 'Unnamed Product'}</CardTitle>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => alert(`Edit product ${product.id}`)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => alert(`Delete product ${product.id}`)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription>
                    {product.description || "No description available"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Hourly:</span>
                        <div className="font-medium">₹{product.rentHour || 0}/hr</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Daily:</span>
                        <div className="font-medium">₹{product.rentDay || 0}/day</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Weekly:</span>
                        <div className="font-medium">₹{product.rentWeek || 0}/week</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Available:</span>
                        <div className="font-medium">{available} units</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.status === 'published' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {product.status === 'published' ? 'Published' : 'Unpublished'}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        Total: {product.quantity || 0}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || filterStatus !== "all" 
                  ? "Try adjusting your search or filter criteria." 
                  : "Get started by adding your first rental product."}
              </p>
              <Link to="/products">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Product
                </Button>
              </Link>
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