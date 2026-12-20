import {isValid as cpfValid} from '@fnando/cpf';
import {isValid as cnpjValid} from '@fnando/cnpj';
export function validDocument(type:string,value:string){return type==='CPF'?cpfValid(value):type==='CNPJ'?cnpjValid(value):false;}
export function validOptionalDocument(type:string,value:string){return !value.trim()||validDocument(type,value);}
export function partnershipPrice(price:number,months:number,discount3:number,discount6:number){if(![1,3,6].includes(months))throw new Error('Período inválido.');return Math.round(price*months*(100-(months===3?discount3:months===6?discount6:0)))/100;}
export function publicPartnerEligible(p:{status:string;payment_status:string;deleted:boolean;starts_at:string|null;ends_at:string|null;publication_disabled?:boolean;requires_payment?:boolean;monthly_price?:number},now:number){return !p.deleted&&!p.publication_disabled&&['Aprovado','Ativo'].includes(p.status)&&Boolean(p.starts_at&&p.ends_at&&Date.parse(p.starts_at)<=now&&Date.parse(p.ends_at)>now);}
