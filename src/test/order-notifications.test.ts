import {describe,it,expect} from 'vitest';
import {newOrderArrivals} from '@/lib/admin-order-query';
import type {Order} from '@/lib/shop-types';

function order(id:string,status='Novo'):Order{return {id,status,number:1,request_key:id,customer_name:'Cliente',phone:'11999999999',fulfillment:'retirada',address:'',notes:'',items:[],total:10,discount:0,payment_status:'Pendente',created_at:'2026-12-01T00:00:00Z',customer_id:null,email:'',payment_account_id:null,payment_method:'A combinar'};}
describe('avisos de novos pedidos',()=>{
 it('não anuncia os pedidos existentes no primeiro carregamento',()=>expect(newOrderArrivals([order('antigo')],null)).toEqual([]));
 it('anuncia apenas um pedido novo que ainda não foi visto',()=>expect(newOrderArrivals([order('novo'),order('antigo')],new Set(['antigo'])).map(row=>row.id)).toEqual(['novo']));
 it('não anuncia o mesmo pedido novamente',()=>expect(newOrderArrivals([order('novo')],new Set(['novo']))).toEqual([]));
 it('não anuncia como novo um pedido que já está em preparo',()=>expect(newOrderArrivals([order('preparo','Em preparo')],new Set())).toEqual([]));
});