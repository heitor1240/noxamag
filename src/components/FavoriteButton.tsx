import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface FavoriteButtonProps {
  companyId: string;
  className?: string;
  variant?: 'icon' | 'full';
}

const FavoriteButton = ({ companyId, className, variant = 'icon' }: FavoriteButtonProps) => {
  const { user } = useAuth();
  const { data: favorites = [] } = useFavorites();
  const { toggle, isLoading } = useToggleFavorite();
  const navigate = useNavigate();

  const isFavorite = favorites.some((f) => f.company_id === companyId);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      // Save current page so we can redirect back after login
      sessionStorage.setItem('authRedirect', window.location.pathname);
      toast.info('Faça login para salvar favoritos', {
        action: {
          label: 'Entrar',
          onClick: () => navigate('/auth'),
        },
      });
      return;
    }

    await toggle(companyId);
  };

  if (variant === 'full') {
    return (
      <Button
        variant={isFavorite ? 'default' : 'outline'}
        size="sm"
        onClick={handleClick}
        disabled={isLoading}
        className={cn('gap-2', isFavorite && 'bg-destructive hover:bg-destructive/90', className)}
      >
        <Heart className={cn('w-4 h-4', isFavorite && 'fill-current')} />
        {isFavorite ? 'Favoritado' : 'Favoritar'}
      </Button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={cn(
        'p-2 rounded-full transition-all duration-200',
        isFavorite
          ? 'bg-destructive text-destructive-foreground'
          : 'bg-background/80 backdrop-blur-sm text-muted-foreground hover:text-destructive hover:bg-background',
        isLoading && 'opacity-50 cursor-not-allowed',
        className,
      )}
      aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
    >
      <Heart
        className={cn('w-4 h-4 transition-transform', isFavorite && 'fill-current scale-110')}
      />
    </button>
  );
};

export default FavoriteButton;
