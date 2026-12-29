import { Search, User as UserIcon, LogOut, Trash2, LayoutDashboard } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import ThemeToggle from '@/components/ThemeToggle';
import VoiceSearch from '@/components/VoiceSearch';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useMyCompany } from '@/hooks/useMyCompany';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Navbar = ({ searchQuery, onSearchChange }: NavbarProps) => {
  const { user, signOut } = useAuth();
  const { data: myCompany } = useMyCompany();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      // @ts-expect-error - delete_user RPC is created manually in Supabase and might not be in the generated types yet
      const { error } = await supabase.rpc('delete_user');
      if (error) throw error;

      await signOut();
      toast.success('Conta apagada com sucesso.');
      navigate('/');
    } catch (err) {
      console.error(err);
      toast.error('Erro ao apagar a conta. Verifique se o código SQL foi executado no Supabase.');
    } finally {
      setIsDeleting(false);
      setIsAlertOpen(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col items-center gap-4 sm:gap-0 sm:flex-row sm:items-center sm:justify-between">
          {/* LOGO */}
          <Link to="/" className="flex items-baseline gap-1 group">
            <h1 className="text-3xl font-bold tracking-tighter text-foreground">noxa</h1>
            <span className="text-xs font-semibold text-muted-foreground -translate-y-1">mag</span>
          </Link>

          {/* BARRA DE PESQUISA */}
          <div className="relative flex-1 w-full sm:max-w-md sm:mx-6 group flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                type="search"
                placeholder="Pesquisar empresas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-11 h-11 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
              />
            </div>
            <VoiceSearch onResult={onSearchChange} />
          </div>

          {/* LINKS */}
          <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:flex-nowrap">

            <Link className="order-1 sm:order-none" to={user ? (myCompany ? '/painel' : '/cadastro') : '/cadastro'}>
              <Button
                variant="outline"
                size="sm"
                className="border-black text-foreground hover:border-primary"
              >
                {user ? (myCompany ? 'Minha empresa' : 'Cadastre sua empresa') : 'Cadastre sua empresa'}
              </Button>
            </Link>

            <ThemeToggle className="order-3 shrink-0 rounded-full bg-secondary/50 hover:bg-secondary sm:order-none sm:bg-transparent" />
            <Link className="order-7 sm:order-none" to="/planos">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              >
                Planos
              </Button>
            </Link>
            {/* Quebra de fileira no mobile: cima = Minha empresa + conta + tema; baixo = Sobre, Contato, Planos */}
            <div aria-hidden="true" className="order-4 h-0 w-full sm:hidden" />
            <Link className="order-5 sm:order-none" to="/sobre">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              >
                Sobre
              </Button>
            </Link>

            {user && (
              <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="order-2 shrink-0 rounded-full bg-secondary/50 hover:bg-secondary sm:order-none">
                      <UserIcon className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Minha Conta</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/painel')} className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Ver Perfil / Painel</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sair</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer">
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Apagar Conta</span>
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita. Isso excluirá permanentemente sua conta, o perfil da sua empresa e removerá todos os seus dados dos nossos servidores.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
                    <Button variant="destructive" onClick={handleDeleteAccount} disabled={isDeleting}>
                      {isDeleting ? 'Apagando...' : 'Sim, apagar conta'}
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {!user && (
              <Link className="order-2 shrink-0 sm:order-none" to="/auth" aria-label="Entrar">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 w-9 rounded-full bg-secondary/50 px-0 text-muted-foreground hover:bg-secondary hover:text-foreground sm:w-auto sm:rounded-md sm:bg-transparent sm:px-3 sm:hover:bg-secondary/50"
                >
                  <UserIcon className="h-5 w-5 sm:hidden" />
                  <span className="hidden sm:inline">Entrar</span>
                </Button>
              </Link>
            )}
            <Link className="order-6 sm:order-none" to="/contato">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 glow-primary"
              >
                Contato
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
