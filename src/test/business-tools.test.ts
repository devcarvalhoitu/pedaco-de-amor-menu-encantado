import {describe,it,expect} from 'vitest';
import {financeTotals,accountBalance,crc16,pixCode,passwordError,parseFinanceCsv,emailSuggestion} from '@/lib/business-tools';
import type {FinanceEntry} from '@/lib/business-tools';
const entry=(id:string,amount:number,direction='Entrada',voided=false):FinanceEntry=>({id,amount,direction,voided,account_id:'conta',category_id:null,order_id:null,partner_contract_id:null,import_key:null,date:'2026-12-01',notes:'',created_at:'2026-12-01T00:00:00Z',created_by:null,provider:null,provider_transaction_id:null});
describe('financeiro e regras do negócio',()=>{
 it('exclui pagamentos cancelados de entradas e ganho',()=>expect(financeTotals([entry('a',100),entry('b',20,'Saída'),entry('c',90,'Entrada',true)])).toEqual({income:100,expenses:20,profit:80}));
 it('inclui o saldo inicial de cada conta',()=>expect(accountBalance(50,[entry('a',100),entry('b',20,'Saída')],'conta')).toBe(130));
 it('valida a soma de verificação Pix conforme CRC16 CCITT',()=>expect(crc16('123456789')).toBe('29B1'));
 it('gera Pix com valor real e referência do pedido',()=>{const code=pixCode({key:'teste@example.com',name:'Confeitaria',city:'Sorocaba'},49,'PEDIDO25');expect(code).toContain('540549.00');expect(code).toContain('PEDIDO25');expect(code.slice(-4)).toBe(crc16(code.slice(0,-4)));});
 it('exige senha com pelo menos 8 caracteres',()=>{expect(passwordError('1234567','1234567')).not.toBeNull();expect(passwordError('12345678','12345678')).toBeNull();});
 it('exige confirmação de senha igual',()=>expect(passwordError('12345678','abcdefgh')).not.toBeNull());
 it('importa valores positivos e rejeita entradas inválidas',()=>{expect(parseFinanceCsv('data,tipo,valor,observacao\n2026-12-01,Saída,20,Ingredientes')[0]?.amount).toBe(20);expect(()=>parseFinanceCsv('data,tipo,valor\n2026-12-01,Entrada,-10')).toThrow();});
 it('sugere correção do domínio sem trocar o e-mail silenciosamente',()=>expect(emailSuggestion('teste@gmial.com')).toBe('teste@gmail.com'));
});
