import {describe,it,expect} from 'vitest';
import {jarvisReply} from '@/lib/jarvis-help';
describe('contexto da ajuda JARVIS sem IA',()=>{
 it('mantém o assunto de parceiros em e agora',()=>{const first=jarvisReply('Como cadastro um parceiro?',{topic:'resumo',step:0},'resumo');const next=jarvisReply('e agora?',first.context,'resumo');expect(next.context).toEqual({topic:'parcerias',step:1});});
 it('simplifica sem perder a etapa quando não entendeu',()=>{const context={topic:'parcerias',step:1};expect(jarvisReply('não entendi',context,'financeiro').context).toEqual(context);});
 it('ensina a página aberta sem usar o assunto anterior',()=>{expect(jarvisReply('Me ensine a usar esta página',{topic:'parcerias',step:2},'promocoes').context).toEqual({topic:'promocoes',step:0});});
 it('continua a conversa na próxima etapa',()=>{expect(jarvisReply('Continuar nossa conversa',{topic:'promocoes',step:0},'config').context).toEqual({topic:'promocoes',step:1});});
 it('não avança além da última etapa',()=>{expect(jarvisReply('e agora?',{topic:'promocoes',step:2},'resumo').context.step).toBe(2);});
});