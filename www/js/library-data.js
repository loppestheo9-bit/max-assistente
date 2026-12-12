/* Biblioteca offline: [pergunta/tema, explicação]. Adicione itens livremente. */
const LIBRARY = {
  'Geografia': [
    ['Maior país do mundo', 'A Rússia, com cerca de 17 milhões de km².'],
    ['Maior país do Brasil em área', 'O Amazonas, com cerca de 1,5 milhão de km².'],
    ['Rio mais volumoso do mundo', 'O Rio Amazonas, que despeja mais água no oceano que qualquer outro.'],
    ['Continentes', 'América, Europa, África, Ásia, Oceania e Antártida.'],
    ['Oceanos', 'Pacífico (maior), Atlântico, Índico, Ártico e Antártico (Austral).'],
    ['Linha do Equador', 'Linha imaginária que divide a Terra em hemisférios Norte e Sul. Passa por Macapá (AP).'],
    ['Regiões do Brasil', 'Norte, Nordeste, Centro-Oeste, Sudeste e Sul. O Brasil tem 26 estados e o Distrito Federal.'],
    ['Montanha mais alta', 'Monte Everest, com cerca de 8.849 m, na cordilheira do Himalaia.']
  ],
  'História': [
    ['Descobrimento do Brasil', 'Em 22 de abril de 1500, a frota de Pedro Álvares Cabral chegou ao litoral da Bahia.'],
    ['Independência do Brasil', '7 de setembro de 1822, proclamada por Dom Pedro I.'],
    ['Abolição da escravatura', 'Lei Áurea, assinada pela princesa Isabel em 13 de maio de 1888.'],
    ['Proclamação da República', '15 de novembro de 1889, liderada pelo marechal Deodoro da Fonseca.'],
    ['Segunda Guerra Mundial', 'De 1939 a 1945. Aliados (EUA, URSS, Reino Unido...) contra o Eixo (Alemanha, Itália, Japão).'],
    ['Revolução Francesa', 'Começou em 1789; derrubou a monarquia absolutista e espalhou ideias de liberdade e igualdade.'],
    ['Chegada à Lua', 'Em 20 de julho de 1969, Neil Armstrong foi o primeiro humano a pisar na Lua (Apollo 11).']
  ],
  'Matemática': [
    ['Porcentagem', 'X% de um valor = valor × X ÷ 100. Ex.: 20% de 150 = 30.'],
    ['Regra de três', 'Se A está para B, assim como C está para X: X = B × C ÷ A.'],
    ['Área do retângulo', 'Base × altura.'],
    ['Área do círculo', 'π × raio². π ≈ 3,14.'],
    ['Teorema de Pitágoras', 'Em um triângulo retângulo: hipotenusa² = cateto² + cateto².'],
    ['Números primos', 'Divisíveis só por 1 e por eles mesmos: 2, 3, 5, 7, 11, 13, 17, 19, 23...'],
    ['Média aritmética', 'Soma dos valores dividida pela quantidade de valores.'],
    ['Frações', 'Para somar frações com denominadores diferentes, iguale os denominadores (MMC) e some os numeradores.']
  ],
  'Ciências': [
    ['Fotossíntese', 'Processo em que plantas usam luz, água e gás carbônico para produzir glicose e liberar oxigênio.'],
    ['Estados da matéria', 'Sólido, líquido e gasoso (e plasma, em altas temperaturas).'],
    ['Sistema Solar', 'Mercúrio, Vênus, Terra, Marte, Júpiter (maior), Saturno, Urano e Netuno.'],
    ['Célula', 'Menor unidade viva. Pode ser procarionte (sem núcleo) ou eucarionte (com núcleo).'],
    ['Água', 'Fórmula H₂O: dois átomos de hidrogênio e um de oxigênio. Ferve a 100 °C ao nível do mar.'],
    ['Gravidade', 'Força de atração entre massas. Na Terra, acelera objetos a cerca de 9,8 m/s².'],
    ['DNA', 'Molécula que guarda as informações genéticas dos seres vivos.']
  ],
  'Português': [
    ['Mas e mais', '"Mas" indica oposição (= porém). "Mais" indica quantidade.'],
    ['Por que, porque, por quê, porquê', 'Por que: perguntas. Porque: respostas. Por quê: fim de frase. Porquê: substantivo (o motivo).'],
    ['Mal e mau', '"Mal" é o oposto de "bem". "Mau" é o oposto de "bom".'],
    ['Crase', 'Fusão de "a" preposição + "a" artigo: "Vou à escola". Não se usa antes de palavras masculinas.'],
    ['Sujeito e predicado', 'Sujeito é de quem se fala; predicado é o que se diz sobre ele.'],
    ['Há e a (tempo)', '"Há" para tempo passado (há dois dias); "a" para futuro ou distância (daqui a dois dias).']
  ],
  'Inglês': [
    ['Cumprimentos', 'Hello (olá), Good morning (bom dia), Good afternoon (boa tarde), Good night (boa noite).'],
    ['Verbo to be', 'I am, you are, he/she/it is, we are, they are.'],
    ['Dias da semana', 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.'],
    ['Perguntas', 'What (o quê), Where (onde), When (quando), Why (por quê), Who (quem), How (como).'],
    ['Frases úteis', 'Thank you (obrigado), Please (por favor), Excuse me (com licença), I don\'t understand (não entendo).'],
    ['Números', 'One, two, three, four, five, six, seven, eight, nine, ten.']
  ],
  'Tecnologia': [
    ['Inteligência artificial', 'Área da computação que cria sistemas capazes de aprender padrões e realizar tarefas como conversar e reconhecer imagens.'],
    ['Internet', 'Rede mundial de computadores interligados que trocam dados por protocolos como TCP/IP.'],
    ['Wi‑Fi x dados móveis', 'Wi‑Fi usa um roteador local; dados móveis usam a rede da operadora (4G/5G).'],
    ['Nuvem', 'Armazenamento e processamento em servidores na internet, acessíveis de qualquer lugar.'],
    ['Android', 'Sistema operacional móvel do Google, baseado em Linux.']
  ],
  'Informática': [
    ['Hardware e software', 'Hardware é a parte física; software são os programas.'],
    ['Memória RAM', 'Memória temporária e rápida usada pelos programas em execução. Apaga ao desligar.'],
    ['Atalhos úteis (Windows)', 'Ctrl+C copiar, Ctrl+V colar, Ctrl+Z desfazer, Win+D área de trabalho, Alt+Tab alternar janelas.'],
    ['Senha forte', 'Use frases longas, misture letras, números e símbolos, e não repita senhas entre sites.'],
    ['Backup', 'Cópia de segurança dos arquivos. Regra 3‑2‑1: 3 cópias, 2 mídias, 1 fora de casa.']
  ],
  'Capitais do mundo': [
    ['Brasil','Brasília'],['Argentina','Buenos Aires'],['Chile','Santiago'],['Peru','Lima'],['Colômbia','Bogotá'],['Uruguai','Montevidéu'],['Paraguai','Assunção'],['Bolívia','Sucre (constitucional) e La Paz (sede do governo)'],['Venezuela','Caracas'],['Estados Unidos','Washington, D.C.'],['Canadá','Ottawa'],['México','Cidade do México'],['Portugal','Lisboa'],['Espanha','Madri'],['França','Paris'],['Itália','Roma'],['Alemanha','Berlim'],['Reino Unido','Londres'],['Rússia','Moscou'],['China','Pequim'],['Japão','Tóquio'],['Coreia do Sul','Seul'],['Índia','Nova Délhi'],['Austrália','Camberra'],['Egito','Cairo'],['África do Sul','Pretória (executiva), Cidade do Cabo e Bloemfontein'],['Nigéria','Abuja'],['Angola','Luanda'],['Moçambique','Maputo'],['Turquia','Ancara'],['Grécia','Atenas'],['Holanda (Países Baixos)','Amsterdã'],['Suíça','Berna'],['Suécia','Estocolmo'],['Noruega','Oslo'],['Irlanda','Dublin'],['Israel','Jerusalém (reconhecimento internacional limitado)'],['Arábia Saudita','Riad'],['Indonésia','Jacarta'],['Tailândia','Bangkok']
  ],
  'Cultura geral': [
    ['Maior festa popular do Brasil', 'O Carnaval, com destaque para Rio de Janeiro, Salvador, Recife e Olinda.'],
    ['Sete maravilhas do mundo moderno', 'Cristo Redentor, Machu Picchu, Chichén Itzá, Coliseu, Taj Mahal, Petra e Muralha da China.'],
    ['Copas do Brasil', 'O Brasil é pentacampeão mundial: 1958, 1962, 1970, 1994 e 2002.'],
    ['Machado de Assis', 'Escritor brasileiro, fundador da Academia Brasileira de Letras. Obras: Dom Casmurro, Memórias Póstumas de Brás Cubas.'],
    ['Folclore brasileiro', 'Saci, Curupira, Boitatá, Iara, Mula sem cabeça, Boto cor‑de‑rosa.']
  ],
  'Cinema': [
    ['Primeira exibição de cinema', 'Em 1895, em Paris, pelos irmãos Lumière.'],
    ['Oscar', 'Principal prêmio do cinema dos EUA, entregue pela Academia de Artes e Ciências Cinematográficas desde 1929.'],
    ['Cinema brasileiro', 'Filmes marcantes: O Pagador de Promessas (Palma de Ouro, 1962), Central do Brasil, Cidade de Deus, Ainda Estou Aqui (Oscar de filme internacional, 2025).'],
    ['Roteiro', 'Documento com cenas, ações e diálogos. Estrutura clássica em 3 atos: apresentação, conflito e resolução.'],
    ['Plano e enquadramento', 'Plano geral mostra o ambiente; plano médio, da cintura para cima; close, o rosto.']
  ],
  'Teatro': [
    ['Origem do teatro', 'Grécia Antiga, em festivais em honra a Dionísio. Gêneros: tragédia e comédia.'],
    ['Shakespeare', 'Dramaturgo inglês: Romeu e Julieta, Hamlet, Macbeth, Otelo.'],
    ['Teatro brasileiro', 'Nomes importantes: Nelson Rodrigues, Ariano Suassuna (Auto da Compadecida), Martins Pena.'],
    ['Termos de palco', 'Proscênio (frente do palco), coxia (bastidores laterais), ribalta (luzes da frente).'],
    ['Improviso', 'Técnica em que a cena é criada na hora, sem texto decorado.']
  ],
  'Conhecimentos gerais': [
    ['Velocidade da luz', 'Cerca de 300.000 km por segundo.'],
    ['Maior animal', 'A baleia‑azul, que pode passar de 30 metros.'],
    ['Ossos do corpo humano', 'Um adulto tem 206 ossos.'],
    ['Idiomas mais falados', 'Inglês, mandarim, hindi e espanhol estão entre os mais falados do mundo.'],
    ['Ano bissexto', 'Tem 366 dias (29 de fevereiro). Acontece a cada 4 anos, com exceções nos anos centenários.']
  ]
};
