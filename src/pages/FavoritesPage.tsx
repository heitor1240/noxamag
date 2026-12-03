import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Heart, ArrowLeft, LogIn } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CompanyCard from '@/components/CompanyCard';
import CompanyCardSkeleton from '@/components/CompanyCardSkeleton';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/hooks/useFavorites';
import { usePublicCompanies } from '@/hooks/useCompanies';
import { useState } from 'react';

const FavoritesPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { data: favorites = [], isLoading: favoritesLoading } = useFavorites();
  const { data: companies = [], isLoading: companiesLoading } = usePublicCompanies();
  const [searchQuery, setSearchQuery] = useState('');

  const isLoading = authLoading || favoritesLoading || companiesLoading;

  // Get favorite company IDs
  const favoriteCompanyIds = new Set(favorites.map((f) => f.company_id));

  // Filter companies to only show favorites
  const favoriteCompanies = companies.filter((c) => favoriteCompanyIds.has(c.id));

  // Apply search filter
  const filteredCompanies = favoriteCompanies.filter((company) => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      company.title.toLowerCase().includes(searchLower) ||
      company.segment.toLowerCase().includes(searchLower) ||
      company.city.toLowerCase().includes(searchLower)
    );
  });

  return (
    <>
      <Helmet>
        <title>Meus Favoritos | NoxaMag</title>
        <meta name="description" content="Veja suas empresas favoritas salvas no NoxaMag." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="min-h-screen bg-background"
      >
        <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link to="/">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>

            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-full bg-primary/10">
                <Heart className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">Meus Favoritos</h1>
            </div>
            <p className="text-muted-foreground">
              {user
                ? `${favoriteCompanies.length} empresas salvas`
                : 'Faça login para ver seus favoritos'}
            </p>
          </div>

          {/* Not logged in state */}
          {!authLoading && !user && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
                <LogIn className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Faça login para acessar seus favoritos
              </h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Entre na sua conta para salvar e gerenciar suas empresas favoritas.
              </p>
              <Link to="/auth">
                <Button>
                  <LogIn className="w-4 h-4 mr-2" />
                  Fazer Login
                </Button>
              </Link>
            </div>
          )}

          {/* Loading state */}
          {user && isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <CompanyCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {user && !isLoading && favoriteCompanies.length === 0 && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
                <Heart className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Nenhum favorito ainda</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Explore empresas e clique no coração para salvá-las como favoritas.
              </p>
              <Link to="/">
                <Button>Explorar Empresas</Button>
              </Link>
            </div>
          )}

          {/* No search results */}
          {user && !isLoading && favoriteCompanies.length > 0 && filteredCompanies.length === 0 && (
            <div className="text-center py-16">
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Nenhum resultado encontrado
              </h2>
              <p className="text-muted-foreground mb-6">Tente buscar por outro termo.</p>
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Limpar busca
              </Button>
            </div>
          )}

          {/* Favorites grid */}
          {user && !isLoading && filteredCompanies.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company) => (
                <CompanyCard
                  key={company.id}
                  id={company.id}
                  title={company.title}
                  subtitle={company.subtitle}
                  imageUrl={company.image_url}
                  city={company.city}
                  cities={company.cities}
                  segment={company.segment}
                  rating={company.rating}
                  slug={company.slug}
                  businessHours={company.business_hours}
                  is24h={company.is_24h}
                  planType={company.plan_type}
                />
              ))}
            </div>
          )}
        </main>

        <Footer />
      </motion.div>
    </>
  );
};

export default FavoritesPage;
