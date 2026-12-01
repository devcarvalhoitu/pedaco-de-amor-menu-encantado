import {describe,it,expect} from 'vitest';
import {promotionActive,popupEligible} from '@/lib/promotion-rules';
describe('promoções',()=>{
 it('exibe somente campanha ativa dentro do período',()=>{const p={active:true,starts_at:'2026-12-01T00:00:00Z',ends_at:'2026-12-02T00:00:00Z'};expect(promotionActive(p,Date.parse(p.starts_at))).toBe(true);expect(promotionActive(p,Date.parse(p.ends_at))).toBe(false);expect(promotionActive({...p,active:false},Date.parse(p.starts_at))).toBe(false);});
 it('ocultar uma campanha não bloqueia uma campanha nova',()=>{expect(popupEligible('antiga',['antiga'],[])).toBe(false);expect(popupEligible('nova',['antiga'],[])).toBe(true);});
 it('não repete a mesma campanha na navegação da sessão',()=>expect(popupEligible('campanha',[],['campanha'])).toBe(false));
});
