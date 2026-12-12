# Plano: alterações pedidas pela dona (dezembro de 2026)

Planejado em 2026-12-12. Branch: `melhorias-claude`. Nada é publicado nem vai para `main` sem o Vinicius aprovar.

Este plano tem 4 lotes que rodam em paralelo (executor Sonnet, um por lote) e um fechamento feito pela sessão principal. Dois lotes nunca editam o mesmo arquivo. Onde um lote depende de outro, vale o **contrato da seção 3**: siga o contrato ao pé da letra, mesmo que o outro lote ainda não tenha terminado.

Regras que valem para todos os lotes:

- Leia antes: `CLAUDE.md`, `GUIA-VISUAL.md` (vale a seção 11, direção B) e `.auditoria/orcamento.md`.
- Não reconverter fotos, vídeos nem pôsteres. Eles já estão prontos.
- Não mudar as palavras da dona. Os textos dela estão escritos neste plano, entre aspas, e devem ser copiados exatamente (com os emojis).
- Nenhuma dependência nova. Só PHP nativo e JS puro.
- Cada lote faz commit e push só dos arquivos da sua lista.
- Se algo deste plano não bater com o código, pare e avise o coordenador. Não improvise.

---

## 1. O que foi conferido no código (muda o jeito de fazer)

1. **`servico` do depoimento já é opcional.** Em `nucleo/conteudo.php` a validação chama `$texto(..., 'O serviço do depoimento', false)`. O painel já diz "Pode ficar em branco". Falta só o site: `index.php` imprime `<span>` vazio. Solução mínima: imprimir o `<span>` só quando houver texto (Lote B). Não precisa mexer na validação.
2. **Os dois depoimentos cabem no limite de 400 letras** (`LIMITE_DEPOIMENTO`). O primeiro tem cerca de 357 e o segundo cerca de 189, contando as aspas e os emojis como o servidor conta (`mb_strlen`). O Lote A confere o número exato.
3. **Lista de módulos vazia já passa na validação** (`$limite_lista` aceita `[]`). Falta só o site esconder o bloco "Módulos" (Lote B).
4. **O item mais longo do curso novo tem cerca de 148 letras; o limite é 160.** Cabe. O limite de cursos é 4; ficam 3.
5. **Listas do `site.json` substituem as do padrão.** `conteudo_mesclar()` troca listas inteiras. Se existir um `site.json` (em `.local/painel-dados/` ou na pasta de dados da prévia "site-previa"), as listas de cursos e de depoimentos dele escondem as mudanças do `site.padrao.json`. Em produção ainda não há `site.json` (o site em PHP não foi publicado). Ver o Fechamento e a seção 10.
6. **Restaurar uma versão antiga não pode quebrar.** `conteudo_salvar()` valida o conteúdo como ele vem. Versões antigas do histórico não têm `home.individualizado`. Por isso a validação da seção nova só roda **se a chave existir** (mesmo padrão já usado em `home.hero.chamada`).
7. **O painel não precisa de API nova.** `painel/midia.js` e `painel/api-midia.php` são genéricos (`PainelMidia.escolherFoto` e `escolherVideo`). `conteudo_midias_usadas()` já acha qualquer chave `arquivo` ou `poster`, então lixeira e área privada funcionam sozinhas para a seção nova. Esses dois arquivos **não são editados**.
8. **`ferramentas/montar-publicacao.php` não precisa mudar.** A pasta `assets/` já aceita `webp` e `mp4` e a pasta `parciais/` já aceita `php`. Só conferir no Fechamento.
9. **Testes que quebram se nada for ajustado** (ajuste no Lote D):
   - `tests/site.spec.js`, "toca ao clicar no overlay": usa `page.locator('button.video-play')`. Com mais vídeos na home, o Playwright acha 3 botões e falha.
   - `tests/site.spec.js`, "carrosseis": espera exatamente 4 depoimentos.
   - `tests/site.spec.js`, "cursos": lista só 2 cursos.
   - `tests/painel.spec.js`, "V10": espera exatamente 6 cartões na ordem antiga.
10. **Teste que hoje falha e passa a passar:** `tests/bugs.spec.js` T04 ("todo arquivo de assets/ é usado"). Os 7 arquivos novos estão em `assets/` sem uso até o Lote A apontar para eles. Esses 7 arquivos estão fora do git (untracked) e entram no commit do Lote A.
11. **`ROADMAP.md` não existe.** O Lote D cria.
12. **As 3 fotos não têm as palavras "Antes" e "Depois" escritas na imagem** (conferido abrindo as fotos). A seção põe as etiquetas por cima.
13. **A frase "Seu corpo é único. Seu tratamento também deve ser." já aparece na home**, em `home.sobre.video_paragrafos[1]`. O título da seção nova repete a ideia. Não mexer no texto antigo; é uma pergunta para a dona (seção 9).

---

## 2. Decisões de desenho da seção nova

- **Posição:** logo depois de Resultados e antes de Cursos. A visitante vê os resultados e, em seguida, a ideia de que cada caso tem um protocolo.
- **Fundo:** o degradê marrom (`var(--degrade)`), de borda a borda. A sequência fica: Procedimentos (marrom), Resultados (creme), seção nova (marrom), Cursos (areia), Depoimentos (creme), Contato (marrom).
- **Formato:** fileira de quadros em pé, proporção 9:16 (as 5 mídias têm essa proporção). No celular é um carrossel de arrastar, com o próximo quadro aparecendo cortado. No desktop é uma grade com até 5 por linha, sem setas.
- **Cada quadro:** a foto ou o vídeo e, embaixo, o nome do tratamento (legenda). Fotos de montagem levam as etiquetas "Antes" (em cima) e "Depois" (embaixo). Vídeos não levam nada por cima, só o botão de play no centro (o canto do vídeo precisa ficar livre para os controles do iPhone).
- **Fechamento da seção:** um botão de WhatsApp que reutiliza o texto que já existe (`home.hero.botao_principal`, hoje "Agendar pelo WhatsApp") e a mensagem padrão.
- **Menu:** não ganha item novo (já tem 7 e os testes de navegação ficam como estão).
- **Seção vazia some.** Se a dona apagar todos os itens, a seção inteira não é impressa.
- **Peso:** fotos com `loading="lazy"`. Vídeos com `preload="none"`, então nenhum byte de mp4 antes do play. Os 2 pôsteres carregam na primeira carga (o atributo `poster` não aceita lazy). A home hoje pesa cerca de 270 KB na primeira carga, com limite de 1,5 MB.

---

## 3. Contrato entre os lotes

### 3.1 JSON da seção nova (`home.individualizado`)

Fica dentro de `home`, entre `resultados` e `cursos`. A ordem da lista `itens` é a ordem em que aparecem no site.

```json
"individualizado": {
    "rotulo": "Protocolo individualizado",
    "titulo": "Seu corpo é único, o seu tratamento também deve ser.",
    "texto": "Cada protocolo é montado depois de uma avaliação, de acordo com o que o seu corpo precisa.",
    "itens": [
        {
            "id": "ind-foto-1",
            "tipo": "foto",
            "rotulo": "Liposhape",
            "arquivo": "assets/results/individualizado-1.webp",
            "largura": 900,
            "altura": 1600,
            "alt": "Abdômen de frente, antes e depois do Liposhape",
            "antes_depois": true
        },
        {
            "id": "ind-foto-2",
            "tipo": "foto",
            "rotulo": "Liposhape",
            "arquivo": "assets/results/individualizado-2.webp",
            "largura": 900,
            "altura": 1600,
            "alt": "Abdômen de lado, antes e depois do Liposhape",
            "antes_depois": true
        },
        {
            "id": "ind-video-liposhape",
            "tipo": "video",
            "rotulo": "Liposhape",
            "arquivo": "assets/results/individualizado-liposhape.mp4",
            "poster": "assets/posteres/individualizado-liposhape.webp",
            "largura": 464,
            "altura": 832
        },
        {
            "id": "ind-foto-3",
            "tipo": "foto",
            "rotulo": "Corrente Fortalecedora",
            "arquivo": "assets/results/individualizado-3.webp",
            "largura": 720,
            "altura": 1280,
            "alt": "Abdômen de frente, antes e depois da corrente fortalecedora",
            "antes_depois": true
        },
        {
            "id": "ind-video-corrente",
            "tipo": "video",
            "rotulo": "Corrente Fortalecedora",
            "arquivo": "assets/results/individualizado-corrente.mp4",
            "poster": "assets/posteres/individualizado-corrente.webp",
            "largura": 464,
            "altura": 832
        }
    ]
}
```

Regras dos campos (valem para a validação, para o site e para o painel):

| Campo | Regra |
|---|---|
| `rotulo` (da seção) | texto, até 40, pode ficar vazio. Vazio: o site não imprime o rótulo. |
| `titulo` | texto, até 80, obrigatório. |
| `texto` | texto, até 200, pode ficar vazio. Vazio: o site não imprime o parágrafo. |
| `itens` | lista com 0 a **8** itens. Com 0, a seção some do site. |
| `itens[].id` | `^[a-z0-9-]{3,40}$`, sem repetir. Os novos do painel usam `ind-` mais 8 hex. |
| `itens[].tipo` | `"foto"` ou `"video"`. |
| `itens[].rotulo` | nome do tratamento, até 40, pode ficar vazio. Vazio: o site não imprime a legenda. |
| `itens[].arquivo` | caminho de mídia válido. Foto termina em `.webp`, `.jpg`, `.jpeg` ou `.png`. Vídeo termina em `.mp4`. |
| `itens[].poster` | só em vídeo, obrigatório, caminho de imagem válido. |
| `itens[].largura`, `altura` | inteiros de 0 a 20000. |
| `itens[].alt` | só em foto, até 160, pode ficar vazio. |
| `itens[].antes_depois` | só em foto, verdadeiro ou falso. Ausente vale falso. Verdadeiro: o site põe as etiquetas "Antes" e "Depois". |

### 3.2 Marcação pública (ids e classes que os testes usam)

| O quê | Seletor |
|---|---|
| Seção | `section#individualizado.ind.reveal`, entre `#resultados` e `#cursos` |
| Cabeçalho | `.ind-topo` com `p.rotulo`, `h2` e `p.ind-apoio` |
| Fileira | `div#individualizado-grid`, dentro de `div.carrossel` |
| Cada item | `figure.ind-item` com `data-tipo="foto"` ou `data-tipo="video"` |
| Quadro da mídia | `.ind-quadro` (dentro do `figure`) |
| Foto | `.ind-quadro > img` com `loading="lazy"`, `width`, `height` e `alt` |
| Etiquetas da foto | `span.ba-etq.ind-antes` (texto "Antes") e `span.ba-etq.ind-depois` (texto "Depois") |
| Vídeo | `.ind-quadro > video` com `poster`, `playsinline`, `preload="none"`, `muted` |
| Botão de play | `.ind-quadro > button.video-play` com `type="button"` e `onclick="tocarVideo(this)"` |
| Legenda | `figcaption.ind-legenda` |
| Setas e contador | `.carrossel-ctl` com dois botões `onclick="scrollByCard('individualizado-grid', -1)"` e `(..., 1)`, e `span.carrossel-contador[data-grid="individualizado-grid"]` |
| Botão de WhatsApp | `a#individualizado-cta.btn.btn-claro` |
| Curso novo | `div#curso-liposhape.curso-detalhe.curso-detalhe-unico` |
| Depoimento sem serviço | `figcaption.dep-autor` sem `<span>` |

### 3.3 Painel (ids que os testes usam)

| O quê | Seletor |
|---|---|
| Cartão na tela inicial | `#cartao-individualizado`, o segundo da grade |
| Tela da lista | nome interno `individualizado`; lista em `#lista-individualizado`; cada linha `.linha-res.com-acoes[data-id="<id>"]` |
| Botões de adicionar | `#ind-nova-foto` e `#ind-novo-video` |
| Atalho para o título | `#ind-mudar-titulo` |
| Tela de um item | nome interno `indItem`; campo do nome em `[data-caminho="home.individualizado.itens.<n>.rotulo"]` |
| Trocar a mídia | `#ind-trocar` |
| Interruptor das etiquetas | `#ind-antes-depois` (só em foto) |
| Apagar | `#ind-apagar` (confirmação usa os ids que já existem: `#modal-ok`, `#modal-cancelar`) |
| Grupo em Textos | `#grupo-individualizado` com os campos `home.individualizado.rotulo`, `.titulo` e `.texto` |

---

## 4. Lote A — Dados e núcleo

**Arquivos (só estes):** `dados/site.padrao.json`, `nucleo/conteudo.php`, `sitemap.php`, `ferramentas/testar-nucleo.php`. No commit entram também os 7 arquivos de mídia que já estão na pasta (3 em `assets/results/*.webp`, 2 em `assets/results/*.mp4`, 2 em `assets/posteres/*.webp`), sem alterar nenhum deles.

### A1. Cursos em `dados/site.padrao.json`

1. Nos cursos que já existem (`curso-metodo` e `curso-limpeza`), trocar `carga_horaria` para `"Carga horária: 8 horas"`.
2. Em `curso-metodo`:
   - tirar de `conteudo` o item `"Massagem com ventosa (Liposhape)"`;
   - tirar de `modulos` o item `"Protocolo Liposhape / deslizamento com ventosa"`;
   - o resto fica igual, na mesma ordem (sobram 6 itens em `conteudo` e 4 em `modulos`).
3. Inserir um curso novo **entre** `curso-metodo` e `curso-limpeza`:

```json
{
    "id": "curso-liposhape",
    "titulo": "Método Gabriela Santos - Liposhape",
    "carga_horaria": "Carga horária: 8 horas",
    "descricao": "Domine as técnicas de ventosaterapia deslizante e técnicas manuais associadas, mais lucrativas do mercado e aprenda a esculpir corpos com base científica e resultados imediatos.",
    "mensagem_whatsapp": "Olá! Quero saber mais sobre o curso Método Gabriela Santos - Liposhape.",
    "conteudo": [
        "Liposhape/deslizamento com ventosa",
        "Diferenciar o uso no abdômen e no restante do corpo, como quadríceps, posterior e glúteos, para ativar a circulação e melhorar o aspecto da celulite",
        "Massagem com hiperfoco na respiração",
        "Associações x manta térmica",
        "Prática demonstrativa",
        "Prática em pacientes modelo"
    ],
    "modulos": []
}
```

Pronto quando: há 3 cursos na ordem `curso-metodo`, `curso-liposhape`, `curso-limpeza`; os 3 têm "Carga horária: 8 horas"; a palavra "ventosa" não aparece mais dentro de `curso-metodo`; `curso-liposhape` tem 6 itens em `conteudo` e `modulos` igual a `[]`.

### A2. Depoimentos em `dados/site.padrao.json`

Acrescentar no fim de `home.depoimentos.itens`, nesta ordem. O texto fica entre aspas curvas (“ ”), como os outros. Os emojis vão escritos direto (UTF-8, sem `\u`).

```json
{
    "id": "dep-5",
    "texto": "“Oii, Gabi! Tudo bem? 💖💖 Quero compartilhar isso com vc! Desde 2019 guardando essa calça e agr ela finalmente me serviu de novo. Tô tão felizzz! Ela é muito especial pra mim, e dps que comecei a fazer as drenagens, ver que ela tá servindo certinha, sem me deixar desconfortável com meu corpo, tá sendo uma felicidade enorme pra mim!! Não fico sem mais! 🫣🤩💖”",
    "autor": "Cliente do studio",
    "servico": "Drenagem Linfática"
},
{
    "id": "dep-6",
    "texto": "“Eu estou extremamente feliz com o meu resultado. Sempre tive medo de injetáveis e sempre pensei que só resolvia com eles. Muito obrigada pelo seu profissionalismo e entrega. Você é luz.🫶🏻”",
    "autor": "Cliente do studio",
    "servico": ""
}
```

Conferência dos emojis: 💖 é U+1F496, 🫣 é U+1FAE3, 🤩 é U+1F929 e 🫶🏻 são dois códigos (U+1FAF6 e U+1F3FB).

Pronto quando: há 6 depoimentos; `mb_strlen` de cada texto é 400 ou menos (esperado perto de 357 e 189); `dep-6` tem `servico` igual a `""`.

### A3. Seção nova e data em `dados/site.padrao.json`

1. Colar o bloco da seção 3.1 dentro de `home`, entre `resultados` e `cursos`.
2. Trocar `atualizado_em` para a data do dia em que o lote for feito, no mesmo formato (exemplo: `"2026-12-12T00:00:00-03:00"`). O `sitemap.php` usa essa data.
3. Manter o arquivo com 4 espaços de recuo e sem BOM.

Pronto quando: `php -r "var_dump(is_array(json_decode(file_get_contents('dados/site.padrao.json'), true)));"` mostra `true`; os 7 caminhos de mídia do bloco existem no disco.

### A4. Conferir o peso das mídias (só olhar, não converter)

Medir o tamanho dos 7 arquivos.

Pronto quando: cada uma das 3 fotos tem 250 KB ou menos e lado maior de 1600 px ou menos; a soma dos 2 pôsteres é 150 KB ou menos. Anotar no relatório do lote o tamanho de cada arquivo, inclusive dos 2 mp4. **Se algum passar do limite, pare e avise o coordenador. Não reconverta.**

### A5. Validação em `nucleo/conteudo.php`

Dentro de `conteudo_validar()`, **imediatamente antes do `return $erros;` final** (ali já existem os ajudantes `$texto`, `$midia`, `$ids`, `$limite_lista`, `$inteiro`, `$logico` e `$erro`), acrescentar um bloco que só roda se `array_key_exists('individualizado', $h)`:

1. Se `$h['individualizado']` não for um array, registrar erro no campo `home.individualizado` com a mensagem `A parte "Tratamento individual" está no formato errado.` e não validar o resto do bloco.
2. `rotulo`: `$texto` com limite `LIMITE_ROTULO`, nome `O rótulo de "Tratamento individual"`, não obrigatório. Ausente vale `''`.
3. `titulo`: `$texto` com limite `LIMITE_TITULO`, nome `O título de "Tratamento individual"`, obrigatório.
4. `texto`: `$texto` com limite 200, nome `A frase de "Tratamento individual"`, não obrigatório. Ausente vale `''`.
5. `itens`: `$limite_lista` com máximo 8 e nome `fotos e vídeos`; depois `$ids` com nome `a foto ou o vídeo`. Para cada item, com o caminho `home.individualizado.itens.<n>`:
   - se o item não for array ou o `tipo` não for `foto` nem `video`: erro em `<caminho>.tipo`, mensagem `O tipo da foto ou do vídeo é inválido.`, e passa para o próximo item;
   - `rotulo`: `$texto`, limite `LIMITE_ROTULO`, nome `O nome do tratamento`, não obrigatório (ausente vale `''`);
   - `arquivo`: `$midia` (nome `o vídeo` ou `a foto`). Além disso, a extensão tem de bater com o tipo (tabela da seção 3.1); se não bater, erro em `<caminho>.arquivo` com a mesma mensagem que o `$midia` usa;
   - `largura` e `altura`: `$inteiro` (nomes `largura da foto ou do vídeo` e `altura da foto ou do vídeo`);
   - se for vídeo: `poster` com `$midia` (nome `a capa do vídeo`) e extensão de imagem;
   - se for foto: `alt` com `$texto`, limite 160, nome `O texto alternativo`, não obrigatório (ausente vale `''`); e, se a chave `antes_depois` existir, `$logico` com nome `de mostrar Antes e Depois`.

Não mexer em mais nada do arquivo. Em especial, não mexer na regra de `servico` (já é opcional) nem nos limites.

Pronto quando: `conteudo_validar(conteudo_padrao())` devolve `[]`; o padrão sem a chave `home.individualizado` também devolve `[]`; cada caso do item A7 gera o erro no campo indicado.

### A6. `sitemap.php`

Depois do laço de `resultados_home($c)`, acrescentar à lista `$home` as imagens da seção nova: para cada item de `$c['home']['individualizado']['itens'] ?? []`, o `arquivo` se o tipo for `foto` e o `poster` se o tipo for `video` (mesma lógica que o arquivo já usa para a página de resultados). O filtro `$eh_imagem` e a remoção de repetidos já existem.

Pronto quando: `/sitemap.xml` continua com 2 `<loc>` de página e passa a ter `<image:loc>` para `individualizado-1.webp`, `-2.webp`, `-3.webp` e para os 2 pôsteres, todos dentro da página inicial; com a chave ausente, o sitemap sai sem erro nem aviso do PHP.

### A7. Testes em `ferramentas/testar-nucleo.php`

Acrescentar um bloco `echo "\nAlterações da dona (dez/2026)\n";` logo depois do bloco "P2-3 campos não editáveis" e antes de `config_definir(null);`. Usar o ajudante `$campos_ruins` que já existe ali. Verificações:

1. padrão tem 3 cursos, na ordem dos ids do item A1;
2. os 3 cursos têm `carga_horaria` igual a `Carga horária: 8 horas`;
3. em `curso-metodo`, nenhum item de `conteudo` nem de `modulos` contém `ventosa`;
4. `curso-liposhape` tem 6 itens em `conteudo` e `modulos === []`;
5. padrão tem 6 depoimentos e todos têm `mb_strlen` de 400 ou menos;
6. o último depoimento tem `servico === ''` e o padrão continua válido;
7. `home.individualizado.itens` tem 5 itens e todo `arquivo` e `poster` existe no disco (`is_file(RAIZ . '/' . ...)`);
8. padrão sem `home.individualizado` é válido (nenhum erro);
9. `tipo` trocado para `gif` no item 0 gera erro em `home.individualizado.itens.0.tipo`;
10. 9 itens (copiar o item 0 com ids novos) gera erro em `home.individualizado.itens`;
11. vídeo sem `poster` (item 2) gera erro em `home.individualizado.itens.2.poster`;
12. `titulo` vazio gera erro em `home.individualizado.titulo`;
13. `antes_depois` igual a `'sim'` no item 0 gera erro em `home.individualizado.itens.0.antes_depois`;
14. `arquivo` igual a `'../x.webp'` no item 0 gera erro em `home.individualizado.itens.0.arquivo`;
15. foto com `arquivo` terminando em `.mp4` gera erro em `home.individualizado.itens.0.arquivo`;
16. a variável `$sitemap` (já montada no bloco T06) contém `assets/results/individualizado-1.webp` e `assets/posteres/individualizado-corrente.webp`;
17. `conteudo_midias_usadas($padrao)` contém `assets/results/individualizado-liposhape.mp4`.

Pronto quando: `php ferramentas/testar-nucleo.php` termina com "Tudo certo" e as 17 verificações novas aparecem como `ok`.

### Critérios de aceite do Lote A

- `php -l` sem erro em `nucleo/conteudo.php` e `sitemap.php`.
- `php ferramentas/testar-nucleo.php` passa inteiro.
- O JSON abre, tem os textos idênticos aos deste plano e o relatório traz o tamanho dos 7 arquivos.
- Nenhum arquivo fora da lista foi alterado.

---

## 5. Lote B — Home pública

**Arquivos (só estes):** `index.php`, `parciais/estilo-home.php`, `parciais/script-home.php`, `parciais/midia-vertical.php` (novo).

Não editar `parciais/estilo-base.php`, `parciais/foto.php`, `parciais/video.php` nem `parciais/comparador.php`. A página de resultados não muda.

### B1. Parcial novo `parciais/midia-vertical.php`

Imprime um item da seção. Variável: `$item`. Começa com `<?php defined('RAIZ') || exit;` como os outros parciais. Tudo que vem do JSON passa por `e()` e os caminhos por `url_midia()`.

Estrutura (seletores da seção 3.2):

- `figure.ind-item` com `data-tipo` igual ao tipo.
- Dentro, `div.ind-quadro`.
- Encaixe: calcular a proporção `largura / altura`. Se largura e altura forem maiores que zero e a diferença para 9/16 for de até 0,02, a mídia recebe a classe `ind-cover`; senão recebe `ind-contain`. (Com as 5 mídias atuais dá sempre `ind-cover`, com corte menor que 1%. Uma foto de outra proporção aparece inteira, sem corte.)
- **Foto:** `<img>` com `src`, `alt`, `loading="lazy"`, `decoding="async"`, e `width` e `height` quando forem maiores que zero. O `alt` é o do item; se estiver vazio, usar o `rotulo`; se também estiver vazio, usar `Foto do tratamento`. Se `antes_depois` for verdadeiro, imprimir depois da imagem `<span class="ba-etq ind-antes">Antes</span>` e `<span class="ba-etq ind-depois">Depois</span>`.
- **Vídeo:** `<video>` com `src`, `poster`, `muted`, `playsinline`, `preload="none"`, `width` e `height` (quando maiores que zero) e `aria-label` igual a `<rotulo> — vídeo` (ou `Vídeo do tratamento` se o rótulo estiver vazio). Sem `controls` e sem `autoplay` (o `tocarVideo` liga os controles no play, como no vídeo de apresentação). Logo depois, no mesmo `div.ind-quadro`, o botão `button.video-play` com `type="button"`, `onclick="tocarVideo(this)"`, `aria-label="Reproduzir vídeo"` e o mesmo SVG do botão de play que já está em `index.php` (faixa do vídeo). **Nenhum outro elemento por cima do vídeo.**
- Fora do quadro, se o `rotulo` não estiver vazio: `figcaption.ind-legenda` com o rótulo.

Pronto quando: o parcial imprime os dois tipos sem aviso do PHP, mesmo com `rotulo`, `alt`, `largura`, `altura` ou `antes_depois` ausentes.

### B2. Seção em `index.php`

1. No alto do arquivo, montar a lista de itens: `$h['individualizado']['itens'] ?? []`, filtrada para manter só itens que são array, com `tipo` `foto` ou `video`, `arquivo` texto não vazio e, em vídeo, `poster` texto não vazio.
2. Entre o `</section>` de `#resultados` e o `<section id="cursos">`, imprimir a seção **só se a lista tiver pelo menos 1 item**:
   - `section#individualizado.ind.reveal` com `div.contem`;
   - `div.ind-topo` com: `p.rotulo` (só se `rotulo` não for vazio), `h2` com o `titulo`, `p.ind-apoio` (só se `texto` não for vazio);
   - `div.carrossel` com `div#individualizado-grid` e, dentro, um `parcial('midia-vertical', ['item' => $item])` por item;
   - `div.carrossel-ctl` igual ao de Resultados, trocando o id da grade para `individualizado-grid` e os `aria-label` para `Ver fotos e vídeos anteriores` e `Ver mais fotos e vídeos`. Os botões têm `type="button"`;
   - `a#individualizado-cta.btn.btn-claro` com `href` igual a `$wa`, `target="_blank"`, `rel="noopener"` e o texto `$hero['botao_principal']`.

Pronto quando: a seção aparece entre Resultados e Cursos com 5 itens; com a lista vazia ou a chave ausente, nada da seção é impresso e não há aviso do PHP.

### B3. Cursos em `index.php`

No laço dos cursos:

1. Ler as listas com `?? []` (`conteudo` e `modulos`).
2. Imprimir o bloco "Conteúdo programático" (o `div` com o `h4` e a lista) só se `conteudo` tiver itens. Imprimir o bloco "Módulos" só se `modulos` tiver itens.
3. Se só um dos dois blocos for impresso, o `div.curso-detalhe` ganha também a classe `curso-detalhe-unico`.
4. Se os dois estiverem vazios, não imprimir o botão "Ver descrição completa" nem o `div.curso-detalhe`.

Pronto quando: em `#curso-liposhape` há 1 `h4` ("Conteúdo programático"), 6 `li` e nenhum texto "Módulos"; os outros 2 cursos continuam com os 2 blocos; o botão abre e fecha os 3.

### B4. Depoimentos em `index.php`

Trocar a impressão do serviço: ler `(string) ($dep['servico'] ?? '')` e imprimir o `<span>` só se, depois de `trim`, não estiver vazio. O `<b>` do autor continua sempre.

Pronto quando: o 6º depoimento mostra "Cliente do studio" e nenhum `<span>` no `figcaption`; os outros 5 continuam com o serviço.

### B5. Estilo em `parciais/estilo-home.php`

Acrescentar um bloco `/* Tratamento individual */` depois do bloco de Resultados, e as regras de desktop dentro do `@media (min-width: 901px)` que já existe. Usar só as variáveis de cor que já existem. Medidas:

**Celular (regra base):**

| Seletor | Regras |
|---|---|
| `.ind` | fundo `var(--degrade)`; `padding: 96px 0`; cor `var(--areia)` |
| `.ind .rotulo` | cor `var(--areia)` |
| `.ind .rotulo::before` | fundo `var(--champanhe)` |
| `.ind h2` | `margin-top: 16px`; `font-size: 36px`; `line-height: 1.1`; `letter-spacing: -.01em`; cor `var(--creme)` |
| `.ind-apoio` | `margin-top: 16px`; `max-width: 56ch`; `font-size: 16px`; `line-height: 1.7`; cor `var(--areia)`; `text-wrap: pretty` |
| `#individualizado-grid` | igual a `#resultados-grid` no celular: `margin-top: 48px`; `display: flex`; `gap: 16px`; `overflow-x: auto`; `scroll-snap-type: x proximity`; `-webkit-overflow-scrolling: touch`; `scrollbar-width: none`; `position: relative`. Esconder a barra no WebKit (`::-webkit-scrollbar { display: none; }`) |
| `#individualizado-grid > *` | `flex: 0 0 74%`; `scroll-snap-align: start` |
| `.ind-item` | `margin: 0` |
| `.ind-quadro` | `position: relative`; `aspect-ratio: 9 / 16`; `border-radius: 4px`; `overflow: hidden`; fundo `var(--cafe-escuro)` |
| `.ind-quadro img, .ind-quadro video` | `position: absolute`; `inset: 0`; `width: 100%`; `height: 100%` |
| `.ind-cover` | `object-fit: cover` |
| `.ind-contain` | `object-fit: contain` |
| `.ind-antes, .ind-depois` | `left: 12px`; `pointer-events: none` |
| `.ind-depois` | `top: auto`; `bottom: 12px` |
| `.ind-legenda` | `margin-top: 16px`; `font: 500 22px/1.25 var(--serifa)`; cor `var(--creme)`; `text-align: left` |
| `.ind .carrossel-ctl button` | `border-color: var(--areia)`; cor `var(--areia)` |
| `.ind .carrossel-ctl button:hover` | fundo `rgba(243,228,218,.14)`; cor `var(--areia)` |
| `.ind .carrossel-contador` | cor `var(--areia)` |
| `.ind :focus-visible` | `outline-color: var(--areia)` |
| `#individualizado-cta` | `margin-top: 40px`; `width: 100%` |

**Desktop (dentro do `@media (min-width: 901px)`):**

| Seletor | Regras |
|---|---|
| `.ind` | `padding: 144px 0 120px` |
| `.ind-topo` | `max-width: 820px` |
| `.ind h2` | `font-size: clamp(36px, 3.9vw, 56px)`; `line-height: 1.05` |
| `.ind-apoio` | `font-size: 17px` |
| `#individualizado-grid` | `margin-top: 64px`; `display: grid`; `grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))`; `gap: 40px 24px`; `overflow: visible` |
| `#individualizado-grid > *` | `flex: none` |
| `.ind .carrossel-ctl` | `display: none` |
| `#individualizado-cta` | `width: auto` |
| `.curso-detalhe.curso-detalhe-unico[style*="grid"]` | `grid-template-columns: 1fr` (colocar **depois** da regra `.curso-detalhe.aberto, .curso-detalhe[style*="grid"]`) |
| `.curso-detalhe-unico ul` | `max-width: 62ch` |

Não usar cor fora da tabela do guia, sombra, filtro nem zoom nas fotos. Animar só `opacity` e `transform` (a entrada já vem da classe `reveal`).

Pronto quando: no celular (390 px) aparece 1 quadro inteiro e o começo do segundo; no desktop (1440 px) os 5 quadros ficam numa linha só, sem rolagem lateral e sem setas; a lista do curso novo ocupa uma coluna só no desktop.

### B6. Contador em `parciais/script-home.php`

Na lista `['resultados-grid', 'depoimentos-grid']` que registra o `scroll` para `atualizarContadores`, acrescentar `'individualizado-grid'`. Nada mais muda no script.

Pronto quando: no celular o contador da seção mostra "1 de 5" e muda ao arrastar ou tocar nas setas.

### Como o Lote B confere sozinho (sem esperar o Lote A)

Se o `site.padrao.json` da sua cópia ainda não tiver a chave nova, monte uma conferência temporária **fora do projeto** (pasta de rascunho): um arquivo PHP que define `RAIZ` como a pasta do projeto, faz `require` de `nucleo/config.php`, `nucleo/conteudo.php` e `nucleo/render.php`, pega `conteudo_padrao()`, coloca nele o bloco da seção 3.1, o curso do item A1 e os depoimentos do item A2, grava o resultado em `$GLOBALS['__conteudo_cache']` (o `conteudo_ler()` devolve esse cache) e inclui `index.php`. Rode com `php` e confira o HTML gerado. Esse arquivo não entra no commit.

### Critérios de aceite do Lote B

- `php -l` sem erro nos 4 arquivos.
- O HTML gerado segue os seletores da seção 3.2, um por um.
- Todo `<video>` da home tem `poster`, `playsinline` e `preload="none"`. Todo `<button>` tem `type`.
- Com a chave `home.individualizado` ausente ou com `itens` vazio, a home sai sem a seção e sem aviso do PHP.
- Nenhum id ou classe antigo foi renomeado (`resultados-grid`, `depoimentos-grid`, `apresentacao-video`, `video-play`, `reveal`, `curso-detalhe` etc.).
- Nenhum arquivo fora da lista foi alterado.

---

## 6. Lote C — Painel

**Arquivos (só estes):** `painel/painel.js`, `painel/ajuda.php` e, só se for preciso um ajuste pequeno de espaçamento, `painel/painel.css`.

Não editar `painel/midia.js`, `painel/api.php`, `painel/api-midia.php` nem `painel/index.php`.

Regras do `painel.js` que continuam valendo: DOM só com `h()` e `textContent` (nada de `innerHTML`), nenhum estilo em atributo, textos em português simples. Reaproveitar o que já existe: `h`, `topo`, `barraAcao`, `mudou`, `campoTexto`, `botaoPequeno`, `caixaMarcar`, `pedirMidia`, `confirmar`, `toast`, `urlFoto`, `codigoNovo`, e as classes `.linha-res`, `.com-acoes`, `.acoes-item`, `.miniatura`, `.zona-apagar`.

### C1. Garantir que a seção existe no conteúdo

Criar uma função `secInd()` que devolve `S.c.home.individualizado`. Se a chave não existir ou não for objeto (rascunho antigo guardado no aparelho), ela cria `{ rotulo: '', titulo: 'Seu corpo é único, o seu tratamento também deve ser.', texto: '', itens: [] }`. Se `itens` não for lista, vira `[]`. Chamar `secInd()` no começo de `TELAS.textos` e das duas telas novas.

### C2. Cartão na tela inicial

1. Em `ICONES`, acrescentar `individual: ['M4 5h16v14H4z', 'M10 9l5 3-5 3z']`.
2. Na lista `ORDEM` dentro de `TELAS.home`, pôr `'cartao-individualizado'` logo depois de `'cartao-resultados'`.
3. `CARTOES.push` com: id `cartao-individualizado`, ícone `individual`, título `Tratamento individual`, texto `Fotos e vídeos de "Seu corpo é único"`, e `ir('individualizado')`.

Pronto quando: a grade mostra, nesta ordem, `cartao-resultados`, `cartao-individualizado`, `cartao-textos`, `cartao-site`, `cartao-versoes`, `cartao-lixeira`, `cartao-ajuda`.

### C3. Título da seção em Textos

Em `GRUPOS`, depois do grupo `procedimentos` e antes de `cursos`, acrescentar o grupo:

- id `individualizado`, título `Tratamento individual`, texto `Título da parte "Seu corpo é único"`;
- campo `home.individualizado.rotulo`: rótulo `Palavra pequena acima do título`, dica `Pode ficar em branco.`, máximo 40, `opcional: true`;
- campo `home.individualizado.titulo`: rótulo `Título da seção`, máximo 80;
- campo `home.individualizado.texto`: rótulo `Frase embaixo do título`, dica `Pode ficar em branco.`, máximo 200, `tipo: 'area'`, `linhas: 3`, `opcional: true`.

No grupo `cursos`, trocar a dica da carga horária para `Exemplo: Carga horária: 8 horas`.

Pronto quando: mudar o título em Textos e salvar muda o `h2` da seção na home.

### C4. Tela da lista (`TELAS.individualizado`)

- Topo: `topo('Tratamento individual', 'home')`. Corpo em `main#conteudo-tela`.
- Dica: `Estas fotos e vídeos aparecem na página inicial, na parte "Seu corpo é único". Use Subir e Descer para mudar a ordem.`
- Botão leve `#ind-mudar-titulo`, texto `Mudar o título desta parte`: marca `abertos.individualizado = true` e vai para `ir('textos')`.
- Lista `#lista-individualizado` (classe `lista-resultados`). Vazia: parágrafo `.vazio` com `Nenhuma foto ou vídeo. Esta parte não aparece no site enquanto estiver vazia.`
- Cada linha (`.linha-res.com-acoes` com `data-id`): miniatura (a foto, ou o pôster se for vídeo), o nome em negrito e, embaixo, `Foto` ou `Vídeo`. O nome é o `rotulo`; se estiver vazio, `Foto sem nome` ou `Vídeo sem nome`. Ações (`.acoes-item`): `Editar` (vai para `ir('indItem', { id })`), `↑ Subir` e `↓ Descer` com `aria-label` no padrão da tela de resultados (`Editar <nome>`, `Subir <nome>`, `Descer <nome>`). Subir fica desligado no primeiro e Descer no último.
- Subir e Descer trocam o item de lugar **na própria lista** `itens`, chamam `mudou('Mudou a ordem em Tratamento individual')` e redesenham mantendo a posição da rolagem (como `mover()` faz).
- Embaixo, `div.linha-botoes` com `#ind-nova-foto` (principal, `+ Nova foto`) e `#ind-novo-video` (`+ Novo vídeo`), e o parágrafo de progresso `#progresso-midia`.
  - Nova foto: chama `pedirMidia('foto', progresso, ...)` direto no toque. Quando o envio termina, acrescenta no fim da lista `{ id: codigoNovo('ind'), tipo: 'foto', rotulo: '', arquivo, largura, altura, alt: '', antes_depois: true }`, chama `mudou('Adicionou uma foto em Tratamento individual')` e vai para `ir('indItem', { id })`.
  - Novo vídeo: `pedirMidia('video', ...)`. Acrescenta `{ id: codigoNovo('ind'), tipo: 'video', rotulo: '', arquivo, poster, largura, altura }`, chama `mudou('Adicionou um vídeo em Tratamento individual')` e vai para a tela do item.
  - Com 8 itens na lista, os dois botões não aparecem e entra a dica `Cabem até 8 fotos e vídeos. Apague um para colocar outro.`
- No fim, `barraAcao('Salvar no site')`.

Pronto quando: a tela lista os 5 itens do padrão na ordem do site; adicionar, subir e descer funcionam; o botão Salvar liga depois de qualquer mudança.

### C5. Tela de um item (`TELAS.indItem`)

- Acha o item pelo `S.arg.id`. Se não achar, volta para `ir('individualizado')`.
- Topo: `Editar foto` ou `Editar vídeo`, voltando para `individualizado`.
- Campo do nome: `campoTexto('home.individualizado.itens.<n>.rotulo', ...)` com rótulo `Nome do tratamento`, dica `Aparece embaixo da foto ou do vídeo, no site. Exemplo: Liposhape. Pode ficar em branco.`, máximo 40, `opcional: true` e `aoMudar` chamando `mudou('Mudou um nome em Tratamento individual')`.
- Miniatura grande (`.miniatura.grande`): a foto, ou o pôster do vídeo (com `alt` `Capa do vídeo`).
- Botão `#ind-trocar` (`.botao.botao-bloco`), texto `Trocar a foto` ou `Trocar o vídeo`: chama `pedirMidia` do tipo do item. Na foto, troca `arquivo`, `largura` e `altura`. No vídeo, troca `arquivo`, `poster`, `largura` e `altura`. Depois `mudou('Trocou uma foto em Tratamento individual')` (ou `um vídeo`) e redesenha. O nome e o interruptor não mudam.
- Parágrafo de progresso `#progresso-midia`.
- Só em foto: `caixaMarcar('ind-antes-depois', 'Mostrar as palavras Antes (em cima) e Depois (embaixo)', item.antes_depois, ...)`, que grava verdadeiro ou falso em `item.antes_depois` e chama `mudou('Mudou as etiquetas de uma foto em Tratamento individual')`. Embaixo, a dica `Deixe ligado quando a foto for uma montagem com o antes em cima e o depois embaixo.`
- Zona de apagar (`section.zona-apagar` com `h2` `Apagar`): botão `#ind-apagar` (`.botao.botao-perigo.botao-bloco`), texto `Apagar esta foto` ou `Apagar este vídeo`.
- No fim, `barraAcao('Salvar no site')`.

### C6. Apagar com Desfazer

Não usar `apagarItem`, `naoApagar` nem `S.apagados` (são da tela de resultados e não devem mudar). Fluxo novo, só para esta seção:

1. `confirmar` com título `Apagar "<nome>"?`, texto `Ele só sai do site quando você tocar em Salvar no site. Logo depois de apagar aparece o botão Desfazer.`, botão `Apagar`, `perigo: true`.
2. Se ela confirmar: guardar a posição, tirar o item da lista, `mudou('Apagou <nome> de Tratamento individual')`, `ir('individualizado')` e, **depois** do `ir` (ele fecha avisos abertos), `toast('"<nome>" saiu da lista. Toque em Salvar no site para valer.', { texto: 'Desfazer', fazer: ... }, 10)`.
3. O Desfazer devolve o item à posição guardada (ou ao fim, se a lista encurtou) e redesenha a tela.

A mídia apagada não precisa de cuidado extra: ao salvar, o servidor já manda para a lixeira o que ninguém usa.

Pronto quando: apagar tira o item da lista sem mudar o site; Desfazer devolve; depois de Salvar no site, o item some da home.

### C7. Rascunho guardado

Em `TELAS.home`, na função `recuperar` do rascunho, hoje a tela de destino é `resultados` ou `textos`. Acrescentar: se `rasc.tela` for `individualizado` ou `indItem`, ir para `individualizado`.

### C8. Ajuda em `painel/ajuda.php`

Na lista `$secoes`, depois de "Trocar uma foto ou ajustar o enquadramento", acrescentar a seção `Fotos e vídeos de "Seu corpo é único"` com os passos:

1. `Na tela inicial, toque em Tratamento individual.`
2. `Para colocar uma foto ou um vídeo, toque em + Nova foto ou + Novo vídeo e escolha na sua galeria. Cabem até 8.`
3. `Escreva o nome do tratamento. Ele aparece embaixo da foto, no site.`
4. `Se a foto for uma montagem com o antes em cima e o depois embaixo, deixe ligado o botão que mostra as palavras Antes e Depois.`
5. `Para trocar ou apagar, toque em Editar na linha da foto ou do vídeo.`
6. `Para mudar o título desta parte, toque em Mudar o título desta parte.`
7. `Toque em Salvar no site.`

### Critérios de aceite do Lote C

- `node --check painel/painel.js` sem erro e `php -l painel/ajuda.php` sem erro.
- `painel.js` continua sem `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function` e `setAttribute('style'`.
- Todos os ids da seção 3.3 existem.
- Todo botão novo tem pelo menos 48 px de altura (as classes `.botao` e `.acoes-item` já garantem).
- `painel.js` mais `midia.js` continuam abaixo de 150 KB.
- A tela de resultados, a de textos, versões e lixeira funcionam como antes (nenhuma função antiga mudou de comportamento).
- Nenhum arquivo fora da lista foi alterado.

---

## 7. Lote D — Testes e documentos

**Arquivos (só estes):** `tests/site.spec.js`, `tests/painel.spec.js`, `tests/individualizado.spec.js` (novo), `ROADMAP.md` (novo), `MELHORIAS.md`.

Os testes são escritos pelo contrato da seção 3 e só passam todos no Fechamento, com os outros lotes juntos. Não editar `tests/bugs.spec.js`, `tests/integracao.spec.js` nem `tests/midia.spec.js`.

O nome `individualizado.spec.js` é de propósito: ele não casa com `(painel|integracao)\.spec`, então roda nos 3 projetos do site (`desktop`, `iphone-webkit`, `iphone-chromium`).

### D1. Ajustes em `tests/site.spec.js`

1. "carrosseis: setas movem o scroll": trocar o `toBe(4)` pela quantidade de `home.depoimentos.itens` lida de `dados/site.padrao.json` (o arquivo já lê esse JSON em outro teste).
2. "cursos: ver descricao completa abre e fecha": a lista de ids vira `['curso-metodo', 'curso-liposhape', 'curso-limpeza']`.
3. "toca ao clicar no overlay e pausa ao clicar de novo": trocar `page.locator('button.video-play')` por `page.locator('#sobre-video-block button.video-play')`.

Nada mais muda nesse arquivo.

### D2. Ajustes e testes novos em `tests/painel.spec.js`

1. Teste "V10": a lista esperada vira `['cartao-resultados', 'cartao-individualizado', 'cartao-textos', 'cartao-site', 'cartao-versoes', 'cartao-lixeira', 'cartao-ajuda']`.
2. No fim do arquivo, um `test.describe('IND tratamento individual', ...)` novo. Usar os ajudantes que já existem (`entrar`, `chamar`, `abrirGrupo`, `STUB_MIDIA`, `semMidiaReal`) do mesmo jeito que os testes de resultados usam (ver como o teste de "novo antes e depois" instala o stub antes de entrar). Testes:
   - **lista:** `#cartao-individualizado` abre a tela; `#lista-individualizado [data-id]` tem 5 linhas na ordem do JSON; `#salvar` começa desligado com "Nada para salvar".
   - **ordem:** tocar em Descer na primeira linha, salvar, e `chamar(page, { acao: 'ler' })` mostra os dois primeiros ids trocados; na home (`/`), o primeiro `figure.ind-item` passou a ser o que era o segundo.
   - **nova foto (com stub):** `#ind-nova-foto` leva à tela do item; preencher o nome `Foto de teste`; salvar; `ler` mostra 6 itens, o último com `tipo` `foto`, `antes_depois` verdadeiro e id começando com `ind-`.
   - **novo vídeo (com stub):** `#ind-novo-video`; nome `Vídeo de teste`; salvar; `ler` mostra o item com `tipo` `video` e `poster`; no HTML de `/`, a tag `<video` que contém o arquivo do stub tem `preload="none"`, `playsinline` e `poster=`.
   - **trocar (com stub):** Editar no primeiro item, `#ind-trocar`, salvar; o `arquivo` do item mudou e o `rotulo` continuou o mesmo.
   - **etiquetas:** Editar na primeira foto, desligar `#ind-antes-depois`, salvar; na home, o primeiro `figure.ind-item` não tem `.ind-antes`.
   - **apagar e desfazer:** Editar, `#ind-apagar`, `#modal-ok`; a lista fica com 4 linhas e o aviso tem o botão Desfazer; tocar em Desfazer devolve as 5 linhas na ordem original.
   - **apagar e salvar:** apagar um item, salvar; `ler` mostra 4 itens e a home mostra 4 `figure.ind-item`.
   - **seção some vazia:** salvar pela API (`chamar` com `acao: 'salvar'`) o conteúdo com `home.individualizado.itens = []`; a resposta é 200 e, na home, `#individualizado` não existe.
   - **limite de 8:** salvar pela API com 8 itens (cópias do primeiro com ids novos) dá 200; reabrir a tela: `#ind-nova-foto` e `#ind-novo-video` não existem e aparece o texto "Cabem até 8". Salvar pela API com 9 itens dá 422 com `detalhes[0].campo` igual a `home.individualizado.itens`.
   - **servidor recusa item ruim:** vídeo sem `poster` dá 422; `tipo` igual a `gif` dá 422.
   - **título:** `abrirGrupo(page, 'individualizado')`, trocar o campo `home.individualizado.titulo` para `Título de teste`, salvar; na home, `#individualizado h2` tem esse texto. Título vazio: aviso "não pode ficar vazio" perto do campo e nada é salvo.
   - **atalho:** na tela da lista, `#ind-mudar-titulo` abre Textos com `#grupo-individualizado` já aberto.

### D3. Arquivo novo `tests/individualizado.spec.js` (site)

Copiar para dentro do arquivo os ajudantes necessários (não são exportados): `isMobile`, `stats` e `imgOk` de `tests/site.spec.js`; `medeRede` de `tests/bugs.spec.js`; `cinza32` e `diferenca` de `tests/integracao.spec.js`. Ler `dados/site.padrao.json` para os valores esperados. Testes:

**Seção**
1. `#individualizado` existe e vem depois de `#resultados` e antes de `#cursos` na ordem do documento.
2. `#individualizado h2` tem o `titulo` do JSON; `.rotulo` tem o `rotulo`; `.ind-apoio` tem o `texto`.
3. O número de `figure.ind-item` é igual ao de itens do JSON, na mesma ordem de tipo (`data-tipo`); cada legenda tem o `rotulo`.
4. Fotos: toda `#individualizado img` tem `loading="lazy"`, `width`, `height` e `alt` não vazio; depois de rolar até a seção, toda foto tem `naturalWidth` maior que zero.
5. Cada foto com `antes_depois` verdadeiro tem `.ind-antes` com "Antes" e `.ind-depois` com "Depois"; nenhum `figure[data-tipo="video"]` tem `.ba-etq`.
6. Vídeos: para cada `#individualizado video`: `poster` preenchido e carregando (`imgOk`), `playsinline` presente, `preload` igual a `none`, sem `autoplay`; print do vídeo antes do play com média maior que 25 e desvio maior que 10 (sem tela preta), como nos testes de vídeo de `site.spec.js`.
7. Canto do vídeo livre: no primeiro vídeo da seção, centralizado na tela, `document.elementFromPoint(esquerda + 14, topo + 14)` é o próprio vídeo (mesmo teste do L03).
8. Pôster é o primeiro quadro: só no projeto `desktop`, e pulando (`test.skip`) se o `ffmpeg` não estiver instalado. Para cada vídeo do JSON, a diferença entre o pôster e o quadro 0 do mp4 (com `cinza32` e `diferenca`) é 5 ou menos.
9. Play: tocar no botão do primeiro vídeo da seção faz `currentTime` passar de 0,3 e o botão some; pausar faz o botão voltar. Seguir o mesmo padrão do teste "toca ao clicar no overlay" de `site.spec.js`.
10. Botão: `#individualizado-cta` tem `href` começando com `https://wa.me/5562984141116`, `target="_blank"` e `rel` com `noopener`.
11. Só celular: `#individualizado-grid` rola de lado (`scrollWidth` maior que `clientWidth`); o contador mostra "1 de N"; tocar na seta da direita faz `scrollLeft` passar de 10 e o contador mudar para "2 de N"; a página não tem rolagem lateral.
12. Só desktop: as setas da seção estão escondidas e `#individualizado-grid` não rola de lado (`scrollWidth` menor ou igual a `clientWidth` mais 1).

**Peso (só Chromium, como os testes T01 e T02)**
13. Home: nenhum byte de mp4 sem play, mesmo depois de rolar a página inteira devagar.
14. Home: peso da primeira carga de 1,5 MB ou menos (`medeRede('/index.html')`).
15. Home: o HTML de `/` tem 120 KB ou menos (`(await request.get('/')).body()` com `length` menor ou igual a `120 * 1024`).

**Cursos**
16. Há 3 `.curso`; os `h3` são, na ordem, os títulos do JSON; toda `.curso-carga` tem "Carga horária: 8 horas".
17. `#curso-metodo` não contém "ventosa" (o texto do elemento, mesmo fechado, via `textContent`).
18. `#curso-liposhape`: 1 `h4`, 6 `li`, sem a palavra "Módulos"; o primeiro `li` é "Liposhape/deslizamento com ventosa".
19. O link de WhatsApp do segundo curso, depois de `decodeURIComponent`, termina com a `mensagem_whatsapp` do JSON.
20. Só desktop: com `#curso-liposhape` aberto, `grid-template-columns` tem 1 coluna; com `#curso-metodo` aberto, tem 2.

**Depoimentos**
21. `#depoimentos-grid` tem 6 filhos; o texto do 5º contém "Desde 2019" e o do 6º contém "Você é luz".
22. O 6º depoimento não tem `span` dentro de `.dep-autor`; os outros 5 têm.

**Sitemap**
23. `/sitemap.xml` contém `<image:loc>` terminando em `assets/results/individualizado-1.webp`, `-2.webp`, `-3.webp`, `assets/posteres/individualizado-liposhape.webp` e `assets/posteres/individualizado-corrente.webp`.

### D4. `ROADMAP.md` (novo, na raiz)

Criar com este conteúdo (ajustar a data do dia):

```
# Roadmap — Studio Gabriela Santos

## Concluído
- Site em PHP gerado de JSON, painel da dona, redesenho na direção B (Monograma) e SEO técnico. Detalhes em RELATORIO-MELHORIAS.md e no histórico do git.

## Feito, aguardando aprovação do Vinicius e da dona
- Alterações da dona (dezembro de 2026): cursos com 8 horas, curso novo "Método Gabriela Santos - Liposhape", seção "Seu corpo é único" com fotos e vídeos editáveis pelo painel, dois depoimentos novos. Plano em .auditoria/planos/alteracoes-dona.md.
- Textos novos que a dona precisa aprovar: lista na seção 9 do plano.

## Pendente
- Publicar no domínio (só com aprovação do Vinicius; roteiro em PUBLICACAO.md).
- Depois de publicar: enviar o sitemap.xml no Search Console e no Bing.
```

O item das alterações só vai para "Concluído" depois que o Fechamento passar e o Vinicius aprovar.

### D5. `MELHORIAS.md`, seção 4 (esquema do JSON)

1. No exemplo de JSON, dentro de `home`, acrescentar uma linha resumida da chave nova, depois de `resultados`:
   `"individualizado": {"rotulo": "", "titulo": "", "texto": "", "itens": [{"id": "ind-foto-1", "tipo": "foto", "rotulo": "", "arquivo": "", "largura": 0, "altura": 0, "alt": "", "antes_depois": true}, {"id": "ind-video-1", "tipo": "video", "rotulo": "", "arquivo": "", "poster": "", "largura": 0, "altura": 0}]},`
2. Na tabela de limites, na linha `itens`, acrescentar `· individualizado 8`.
3. Nas regras, acrescentar: `**Tratamento individual (home.individualizado):** chave opcional na validação (versões antigas não têm). A ordem da lista é a ordem no site. Lista vazia esconde a seção. Vídeo sempre com poster.`

### Critérios de aceite do Lote D

- `node --check` sem erro nos 3 arquivos de teste.
- `npx playwright test --list` mostra os testes novos nos projetos certos (os de `individualizado.spec.js` em `desktop`, `iphone-webkit` e `iphone-chromium`; os de `painel.spec.js` nos projetos `painel-*`).
- Os testes novos usam só os seletores das seções 3.2 e 3.3.
- Nenhum arquivo fora da lista foi alterado.

---

## 8. Fechamento (sessão principal, depois dos 4 lotes)

Nesta ordem:

1. **Conteúdo guardado:** conferir se existe `site.json` em `.local/painel-dados/` e na pasta de dados da prévia "site-previa". Se existir, as listas dele escondem os cursos e depoimentos novos. Para a prévia local, apagar o `site.json` e a pasta `historico` (os testes do painel já fazem isso a cada teste). Se houver nele alguma edição que o Vinicius queira manter, avisar antes de apagar.
2. `php ferramentas/testar-nucleo.php` termina com "Tudo certo".
3. `npx playwright test` inteiro, nos 6 projetos. Tem de passar tudo, inclusive `tests/bugs.spec.js` T04 (arquivos de `assets/` em uso), T01 (fotos até 250 KB) e S2 (contraste de 4,5:1).
4. `php ferramentas/montar-publicacao.php`: o pacote é montado e a lista mostra os 7 arquivos de mídia novos e `parciais/midia-vertical.php`. Não publicar.
5. **Lighthouse de celular na home** (explorador): Desempenho 90 ou mais, LCP até 2,5 s, CLS até 0,1. O LCP estava em 2,49 s, sem folga. Rodar 3 vezes e usar a mediana. Se passar de 2,5 s, é P0: ver a seção 10.
6. **Prints** (explorador) da seção nova, dos cursos abertos e dos depoimentos, em 390 px e 1440 px, mais as telas novas do painel em 390 px. Revisão do auditor-ux contra o `GUIA-VISUAL.md`; ajustes voltam para o executor do lote dono do arquivo.
7. Revisão do diff (revisor).
8. Mostrar a prévia ao Vinicius com a lista da seção 9. Só depois da aprovação: mover o item do `ROADMAP.md` para "Concluído".

O arquivo `ferramentas/verificar-migracao.php` compara com o site antigo e não faz parte do aceite.

---

## 9. Textos que precisam de aprovação

Textos visíveis no site que **não vieram da dona**:

| # | Onde | Texto | Se não aprovar |
|---|---|---|---|
| 1 | Rótulo da seção nova | `Protocolo individualizado` | deixar vazio (o rótulo some) ou trocar no painel |
| 2 | Frase de apoio da seção nova | `Cada protocolo é montado depois de uma avaliação, de acordo com o que o seu corpo precisa.` | deixar vazio (o parágrafo some) |
| 3 | Legenda embaixo de cada foto e vídeo | `Liposhape` (2 fotos e 1 vídeo) e `Corrente Fortalecedora` (1 foto e 1 vídeo). São os nomes que ela já usa em Procedimentos | trocar no painel ou deixar vazio |
| 4 | Etiquetas sobre as 3 fotos | `Antes` e `Depois` (as mesmas palavras do comparador) | desligar o interruptor de cada foto no painel |
| 5 | Botão no fim da seção nova | reutiliza `Agendar pelo WhatsApp` (texto dela). A decisão de ter o botão é nossa | tirar o botão (1 linha em `index.php`) |
| 6 | Mensagem pronta do WhatsApp do curso novo | `Olá! Quero saber mais sobre o curso Método Gabriela Santos - Liposhape.` (mesmo padrão dos outros cursos) | editar no painel, em Textos, Cursos |

Não aparecem na tela, mas foram escritos por nós (leitor de tela e Google): os 3 textos alternativos das fotos (seção 3.1) e os nomes dos botões das setas.

Textos do painel (só a dona vê): estão todos escritos no Lote C.

Decisões para o Vinicius confirmar:

- **Posição e fundo:** depois de Resultados, antes de Cursos, em faixa marrom.
- **Vídeos da seção começam sem som** (`muted`), como os da página de resultados; a pessoa liga o som nos controles. Se os vídeos tiverem fala que importa, tirar o `muted` no parcial.
- **Limite de 8** fotos e vídeos na seção.
- **Sem item novo no menu.**
- **Título do curso com hífen** (`Método Gabriela Santos - Liposhape`), como foi passado. O resto do site usa travessão (`Ultrassom — quebra de gordura`).
- **Frase repetida:** "Seu corpo é único. Seu tratamento também deve ser." já aparece ao lado do vídeo do Sobre. Perguntar à dona se ela quer manter as duas. Este plano não mexe na antiga.

---

## 10. Riscos e o que fazer

| Risco | O que fazer |
|---|---|
| LCP da home passar de 2,5 s (estava em 2,49 s) | Confirmar com 3 medições. Se confirmar, não improvisar: avisar o Vinicius. Plano B já pensado: os 2 vídeos da seção deixam de existir no HTML inicial. No lugar entra a capa como `<img loading="lazy">` com o botão de play; o `<video>` (com `poster`, `playsinline`, `preload="none"`) só é criado pelo script no toque. Isso tira os 2 pôsteres da primeira carga. Muda o padrão dos vídeos, por isso precisa do ok dele. |
| Alguma foto nova com mais de 250 KB | O Lote A para e avisa. Não reconverter sem pedido. |
| Existir `site.json` com edições quando for publicar | As listas de cursos e depoimentos dele vencem as do padrão: a carga de 8 horas, o curso novo e os depoimentos não aparecem. A seção nova aparece (a chave não existe no arquivo antigo). Hoje a produção não tem `site.json`. Se passar a ter antes da publicação, avisar o Vinicius: carga horária e depoimentos dão para refazer pelo painel, mas o curso novo não (o painel não cria curso) e vai precisar de um passo de migração em `conteudo_migrar()`. |
| Emojis 🫣 e 🫶🏻 não aparecem em celulares antigos (antes de 2022) | Aceito: são as palavras da dona. Aparece um quadradinho no lugar, o texto continua legível. |
| Restaurar uma versão antiga pelo painel | Funciona: a validação da seção é opcional. O site volta a mostrar a seção do padrão, porque a versão antiga não tem a chave. |
| Dona envia foto que não é montagem | A foto aparece inteira (sem corte). Ela desliga as etiquetas no interruptor. Está na Ajuda. |
| Dois executores no mesmo arquivo | Não acontece se cada lote ficar na sua lista. Ajuste visual pedido pelo auditor volta para o lote dono do arquivo. |
