import {cleanup,render,screen} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {PartnerSection} from '@/components/partner-section';
import type {PublicPartner} from '@/lib/partners.functions';

vi.mock('@/lib/partners.functions',()=>({getPublicPartners:vi.fn(async()=>[])}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{channel:()=>({on(){return this;},subscribe(){return this;}}),removeChannel:vi.fn(),rpc:vi.fn()}}));
afterEach(cleanup);
const partner:PublicPartner={id:'test',name:'Parceiro de teste',presentation:'Doces e presentes para momentos especiais.',logo:'',target:'https://example.com/divulgacao',instagram:'https://instagram.com/parceiro',website:'https://example.com/',phone:'(11) 99999-1234',featured:false,starts_at:'2020-01-01T00:00:00Z',ends_at:'2099-01-01T00:00:00Z'};
function show(p:PublicPartner){const client=new QueryClient({defaultOptions:{queries:{staleTime:Infinity,retry:false}}});client.setQueryData(['public-partners'],[p]);render(<QueryClientProvider client={client}><PartnerSection/></QueryClientProvider>);return client;}
describe('Contatos públicos dos parceiros',()=>{
  it('mostra descrição, telefone e site com destinos clicáveis',()=>{
    const client=show(partner);
    expect(screen.getByText(partner.presentation)).toBeVisible();
    expect(screen.getByRole('link',{name:'WhatsApp de Parceiro de teste'})).toHaveAttribute('href',expect.stringContaining('https://wa.me/5511999991234'));
    expect(screen.getByText('WhatsApp: (11) 99999-1234')).toBeVisible();
    expect(screen.getByRole('link',{name:'Site de Parceiro de teste'})).toHaveAttribute('href',partner.website);
    expect(screen.getByRole('link',{name:'Instagram de Parceiro de teste'})).toHaveAttribute('href',partner.instagram);
    expect(screen.getByRole('link',{name:'Acessar divulgação de Parceiro de teste'})).toHaveAttribute('href',partner.target);
    for(const link of screen.getAllByRole('link'))expect(link).toHaveAttribute('target','_blank');
    client.clear();
  });
  it('não cria contatos ausentes ou links inseguros',()=>{
    const client=show({...partner,phone:'',website:'javascript:alert(1)',instagram:'',target:''});
    expect(screen.queryByRole('link',{name:'Site de Parceiro de teste'})).not.toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'WhatsApp de Parceiro de teste'})).not.toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'Instagram de Parceiro de teste'})).not.toBeInTheDocument();
    expect(screen.queryByRole('link',{name:'Acessar divulgação de Parceiro de teste'})).not.toBeInTheDocument();
    client.clear();
  });
});