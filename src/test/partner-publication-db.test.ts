import {beforeAll,describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
const sessionPath=process.env['PARTNER_TEST_SESSION_FILE'];
const base=process.env['SUPABASE_URL'];
const apiKey=process.env['SUPABASE_PUBLISHABLE_KEY'];
// Opt-in: only the temporary fixture created for the browser check, never real partners.
describe.skipIf(!sessionPath||!base||!apiKey)('regras reais de publicação de parceiros',()=>{
 let token='';let id='';
 async function request(path:string,method='GET',body?:unknown,anonymous=false){return fetch(`${base}/rest/v1/${path}`,{method,headers:{apikey:apiKey??'',...(anonymous?{}:{Authorization:`Bearer ${token}`}), 'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});}
 beforeAll(async()=>{if(!sessionPath)throw new Error('Sessão de teste indisponível');const saved=JSON.parse(readFileSync(sessionPath,'utf8')) as {session:{access_token:string;user:{email:string}}};if(!saved.session.user.email.startsWith('agent-test+'))throw new Error('Use somente conta temporária');token=saved.session.access_token;const response=await request('partners?email=eq.partner-test@example.com&legal_name=eq.Teste%20parceiro%20destaque%20confer%C3%AAncia&select=id');const rows=await response.json() as {id:string}[];const row=rows[0];if(!row)throw new Error('Parceiro temporário indisponível');id=row.id;});
 it('recusar parceiro pago retira da Home e preserva pagamento',async()=>{expect((await request('rpc/approve_partner','POST',{_partner_id:id})).ok).toBe(true);expect((await request(`partners?id=eq.${id}`,'PATCH',{status:'Recusado'})).ok).toBe(true);const current=await (await request(`partners?id=eq.${id}&select=status,payment_status`)).json() as {status:string;payment_status:string}[];expect(current[0]?.status).toBe('Recusado');expect(current[0]?.payment_status).toBe('Pago');const rows=await (await request('rpc/public_partner_list','POST',{},true)).json() as {id:string}[];expect(rows.some(p=>p.id===id)).toBe(false);});
 it('edição direta não pode alterar prazo contratado',async()=>{const result=await request(`partners?id=eq.${id}`,'PATCH',{ends_at:'2030-01-01T00:00:00Z'});expect(result.ok).toBe(false);});
 it('edição direta não pode ativar parceiro recusado',async()=>{const result=await request(`partners?id=eq.${id}`,'PATCH',{status:'Ativo'});expect(result.ok).toBe(false);});
});