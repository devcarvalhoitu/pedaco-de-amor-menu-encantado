# Confeitaria — escopo atual
- [x] Recursos locais disponíveis; conexão Mercado Pago recusada no cartão, Firebase web push incompleto; nenhuma cobrança real ou publicação feita.
- [x] Banners e promoções com datas, prévia, ordem e preferência individual por campanha.
- [x] Tutorial retomável por administradora e JARVIS em modo de ajuda guiada contextual (sem chamadas pagas de IA).
- [x] Preparação de Open Finance Pluggy e Pix dinâmico — sem contratação, cobrança ou simulação; depende de configuração e autorização.
- [x] Ajuda individual, senha com mostrar/ocultar e validação mínima de cadastro.
- [x] Financeiro, contas, CSV, Pix estático e confirmação/cancelamento manual auditados.
- [x] Comprovantes 58/80 mm, envio ao RawBT e manifest de instalação; hardware não testado.
- [x] Clientes, exclusão da fidelidade e reinício da contagem de visitas sem apagar histórico; telas ainda não verificadas ponta a ponta.
- [x] Parcerias, contratos, aceite, ativação e renovação verificados com dados temporários; publicação, edição, recusa, desativação e vencimento sincronizados com a Home.
- [ ] Notificações com painel fechado — depende de conexão Firebase Cloud Messaging com web push.
- [ ] Migração real para Firebase — adiada pela usuária (pular esta etapa).
- [ ] Cloudinary, Instagram oficial e e-mail de contratos — dependem das conexões externas ainda não disponíveis.
- [x] Testados: banner público mobile, tutorial, ajuda contextual, conta financeira e pagamento/cancelamento auditado; 27 testes automatizados passaram.
- [x] Ampliar a logo até a altura da faixa branca e verificar em celular e computador.
- [x] Adicionar e testar avisos de novos pedidos em todas as abas do painel aberto; som e notificações do aparelho dependem da autorização do navegador e não funcionam com o painel fechado.
- [x] Atualizar selos por pedido, resgate automático e pagamento visível ao cliente; verificar o fluxo completo.
- [x] Atualizar nome para Pedaços de amor gourmet, preservando o visual.
- [x] Incluir bolinha rosa, login, recuperação de senha e acesso restrito.
- [x] Incluir somente dashboard, envio de logo e edição das imagens do carrossel.
- [x] Verificar upload, exibição pública, acesso negado e tela de celular.
- [x] Criar a administradora (pedacodeamorgourmet@gmail.com) com papel admin.
- [x] Aplicar a logo enviada no cabeçalho, rodapé e ícone do site.
- [x] Exibir o CNPJ 31.751.179/0001-42 no rodapé.
- [x] Gráficos de movimento (visitas/pedidos por dia) e doces mais vendidos no painel.
- [ ] Número de WhatsApp da empresa — aguarda o número (veio incompleto no pedido).
- [x] Controle manual de contas e entradas/saídas incluído.

## Bloqueios externos e validação restante
- [ ] Open Finance real — falta conta Pluggy, credenciais via conexão segura e aprovação das condições/custos.
- [ ] Pix automático — falta conectar Mercado Pago/EFI; cobrança e webhook real não implementados nem ativos.
- [ ] JARVIS com IA — consumo explicitamente recusado; ajuda guiada contextual funciona sem IA paga.
- [ ] Ajuste da confirmação de e-mail, comprovantes anexados, contratos por e-mail, fotos no cadastro de produtos e padronização completa de exclusões — não concluídos nesta entrega.
- [ ] Web Bluetooth — falta identificar serviço compatível da Knup e teste no aparelho.

## Ajustes de parceiros e JARVIS
- [x] Publicação automática por aprovação, pagamento e validade; links e carrossel, sem cadastros duplicados.
- [x] Retirar somente a interface de migração do painel.
- [x] Conversa contextual e acolhedora do JARVIS sem IA paga (consumo recusado pela usuária).
- [x] Testar parceiros e conversa no painel e na Home em computador e celular.

- [x] Conferência: 42 testes locais e 3 testes de regras reais passaram; fluxo administrativo e Home verificados com conta temporária, incluindo renovação e vencimento com a página aberta.

## Migração solicitada para Firebase
- [x] Projeto Firebase de destino informado pela usuária: `pedacos-de-amor-gourmet` (ainda não validado por acesso).
- [ ] Conectar acesso a autenticação, dados e arquivos; acesso Google Cloud recusado anteriormente e nenhuma conexão Google Cloud disponível; conexões atuais são apenas de mensagens.
- [ ] Obter exportação protegida do banco e cópia dos arquivos antes de qualquer transferência.
- [ ] Adaptar login, permissões e operações de pedidos, fidelidade, pagamentos e parcerias; testar em destino isolado.
- [ ] Transferir e comparar registros e arquivos; manter sistema atual até validação completa.
- [x] RawBT: botão "Conectar ao dispositivo" antes de imprimir.
- [x] Aprovar parceiro publica na hora na Home.
- [x] Trocar janelas de confirmação do navegador por aviso do site.
- [x] Ocultar selo Edit with Lovable.
