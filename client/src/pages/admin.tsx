import * as React from "react";
import { useState } from "react";
import { Link } from "wouter";
import { 
  LayoutDashboard,
  Users,
  Package,
  FileText,
  Settings,
  BarChart3,
  DollarSign,
  TrendingUp,
  TrendingDown,
  User,
  Shield,
  Key,
  Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminPage() {
  // Mock data for admin dashboard
  const stats = {
    totalUsers: 124,
    activeUsers: 89,
    totalProducts: 32,
    activeProducts: 24,
    totalRevenue: 178000,
    pendingOrders: 12,
    newUsersToday: 3
  };

  const recentActivities = [
    { id: 1, action: 'User registered', user: 'John Doe', time: '2 minutes ago' },
    { id: 2, action: 'Product added', user: 'Jane Smith', time: '15 minutes ago' },
    { id: 3, action: 'Order confirmed', user: 'Bob Johnson', time: '1 hour ago' },
    { id: 4, action: 'Payment received', user: 'Alice Williams', time: '2 hours ago' },
    { id: 5, action: 'User registered', user: 'Charlie Brown', time: '3 hours ago' }
  ];

  const adminModules = [
    { 
      id: 1, 
      title: 'User Management', 
      description: 'Manage all users and their roles', 
      icon: Users,
      color: 'bg-blue-500',
      path: '/admin/users'
    },
    { 
      id: 2, 
      title: 'Customer Management', 
      description: 'Manage customers and vendors', 
      icon: Users,
      color: 'bg-green-500',
      path: '/admin/customers'
    },
    { 
      id: 3, 
      title: 'System Settings', 
      description: 'Configure system-wide settings', 
      icon: Settings,
      color: 'bg-purple-500',
      path: '/admin/settings'
    },
    { 
      id: 4, 
      title: 'Business Reports', 
      description: 'Generate business analytics', 
      icon: BarChart3,
      color: 'bg-green-500',
      path: '/admin/reports'
    },
    { 
      id: 5, 
      title: 'Add New Product', 
      description: 'Publish new rental products', 
      icon: Package,
      color: 'bg-yellow-500',
      path: '/admin/add-product'
    },
    { 
      id: 6, 
      title: 'Security', 
      description: 'Manage security settings', 
      icon: Shield,
      color: 'bg-red-500',
      path: '/admin/security'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Global Dashboard</h1>
            <p className="text-gray-600 mt-2">Admin control panel for system management</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold text-blue-900">{stats.totalUsers}</div>
                <div className="bg-blue-100 p-2 rounded-full">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-xs text-blue-600 flex items-center mt-1">
                <TrendingUp className="w-3 h-3 mr-1" />
                {stats.newUsersToday} today
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold text-green-900">{stats.activeUsers}</div>
                <div className="bg-green-100 p-2 rounded-full">
                  <User className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <p className="text-xs text-green-600">Online now: 23</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Total Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold text-purple-900">{stats.totalProducts}</div>
                <div className="bg-purple-100 p-2 rounded-full">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <p className="text-xs text-purple-600">{stats.activeProducts} active</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-amber-700">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold text-amber-900">₹{(stats.totalRevenue/1000).toFixed(0)}K</div>
                <div className="bg-amber-100 p-2 rounded-full">
                  <DollarSign className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <p className="text-xs text-amber-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +12.5% this month
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-600" />
                Recent Activities
              </CardTitle>
              <CardDescription>Latest actions in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map(activity => (
                  <div key={activity.id} className="flex items-start pb-4 last:pb-0 border-b last:border-b-0">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-gray-600">{activity.user}</p>
                    </div>
                    <div className="text-xs text-gray-500">{activity.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Quick Stats
              </CardTitle>
              <CardDescription>Key performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Pending Orders</span>
                  <Badge variant="destructive">{stats.pendingOrders}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">New Registrations</span>
                  <span className="font-medium">{stats.newUsersToday}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Conversion Rate</span>
                  <span className="font-medium">4.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg. Session</span>
                  <span className="font-medium">8m 24s</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Bounce Rate</span>
                  <span className="font-medium">28.5%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2 text-purple-600" />
              Administration Modules
            </CardTitle>
            <CardDescription>Access various administrative functions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {adminModules.map(module => {
                const IconComponent = module.icon;
                return (
                  <Link to={module.path} key={module.id}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className={`p-3 rounded-lg ${module.color} group-hover:opacity-90`}>
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <CardTitle className="text-lg">{module.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600">{module.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </div>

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