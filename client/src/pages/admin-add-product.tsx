import * as React from "react";
import { useState } from "react";
import { Link } from "wouter";
import { 
  Package, 
  Plus, 
  Save,
  X,
  Upload,
  Image as ImageIcon,
  Tag,
  Ruler,
  Weight,
  Palette
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function AdminAddProductPage() {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    brand: "",
    description: "",
    rentHour: "",
    rentDay: "",
    rentWeek: "",
    quantity: "",
    status: "published",
    color: "",
    weight: "",
    dimensions: "",
    features: ""
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [featuresList, setFeaturesList] = useState<string[]>([]);
  const [newFeature, setNewFeature] = useState("");

  const categories = [
    "Cameras", "Audio", "Video", "Lighting", "Tools", "Computers", "Drones", "Displays", "Printers", "Furniture", "Sports", "Electronics"
  ];

  const brands = [
    "Sony", "Canon", "Nikon", "DJI", "Apple", "Samsung", "Bose", "JBL", "Makita", "Dell", "HP", "Aputure", "Astra", "Godox"
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addFeature = () => {
    if (newFeature.trim() !== "" && !featuresList.includes(newFeature.trim())) {
      setFeaturesList([...featuresList, newFeature.trim()]);
      setNewFeature("");
    }
  };

  const removeFeature = (feature: string) => {
    setFeaturesList(featuresList.filter(f => f !== feature));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.brand || !formData.rentDay) {
      alert("Please fill in all required fields (Name, Category, Brand, and Daily Rate)!");
      return;
    }
    
    // In a real app, this would submit to the API
    alert("Product added successfully!");
    console.log("Product data:", {
      ...formData,
      features: featuresList
    });
    
    // Reset form
    setFormData({
      name: "",
      category: "",
      brand: "",
      description: "",
      rentHour: "",
      rentDay: "",
      rentWeek: "",
      quantity: "",
      status: "published",
      color: "",
      weight: "",
      dimensions: "",
      features: ""
    });
    setFeaturesList([]);
    setImagePreview(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Publish New Product</h1>
            <p className="text-gray-600 mt-2">Add a new rental product to the marketplace</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
            <CardDescription>Fill in all product information to publish it for rent</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="brand">Brand *</Label>
                    <Select value={formData.brand} onValueChange={(value) => handleInputChange('brand', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand" />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map(brand => (
                          <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Enter product description"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="color">Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="color"
                      value={formData.color}
                      onChange={(e) => handleInputChange('color', e.target.value)}
                      placeholder="e.g., Black, Silver"
                      className="flex-1"
                    />
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="weight"
                        type="number"
                        value={formData.weight}
                        onChange={(e) => handleInputChange('weight', e.target.value)}
                        placeholder="0"
                        min="0"
                        step="0.01"
                      />
                      <Weight className="w-4 h-4 text-muted-foreground self-center" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dimensions">Dimensions (cm)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="dimensions"
                        value={formData.dimensions}
                        onChange={(e) => handleInputChange('dimensions', e.target.value)}
                        placeholder="L x W x H"
                      />
                      <Ruler className="w-4 h-4 text-muted-foreground self-center" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rentHour">Hourly Rate (₹)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="rentHour"
                      type="number"
                      value={formData.rentHour}
                      onChange={(e) => handleInputChange('rentHour', e.target.value)}
                      placeholder="0"
                      min="0"
                      step="0.01"
                    />
                    <Tag className="w-4 h-4 text-muted-foreground self-center" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rentDay">Daily Rate (₹) *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="rentDay"
                      type="number"
                      value={formData.rentDay}
                      onChange={(e) => handleInputChange('rentDay', e.target.value)}
                      placeholder="0"
                      min="0"
                      step="0.01"
                      required
                    />
                    <Tag className="w-4 h-4 text-muted-foreground self-center" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rentWeek">Weekly Rate (₹)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="rentWeek"
                      type="number"
                      value={formData.rentWeek}
                      onChange={(e) => handleInputChange('rentWeek', e.target.value)}
                      placeholder="0"
                      min="0"
                      step="0.01"
                    />
                    <Tag className="w-4 h-4 text-muted-foreground self-center" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity Available</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleInputChange('quantity', e.target.value)}
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => handleInputChange('status', value)}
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

                <div className="space-y-2">
                  <Label>Product Image</Label>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer border-gray-300 hover:bg-gray-50">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          {imagePreview ? (
                            <img src={imagePreview} alt="Preview" className="w-16 h-16 object-cover rounded" />
                          ) : (
                            <>
                              <ImageIcon className="w-8 h-8 text-gray-400" />
                              <p className="text-sm text-gray-500 mt-2">Click to upload image</p>
                            </>
                          )}
                        </div>
                        <Input 
                          type="file" 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="space-y-2">
                  <Label htmlFor="features">Features</Label>
                  <div className="flex gap-2">
                    <Input
                      id="features"
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      placeholder="Add a feature (e.g., 4K video, Wireless)"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addFeature();
                        }
                      }}
                    />
                    <Button type="button" onClick={addFeature} variant="outline">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {featuresList.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {featuresList.map((feature, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          {feature}
                          <button 
                            type="button" 
                            onClick={() => removeFeature(feature)}
                            className="ml-1 text-gray-500 hover:text-gray-700"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-2 flex gap-4">
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  <Save className="w-4 h-4 mr-2" />
                  Publish Product
                </Button>
                <Link to="/admin">
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8 flex justify-center">
          <Link to="/admin">
            <Button variant="outline">
              Back to Admin Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}