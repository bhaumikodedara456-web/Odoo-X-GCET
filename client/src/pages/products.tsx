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
  Save,
  X,
  Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { productApi } from "@/services/api";

interface Product {
  id: number;
  name?: string;
  vendorId?: number;
  description?: string;
  rentHour?: number;
  rentDay?: number;
  rentWeek?: number;
  quantity?: number;
  status?: 'published' | 'unpublished';
  createdAt?: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    rentHour: "",
    rentDay: "",
    rentWeek: "",
    quantity: "",
    status: "published"
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const productsData = await productApi.getAllProducts();
      setProducts(productsData);
      setLoading(false);
    } catch (error) {
      console.error("Error loading products:", error);
      // Fallback to mock data if API fails
      const mockProducts: Product[] = [
        {
          id: 1,
          name: "Sony A7 IV Camera Kit",
          description: "Professional mirrorless camera with lenses",
          rentHour: 450,
          rentDay: 1800,
          rentWeek: 9800,
          quantity: 6,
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
          status: "published",
          vendorId: 3
        }
      ];
      setProducts(mockProducts);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.rentDay) {
      alert("Please fill in required fields (Name and Daily Rate)!");
      return;
    }
    
    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        rentHour: formData.rentHour ? parseFloat(formData.rentHour) : undefined,
        rentDay: parseFloat(formData.rentDay),
        rentWeek: formData.rentWeek ? parseFloat(formData.rentWeek) : undefined,
        quantity: formData.quantity ? parseInt(formData.quantity) : 0,
        status: formData.status as 'published' | 'unpublished'
      };

      if (editingProduct) {
        // Update existing product
        await productApi.updateProduct(editingProduct.id, productData);
        alert("Product updated successfully!");
      } else {
        // Create new product
        await productApi.createProduct(productData);
        alert("Product added successfully!");
      }
      
      // Reset form and refresh data
      resetForm();
      loadProducts();
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Failed to save product!");
    }
  };

  const handleDelete = async (productId: number) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await productApi.deleteProduct(productId);
        alert("Product deleted successfully!");
        loadProducts();
      } catch (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete product!");
      }
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      description: product.description || "",
      rentHour: product.rentHour?.toString() || "",
      rentDay: product.rentDay?.toString() || "",
      rentWeek: product.rentWeek?.toString() || "",
      quantity: product.quantity?.toString() || "",
      status: product.status || "published"
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      rentHour: "",
      rentDay: "",
      rentWeek: "",
      quantity: "",
      status: "published"
    });
    setEditingProduct(null);
    setShowAddForm(false);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = (product.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase())) || false;
    const matchesFilter = filterStatus === "all" || product.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
            <p className="text-gray-600 mt-2">Manage your rental products and inventory</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Add New Product
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingProduct ? "Edit Product" : "Add New Product"}</CardTitle>
              <CardDescription>
                {editingProduct ? "Update product details" : "Create a new rental product"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Enter product description"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rentHour">Hourly Rate (₹)</Label>
                  <Input
                    id="rentHour"
                    type="number"
                    value={formData.rentHour}
                    onChange={(e) => setFormData({...formData, rentHour: e.target.value})}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rentDay">Daily Rate (₹) *</Label>
                  <Input
                    id="rentDay"
                    type="number"
                    value={formData.rentDay}
                    onChange={(e) => setFormData({...formData, rentDay: e.target.value})}
                    placeholder="0"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rentWeek">Weekly Rate (₹)</Label>
                  <Input
                    id="rentWeek"
                    type="number"
                    value={formData.rentWeek}
                    onChange={(e) => setFormData({...formData, rentWeek: e.target.value})}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity Available</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => setFormData({...formData, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="unpublished">Unpublished</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2 md:col-span-2">
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    <Save className="w-4 h-4 mr-2" />
                    {editingProduct ? "Update Product" : "Add Product"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={resetForm}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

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
          {filteredProducts.map(product => (
            <Card key={product.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEdit(product)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDelete(product.id)}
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
                      <div className="font-medium">{product.quantity || 0} units</div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.status === 'published' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {product.status === 'published' ? 'Published' : 'Unpublished'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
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
              {!searchTerm && filterStatus === "all" && (
                <Button onClick={() => setShowAddForm(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Product
                </Button>
              )}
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