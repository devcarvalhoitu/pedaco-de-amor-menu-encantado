import {useEffect,useRef,useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Bell,BellRing,Check,X,ShoppingBag} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {adminOrderQuery,newOrderArrivals} from '@/lib/admin-order-query';
import {money,type Order,type OrderItem} from '@/lib/shop-types';
import {supabase} from '@/integrations/supabase/client';
import {toast} from 'sonner';
import {operationsQuery} from '@/lib/admin-business-query';
import {printOrder} from '@/lib/receipt';

export function useAdminOrders(){return useQuery(adminOrderQuery);}

export function OrderNotifications({onViewOrders}:{onViewOrders:()=>void}){
 const operations=useQuery(operationsQuery);const orders=useAdminOrders();const qc=useQueryClient();
 const seen=useRef<Set<string>|null>(null);const audio=useRef<AudioContext|null>(null);
 const enabledRef=useRef(false);const desktop=useRef<Notification[]>([]);
 const [enabled,setEnabled]=useState(false);const [alerts,setAlerts]=useState<Order[]>([]);
 const [saving,setSaving]=useState<string|null>(null);
 function chime(){
  const context=audio.current;if(!context||context.state!=='running')return;
  const oscillator=context.createOscillator();const gain=context.createGain();
  oscillator.connect(gain);gain.connect(context.destination);
  oscillator.frequency.setValueAtTime(880,context.currentTime);
  oscillator.frequency.setValueAtTime(660,context.currentTime+0.15);
  gain.gain.setValueAtTime(0.12,context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001,context.currentTime+0.5);
  oscillator.start();oscillator.stop(context.currentTime+0.5);
 }
 async function enable(){
  try{audio.current??=new AudioContext();await audio.current.resume();chime();}catch{toast.info('O som não está disponível neste navegador. Os avisos continuam aparecendo no painel.');}
  enabledRef.current=true;setEnabled(true);
  if(window.top!==window.self){toast.info('Abra o site em uma nova aba para autorizar notificações do aparelho. O som e os avisos no painel continuam disponíveis.');return;}
  if('Notification' in window){
   try{const permission=await Notification.requestPermission();if(permission!=='granted')toast.info('Avisos ativados no painel. As notificações do aparelho não foram autorizadas.');}catch{toast.info('Avisos ativados no painel. Este navegador não permite notificações do aparelho.');}
  }else toast.info('Avisos ativados no painel. Este navegador não permite notificações do aparelho.');
 }
 useEffect(()=>{
  const rows=orders.data;if(!rows)return;
  const arrivals=newOrderArrivals(rows,seen.current);
  seen.current??=new Set();for(const order of rows)seen.current.add(order.id);
  setAlerts(current=>[...arrivals,...current].filter(order=>rows.some(row=>row.id===order.id&&row.status==='Novo')));
  if(!arrivals.length)return;
  if(operations.data?.auto_print){for(const order of arrivals)void print(order);}
  void qc.invalidateQueries({queryKey:['admin-stats']});
  if(enabledRef.current){
   chime();
   if('Notification' in window&&Notification.permission==='granted'){
    for(const order of arrivals){try{
     const notification=new Notification(`Novo pedido! #${order.number}`,{body:`${order.customer_name} · ${money(order.total)}`,tag:order.id});
     notification.onclick=()=>{window.focus();onViewOrders();notification.close();};desktop.current.push(notification);
    }catch{/* Visible panel alerts remain available on unsupported devices. */}}
   }
  }
 },[orders.data,qc,onViewOrders]);
 useEffect(()=>()=>{void audio.current?.close();desktop.current.forEach(notification=>notification.close());},[]);
 async function print(order:Order){if(!operations.data)return;const {data,error}=await supabase.from('settings').select('*').eq('id',1).single();if(error||!data){toast.error('Não foi possível carregar o comprovante.');return;}printOrder(order,data,operations.data);}
 async function accept(order:Order){
  setSaving(order.id);
  try{
   const {data,error}=await supabase.from('orders').update({status:'Em preparo'}).eq('id',order.id).eq('status','Novo').select('id');
   if(error||!data?.length)throw new Error('Não foi possível aceitar. Atualize os pedidos e tente novamente.');
   setAlerts(current=>current.filter(row=>row.id!==order.id));toast.success(`Pedido #${order.number} aceito!`);
   await Promise.all([qc.invalidateQueries({queryKey:['admin-orders']}),qc.invalidateQueries({queryKey:['admin-stats']}),qc.invalidateQueries({queryKey:['customer-orders']})]);
  }catch(error){toast.error(error instanceof Error?error.message:'Não foi possível aceitar o pedido.');}finally{setSaving(null);}
 }
 return <div className="mb-6">
  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
   <Button variant="outline" onClick={onViewOrders}><ShoppingBag/>{orders.data?.filter(order=>order.status==='Novo').length??0} pedidos novos</Button>
   <Button variant={enabled?'secondary':'outline'} onClick={()=>void enable()} disabled={enabled}><Bell/>{enabled?'Som e avisos ativados':'Ativar som e notificações'}</Button>
  </div>
  {orders.isError&&<p role="status" className="text-sm text-destructive">Não foi possível verificar novos pedidos. <Button variant="link" onClick={()=>void orders.refetch()}>Tentar novamente</Button></p>}
  <div aria-live="polite" aria-atomic="false" className="space-y-3">{alerts.map(order=><section key={order.id} className="border-2 border-primary rounded-lg bg-secondary p-4">
   <div className="flex items-start justify-between gap-3"><h2 className="font-semibold text-primary flex items-center gap-2"><BellRing/>Novo pedido! #{order.number}</h2><Button variant="ghost" size="icon" aria-label={`Fechar aviso do pedido ${order.number}`} onClick={()=>setAlerts(current=>current.filter(row=>row.id!==order.id))}><X/></Button></div>
   <p className="text-sm font-medium break-words">{order.customer_name} · {order.phone}</p>
   <ul className="text-sm my-3 space-y-1">{(Array.isArray(order.items)?order.items as OrderItem[]:[]).map((item,index)=><li key={index}>{item.quantity}× {item.name} — {money(item.price*item.quantity)}</li>)}</ul>
   <p className="font-semibold mb-3">Total: {money(order.total)}</p>
   <div className="flex flex-wrap gap-2"><Button disabled={saving!==null} onClick={()=>void accept(order)}><Check/>{saving===order.id?'Aceitando...':'Aceitar'}</Button><Button variant="outline" onClick={()=>void print(order)}>Imprimir pedido</Button><Button variant="outline" onClick={onViewOrders}><ShoppingBag/>Ver pedido</Button></div>
  </section>)}</div>
 </div>;
}