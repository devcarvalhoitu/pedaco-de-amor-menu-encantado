CREATE OR REPLACE FUNCTION public.approve_partner(_partner_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$ DECLARE p public.partners; BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Acesso restrito'; END IF;
SELECT * INTO p FROM public.partners WHERE id=_partner_id AND NOT deleted FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Parceiro não encontrado'; END IF;
UPDATE public.partners SET status='Aprovado', publication_disabled=false,
starts_at=CASE WHEN p.starts_at IS NULL OR p.ends_at IS NULL OR p.ends_at<=now() OR p.starts_at>now() THEN now() ELSE p.starts_at END,
ends_at=CASE WHEN p.ends_at IS NULL OR p.ends_at<=now() OR p.starts_at>now() THEN now()+make_interval(months=>greatest(coalesce(p.months,1),1)) ELSE p.ends_at END WHERE id=p.id;
END $f$;
CREATE OR REPLACE FUNCTION public.public_partner_list() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(nullif(p.display_name,''),p.legal_name),'presentation',p.presentation,'logo',p.logo_url,'target',p.target_url,'instagram',p.instagram,'website',p.website,'phone',p.phone,'featured',coalesce(plan.name='Destaque',false),'starts_at',p.starts_at,'ends_at',p.ends_at) ORDER BY coalesce(plan.name='Destaque',false) DESC,p.created_at),'[]')
FROM public.partners p LEFT JOIN public.partnership_plans plan ON plan.id=p.plan_id JOIN public.settings s ON s.id=1
WHERE s.show_partners AND NOT p.deleted AND NOT p.publication_disabled AND p.status IN('Aprovado','Ativo') AND p.starts_at<=now() AND p.ends_at>now() $f$;