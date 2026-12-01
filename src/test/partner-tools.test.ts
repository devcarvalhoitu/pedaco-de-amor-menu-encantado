import {describe,it,expect} from 'vitest';
import {partnershipPrice,validDocument,publicPartnerEligible} from '@/lib/partner-tools';
describe('parcerias',()=>{
 it('calcula plano básico de 49 reais por mês',()=>expect(partnershipPrice(49,1,0,0)).toBe(49));
 it('calcula plano destaque de 99 reais por mês',()=>expect(partnershipPrice(99,1,0,0)).toBe(99));
 it('aceita apenas períodos de 1, 3 ou 6 meses',()=>{expect(partnershipPrice(49,3,10,0)).toBe(132.3);expect(partnershipPrice(49,6,0,20)).toBe(235.2);expect(()=>partnershipPrice(49,2,0,0)).toThrow();});
 it('não divulga parceria vencida nem não paga',()=>{const p={status:'Ativo',payment_status:'Pago',deleted:false,starts_at:'2026-11-01T00:00:00Z',ends_at:'2026-12-01T00:00:00Z'};expect(publicPartnerEligible(p,Date.parse('2026-12-01T00:00:00Z'))).toBe(false);expect(publicPartnerEligible({...p,ends_at:'2027-01-01T00:00:00Z',payment_status:'Pendente'},Date.parse('2026-12-01T00:00:00Z'))).toBe(false);});
 it('rejeita documentos inválidos',()=>{expect(validDocument('CPF','11111111111')).toBe(false);expect(validDocument('CNPJ','00000000000000')).toBe(false);});
});
