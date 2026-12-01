import {queryOptions} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import type {Order} from '@/lib/shop-types';

export const adminOrderQuery = queryOptions({
 queryKey:['admin-orders'],
 refetchInterval:5000,
 refetchIntervalInBackground:true,
 queryFn:async()=>{
  const {data,error}=await supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(100);
  if(error)throw new Error('Não foi possível carregar os pedidos.');
  return data;
 },
});

// The first successful read establishes a baseline, not a new-order alert.
export function newOrderArrivals(orders:readonly Order[],seen:ReadonlySet<string>|null){
 return seen===null?[]:orders.filter(order=>!seen.has(order.id)&&order.status==='Novo');
}