# Roadmap — Studio Gabriela Santos

## Concluído
- Site em PHP gerado de JSON, painel da dona, redesenho na direção B (Monograma) e SEO técnico. Detalhes em RELATORIO-MELHORIAS.md e no histórico do git.
- Alterações da dona (dezembro de 2026): cursos com 8 horas, curso novo "Método Gabriela Santos - Liposhape", seção "Protocolo individualizado" com fotos e vídeos editáveis pelo painel, dois depoimentos novos. Plano em .auditoria/planos/alteracoes-dona.md.
- Publicado no domínio em 12/12/2026, enviando os arquivos por cima dos antigos, sem apagar nada.
- Sitemap enviado ao Search Console (processado) e ao Bing; indexação da home solicitada no Google.

## Design antigo guardado
- Tag git `design-antigo`: site novo antes da direção B, já com o painel.
- `acervo/site-antigo-2026-12-12/`: cópia exata do site estático que estava no ar antes da publicação.

## Pendente
- Painel: senha criada e config enviada em 12/12/2026. Falta o Vinicius testar o login e conferir no diagnóstico do painel se precisa de `ip_cabecalho` por causa da CDN.
- "Resultados Completos.html" (página do site antigo) redireciona (301) para /resultados.html desde 12/12/2026; o arquivo continua no servidor.
- Endereço retirado do site em 12/12/2026 a pedido da dona (sem rua, mapa e botão do Maps; o Google recebe só cidade e estado). Para voltar, preencher os campos de endereço no painel e o mapa em dados/site.padrao.json.
