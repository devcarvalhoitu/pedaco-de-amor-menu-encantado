import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { shopHead } from '@/lib/shop-query';
import { canAccessAdmin } from '@/lib/admin-access';
import { ArrowLeft, Eye, EyeOff, Heart } from 'lucide-react';
import { toast } from 'sonner';

export const Route = createFileRoute('/auth')({
  head: () => shopHead('Acesso da administradora', 'Acesso exclusivo ao painel da Pedaços de amor gourmet.'),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSent(true);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error('E-mail ou senha incorretos.');

      const { data: roles, error: roleError } = await supabase.from('user_roles').select('role');
      if (roleError || !canAccessAdmin(roles ?? [])) {
        await supabase.auth.signOut();
        throw new Error('Este acesso é exclusivo da administradora cadastrada.');
      }
      await navigate({ to: '/admin' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível entrar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-box">
        <Heart className="text-primary size-9 mb-5" />
        <h1 className="text-2xl mb-2">Pedaços de amor gourmet</h1>
        <p className="text-muted-foreground text-sm mb-7">{forgot ? 'Recuperar senha' : 'Área da administradora'}</p>
        {sent ? (
          <p className="text-sm text-success">
            Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha. Confira também o spam.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <label className="field">
              E-mail
              <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            {!forgot && (
              <label className="field">
                Senha
                <span className="relative block">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pr-12"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </span>
              </label>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Aguarde...' : forgot ? 'Enviar link de recuperação' : 'Entrar no painel'}
            </Button>
          </form>
        )}
        <Button
          className="mt-3 px-0"
          variant="link"
          onClick={() => {
            setForgot(!forgot);
            setSent(false);
            setShowPassword(false);
          }}
        >
          {forgot ? 'Voltar ao login' : 'Esqueci minha senha'}
        </Button>
        <div className="mt-6">
          <Button asChild variant="ghost">
            <Link to="/"><ArrowLeft />Voltar ao site</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
