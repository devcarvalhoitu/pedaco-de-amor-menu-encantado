import {beforeAll,describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';

// Opt-in live regression checks: use only a newly created temporary test account.
const sessionPath=process.env['LOYALTY_TEST_SESSION_FILE'];
const base=process.env['SUPABASE_URL'];
const apiKey=process.env['SUPABASE_PUBLISHABLE_KEY'];
describe.skipIf(!sessionPath||!base||!apiKey)('pedidos com cliente autenticado',()=>{
 let token='';let uid='';let productId='';let firstKey='';
 async function request(path:string,method='GET',body?:unknown){
  const response=await fetch(`${base}/rest/v1/${path}`,{method,headers:{apikey:apiKey??'',Authorization:`Bearer ${token}`,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const data=await response.json();return {response,data};
 }
 async function order(key:string=crypto.randomUUID()){
  const result=await request('rpc/place_order','POST',{_request_key:key,_customer_name:'',_phone:'',_fulfillment:'entrega',_address:'',_notes:'Teste automatizado de fidelidade',_items:[{id:productId,quantity:1}]});
  expect(result.response.ok).toBe(true);return {key,...result.data as {number:number;total:number;discount:number;payment_status:string}};
 }
 async function customer(){const result=await request(`customers?user_id=eq.${uid}&select=stamps,reward_percent`);expect(result.response.ok).toBe(true);return result.data[0] as {stamps:number;reward_percent:number};}
 beforeAll(async()=>{
  if(!sessionPath)throw new Error('Sessão de teste indisponível');
  const saved=JSON.parse(readFileSync(sessionPath,'utf8'));
  if(!saved.session?.user?.email?.startsWith('agent-test+'))throw new Error('Use somente conta temporária de teste');
  token=saved.session.access_token;uid=saved.session.user.id;
  const inserted=await request('customers','POST',{user_id:uid,name:'Cliente Teste Fidelidade',phone:'11999999999',address:'Rua Teste, 10, Centro'});expect(inserted.response.ok).toBe(true);
  const products=await request('products?select=id&limit=1');productId=products.data[0]?.id;if(!productId)throw new Error('Nenhum produto disponível');
 });
 it('pedido pendente usa o cadastro e concede 1 selo, sem duplicar na repetição',async()=>{
  const first=await order();firstKey=first.key;await order(firstKey);expect(first.payment_status).toBe('Pendente');expect((await customer()).stamps).toBe(1);
  const result=await request(`orders?request_key=eq.${firstKey}&select=customer_name,address`);expect(result.data[0]?.customer_name).toBe('Cliente Teste Fidelidade');expect(result.data[0]?.address).toBe('Rua Teste, 10, Centro');
 });
 it('cliente não pode zerar os selos',async()=>{
  const result=await request(`customers?user_id=eq.${uid}`,'PATCH',{stamps:0});expect(result.response.ok).toBe(false);expect((await customer()).stamps).toBe(1);
 });
 it('cliente não pode confirmar seu pagamento',async()=>{
  const result=await request(`orders?request_key=eq.${firstKey}`,'PATCH',{payment_status:'Pago'});expect(result.data).toEqual([]);
  const check=await request(`orders?request_key=eq.${firstKey}&select=payment_status`);expect(check.data[0]?.payment_status).toBe('Pendente');
 });
 it('mantém o cartão completo em 20 selos sem reiniciar antes do desconto',async()=>{
  for(let i=0;i<20;i++)await order();expect((await customer()).stamps).toBe(20);expect((await customer()).reward_percent).toBe(0);
 },60000);
});