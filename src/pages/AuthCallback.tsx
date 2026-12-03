import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Helmet } from 'react-helmet-async';
import { Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const handleCallback = async () => {
      try {
        const url = window.location.href;

        if (url.includes('code=') || url.includes('?code=') || url.includes('#')) {
          const { error } = await supabase.auth.exchangeCodeForSession(url);
          if (error && error.message !== 'Auth session missing!') {
            console.warn('exchangeCodeForSession avisou:', error.message);
          }
        }

        let tries = 0;
        const maxTries = 30;

        const checkSession = async (): Promise<boolean> => {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) {
            return true;
          }
          tries += 1;
          if (tries >= maxTries) return false;
          await new Promise((r) => setTimeout(r, 200));
          return checkSession();
        };

        const hasUser = await checkSession();

        if (cancelled) return;

        if (hasUser) {
          const redirectTo = sessionStorage.getItem('authRedirect') || '/';
          sessionStorage.removeItem('authRedirect');
          navigate(redirectTo, { replace: true });
        } else {
          setErrorMsg('Não foi possível confirmar sua sessão. Tente novamente.');
          setTimeout(() => navigate('/auth', { replace: true }), 2500);
        }
      } catch (err) {
        console.error('Erro inesperado no callback:', err);
        if (cancelled) return;
        setErrorMsg('Erro no processo de login. Tente novamente.');
        setTimeout(() => navigate('/auth', { replace: true }), 2500);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        const redirectTo = sessionStorage.getItem('authRedirect') || '/';
        sessionStorage.removeItem('authRedirect');
        navigate(redirectTo, { replace: true });
      }
    });

    handleCallback();

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <Helmet>
        <title>Autenticando | NoxaMag</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="text-center space-y-4 max-w-sm px-4">
        <Loader2 className="h-10 w-10 animate-spin text-white mx-auto" />
        <h2 className="text-xl font-semibold text-white">Autenticando...</h2>
        <p className="text-white/60">
          {errorMsg ?? 'Estamos conectando sua conta, aguarde um momento.'}
        </p>
        {errorMsg && (
          <p className="text-xs text-white/40 mt-4">
            Você será redirecionado de volta para o login em alguns segundos.
          </p>
        )}
      </div>
    </div>
  );
}
