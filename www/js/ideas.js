/* Gerador de Ideias — "Regras Aqui": histórias curtas (1 a 3 min) com regras absurdas.
   Combina peças diferentes e evita repetir as últimas regras usadas. */
const Ideas = (() => {
  const rules = [
    ['ninguém pode falar a palavra SIM', 'falar SIM'],
    ['é proibido sorrir depois das 18h', 'sorrir à noite'],
    ['todo mundo precisa andar de costas às terças', 'andar de frente numa terça'],
    ['quem espirra vira prefeito por um dia', 'espirrar'],
    ['é crime ter a mesma cor de roupa que o vizinho', 'combinar a roupa com o vizinho'],
    ['as pessoas só podem falar cantando', 'falar normalmente'],
    ['cada pessoa só pode dizer 100 palavras por dia', 'passar das 100 palavras'],
    ['é proibido dormir em camas', 'dormir numa cama'],
    ['quem mente fica com o cabelo azul na hora', 'mentir'],
    ['ninguém pode chegar atrasado nem um segundo', 'se atrasar'],
    ['todo aniversário precisa ser comemorado em silêncio absoluto', 'fazer barulho em aniversário'],
    ['é proibido dizer o próprio nome', 'dizer o próprio nome'],
    ['a moeda oficial é elogio sincero', 'elogiar sem sinceridade'],
    ['ninguém pode olhar para o céu', 'olhar para cima'],
    ['todo mundo troca de casa por sorteio toda semana', 'se recusar a mudar'],
    ['quem perde no par ou ímpar tem que obedecer o vencedor por uma hora', 'desobedecer depois de perder'],
    ['é proibido ter medo', 'demonstrar medo'],
    ['o relógio da praça decide quem pode falar', 'falar fora do seu horário'],
    ['os gatos são os juízes da cidade', 'desrespeitar um gato'],
    ['é proibido ficar triste em público', 'chorar na rua'],
    ['todo mundo precisa usar o sapato trocado', 'usar o sapato certo'],
    ['as crianças mandam e os adultos obedecem', 'um adulto dar ordem'],
    ['quem bocejar tem que contar um segredo', 'bocejar'],
    ['é proibido usar a cor vermelha', 'vestir vermelho'],
    ['ninguém pode dizer "tchau"', 'se despedir'],
    ['todo pedido de desculpa custa um dente de ouro', 'pedir desculpa'],
    ['as pessoas envelhecem ao contrário', 'ficar mais velho'],
    ['quem ganha uma discussão perde a voz por um dia', 'ganhar uma discussão'],
    ['é proibido guardar segredos', 'esconder algo'],
    ['o último a acordar vira o vilão oficial do dia', 'acordar por último'],
    ['quem tropeça precisa pedir desculpas ao chão em voz alta', 'tropeçar calado'],
    ['é proibido terminar uma frase', 'terminar uma frase'],
    ['todo mundo tem que falar a verdade às sextas-feiras', 'mentir numa sexta'],
    ['quem ri primeiro paga a conta de todo mundo', 'rir primeiro'],
    ['é proibido correr, nem em emergência', 'correr'],
    ['cada morador só pode usar uma cor de roupa a vida inteira', 'trocar de cor'],
    ['o celular só funciona se você estiver pulando', 'usar o celular parado'],
    ['ninguém pode ter mais amigos que o prefeito', 'fazer um amigo novo'],
    ['é proibido chamar alguém pelo nome, só por apelido', 'chamar alguém pelo nome'],
    ['quem perde algo precisa morar no lugar onde perdeu', 'perder um objeto'],
    ['os relógios andam ao contrário e quem chega cedo é punido', 'chegar cedo'],
    ['toda comida precisa ser comida de olhos fechados', 'abrir o olho comendo'],
    ['quem fala alto vira estátua por uma hora', 'gritar'],
    ['o dinheiro perde valor se você contar pra alguém quanto tem', 'falar quanto ganha'],
    ['é proibido ter sonhos à noite', 'sonhar'],
    ['quem completa 18 anos precisa escolher uma palavra para nunca mais falar', 'falar a palavra escolhida'],
    ['os idosos são obrigados a ir para a escola e as crianças a trabalhar', 'trocar de papel'],
    ['é proibido dizer "eu te amo" mais de uma vez na vida', 'repetir eu te amo'],
    ['toda mentira contada vira realidade no dia seguinte', 'mentir sem pensar'],
    ['ninguém pode olhar no espelho', 'se olhar no espelho'],
    ['quem perde no jogo da escola perde também o próprio nome', 'perder o jogo'],
    ['as portas só abrem com um elogio', 'abrir porta sem elogiar'],
    ['é proibido ficar sozinho', 'ficar sozinho'],
    ['a cidade inteira dorme de dia e vive à noite', 'sair de dia'],
    ['quem não responde uma mensagem em 1 minuto é multado', 'demorar pra responder'],
    ['é proibido assobiar porque acorda algo embaixo da cidade', 'assobiar'],
    ['cada casa só pode ter um sapato por pessoa', 'ter dois pares'],
    ['quem ganha na loteria precisa dar tudo pro vizinho', 'ganhar na loteria'],
    ['é proibido falar com estranhos, e todo mundo é estranho', 'puxar conversa']
  ];
  const heroes = ['um entregador novato', 'uma senhora de 80 anos muito teimosa', 'um menino de 9 anos curioso', 'uma turista desavisada', 'o padeiro mais honesto da cidade', 'uma policial recém-chegada', 'um influenciador desesperado por seguidores', 'um professor rabugento', 'uma noiva no dia do casamento', 'um gêmeo que vive sendo confundido', 'o novo prefeito', 'uma médica de plantão', 'um cachorro que entende tudo', 'um mágico fracassado', 'uma adolescente rebelde', 'um youtuber que filma tudo', 'um vendedor de picolé', 'uma avó que não sabe da regra', 'um gari que vê tudo', 'um casal recém-mudado', 'um aluno que sempre tira zero', 'um motorista de ônibus', 'uma cantora que não pode cantar', 'um ladrão arrependido', 'um robô de entrega'];
  const problems = ['precisa responder uma pergunta sem poder quebrar a regra', 'quebra a regra sem querer na frente de todo mundo', 'descobre que vai ser julgado amanhã', 'precisa salvar alguém e a única saída é quebrar a regra', 'percebe que só ele não conhece a regra', 'é desafiado em público a provar que segue a regra', 'tem 24 horas para mudar a regra ou ser expulso', 'descobre uma brecha na regra que ninguém percebeu', 'é o único que pode quebrar a regra sem punição — e ninguém sabe por quê', 'tem que esconder um amigo que quebrou a regra', 'precisa vencer um concurso que exige quebrar a regra', 'acorda e percebe que a regra mudou só pra ele'];
  const twists = ['o criador da regra é a pessoa que mais a quebra em segredo', 'a regra foi criada por causa de um acidente com o próprio protagonista no passado', 'todos na cidade quebram a regra quando ninguém está olhando', 'a regra nunca existiu oficialmente — era só um boato', 'quem fiscaliza a regra é uma criança', 'quebrar a regra era o teste para virar líder da cidade', 'a punição na verdade é um prêmio disfarçado', 'a cidade inteira estava sendo filmada como reality show', 'o protagonista é quem criou a regra e perdeu a memória', 'a regra protegia a cidade de algo muito pior', 'o castigo nunca foi aplicado em ninguém — todos fingiam', 'quem denunciou o protagonista foi ele mesmo, sonâmbulo', 'a regra era um código para uma fuga em massa'];
  const endings = ['A regra muda, mas uma nova regra ainda mais absurda aparece na última cena.', 'O protagonista vira o novo guardião da regra.', 'Todos quebram a regra juntos e nada acontece — ou será que acontece?', 'O protagonista vai embora e, na cidade vizinha, a regra é exatamente o oposto.', 'O público descobre que o narrador era o vilão o tempo todo.', 'A cidade cancela todas as regras, menos uma.', 'Corte seco: o espectador percebe que está na cidade também.', 'O protagonista quebra a regra de propósito e vira herói.', 'Tudo recomeça no dia seguinte, mas agora com o protagonista fiscalizando.', 'A última fala revela a regra da próxima cidade (gancho para a parte 2).'];
  const hooks = ['Imagina morar numa cidade onde %R.', 'Nessa cidade, %R. E hoje alguém vai quebrar essa regra.', 'Se você entrasse nessa cidade, teria 10 segundos pra descobrir que %R.', 'Nessa cidade, %R. Parece fácil, até você tentar.', 'Nessa cidade, %R. E quem quebrou primeiro foi a pessoa que menos devia.', 'Ninguém te avisa, mas nessa cidade %R.', 'Essa é a cidade mais estranha do mundo: %R.'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function generate() {
    const recent = Store.get('ideas.recent', []);
    let i, tries = 0;
    do { i = Math.floor(Math.random() * rules.length); } while (recent.includes(i) && tries++ < 50);
    Store.set('ideas.recent', [i, ...recent].slice(0, 15));
    const [rule, breakAct] = rules[i], hero = pick(heroes), prob = pick(problems), tw = pick(twists), end = pick(endings);
    const dur = pick(['1 min', '1 min 30 s', '2 min', '2 min 30 s', '3 min']);
    const title = 'Nessa cidade, ' + rule;
    return {
      title, dur,
      text:
`🎬 ${title.toUpperCase()}
Duração sugerida: ${dur}

1. GANCHO (0–5 s)
${pick(hooks).replace('%R', rule)}

2. A REGRA
Mostre a cidade funcionando com a regra: placas, pessoas se policiando, o castigo para quem for pego por ${breakAct}.

3. PERSONAGEM PRINCIPAL
${hero[0].toUpperCase() + hero.slice(1)}.

4. PROBLEMA
O personagem ${prob}.

5. DESENVOLVIMENTO
Tensão crescente: tentativas de escapar, quase ser pego por ${breakAct}, plateia de moradores julgando.

6. REVIRAVOLTA
Descobre-se que ${tw}.

7. FINAL SURPREENDENTE
${end}

💬 CTA: "Você sobreviveria nessa cidade? Comenta aí."`
    };
  }
  return { generate };
})();
