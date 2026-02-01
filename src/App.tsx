import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/admin/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Services from "./pages/Services";
import Works from "./pages/Works";
import Listings from "./pages/Listings";
import ListingDetail from "./pages/ListingDetail";
import Articles from "./pages/Articles";
import ArticleDetail from "./pages/ArticleDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSite from "./pages/admin/AdminSite";
import AdminMedia from "./pages/admin/AdminMedia";
import AdminArticles from "./pages/admin/AdminArticles";
import AdminArticleEditor from "./pages/admin/AdminArticleEditor";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminListings from "./pages/admin/AdminListings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<Services />} />
            <Route path="/works" element={<Works />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/listings/:slug" element={<ListingDetail />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedRoute requireEditor><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/site" element={<ProtectedRoute requireEditor><AdminSite /></ProtectedRoute>} />
            <Route path="/admin/media" element={<ProtectedRoute requireEditor><AdminMedia /></ProtectedRoute>} />
            <Route path="/admin/articles" element={<ProtectedRoute requireEditor><AdminArticles /></ProtectedRoute>} />
            <Route path="/admin/articles/:id" element={<ProtectedRoute requireEditor><AdminArticleEditor /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute requireStaff><AdminBookings /></ProtectedRoute>} />
            <Route path="/admin/listings" element={<ProtectedRoute requireEditor><AdminListings /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute requireAdmin><AdminSettings /></ProtectedRoute>} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
