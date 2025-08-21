import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Menu from "@/pages/menu";
import Order from "@/pages/order";
import Profile from "@/pages/profile";
import Blog from "@/pages/blog";
import AdminDashboard from "@/pages/admin/dashboard";
import MenuManagement from "@/pages/admin/menu-management";
import Orders from "@/pages/admin/orders";
import AccountValidation from "@/pages/admin/account-validation";
import HighAdminDashboard from "@/pages/highadmin/dashboard";
import UserManagement from "@/pages/highadmin/user-management";
import BlogManagement from "@/pages/highadmin/blog-management";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-student-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/menu" component={Menu} />
          <Route path="/order" component={Order} />
          <Route path="/profile" component={Profile} />
          <Route path="/blog" component={Blog} />
          
          {/* Admin routes */}
          {user?.role === 'admin' || user?.role === 'highadmin' ? (
            <>
              <Route path="/admin" component={AdminDashboard} />
              <Route path="/admin/menu" component={MenuManagement} />
              <Route path="/admin/orders" component={Orders} />
              <Route path="/admin/accounts" component={AccountValidation} />
            </>
          ) : null}
          
          {/* High Admin routes */}
          {user?.role === 'highadmin' ? (
            <>
              <Route path="/highadmin" component={HighAdminDashboard} />
              <Route path="/highadmin/users" component={UserManagement} />
              <Route path="/highadmin/blog" component={BlogManagement} />
            </>
          ) : null}
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
