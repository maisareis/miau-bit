# Miau & Bit — O Quintal das Ideias

Portal infantil de histórias, lógica e segurança digital, idealizado por **Maisa Araujo**, para crianças a partir de 6 anos.

A proposta é aprender brincando, com personagens, descobertas e desafios integrados às aventuras.

## O que tem no portal

- **O Quintal das Ideias:** uma coleção de 15 jogos e 32 fases, com estrelas, novas aventuras e conquistas.
- **A Grande Aventura:** um jogo de plataforma com Miau e Luma, dez mundos, 50 fases e uma dimensão secreta.
- **Histórias animadas:** episódios do Miau & Bit disponíveis no YouTube.
- **Instalação como aplicativo:** disponível nos navegadores compatíveis, com acesso offline aos jogos após o download dos arquivos.

As atividades exploram instruções, sequências, padrões, resolução de problemas e cuidados no mundo digital. Python, SQL, redes e permissões são apresentados por meio de simulações visuais.

## Publicação no GitHub Pages

1. Envie os arquivos do projeto para a raiz do repositório `miau-bit`, mantendo a estrutura das pastas, incluindo `assets`, `licenses` e `grande-aventura`.
2. Mantenha o arquivo `CNAME` com o domínio `miauebit.com.br`.
3. Ao atualizar o conteúdo, altere `CACHE_NAME` em `sw.js` para um nome novo, começando com `miau-bit-pwa-`.
4. Aguarde a publicação do GitHub Pages e abra o portal com internet para receber a atualização.

Se o aplicativo ainda mostrar a versão anterior, feche e abra novamente. O botão **Atualizar aplicativo**, em **Para quem cuida**, também pode ser usado quando houver uma atualização pendente.

## Progresso e uso offline

As estrelas e o progresso ficam salvos no próprio navegador e são preservados nas atualizações. Não há sincronização entre aparelhos, navegadores ou domínios.

Os jogos funcionam offline depois que seus arquivos são baixados. Os episódios do YouTube precisam de conexão com a internet. A leitura em voz alta depende das vozes disponíveis no aparelho.

## Desenvolvimento

Projeto desenvolvido com HTML, CSS e JavaScript, sem etapa de compilação. Para executar localmente, sirva a pasta com um servidor HTTP.

O arquivo `sw.js` gerencia o cache dos arquivos para uso offline. Uma nova versão só é ativada após concluir o download do pacote.

## Autoria e condições de uso

Projeto Criado e desenvolvido por **Maisa Araujo**.

As condições de uso estão em [autoria.html](autoria.html), e o aviso de direitos está em [LICENSE.txt](LICENSE.txt).

As licenças das fontes e de outros materiais de terceiros estão na pasta `licenses/`.

## Atualização — 09/12/2026

- Episódios: todos os vídeos das três playlists do canal, com miniaturas locais e texto alternativo; novo filtro "Descobertas no Quintal". Vídeos fora das playlists não aparecem no portal.
- Leitura em voz alta: passa a usar somente vozes do próprio aparelho (`voz-local.js`). Se o aparelho não tiver voz local em português, o botão de leitura não aparece. Nenhum texto é enviado pela internet.
- O jogo "Conexão Secreta" foi retirado do portal.
- Novo jogo em `novas-aventuras/planeta-dos-robos/`: "A Aventura dos Robôs" (3 zonas de lógica e segurança, sem tempo, sem texto livre, tudo local). Guarda só a melhor pontuação deste aparelho (`miau-bit-planeta-robos-*`), incluída na exportação de conquistas.
- Cache do aplicativo atualizado (`v32`).

## Atualização de episódios e miniaturas — 27/11/2026

A seção Episódios reúne os vídeos das playlists do canal Miau & Bit (Guardiões do Mundo Digital, Pequenos Programadores e Descobertas no Quintal), com miniaturas locais. Os cartões do Farol das Nuvens, Circuito do Bit e Travessia da Luma seguem as ilustrações e o acabamento dos demais jogos.

Publique na mesma pasta e domínio, substituindo os arquivos e mantendo a estrutura das pastas. Esta atualização mantém os identificadores dos jogos e as chaves de armazenamento existentes: estrelas, fases e progresso continuam salvos no mesmo navegador e aparelho. Abra com internet para receber a nova versão.

A página inicial destaca Nico e o Jogador Misterioso e Tico, o Robô que Guardava Tudo. Na página A turma, os dois aparecem em Amigos do quintal, depois de Miau, Bit e Luma, com apresentações e links para seus episódios.


## Prévia das melhorias do portal

Esta cópia foi preparada para avaliação antes da publicação.

- A entrada tem os botões “Quero jogar” e “Quero assistir”.
- Os episódios podem ser escolhidos por série. O Jogo Curioso Demais e Tico e o Caminho Embaralhado aparecem com a indicação “Novo” e miniaturas locais.
- A Missão do Quintal apresenta escolhas de faz de conta com Luma, Nico e Tico, explicações e uma aventura relacionada. A missão é independente das estrelas dos jogos.
- Em “Para quem cuida”, “Guardar uma cópia” baixa um arquivo de conquistas. “Recuperar conquistas” permite conferir o arquivo antes de juntar seus avanços aos deste aparelho.

A recuperação mantém a união das estrelas, o maior avanço de cada fase e mundo e as pistas concluídas da corrida. Ela inclui a Grande Aventura e o Coração das Dimensões. Os arquivos são lidos e escritos neste aparelho; não são enviados a um servidor. O contador de visitas não faz parte da cópia.

Depois de recuperar conquistas, reabra as aventuras que estavam em outra aba. O progresso pertence ao navegador e endereço usados: uma prévia tem seu próprio armazenamento. A publicação no endereço habitual mantém o armazenamento já existente.


## Dois jogos novos nesta prévia

O Labirinto dos Anúncios e O Teatro do Tico aparecem na página inicial e em Aventuras, com três fases cada. Podem ser abertos diretamente em `novos-jogos/labirinto.html` e `novos-jogos/teatro.html`. As propagandas do labirinto são simulações, sem links externos, downloads ou formulários.

O progresso destes jogos usa `miau-bit-labirinto-anuncios-v1` e `miau-bit-teatro-tico-v1` e entra na cópia de conquistas. A coleção de quinze estrelas, suas fases e os desbloqueios anteriores continuam preservados.

No Teatro do Tico, o comando Dizer olá toca uma fala robótica em português brasileiro, incluída no próprio jogo para funcionar offline. O botão Voz do Tico permite ligar ou desligar o som; a sequência espera a fala terminar antes de continuar.


## A Fábrica de Bolhas do Tico

Em `novos-jogos/bolhas.html`, seis desafios apresentam condições, testes, correção de regras e repetições. A criança escolhe o que fazer com cada bolha; tamanho e desenho permitem jogar sem depender apenas das cores. O jogo tem dicas, controles por toque e teclado, leitura da missão conforme as vozes do aparelho e efeitos sonoros opcionais. Os arquivos e as fontes são locais para permitir uso offline depois de atualizar o aplicativo.

O progresso usa somente a chave `miau-bit-fabrica-bolhas-v1` (de zero a seis) e participa de Guardar uma cópia e Recuperar conquistas. A importação conserva o maior avanço. A coleção de quinze estrelas, os desbloqueios e os jogos existentes mantêm seus dados e identificadores. O novo jogo aparece em Início e Aventuras, sem selo Novo.
