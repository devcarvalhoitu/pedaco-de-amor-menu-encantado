ALTER TABLE public.partnership_plans ADD COLUMN requires_payment boolean NOT NULL DEFAULT true;
ALTER TABLE public.partners ADD COLUMN publication_disabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.partner_contracts ADD COLUMN activated_at timestamptz;
UPDATE public.partner_contracts c SET activated_at=f.created_at FROM public.finance_entries f WHERE f.partner_contract_id=c.id;
CREATE TABLE public.partner_public_updates (id integer PRIMARY KEY CHECK(id=1), changed_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.partner_public_updates TO anon, authenticated;
GRANT ALL ON public.partner_public_updates TO service_role;
ALTER TABLE public.partner_public_updates ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_partner_updates_read ON public.partner_public_updates FOR SELECT TO anon, authenticated USING(id=1);
INSERT INTO public.partner_public_updates(id) VALUES(1);
ALTER PUBLICATION supabase_realtime ADD TABLE public.partner_public_updates;
CREATE FUNCTION public.notify_partner_public_updates() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN UPDATE public.partner_public_updates SET changed_at=clock_timestamp() WHERE id=1; RETURN NULL; END $$;
REVOKE ALL ON FUNCTION public.notify_partner_public_updates() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER partners_public_update AFTER INSERT OR UPDATE OR DELETE ON public.partners FOR EACH STATEMENT EXECUTE FUNCTION public.notify_partner_public_updates();
CREATE TRIGGER plans_public_update AFTER UPDATE ON public.partnership_plans FOR EACH STATEMENT EXECUTE FUNCTION public.notify_partner_public_updates();
CREATE TRIGGER settings_partner_public_update AFTER UPDATE ON public.settings FOR EACH STATEMENT EXECUTE FUNCTION public.notify_partner_public_updates();
CREATE FUNCTION public.approve_partner(_partner_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE p public.partners; plan public.partnership_plans; BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Acesso restrito'; END IF;
SELECT * INTO p FROM public.partners WHERE id=_partner_id AND NOT deleted FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Parceiro não encontrado'; END IF;
SELECT * INTO plan FROM public.partnership_plans WHERE id=p.plan_id; IF NOT FOUND THEN RAISE EXCEPTION 'Escolha um plano antes de aprovar'; END IF;
UPDATE public.partners SET status='Aprovado', publication_disabled=false,
starts_at=CASE WHEN (NOT plan.requires_payment OR plan.monthly_price=0) AND (p.ends_at IS NULL OR p.ends_at<=now()) THEN now() ELSE p.starts_at END,
ends_at=CASE WHEN (NOT plan.requires_payment OR plan.monthly_price=0) AND (p.ends_at IS NULL OR p.ends_at<=now()) THEN now()+make_interval(months=>p.months) ELSE p.ends_at END WHERE id=p.id;
END $$;
REVOKE ALL ON FUNCTION public.approve_partner(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_partner(uuid) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.public_partner_list() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(nullif(p.display_name,''),p.legal_name),'presentation',p.presentation,'logo',p.logo_url,'target',p.target_url,'instagram',p.instagram,'website',p.website,'phone',p.phone,'featured',plan.name='Destaque','starts_at',p.starts_at,'ends_at',p.ends_at) ORDER BY (plan.name='Destaque') DESC,p.created_at),'[]')
FROM public.partners p JOIN public.partnership_plans plan ON plan.id=p.plan_id JOIN public.settings s ON s.id=1
WHERE s.show_partners AND NOT p.deleted AND NOT p.publication_disabled AND p.status IN('Aprovado','Ativo') AND (NOT plan.requires_payment OR plan.monthly_price=0 OR p.payment_status='Pago') AND p.starts_at<=now() AND p.ends_at>now() $$;
CREATE OR REPLACE FUNCTION public.activate_partner(_contract_id uuid,_account_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE c public.partner_contracts; p public.partners; plan public.partnership_plans; start_time timestamptz; BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Acesso restrito'; END IF;
SELECT * INTO c FROM public.partner_contracts WHERE id=_contract_id AND accepted_at IS NOT NULL FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'O contrato precisa estar aceito'; END IF;
SELECT * INTO p FROM public.partners WHERE id=c.partner_id AND NOT deleted FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Parceiro não encontrado'; END IF;
IF p.status NOT IN('Aprovado','Ativo','Expirado') THEN RAISE EXCEPTION 'Aprove o parceiro antes de ativar'; END IF;
IF c.activated_at IS NOT NULL THEN RETURN; END IF;
SELECT * INTO plan FROM public.partnership_plans WHERE id=p.plan_id;
IF c.amount>0 AND plan.requires_payment AND NOT EXISTS(SELECT 1 FROM public.bank_accounts WHERE id=_account_id) THEN RAISE EXCEPTION 'Escolha a conta que recebeu'; END IF;
start_time:=greatest(now(),coalesce(p.ends_at,now()));
UPDATE public.partners SET status='Ativo',payment_status=CASE WHEN plan.requires_payment AND c.amount>0 THEN 'Pago' ELSE p.payment_status END,starts_at=CASE WHEN p.starts_at<=now() AND p.ends_at>now() THEN p.starts_at ELSE start_time END,ends_at=start_time+make_interval(months=>c.months) WHERE id=p.id;
IF c.amount>0 AND plan.requires_payment THEN INSERT INTO public.finance_entries(account_id,direction,amount,date,notes,partner_contract_id) VALUES(_account_id,'Entrada',c.amount,(now() AT TIME ZONE 'America/Sao_Paulo')::date,'Parceria: '||p.display_name,c.id); END IF;
UPDATE public.partner_contracts SET activated_at=now() WHERE id=c.id;
END $$;