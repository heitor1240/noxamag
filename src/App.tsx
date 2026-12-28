import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { ThemeProvider } from './contexts/ThemeContext';

// Eager load critical pages
import Index from './pages/Index';

// Lazy load non-critical pages for better initial load
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CompanyPage = lazy(() => import('./pages/CompanyPage'));
const Auth = lazy(() => import('./pages/Auth'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));
const About = lazy(() => import('./pages/About'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const CadastroEmpresa = lazy(() => import('./pages/CadastroEmpresa'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const PainelEmpresa = lazy(() => import('./pages/PainelEmpresa'));
const Plans = lazy(() => import('./pages/Plans'));

const PrivacyPolicyPopup = lazy(() => import('./pages/PrivacyPolicyPopup'));
const TermsOfServicePopup = lazy(() => import('./pages/TermsOfServicePopup'));
const CookieBanner = lazy(() => import('./components/CookieBanner'));

const queryClient = new QueryClient();

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route path="/contato" element={<Contact />} />
                <Route path="/sobre" element={<About />} />
                <Route path="/privacidade" element={<PrivacyPolicy />} />
                <Route path="/termos" element={<TermsOfService />} />
                <Route path="/planos" element={<Plans />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute requireAdmin>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cadastro"
                  element={
                    <ProtectedRoute>
                      <CadastroEmpresa />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/painel"
                  element={
                    <ProtectedRoute>
                      <PainelEmpresa />
                    </ProtectedRoute>
                  }
                />
                <Route path="/categoria/:segmentSlug/:citySlug" element={<CategoryPage />} />
                <Route path="/:slug" element={<CompanyPage />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <Suspense fallback={null}>
              <TermsOfServicePopup />
              <PrivacyPolicyPopup />
              <CookieBanner />
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
