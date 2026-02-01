import * as React from "react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  Plus, 
  Trash2, 
  Calendar,
  Package, 
  ShoppingCart, 
  FileText, 
  BadgeIndianRupee,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { quotationApi } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

// Mock data for products
const mockProducts = [
  { id: "cam-sony-a7", name: "Sony A7 IV Camera Kit", vendor: "Aperture Rentals", category: "Cameras", price: { hour: 450, day: 1800, week: 9800 }, qtyOnHand: 6 },
  { id: "light-aputure", name: "Aputure 300D II Light", vendor: "Studio Supply Co.", category: "Lighting", price: { hour: 220, day: 900, week: 5200 }, qtyOnHand: 10 },
  { id: "speaker-jbl", name: "JBL PartyBox 110", vendor: "EventGear", category: "Audio", price: { hour: 160, day: 650, week: 3600 }, qtyOnHand: 8 },
  { id: "drill-makita", name: "Makita Cordless Drill Set", vendor: "ToolHub", category: "Tools", price: { hour: 90, day: 360, week: 1900 }, qtyOnHand: 12 },
];

type CartItem = {
  id: string;
  productId: string;
  name: string;
  vendor: string;
  price: number;
  quantity: number;
  unit: 'hour' | 'day' | 'week';
};

export default function QuotationsPage() {
  const [location] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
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
  const [selectedUnit, setSelectedUnit] = useState<'hour' | 'day' | 'week'>('day');
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gstPercent = 18;
  const gstAmount = subtotal * (gstPercent / 100);
  const total = subtotal + gstAmount;

  const addToCart = () => {
    if (!selectedProduct) return;
    
    const product = mockProducts.find(p => p.id === selectedProduct);
    if (!product) return;
    
    const newItem: CartItem = {
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      vendor: product.vendor,
      price: product.price[selectedUnit],
      quantity: quantity,
      unit: selectedUnit
    };
    
    setCart([...cart, newItem]);
    setSelectedProduct('');
    setQuantity(1);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const handleSubmitQuotation = async () => {
    if (cart.length === 0) {
      alert("Cannot submit an empty quotation. Please add items to your cart.");
      return;
    }
    
    setIsLoading(true);
    try {
      // Prepare quotation data for API
      const quotationData = {
        customerId: 1, // This would come from authenticated user in a real app
        totalAmount: total,
        status: 'draft' as const
      };
      
      // Call API to create quotation
      const newQuotation = await quotationApi.createQuotation(quotationData);
      console.log("Quotation submitted successfully:", newQuotation);
      
      alert("Quotation submitted successfully!");
      // Clear cart after successful submission
      setCart([]);
    } catch (error) {
      console.error("Error submitting quotation:", error);
      alert("Failed to submit quotation. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Quotation</h1>
          <p className="text-gray-600">Request a rental quotation for your equipment needs</p>
        </div>
        <Link to="/">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Product Selection */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Add Products to Quotation
              </CardTitle>
              <CardDescription>
                Select products, specify quantities, and set rental period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="product">Select Product</Label>
                    <select
                      id="product"
                      value={selectedProduct}
                      onChange={(e) => setSelectedProduct(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Choose a product...</option>
                      {mockProducts.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} - {product.vendor}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      placeholder="Enter quantity"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Rental Unit</Label>
                    <div className="flex gap-2">
                      {(['hour', 'day', 'week'] as const).map(unit => (
                        <Button
                          key={unit}
                          type="button"
                          variant={selectedUnit === unit ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedUnit(unit)}
                        >
                          {unit.charAt(0).toUpperCase() + unit.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rentalStart">Start Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        id="rentalStart"
                        type="datetime-local"
                        value={rentalStart}
                        onChange={(e) => setRentalStart(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rentalEnd">End Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        id="rentalEnd"
                        type="datetime-local"
                        value={rentalEnd}
                        onChange={(e) => setRentalEnd(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  type="button" 
                  onClick={addToCart}
                  disabled={!selectedProduct}
                  className="w-full flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add to Quotation
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cart Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Quotation Items
              </CardTitle>
              <CardDescription>
                Review and manage items in your quotation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <ShoppingCart className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>Your quotation is empty. Add products to get started.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item, index) => {
                    const product = mockProducts.find(p => p.id === item.productId);
                    return (
                      <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.vendor}</div>
                          <div className="text-sm">
                            <span className="font-medium">{item.quantity} x </span>
                            <span className="text-gray-600">{item.price.toFixed(2)} per {item.unit}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</div>
                          <div className="text-xs text-gray-500">
                            {product ? `Available: ${product.qtyOnHand}` : ''}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(item.id)}
                          className="ml-4 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Quotation Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">GST ({gstPercent}%)</span>
                  <span className="font-medium">₹{gstAmount.toFixed(2)}</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
                
                <Separator />
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rental Period</span>
                    <span>{format(new Date(rentalStart), 'MMM dd, yyyy HH:mm')} - {format(new Date(rentalEnd), 'MMM dd, yyyy HH:mm')}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Items Count</span>
                    <span>{cart.length}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full mt-4 bg-green-600 hover:bg-green-700"
                  onClick={handleSubmitQuotation}
                  disabled={cart.length === 0 || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Submit Quotation
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Important Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Security deposit required upon confirmation</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Late return fees apply after due date</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>All equipment insured during rental period</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}