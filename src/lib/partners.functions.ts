import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
export type PublicPartner={id:string;name:string;presentation:string;logo:string;target:string;instagram:string;website:string;phone:string;featured:boolean};
export type ContractView={snapshot:string;amount:number;status:string;signature:string|null;accepted_at:string|null;reference:string};
export const getPublicPartners=createServerFn({method:'GET'}).handler(async()=>{const {publicClient,displayImage}=await import('./shop.server');const {data,error}=await publicClient().rpc('public_partner_list');if(error)throw new Error('Não foi possível carregar as parcerias.');const rows=data as unknown as PublicPartner[];return Promise.all(rows.map(async p=>({...p,logo:await displayImage(p.logo)})));});
export const getContract=createServerFn({method:'GET'}).inputValidator(z.object({token:z.string().uuid()})).handler(async({data})=>{const {publicClient}=await import('./shop.server');const {data:contract,error}=await publicClient().rpc('get_partner_contract',{_token:data.token});if(error)throw new Error('Este link de contrato é inválido.');return contract as unknown as ContractView;});
