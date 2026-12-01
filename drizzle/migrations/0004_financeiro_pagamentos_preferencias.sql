CREATE TABLE public.admin_preferences(user_id uuid PRIMARY KEY,hidden_tips text[] NOT NULL DEFAULT '{}');
GRANT SELECT,INSERT,UPDATE ON public.admin_preferences TO authenticated; GRANT ALL ON public.admin_preferences TO service_role;
ALTER TABLE public.admin_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_admin_preferences ON public.admin_preferences FOR ALL TO authenticated USING(user_id=auth.uid() AND public.has_role(auth.uid(),'admin')) WITH CHECK(user_id=auth.uid() AND public.has_role(auth.uid(),'admin'));
CREATE TABLE public.business_operations(id integer PRIMARY KEY DEFAULT 1 CHECK(id=1),pix_key text NOT NULL DEFAULT '',pix_name text NOT NULL DEFAULT '',pix_city text NOT NULL DEFAULT '',pix_enabled boolean NOT NULL DEFAULT false,print_width integer NOT NULL DEFAULT 58 CHECK(print_width IN(58,80)),print_copies integer NOT NULL DEFAULT 1 CHECK(print_copies IN(1,2)),auto_print boolean NOT NULL DEFAULT false,print_method text NOT NULL DEFAULT 'browser' CHECK(print_method IN('browser','rawbt')),visits_reset_at timestamptz,visits_reset_by uuid);
GRANT SELECT,INSERT,UPDATE ON public.business_operations TO authenticated; GRANT ALL ON public.business_operations TO service_role;
ALTER TABLE public.business_operations ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_operations ON public.business_operations FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
INSERT INTO public.business_operations(id) VALUES(1);
CREATE TABLE public.bank_accounts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),nickname text NOT NULL,bank text NOT NULL DEFAULT '',account_type text NOT NULL DEFAULT 'Pix',details text NOT NULL DEFAULT '',initial_balance numeric(14,2) NOT NULL DEFAULT 0,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE ON public.bank_accounts TO authenticated; GRANT ALL ON public.bank_accounts TO service_role;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_accounts ON public.bank_accounts FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.finance_categories(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text NOT NULL UNIQUE);
GRANT SELECT,INSERT,UPDATE ON public.finance_categories TO authenticated; GRANT ALL ON public.finance_categories TO service_role;
ALTER TABLE public.finance_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_finance_categories ON public.finance_categories FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
INSERT INTO public.finance_categories(name) VALUES('Vendas'),('Ingredientes'),('Embalagens'),('Taxas'),('Entregas'),('Contas'),('Outras receitas');
CREATE TABLE public.finance_entries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),account_id uuid REFERENCES public.bank_accounts(id),category_id uuid REFERENCES public.finance_categories(id),direction text NOT NULL CHECK(direction IN('Entrada','Saída')),amount numeric(14,2) NOT NULL CHECK(amount>0),date date NOT NULL DEFAULT current_date,notes text NOT NULL DEFAULT '',order_id uuid REFERENCES public.orders(id),import_key text UNIQUE,voided boolean NOT NULL DEFAULT false,created_at timestamptz NOT NULL DEFAULT now(),created_by uuid DEFAULT auth.uid());
CREATE UNIQUE INDEX finance_order_once ON public.finance_entries(order_id) WHERE order_id IS NOT NULL;
GRANT SELECT,INSERT,UPDATE ON public.finance_entries TO authenticated; GRANT ALL ON public.finance_entries TO service_role;
ALTER TABLE public.finance_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_finance_read ON public.finance_entries FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY admin_finance_insert ON public.finance_entries FOR INSERT TO authenticated WITH CHECK(public.has_role(auth.uid(),'admin') AND order_id IS NULL);
CREATE POLICY admin_finance_update ON public.finance_entries FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin') AND order_id IS NULL) WITH CHECK(public.has_role(auth.uid(),'admin') AND order_id IS NULL);
CREATE TABLE public.payment_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL REFERENCES public.orders(id),old_status text NOT NULL,new_status text NOT NULL,admin_id uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.payment_events TO authenticated; GRANT ALL ON public.payment_events TO service_role;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_payment_events ON public.payment_events FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
ALTER TABLE public.orders ADD COLUMN payment_account_id uuid REFERENCES public.bank_accounts(id),ADD COLUMN payment_method text NOT NULL DEFAULT 'A combinar';
ALTER TABLE public.orders DROP CONSTRAINT orders_payment_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_payment_status_check CHECK(payment_status IN('Pendente','Pago','Cancelado'));
ALTER TABLE public.customers ADD COLUMN loyalty_active boolean NOT NULL DEFAULT true;
CREATE OR REPLACE FUNCTION public.guard_customer_loyalty() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF current_user IN('authenticated','anon') THEN
 IF TG_OP='INSERT' THEN IF NEW.stamps<>0 OR NEW.reward_percent<>0 OR NOT NEW.loyalty_active THEN RAISE EXCEPTION 'O cartão começa sem selos e sem desconto'; END IF;
 ELSE
 IF NEW.stamps IS DISTINCT FROM OLD.stamps THEN RAISE EXCEPTION 'Os selos são atualizados automaticamente pelos pedidos'; END IF;
 IF NEW.loyalty_active IS DISTINCT FROM OLD.loyalty_active AND NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Somente a administradora altera a participação'; END IF;
 IF NEW.reward_percent IS DISTINCT FROM OLD.reward_percent AND (NOT public.has_role(auth.uid(),'admin') OR NEW.stamps<20 OR NEW.reward_percent<0 OR NEW.reward_percent>100) THEN RAISE EXCEPTION 'Somente a administradora libera desconto para um cartão com 20 selos'; END IF;
 END IF;
END IF; RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.guard_order_payment_status() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Somente a administradora altera pagamentos'; END IF;
 IF current_setting('app.payment_change',true) IS DISTINCT FROM 'on' THEN RAISE EXCEPTION 'Utilize a confirmação ou o cancelamento auditado'; END IF;
END IF; RETURN NEW; END $$;
CREATE FUNCTION public.change_order_payment(_order_id uuid,_status text,_account_id uuid DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE o public.orders; category uuid; BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Acesso restrito'; END IF;
IF _status NOT IN('Pago','Cancelado') THEN RAISE EXCEPTION 'Status inválido'; END IF;
SELECT * INTO o FROM public.orders WHERE id=_order_id FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Pedido não encontrado'; END IF;
IF o.payment_status=_status THEN RETURN; END IF;
IF _status='Pago' AND (_account_id IS NULL OR NOT EXISTS(SELECT 1 FROM public.bank_accounts WHERE id=_account_id)) THEN RAISE EXCEPTION 'Escolha a conta que recebeu o pagamento'; END IF;
PERFORM set_config('app.payment_change','on',true);
UPDATE public.orders SET payment_status=_status,payment_account_id=CASE WHEN _status='Pago' THEN _account_id ELSE payment_account_id END WHERE id=o.id;
INSERT INTO public.payment_events(order_id,old_status,new_status,admin_id) VALUES(o.id,o.payment_status,_status,auth.uid());
SELECT id INTO category FROM public.finance_categories WHERE name='Vendas';
IF _status='Pago' AND o.total>0 THEN
 INSERT INTO public.finance_entries(account_id,category_id,direction,amount,date,notes,order_id,created_by) VALUES(_account_id,category,'Entrada',o.total,(now() AT TIME ZONE 'America/Sao_Paulo')::date,'Pedido #'||o.number,o.id,auth.uid()) ON CONFLICT(order_id) WHERE order_id IS NOT NULL DO UPDATE SET voided=false,account_id=EXCLUDED.account_id;
ELSE UPDATE public.finance_entries SET voided=true WHERE order_id=o.id; END IF;
PERFORM set_config('app.payment_change','off',true); END $$;
REVOKE ALL ON FUNCTION public.change_order_payment(uuid,text,uuid) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.change_order_payment(uuid,text,uuid) TO authenticated;
CREATE FUNCTION public.public_pix_config() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT jsonb_build_object('key',pix_key,'name',pix_name,'city',pix_city) FROM public.business_operations WHERE id=1 AND pix_enabled AND pix_key<>'' $$;
REVOKE ALL ON FUNCTION public.public_pix_config() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.public_pix_config() TO anon,authenticated;
CREATE TABLE public.payment_reports(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL REFERENCES public.orders(id),user_id uuid NOT NULL DEFAULT auth.uid(),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(order_id,user_id));
GRANT SELECT,INSERT ON public.payment_reports TO authenticated; GRANT ALL ON public.payment_reports TO service_role;
ALTER TABLE public.payment_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY report_own_payment ON public.payment_reports FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid() AND EXISTS(SELECT 1 FROM public.orders WHERE id=order_id AND customer_id=auth.uid() AND payment_status='Pendente'));
CREATE POLICY read_payment_report ON public.payment_reports FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.reset_visit_count() RETURNS timestamptz LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$ DECLARE at_time timestamptz:=now(); BEGIN IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Acesso restrito'; END IF; UPDATE public.business_operations SET visits_reset_at=at_time,visits_reset_by=auth.uid() WHERE id=1; RETURN at_time; END $$;
REVOKE ALL ON FUNCTION public.reset_visit_count() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.reset_visit_count() TO authenticated;
DO $$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('public.place_order(uuid,text,text,text,text,text,jsonb)'::regprocedure) INTO def;
def:=replace(def,'IF c.user_id IS NOT NULL AND c.stamps>=20','IF c.user_id IS NOT NULL AND c.loyalty_active AND c.stamps>=20');
def:=replace(def,'IF c.user_id IS NOT NULL THEN','IF c.user_id IS NOT NULL AND c.loyalty_active THEN'); EXECUTE def;
END $$;