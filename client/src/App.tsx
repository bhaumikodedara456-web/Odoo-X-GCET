import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AccountPage from "@/pages/account";
import QuotationsPage from "@/pages/quotations";
import LoginPage from "@/pages/login";
import OrdersPage from "@/pages/orders";
import HistoryPage from "@/pages/history";
import PortalPage from "@/pages/portal";
import TestPage from "@/pages/test";
import AvailabilityPage from "@/pages/availability";
import ReportsPage from "@/pages/reports";
import ProductsPage from "@/pages/products";
import InventoryPage from "@/pages/inventory";
import PaymentsPage from "@/pages/payments";
import OpsPage from "@/pages/ops";
import AnalyticsPage from "@/pages/analytics";
import AdminPage from "@/pages/admin";
import AdminUsersPage from "@/pages/admin-users";
import AdminSettingsPage from "@/pages/admin-settings";
import AdminReportsPage from "@/pages/admin-reports";
import AdminCustomersPage from "@/pages/admin-customers";
import AdminAddProductPage from "@/pages/admin-add-product";

// Protected route component that checks authentication
function ProtectedRoute({ 
  children, 
  requiredRoles 
}: { 
  children: React.ReactNode; 
  requiredRoles?: ("admin" | "vendor" | "customer")[] 
}) {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, hasRole, isLoading } = useAuth();
  
  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    const currentPath = location;
    if (currentPath !== "/login" && currentPath !== "/account") {
      window.location.href = "/login";
      return null;
    }
    return <>{children}</>;
  }
  
  // Check role requirements
  if (requiredRoles && !hasRole(requiredRoles)) {
    alert(`Access denied. Required role(s): ${requiredRoles.join(', ')}`);
    setLocation("/");
    return null;
  }
  
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/account" component={AccountPage} />
      <Route path="/quotations">
        <ProtectedRoute>
          <QuotationsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/login" component={LoginPage} />
      <Route path="/orders">
        <ProtectedRoute>
          <OrdersPage />
        </ProtectedRoute>
      </Route>
      <Route path="/history">
        <ProtectedRoute>
          <HistoryPage />
        </ProtectedRoute>
      </Route>
      <Route path="/portal">
        <ProtectedRoute>
          <PortalPage />
        </ProtectedRoute>
      </Route>
      <Route path="/test">
        <ProtectedRoute>
          <TestPage />
        </ProtectedRoute>
      </Route>
      <Route path="/availability">
        <ProtectedRoute>
          <AvailabilityPage />
        </ProtectedRoute>
      </Route>
      <Route path="/reports">
        <ProtectedRoute>
          <ReportsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/products">
        <ProtectedRoute>
          <ProductsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/inventory">
        <ProtectedRoute>
          <InventoryPage />
        </ProtectedRoute>
      </Route>
      <Route path="/payments">
        <ProtectedRoute>
          <PaymentsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/ops">
        <ProtectedRoute>
          <OpsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/analytics">
        <ProtectedRoute>
          <AnalyticsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin">
        <ProtectedRoute requiredRoles={["admin"]}>
          <AdminPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute requiredRoles={["admin"]}>
          <AdminUsersPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/settings">
        <ProtectedRoute requiredRoles={["admin"]}>
          <AdminSettingsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/reports">
        <ProtectedRoute requiredRoles={["admin"]}>
          <AdminReportsPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/customers">
        <ProtectedRoute requiredRoles={["admin"]}>
          <AdminCustomersPage />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/add-product">
        <ProtectedRoute requiredRoles={["admin"]}>
          <AdminAddProductPage />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;