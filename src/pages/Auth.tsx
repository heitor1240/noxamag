import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Mail, KeyRound } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

const authSchema = z.object({
  email: z.string().trim().email({ message: 'Email inválido' }).max(255),
  password: z.string().min(6, { message: 'Senha deve ter pelo menos 6 caracteres' }).max(72),
});

const emailSchema = z.object({
  email: z.string().trim().email({ message: 'Email inválido' }).max(255),
});

const resetSchema = z
  .object({
    password: z.string().min(6, { message: 'Senha deve ter pelo menos 6 caracteres' }).max(72),
    confirmPassword: z.string().min(6, { message: 'Senha deve ter pelo menos 6 caracteres' }).max(72),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

export default function Auth() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});

  const { signIn, signUp, signInWithGoogle, resetPassword, updatePassword, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const isLogin = mode === 'login';
  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  useEffect(() => {
    const checkRecoveryMode = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      const hash = window.location.hash;

      if (hash.includes('type=recovery') || hash.includes('type=password')) {
        setMode('reset');
        return;
      }

      if (session?.user && session.user.aud === 'authenticated') {
        const authEvent = new URLSearchParams(window.location.hash.slice(1)).get('type');
        if (authEvent === 'recovery') {
          setMode('reset');
          return;
        }
      }
    };

    checkRecoveryMode();
  }, []);

  useEffect(() => {
    if (user && !isForgot && !isReset) {
      const redirectTo = sessionStorage.getItem('authRedirect') || '/';
      sessionStorage.removeItem('authRedirect');
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, isForgot, isReset]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        toast({
          title: 'Erro',
          description: 'Não foi possível entrar com o Google.',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = emailSchema.safeParse({ email });
    if (!result.success) {
      const fieldErrors: { email?: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0] === 'email') fieldErrors.email = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const { error } = await resetPassword(email);
      if (error) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Email enviado!',
          description: 'Verifique sua caixa de entrada para redefinir a senha.',
        });
        setMode('login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = resetSchema.safeParse({ password, confirmPassword });
    if (!result.success) {
      const fieldErrors: { password?: string; confirmPassword?: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0] === 'password') fieldErrors.password = err.message;
        if (err.path[0] === 'confirmPassword') fieldErrors.confirmPassword = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const { error } = await updatePassword(password);
      if (error) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Senha atualizada!',
          description: 'Sua senha foi redefinida com sucesso.',
        });
        setMode('login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = authSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0] === 'email') fieldErrors.email = err.message;
        if (err.path[0] === 'password') fieldErrors.password = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);

    try {
      const { error } = isLogin ? await signIn(email, password) : await signUp(email, password);

      if (error) {
        let message = error.message;
        if (error.message.includes('Invalid login credentials')) {
          message = 'Credenciais inválidas';
        } else if (error.message.includes('User already registered')) {
          message = 'Este email já está cadastrado';
        } else if (error.message.includes('Email not confirmed')) {
          message = 'Por favor, confirme seu email';
        }

        toast({
          title: 'Erro',
          description: message,
          variant: 'destructive',
        });
      } else if (isSignup) {
        toast({
          title: 'Conta criada!',
          description: 'Verifique seu email para confirmar a conta.',
        });
        setMode('login');
      }
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (isLogin) return 'Entrar';
    if (isSignup) return 'Criar conta';
    if (isForgot) return 'Recuperar senha';
    return 'Redefinir senha';
  };

  const getSubtitle = () => {
    if (isLogin) return 'Acesse o painel da sua empresa';
    if (isSignup) return 'Crie sua conta e cadastre sua empresa em versão Demo';
    if (isForgot) return 'Digite seu email para receber um link de redefinição';
    return 'Digite sua nova senha abaixo';
  };

  const getAuthDescription = () => {
    if (isLogin) return 'Acesse sua conta NoxaMag para gerenciar o perfil e as informações da sua empresa.';
    if (isSignup) return 'Crie sua conta NoxaMag para cadastrar e divulgar sua empresa.';
    if (isForgot) return 'Solicite um link seguro para redefinir a senha da sua conta NoxaMag.';
    return 'Defina uma nova senha para acessar sua conta NoxaMag.';
  };

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Helmet>
        <title>{getTitle()} | NoxaMag</title>
        <meta name="description" content={getAuthDescription()} />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://www.noxamag.com/auth" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${getTitle()} | NoxaMag`} />
        <meta property="og:description" content={getAuthDescription()} />
        <meta property="og:url" content="https://www.noxamag.com/auth" />
      </Helmet>
      <div className="p-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="text-white/60 hover:text-white hover:bg-white/10"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white">{getTitle()}</h1>
            <p className="text-white/60 mt-2">{getSubtitle()}</p>
          </div>

          {!isForgot && !isReset && (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full bg-white text-black hover:bg-white/90 border-white/20"
                disabled={loading}
                onClick={handleGoogleSignIn}
              >
                <FcGoogle className="mr-2 h-5 w-5" />
                Continuar com Google
              </Button>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-white/15" />
                <span className="text-xs text-white/40">ou</span>
                <span className="h-px flex-1 bg-white/15" />
              </div>
            </>
          )}

          <form
            onSubmit={
              isForgot
                ? handleForgotPassword
                : isReset
                  ? handleResetPassword
                  : handleSubmit
            }
            className="space-y-4"
          >
            {!isReset && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="bg-[#111] border-white/20 text-white placeholder:text-white/40"
                  disabled={loading}
                />
                {errors.email && <p className="text-red-400 text-sm">{errors.email}</p>}
              </div>
            )}

            {!isForgot && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-white">
                    {isReset ? 'Nova senha' : 'Senha'}
                  </Label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-white/60 hover:text-white"
                    >
                      Esqueceu?
                    </button>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-[#111] border-white/20 text-white placeholder:text-white/40"
                  disabled={loading}
                />
                {errors.password && (
                  <p className="text-red-400 text-sm">{errors.password}</p>
                )}
              </div>
            )}

            {isReset && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-white">
                  Confirmar senha
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-[#111] border-white/20 text-white placeholder:text-white/40"
                  disabled={loading}
                />
                {errors.confirmPassword && (
                  <p className="text-red-400 text-sm">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-white text-black hover:bg-white/90"
              disabled={loading}
            >
              {loading
                ? 'Aguarde...'
                : isForgot
                  ? 'Enviar email'
                  : isReset
                    ? 'Redefinir senha'
                    : isLogin
                      ? 'Entrar'
                      : 'Criar conta'}
            </Button>

            {isForgot && (
              <div className="flex items-center justify-center gap-2 text-white/60 text-sm">
                <Mail className="h-4 w-4" />
                <span>Um link será enviado para seu email</span>
              </div>
            )}

            {isReset && (
              <div className="flex items-center justify-center gap-2 text-white/60 text-sm">
                <KeyRound className="h-4 w-4" />
                <span>Sua senha será atualizada com segurança</span>
              </div>
            )}
          </form>

          <div className="text-center space-y-2">
            {isForgot ? (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-white/60 hover:text-white text-sm"
                disabled={loading}
              >
                Voltar para o login
              </button>
            ) : isReset ? (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-white/60 hover:text-white text-sm"
                disabled={loading}
              >
                Voltar para o login
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode(isLogin ? 'signup' : 'login')}
                className="text-white/60 hover:text-white text-sm"
                disabled={loading}
              >
                {isLogin ? 'Não tem conta? Criar agora' : 'Já tem conta? Entrar'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
