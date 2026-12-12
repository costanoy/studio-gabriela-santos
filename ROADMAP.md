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
- Senha do painel: o Vinicius roda `php ferramentas/criar-senha.php` e envia o `painel-config.php` para FORA do public_html, junto com a pasta `painel-dados/`. Até lá o painel mostra "ainda não configurado" e o site funciona normalmente.
- Arquivo antigo "Resultados Completos.html" (16 MB) ainda está no servidor: redirecionar para /resultados.html ou apagar.
- Endereço, CEP e preço: mudança futura combinada com a dona.
