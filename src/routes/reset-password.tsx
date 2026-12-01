import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState,type FormEvent} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {shopHead} from '@/lib/shop-query';
import {Button} from '@/components/ui/button';
import {toast} from 'sonner';
import {PasswordInput} from '@/components/admin-common';
export const Route=createFileRoute('/reset-password')({head:()=>shopHead('Nova senha','Recuperação segura do acesso da administradora.'),component:Reset});
function Reset(){const [valid,setValid]=useState(false);const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [busy,setBusy]=useState(false);const [done,setDone]=useState(false);useEffect(()=>{const hash=new URLSearchParams(window.location.hash.slice(1));const recovery=hash.get('type')==='recovery';if(recovery){supabase.auth.getUser().then(({data,error})=>setValid(!error&&Boolean(data.user)));}},[]);
async function submit(e:FormEvent){e.preventDefault();if(password!==confirm){toast.error('As senhas precisam ser iguais.');return;}setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error){toast.error('Não foi possível atualizar a senha. Solicite um novo link.');return;}setDone(true);toast.success('Senha atualizada!');}
return <main className="auth-page"><section className="auth-box"><h1 className="text-2xl mb-5">Criar nova senha</h1>{done?<p className="text-success mb-5">Sua senha foi atualizada.</p>:valid?<form onSubmit={submit} className="space-y-5"><PasswordInput label="Nova senha" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/><PasswordInput label="Confirmar senha" required minLength={8} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)}/><Button disabled={busy} type="submit">{busy?'Salvando...':'Salvar nova senha'}</Button></form>:<p className="text-sm text-muted-foreground mb-5">Abra esta página pelo link de recuperação enviado ao seu e-mail. Se o link expirou, solicite outro.</p>}<Button asChild variant="link"><Link to="/auth">Voltar ao acesso</Link></Button></section></main>;}
