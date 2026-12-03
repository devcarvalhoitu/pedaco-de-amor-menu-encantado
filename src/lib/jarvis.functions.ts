import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
export const getJarvisSummary=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:allowed,error:roleError}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(roleError||!allowed)throw new Error('Acesso restrito.');
 const now=new Date();const day=now.toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
 const [orders,pending]=await Promise.all([context.supabase.from('orders').select('total,payment_status,created_at').gte('created_at',new Date(now.getTime()-36*3600000).toISOString()),context.supabase.from('orders').select('id',{count:'exact',head:true}).eq('payment_status','Pendente')]);
 if(orders.error||pending.error)throw new Error('Não foi possível conferir os valores agora.');
 const paid=orders.data.filter(o=>o.payment_status==='Pago'&&new Date(o.created_at).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})===day);
 return {day:now.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}),paidSales:Math.round(paid.reduce((sum,o)=>sum+Number(o.total),0)*100)/100,paidOrders:paid.length,pendingOrders:pending.count??0};
});