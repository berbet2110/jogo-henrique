// Conteúdo que já vem com o jogo (5º ano – Geografia).
// Novos conteúdos entram pela Área de Conteúdo (pacotes .json), sem precisar mexer aqui.
const CONTEUDO_BASE = {
  "versao": 1,
  "unidades": [
    {
      "id": "geo5-transportes",
      "ano": 5,
      "materia": "Geografia",
      "titulo": "Transportes",
      "icone": "🚚",
      "cor": "#ff8a1f",
      "descricao": "Modais, história dos transportes e impactos ambientais",
      "resumo": "# Transportes\n## Para que servem?\nOs meios de transporte ==ligam lugares diferentes==, levando **pessoas** e **mercadorias**. Aviões, navios, trens, caminhões e carros são alguns exemplos.\n## Os transportes ao longo do tempo\n- A ==invenção da roda== e a ==domesticação de animais== (bois, camelos e cavalos) mudaram a forma de viver e de trabalhar.\n- Hoje existem tecnologias como **GPS** e **computador de bordo**, que deixam os transportes mais seguros, econômicos e menos poluentes.\n- Em 1500, Cabral levou **44 dias** de caravela de Portugal até o Brasil. Hoje, de navio, são uns **10 dias**. De avião, cerca de **8 horas**!\n- Os **bondes elétricos** foram usados até a década de 1960 e depois foram trocados por **ônibus**.\n- O trem elétrico de alta velocidade chega a **300 km/h** e polui menos.\n## Os 5 modais de transporte\n**Modal** é a forma como o transporte é feito.\n- 🛣️ **Rodoviário**: carros, ônibus, caminhões e motos em estradas. ==O mais usado no Brasil.== Bom para distâncias curtas e médias, mas é caro de manter e polui muito.\n- ✈️ **Aéreo**: aviões e helicópteros. ==O mais rápido==, liga o mundo todo, mas é caro.\n- 🚆 **Ferroviário**: trens, metrôs e bondes sobre trilhos. Existe há uns 200 anos. Leva muita carga por longas distâncias. Risco: ==descarrilamento==.\n- 🚢 **Hidroviário**: navios, barcos e balsas em rios, lagos e mares. Leva cargas pesadas (grãos, máquinas, combustíveis). É barato, mas ==lento==. Risco: vazamento de petróleo.\n- 🛢️ **Dutoviário**: tubos (dutos) que levam ==só cargas==: petróleo, gás e minérios. É caro de construir, e os minerodutos gastam muita água.\n## Transportes no Brasil\n- Há uns 70 anos, o governo incentivou carros, ônibus e caminhões. Por isso o ==rodoviário virou o principal==.\n- **Ferrovias**: cresceram com o **café** do Sudeste, levado até o porto de Santos. Hoje são cerca de **20%** do transporte e levam **soja e minérios**.\n- **Hidrovias**: temos a maior bacia hidrográfica do mundo, a **Amazônica**. Dos cerca de 60 mil km de rios navegáveis, usamos menos de 18 mil.\n- **Aéreo**: mais de 112 milhões de viagens em 2023.\n- **Dutovias**: a maior leva gás natural da **Bolívia até o Rio Grande do Sul** (3.150 km).\n## Impactos ambientais\n- **Poluição do ar**: queima de combustíveis. Os transportes são cerca de **15%** da poluição mundial.\n- **Poluição do solo**: acidentes com caminhões, trens e dutos que derramam produtos tóxicos.\n- **Poluição da água**: vazamentos de petróleo e lixo jogado por embarcações.\n- **Alteração na paisagem**: construir estradas, ferrovias e portos pode desmatar, como na ==Transamazônica== (década de 1970).\n> Dica: trens elétricos e ônibus elétricos poluem menos!",
      "fotos": [],
      "perguntas": [
        {
          "tipo": "mc",
          "p": "Como também são chamados os diferentes tipos de meios de transporte?",
          "ops": [
            "Modais de transporte",
            "Rotas de transporte",
            "Fontes de transporte",
            "Redes elétricas"
          ],
          "exp": "Modal é a forma como o transporte é feito: rodoviário, aéreo, ferroviário, hidroviário e dutoviário."
        },
        {
          "tipo": "mc",
          "p": "Qual é o modal de transporte MAIS utilizado no Brasil?",
          "ops": [
            "Rodoviário",
            "Ferroviário",
            "Hidroviário",
            "Aéreo"
          ],
          "exp": "Há cerca de 70 anos, políticas públicas incentivaram carros, ônibus e caminhões. Por isso o rodoviário virou o mais extenso e importante do país."
        },
        {
          "tipo": "mc",
          "p": "Qual é o modal MAIS RÁPIDO, que conecta diferentes regiões do planeta?",
          "ops": [
            "Aéreo",
            "Rodoviário",
            "Hidroviário",
            "Dutoviário"
          ],
          "exp": "O aéreo (aviões e helicópteros) é o mais rápido, mas tem alto custo e usa um combustível específico que causa impactos ao ambiente."
        },
        {
          "tipo": "mc",
          "p": "Qual modal transporta APENAS cargas, por meio de tubulações?",
          "ops": [
            "Dutoviário",
            "Ferroviário",
            "Hidroviário",
            "Rodoviário"
          ],
          "exp": "O dutoviário usa dutos (tubos) para levar petróleo, gás e alguns minérios. Tem custo de implantação elevado."
        },
        {
          "tipo": "mc",
          "p": "Qual modal usa navios, barcos e balsas em rios, lagos e oceanos?",
          "ops": [
            "Hidroviário",
            "Dutoviário",
            "Aéreo",
            "Ferroviário"
          ],
          "exp": "O hidroviário é indicado para cargas pesadas (grãos, máquinas, combustíveis) em médias e longas distâncias. É barato, mas lento."
        },
        {
          "tipo": "mc",
          "p": "Trens, metrôs e bondes fazem parte de qual modal?",
          "ops": [
            "Ferroviário",
            "Rodoviário",
            "Hidroviário",
            "Dutoviário"
          ],
          "exp": "O ferroviário usa veículos sobre trilhos. Foi desenvolvido há cerca de 200 anos e é um dos modais mais antigos."
        },
        {
          "tipo": "mc",
          "p": "Qual é uma DESVANTAGEM do transporte ferroviário?",
          "ops": [
            "Risco de descarrilamento (o trem sair dos trilhos)",
            "Não consegue levar cargas pesadas",
            "É o modal mais caro de todos",
            "Só funciona em rios"
          ],
          "exp": "Por causa do risco de descarrilamento, evita-se construir trilhos em trajetos muito tortuosos (cheios de curvas)."
        },
        {
          "tipo": "mc",
          "p": "Para que tipo de distância o modal rodoviário é mais adequado?",
          "ops": [
            "Distâncias curtas e médias",
            "Somente longas distâncias",
            "Viagens entre continentes",
            "Apenas dentro de casa"
          ],
          "exp": "O rodoviário é pouco eficiente para longas distâncias, tem limites para cargas pesadas, exige muito investimento em estradas e gera muitos poluentes."
        },
        {
          "tipo": "mc",
          "p": "Qual é um risco ambiental do transporte hidroviário?",
          "ops": [
            "Vazamento de petróleo no mar",
            "Descarrilamento",
            "Queimadas nas florestas",
            "Congestionamento nas estradas"
          ],
          "exp": "Navios que transportam petróleo podem sofrer acidentes e causar vazamentos que poluem oceanos e praias."
        },
        {
          "tipo": "mc",
          "p": "Os minerodutos, que transportam minérios por tubos, gastam muito…",
          "ops": [
            "Água",
            "Carvão",
            "Gasolina",
            "Eletricidade solar"
          ],
          "exp": "Os minerodutos usam grande quantidade de água para empurrar os minérios pelas tubulações."
        },
        {
          "tipo": "mc",
          "p": "Quais dois marcos transformaram a forma como os seres humanos se deslocavam e trabalhavam?",
          "ops": [
            "A invenção da roda e a domesticação de animais",
            "O avião e o celular",
            "O GPS e o computador",
            "O metrô e o ônibus"
          ],
          "exp": "A roda facilitou levar pessoas e cargas. Animais como bois, camelos e cavalos ajudaram no transporte e na agricultura."
        },
        {
          "tipo": "mc",
          "p": "Em 1500, quanto tempo Pedro Álvares Cabral levou de Portugal até as terras que formariam o Brasil?",
          "ops": [
            "44 dias",
            "8 horas",
            "10 dias",
            "1 ano"
          ],
          "exp": "Com caravelas foram 44 dias! Hoje um navio faz o trajeto em uns 10 dias, e um avião em cerca de 8 horas."
        },
        {
          "tipo": "mc",
          "p": "Hoje, de avião, quanto tempo leva a viagem entre Portugal e Brasil?",
          "ops": [
            "Cerca de 8 horas",
            "Cerca de 44 dias",
            "Cerca de 10 dias",
            "Cerca de 3 meses"
          ],
          "exp": "O avião mostra como a evolução dos transportes encurtou as viagens: de 44 dias (caravela) para umas 8 horas."
        },
        {
          "tipo": "mc",
          "p": "Os bondes elétricos foram usados em cidades brasileiras até a década de 1960. Por qual veículo foram substituídos?",
          "ops": [
            "Ônibus",
            "Metrô",
            "Avião",
            "Navio"
          ],
          "exp": "Com a modernização, veículos antigos foram trocados por outros. Os bondes deram lugar aos ônibus."
        },
        {
          "tipo": "mc",
          "p": "As ferrovias brasileiras foram impulsionadas no século XX pela produção de…",
          "ops": [
            "Café, na região Sudeste",
            "Soja, na região Norte",
            "Petróleo, no mar",
            "Borracha, no Sul"
          ],
          "exp": "Os trens levavam o café das fazendas até os portos exportadores, principalmente o porto de Santos (SP)."
        },
        {
          "tipo": "mc",
          "p": "Hoje, as ferrovias brasileiras são usadas principalmente para transportar…",
          "ops": [
            "Soja e minérios",
            "Turistas para a praia",
            "Cartas e encomendas pequenas",
            "Gás de cozinha em botijões"
          ],
          "exp": "A rede ferroviária é cerca de 20% da matriz de transporte do Brasil e leva produtos do setor primário, como soja e minérios."
        },
        {
          "tipo": "mc",
          "p": "A principal e maior dutovia do Brasil transporta gás natural de onde até onde?",
          "ops": [
            "Da Bolívia até o Rio Grande do Sul",
            "Do Amazonas até a Bahia",
            "Do Rio de Janeiro até Portugal",
            "De São Paulo até o Acre"
          ],
          "exp": "Esse gasoduto tem cerca de 3.150 km de extensão."
        },
        {
          "tipo": "mc",
          "p": "Qual é a maior bacia hidrográfica do mundo, que fica no Brasil?",
          "ops": [
            "Bacia Amazônica",
            "Bacia do Rio Doce",
            "Bacia do Paraopeba",
            "Bacia do Tietê"
          ],
          "exp": "Mesmo com tantos rios, o transporte hidroviário é pouco aproveitado no Brasil."
        },
        {
          "tipo": "mc",
          "p": "Qual é a principal causa da poluição do ar provocada pelos meios de transporte?",
          "ops": [
            "A queima de combustíveis por carros, caminhões, ônibus, aviões e navios",
            "O uso de bicicletas",
            "A energia solar",
            "O plantio de árvores"
          ],
          "exp": "A queima de combustíveis solta gases tóxicos. Os transportes respondem por cerca de 15% da poluição mundial."
        },
        {
          "tipo": "mc",
          "p": "A Rodovia Transamazônica, construída na década de 1970, causou que impacto na Floresta Amazônica?",
          "ops": [
            "Desmatamento",
            "Aumento da floresta",
            "Fim das queimadas",
            "Limpeza dos rios"
          ],
          "exp": "Construir rodovias, ferrovias, portos e dutovias altera a paisagem e pode desmatar grandes áreas."
        },
        {
          "tipo": "mc",
          "p": "Para levar soja de Cuiabá (MT) até a Alemanha, que modal é necessário para atravessar o oceano?",
          "ops": [
            "Hidroviário (navio)",
            "Rodoviário (caminhão)",
            "Ferroviário (trem)",
            "Dutoviário (duto)"
          ],
          "exp": "A soja pode ir de trem ou caminhão até o porto, e depois de navio pelo oceano até a Europa."
        },
        {
          "tipo": "vf",
          "p": "O Brasil tem cerca de 60 mil km de rios navegáveis e usa quase todos para transporte.",
          "v": false,
          "exp": "Falso! Dos cerca de 60 mil km navegáveis, são usados menos de 18 mil km."
        },
        {
          "tipo": "vf",
          "p": "O transporte aéreo tem custos altos de infraestrutura e manutenção.",
          "v": true,
          "exp": "Verdadeiro. Mesmo assim, em 2023 o Brasil registrou mais de 112 milhões de viagens aéreas."
        },
        {
          "tipo": "vf",
          "p": "A poluição do solo pode acontecer em acidentes com caminhões, trens ou dutos que derramam produtos tóxicos.",
          "v": true,
          "exp": "Verdadeiro. E os resíduos podem chegar às águas subterrâneas, rios e lagos."
        },
        {
          "tipo": "vf",
          "p": "Equipamentos como GPS e computador de bordo ajudam a deixar os transportes mais seguros e eficientes.",
          "v": true,
          "exp": "Verdadeiro. Novas tecnologias aumentam a segurança, a capacidade de carga e economizam combustível."
        },
        {
          "tipo": "vf",
          "p": "O trem elétrico de alta velocidade pode chegar a 300 km/h e polui menos que veículos a combustível.",
          "v": true,
          "exp": "Verdadeiro. Ele leva muitos passageiros rapidamente e não queima gasolina ou diesel."
        },
        {
          "tipo": "sort",
          "p": "Ligue cada meio de transporte ao seu modal!",
          "cats": [
            "🛣️ Rodoviário",
            "✈️ Aéreo",
            "🚆 Ferroviário",
            "🚢 Hidroviário",
            "🛢️ Dutoviário"
          ],
          "itens": [
            [
              "🚚 Caminhão",
              0,
              "Anda em rodovias e estradas."
            ],
            [
              "🚌 Ônibus",
              0,
              "Anda em rodovias e estradas."
            ],
            [
              "🏍️ Motocicleta",
              0,
              "Anda em rodovias e estradas."
            ],
            [
              "✈️ Avião",
              1,
              "Voa: é o modal aéreo."
            ],
            [
              "🚁 Helicóptero",
              1,
              "Voa: é o modal aéreo."
            ],
            [
              "🚇 Metrô",
              2,
              "Anda sobre trilhos."
            ],
            [
              "🚃 Bonde",
              2,
              "Anda sobre trilhos."
            ],
            [
              "🚂 Trem",
              2,
              "Anda sobre trilhos."
            ],
            [
              "🚢 Navio",
              3,
              "Navega em rios, lagos e oceanos."
            ],
            [
              "⛴️ Balsa",
              3,
              "Navega em rios e lagos."
            ],
            [
              "🔥 Gasoduto",
              4,
              "Leva gás por tubulações."
            ],
            [
              "⛏️ Mineroduto",
              4,
              "Leva minérios por tubulações."
            ]
          ],
          "exp": "Rodoviário: estradas. Aéreo: voa. Ferroviário: trilhos. Hidroviário: água. Dutoviário: tubos."
        }
      ]
    },
    {
      "id": "geo5-energia",
      "ano": 5,
      "materia": "Geografia",
      "titulo": "Energia",
      "icone": "⚡",
      "cor": "#ffc61a",
      "descricao": "Fontes renováveis e não renováveis, combustíveis fósseis e eletricidade",
      "resumo": "# Energia\n## O que é energia?\n==Energia é a capacidade de produzir ação ou movimento.== Sol, água e vento são **fontes de energia**.\n- O **Sol** é a principal fonte de energia da Terra.\n- O **fogo** foi a primeira fonte de energia controlada pelos seres humanos.\n- Os **moinhos de vento** usavam a força do vento para moer grãos.\n## Renováveis x Não renováveis\n- ♻️ **Renováveis**: ==se renovam rapidamente== na natureza e poluem menos. Exemplos: Sol, vento, água e biomassa.\n- ⛔ **Não renováveis**: levam ==milhões de anos== para se formar e podem acabar (são finitas). Exemplos: petróleo, gás natural e carvão mineral.\n## Combustíveis fósseis\n**Fóssil** é o resto de plantas ou animais que viveram há muito tempo e ficaram soterrados.\n- 🛢️ **Petróleo**: líquido escuro e viscoso, ==a fonte de energia mais usada no mundo==. Dele vêm gasolina, diesel, gás de cozinha, plástico e PVC.\n- 🔥 **Gás natural**: transportado por **gasodutos**. É usado em termelétricas, nas casas e nos carros (**GNV**). ==É menos poluente== que os outros fósseis.\n- O **gás de cozinha** vem do petróleo e fica em **botijões**. É diferente do gás natural!\n- 🪨 **Carvão mineral**: formado por plantas gigantes de pântanos, cobertas por sedimentos e transformadas pela pressão e pelo calor. Movia as máquinas a vapor; hoje é queimado em **termelétricas**.\n## Fontes renováveis\n- 💧 **Hídrica**: o movimento da água dos rios gera energia nas **hidrelétricas**. ==É a principal fonte de eletricidade do Brasil.== Problema: inunda áreas e obriga pessoas a se mudarem (Tucuruí deslocou cerca de 32 mil pessoas).\n- 🌬️ **Eólica**: o vento move os **aerogeradores**, de hélices enormes. Problemas: barulho, poluição visual e aves que batem nas pás.\n- ☀️ **Solar**: inesgotável! Os painéis aquecem água e geram eletricidade. O **Nordeste** é a melhor região do Brasil para ela.\n- 🌽 **Biomassa**: matéria orgânica vegetal e animal. Dela vêm os **biocombustíveis**, como **etanol** e **biodiesel**.\n## O caminho da eletricidade\nUsina ➜ **linha de transmissão** (alta voltagem) ➜ **subestação** (==baixa a voltagem==) ➜ postes e fios ➜ sua casa ➜ interruptores e tomadas.\n## Energia e meio ambiente\n- Queimar combustíveis fósseis polui o ar e ajuda a ==aumentar a temperatura global==.\n- Consequências: ondas de calor, secas, incêndios florestais, inundações e tempestades.\n- Soluções: usar mais energias renováveis e veículos menos poluentes, como os **ônibus elétricos**.",
      "fotos": [],
      "perguntas": [
        {
          "tipo": "mc",
          "p": "O que é energia?",
          "ops": [
            "A capacidade de um elemento produzir ação ou movimento",
            "Um tipo de rocha",
            "Um meio de transporte",
            "Apenas a luz do Sol"
          ],
          "exp": "Energia é a capacidade de produzir ação ou movimento. Sol, água e vento são exemplos de fontes de energia."
        },
        {
          "tipo": "mc",
          "p": "Qual é a principal fonte de energia da Terra?",
          "ops": [
            "O Sol",
            "O petróleo",
            "O carvão mineral",
            "O vento"
          ],
          "exp": "Os raios solares aquecem o planeta e dão às plantas a energia para crescer."
        },
        {
          "tipo": "mc",
          "p": "Qual foi a primeira fonte de energia controlada pelos seres humanos?",
          "ops": [
            "O fogo",
            "A eletricidade",
            "O petróleo",
            "O vento"
          ],
          "exp": "Dominar o fogo permitiu cozinhar alimentos e fazer utensílios de ferro e cerâmica."
        },
        {
          "tipo": "mc",
          "p": "Antigamente, o vento movia as pás dos moinhos para…",
          "ops": [
            "Triturar grãos para fazer alimentos",
            "Gerar internet",
            "Abastecer carros",
            "Aquecer a água do chuveiro"
          ],
          "exp": "Os moinhos de vento usavam essa força para moer grãos."
        },
        {
          "tipo": "mc",
          "p": "O que são fontes de energia RENOVÁVEIS?",
          "ops": [
            "As que se renovam rapidamente na natureza",
            "As que levam milhões de anos para se formar",
            "As que acabam rápido e nunca voltam",
            "As que só existem em fábricas"
          ],
          "exp": "Sol, vento, água e biomassa se renovam rápido e, geralmente, poluem menos."
        },
        {
          "tipo": "mc",
          "p": "Por que as fontes NÃO RENOVÁVEIS são consideradas esgotáveis (finitas)?",
          "ops": [
            "Porque levam milhões de anos para se regenerar",
            "Porque se renovam todos os dias",
            "Porque vêm do Sol",
            "Porque não poluem"
          ],
          "exp": "A natureza demora muito para formá-las, e nós as usamos muito mais rápido do que isso."
        },
        {
          "tipo": "mc",
          "p": "Quais são os principais combustíveis fósseis?",
          "ops": [
            "Petróleo, gás natural e carvão mineral",
            "Sol, vento e água",
            "Etanol, biodiesel e lenha",
            "Água, areia e argila"
          ],
          "exp": "Eles são fontes não renováveis e são a fonte de energia mais usada no mundo."
        },
        {
          "tipo": "mc",
          "p": "O que é um fóssil?",
          "ops": [
            "Resto de vegetais ou animais que viveram há milhares de anos e foram soterrados",
            "Um tipo de painel solar",
            "Uma usina de vento",
            "Um gás de cozinha"
          ],
          "exp": "Com o tempo, a pressão e o calor transformam esses restos em petróleo, gás natural ou carvão."
        },
        {
          "tipo": "mc",
          "p": "Qual é a fonte de energia mais usada no mundo?",
          "ops": [
            "Petróleo",
            "Energia solar",
            "Energia eólica",
            "Biomassa"
          ],
          "exp": "O petróleo é um líquido escuro e viscoso extraído do subsolo. Gasolina, diesel e gás de cozinha são derivados dele."
        },
        {
          "tipo": "mc",
          "p": "Qual destes produtos é DERIVADO do petróleo?",
          "ops": [
            "Plástico (como o da escova de dentes)",
            "Madeira",
            "Algodão puro",
            "Água mineral"
          ],
          "exp": "Plástico, tubos de PVC e até alguns tecidos de roupas, meias e sapatos podem vir do petróleo."
        },
        {
          "tipo": "mc",
          "p": "Como o gás natural é transportado das áreas de extração até as unidades de processamento?",
          "ops": [
            "Por gasodutos",
            "Por minerodutos",
            "Por oleodutos de água",
            "Por aviões"
          ],
          "exp": "Gasoduto é um duto (tubo) feito para transportar gás."
        },
        {
          "tipo": "mc",
          "p": "Qual é a diferença entre o gás de cozinha e o gás natural?",
          "ops": [
            "O gás de cozinha é derivado do petróleo e fica em botijões",
            "Não existe diferença",
            "O gás natural vem do Sol",
            "O gás de cozinha vem do vento"
          ],
          "exp": "O gás de cozinha vem do petróleo e é guardado em botijões. O gás natural é outro combustível fóssil, usado em termelétricas, carros (GNV) e casas."
        },
        {
          "tipo": "mc",
          "p": "Como se chama o gás natural usado como combustível em carros?",
          "ops": [
            "GNV (gás natural veicular)",
            "GPS",
            "PVC",
            "Biodiesel"
          ],
          "exp": "O GNV fica armazenado em cilindros dentro do carro."
        },
        {
          "tipo": "mc",
          "p": "Como o carvão mineral se formou?",
          "ops": [
            "Plantas gigantes de pântanos foram cobertas por sedimentos e transformadas pela pressão e pelo calor",
            "Pela água das chuvas congelada",
            "Pelos raios do Sol",
            "Pelo vento que endureceu"
          ],
          "exp": "Isso aconteceu há milhões de anos, antes dos dinossauros!"
        },
        {
          "tipo": "mc",
          "p": "Hoje o carvão mineral é usado principalmente para…",
          "ops": [
            "Gerar eletricidade em usinas termelétricas",
            "Fazer painéis solares",
            "Encher pneus",
            "Mover aerogeradores"
          ],
          "exp": "No passado, movia máquinas a vapor nas primeiras indústrias. Hoje é queimado em termelétricas."
        },
        {
          "tipo": "mc",
          "p": "No Brasil, qual é a principal forma de produzir eletricidade?",
          "ops": [
            "Usinas hidrelétricas",
            "Usinas de carvão",
            "Usinas nucleares",
            "Moinhos de vento antigos"
          ],
          "exp": "A energia hídrica vem do movimento da água dos rios. É renovável e não polui o ar."
        },
        {
          "tipo": "mc",
          "p": "Qual é um impacto da construção de uma usina hidrelétrica?",
          "ops": [
            "Inundar grandes áreas e obrigar pessoas a se mudarem",
            "Poluir o ar com fumaça preta",
            "Fazer o rio secar para sempre",
            "Acabar com o vento"
          ],
          "exp": "A barragem de Tucuruí (PA) deslocou cerca de 32 mil pessoas, como indígenas, quilombolas, ribeirinhos e pescadores."
        },
        {
          "tipo": "mc",
          "p": "Como se chamam os equipamentos que transformam a força do vento em eletricidade?",
          "ops": [
            "Aerogeradores",
            "Painéis solares",
            "Gasodutos",
            "Subestações"
          ],
          "exp": "Suas hélices podem ter o tamanho de um avião! É a energia eólica."
        },
        {
          "tipo": "mc",
          "p": "Qual é uma desvantagem dos parques eólicos?",
          "ops": [
            "Poluição sonora e visual, e aves que batem nas pás",
            "Fumaça tóxica",
            "Gasto de petróleo",
            "Inundação de cidades"
          ],
          "exp": "Mesmo sendo limpa, a energia eólica pode mudar a migração de aves e interferir nas paisagens."
        },
        {
          "tipo": "mc",
          "p": "Qual região do Brasil é a melhor para instalar usinas solares?",
          "ops": [
            "Nordeste",
            "Sul",
            "Sudeste",
            "Nenhuma"
          ],
          "exp": "O Nordeste recebe grande incidência de raios solares."
        },
        {
          "tipo": "mc",
          "p": "O que é biomassa?",
          "ops": [
            "Matéria orgânica vegetal e animal usada para gerar energia",
            "Um tipo de rocha",
            "A água dos rios",
            "O gás do botijão"
          ],
          "exp": "Da biomassa vêm os biocombustíveis, como o etanol e o biodiesel, usados para abastecer veículos."
        },
        {
          "tipo": "mc",
          "p": "Etanol e biodiesel são exemplos de…",
          "ops": [
            "Biocombustíveis",
            "Combustíveis fósseis",
            "Minérios",
            "Gases tóxicos"
          ],
          "exp": "Etanol (álcool combustível) e biodiesel (de óleos vegetais e gorduras animais) vêm da biomassa."
        },
        {
          "tipo": "mc",
          "p": "No caminho da eletricidade até a sua casa, qual é a função da SUBESTAÇÃO?",
          "ops": [
            "Diminuir a voltagem da eletricidade",
            "Produzir a eletricidade",
            "Guardar água",
            "Queimar carvão"
          ],
          "exp": "Usina → linha de transmissão (alta voltagem) → subestação (baixa voltagem) → postes e fios → casa."
        },
        {
          "tipo": "mc",
          "p": "Qual fenômeno está ligado à queima de combustíveis fósseis?",
          "ops": [
            "Aumento da temperatura global (mudanças climáticas)",
            "Esfriamento do Sol",
            "Aumento das florestas",
            "Fim das chuvas ácidas"
          ],
          "exp": "Isso traz ondas de calor, secas, incêndios florestais, inundações e tempestades."
        },
        {
          "tipo": "vf",
          "p": "O gás natural é menos poluente que os outros combustíveis fósseis.",
          "v": true,
          "exp": "Verdadeiro. Por isso o uso dele é incentivado, mas ele continua sendo não renovável."
        },
        {
          "tipo": "vf",
          "p": "A energia solar é uma fonte que pode acabar logo.",
          "v": false,
          "exp": "Falso! A energia solar é inesgotável."
        },
        {
          "tipo": "vf",
          "p": "Ônibus elétricos ajudam a reduzir a poluição nas cidades.",
          "v": true,
          "exp": "Verdadeiro. Eles não queimam diesel, por isso poluem menos o ar."
        },
        {
          "tipo": "sort",
          "p": "Renovável ou não renovável? Classifique cada fonte!",
          "cats": [
            "♻️ Renovável",
            "⛔ Não renovável"
          ],
          "itens": [
            [
              "☀️ Sol",
              0,
              "Inesgotável."
            ],
            [
              "🌬️ Vento",
              0,
              "Se renova o tempo todo."
            ],
            [
              "💧 Água dos rios",
              0,
              "Se renova com o ciclo da água."
            ],
            [
              "🌽 Biomassa",
              0,
              "Matéria orgânica que pode ser plantada de novo."
            ],
            [
              "🌾 Etanol",
              0,
              "Biocombustível feito da biomassa."
            ],
            [
              "🛢️ Petróleo",
              1,
              "Combustível fóssil: leva milhões de anos para se formar."
            ],
            [
              "🪨 Carvão mineral",
              1,
              "Combustível fóssil formado de plantas antigas."
            ],
            [
              "🔥 Gás natural",
              1,
              "Combustível fóssil."
            ],
            [
              "⛽ Gasolina",
              1,
              "Derivado do petróleo."
            ],
            [
              "🚛 Óleo diesel",
              1,
              "Derivado do petróleo."
            ]
          ],
          "exp": "Renováveis se renovam rápido. Fósseis e seus derivados levam milhões de anos para se formar."
        },
        {
          "tipo": "sort",
          "p": "De onde vem cada energia? Ligue a usina à sua fonte!",
          "cats": [
            "💧 Água",
            "🌬️ Vento",
            "☀️ Sol",
            "🔥 Queima de combustível"
          ],
          "itens": [
            [
              "🏞️ Hidrelétrica",
              0,
              "Usa o movimento da água dos rios."
            ],
            [
              "🌀 Parque eólico",
              1,
              "Aerogeradores movidos pelo vento."
            ],
            [
              "🔆 Painel solar",
              2,
              "Capta os raios solares."
            ],
            [
              "🏭 Termelétrica",
              3,
              "Queima carvão, gás ou outro combustível para fazer vapor."
            ],
            [
              "🏡 Placas no telhado",
              2,
              "Aquecem a água do chuveiro ou geram luz."
            ],
            [
              "🌊 Barragem de Itaipu",
              0,
              "Grande usina hidrelétrica."
            ]
          ],
          "exp": "Em várias usinas, a fonte faz uma turbina girar, e esse movimento vira energia elétrica."
        }
      ]
    },
    {
      "id": "geo5-ambiente",
      "ano": 5,
      "materia": "Geografia",
      "titulo": "Atividades rurais e meio ambiente",
      "icone": "🌳",
      "cor": "#2bd46b",
      "descricao": "Desmatamento, mineração, produção sustentável e comunidades tradicionais",
      "resumo": "# Atividades rurais e meio ambiente\n## Problemas ambientais no campo\nAgropecuária, mineração e extrativismo são importantes, mas podem causar ==poluição do solo e da água== e ==desmatamento==.\n- 🪓 **Desmatamento ilegal**: tirar a vegetação sem autorização, para vender madeira ilegal ou abrir espaço para a agropecuária.\n- 🔥 **Queimadas**: estragam o solo, matam plantas e animais e causam doenças respiratórias.\n- Na Amazônia, as áreas mais desmatadas ficam perto dos limites ==sul, sudeste e leste== da floresta (Pará, Mato Grosso, Rondônia).\n## Água e agricultura\n- A ==maior parte da água do mundo é usada na agropecuária==, na irrigação.\n- A **irrigação por gotejamento** economiza água.\n- Trocar o palmito **juçara** (ameaçado de extinção) pelo **pupunha** ajuda a proteger a Mata Atlântica.\n## Impactos da mineração\n- Causa desmatamento e contaminação da água. Garimpos ilegais usam ==mercúrio==, que contamina rios e peixes e atinge terras indígenas.\n- **Mariana (MG), 2015**: rompeu a barragem de **Fundão**. Foram 19 mortes, e a lama chegou ao **rio Doce** e ao mar.\n- **Brumadinho (MG), 2019**: 270 mortes, com lama no rio **Paraopeba**.\n- Soluções: barragens mais seguras e vigiadas, usar menos água, reflorestar com plantas nativas, mais fiscalização e multas.\n## Produção sustentável\n- A **Embrapa** pesquisa e ensina técnicas para os produtores rurais.\n- Dá para produzir mais ==sem desmatar==, melhorando as terras que já são usadas.\n- 🌱 **Agroecológica**: rotação de culturas, adubação verde e controle da erosão.\n- 🌳 **Agroflorestal**: plantar no meio das árvores; a sombra ajuda e as folhas viram adubo.\n- 🥕 **Orgânicos**: sem fertilizantes artificiais e sem agrotóxicos.\n- ⚠️ Monocultura e irrigação malfeita prejudicam o solo e a água.\n## Comunidades tradicionais\nIndígenas, quilombolas, ribeirinhos, seringueiros e castanheiros são ==guardiões da natureza==. Eles praticam o **extrativismo vegetal**: coletam frutos, raízes, fibras e flores sem destruir a floresta.\n- 🌳 **Seringueiros**: tiram o **látex** (seiva) das seringueiras para fazer borracha.\n- 🌰 **Castanheiros**: coletam os cocos que caem e tiram as **castanhas-do-brasil**.\n- 🧺 **Quebradeiras de coco-babaçu**: fazem **óleo** e usam a palha para bolsas, cestos e chapéus.\n- **Superexploração** é explorar acima do limite.\n> Curiosidade: a **peteca** é uma brincadeira de origem indígena!",
      "fotos": [],
      "perguntas": [
        {
          "tipo": "mc",
          "p": "O que é desmatamento ilegal?",
          "ops": [
            "Retirar a vegetação original sem autorização",
            "Plantar árvores nativas",
            "Colher frutos da floresta",
            "Fazer compostagem"
          ],
          "exp": "Geralmente é feito para extrair madeira ilegalmente ou abrir espaço para a agropecuária, sem compromisso com o reflorestamento."
        },
        {
          "tipo": "mc",
          "p": "Qual é um efeito das queimadas?",
          "ops": [
            "Prejudicam o solo, a fauna, a flora e causam doenças respiratórias",
            "Deixam o solo mais fértil para sempre",
            "Limpam o ar",
            "Aumentam a quantidade de animais"
          ],
          "exp": "As queimadas também podem se espalhar rapidamente para outras áreas."
        },
        {
          "tipo": "mc",
          "p": "Onde ficam as áreas mais desmatadas da Floresta Amazônica?",
          "ops": [
            "Perto dos limites sul, sudeste e leste da floresta",
            "Apenas no litoral",
            "No centro da floresta",
            "Na divisa com outros países"
          ],
          "exp": "No mapa, essas áreas aparecem em estados como Pará, Mato Grosso e Rondônia."
        },
        {
          "tipo": "mc",
          "p": "Em qual atividade é usada a maior parte da água consumida no mundo?",
          "ops": [
            "Na agropecuária (irrigação)",
            "Nos banhos",
            "Nas piscinas",
            "Na fabricação de celulares"
          ],
          "exp": "A irrigação permite as lavouras, mas precisa ser feita de forma responsável, como a irrigação por gotejamento."
        },
        {
          "tipo": "mc",
          "p": "Qual técnica ajuda a reduzir o desperdício de água na agricultura?",
          "ops": [
            "Irrigação por gotejamento",
            "Queimada",
            "Uso excessivo de agrotóxicos",
            "Monocultura"
          ],
          "exp": "No gotejamento, a água cai aos pouquinhos direto na raiz da planta."
        },
        {
          "tipo": "mc",
          "p": "Por que trocar o palmito juçara pelo palmito pupunha ajuda a Mata Atlântica?",
          "ops": [
            "Porque a juçara, uma palmeira nativa, corre risco de extinção",
            "Porque a pupunha é um animal",
            "Porque a juçara polui o ar",
            "Porque a pupunha não precisa de água"
          ],
          "exp": "A exploração excessiva quase levou a juçara à extinção. Cultivar pupunha protege a espécie ameaçada."
        },
        {
          "tipo": "mc",
          "p": "Qual metal pesado, usado em garimpos ilegais, contamina a água e os peixes?",
          "ops": [
            "Mercúrio",
            "Ouro",
            "Ferro",
            "Alumínio"
          ],
          "exp": "O mercúrio separa o ouro da lama e causa problemas de saúde, afetando principalmente territórios indígenas da Amazônia."
        },
        {
          "tipo": "mc",
          "p": "Em 2015, o rompimento de qual barragem em Mariana (MG) levou lama até o rio Doce?",
          "ops": [
            "Barragem de Fundão",
            "Barragem de Itaipu",
            "Barragem de Tucuruí",
            "Barragem de Santos"
          ],
          "exp": "Houve 19 mortes, e a lama chegou ao mar, no litoral do Espírito Santo."
        },
        {
          "tipo": "mc",
          "p": "Em 2019, outro rompimento de barragem de mineração causou 270 mortes. Em qual município?",
          "ops": [
            "Brumadinho (MG)",
            "Cuiabá (MT)",
            "Manaus (AM)",
            "Salvador (BA)"
          ],
          "exp": "A lama contaminou o rio Paraopeba e destruiu grandes áreas de floresta."
        },
        {
          "tipo": "mc",
          "p": "Qual medida deixa a mineração mais segura para o ambiente?",
          "ops": [
            "Construir barragens mais seguras e monitorá-las sempre",
            "Usar mais mercúrio",
            "Desmatar mais áreas",
            "Diminuir a fiscalização"
          ],
          "exp": "Outras medidas: reduzir o uso de água, reflorestar com espécies nativas, treinar a comunidade e combater o garimpo ilegal."
        },
        {
          "tipo": "mc",
          "p": "Qual instituição do governo pesquisa e divulga tecnologias para a agropecuária?",
          "ops": [
            "Embrapa",
            "IBGE",
            "Petrobras",
            "Correios"
          ],
          "exp": "A Embrapa (Empresa Brasileira de Pesquisa Agropecuária) leva cursos e informações aos produtores rurais."
        },
        {
          "tipo": "mc",
          "p": "Como é possível aumentar a produção agrícola SEM desmatar novas áreas?",
          "ops": [
            "Aumentando a produtividade nas áreas que já são plantadas",
            "Queimando mais florestas",
            "Abandonando as fazendas",
            "Usando mais agrotóxicos"
          ],
          "exp": "Pelo menos metade das terras agrícolas do Brasil é mal utilizada. Dá para produzir muito mais nelas."
        },
        {
          "tipo": "mc",
          "p": "Qual técnica faz parte da produção AGROECOLÓGICA?",
          "ops": [
            "Rotação de culturas e adubação verde",
            "Queimada para limpar o terreno",
            "Uso excessivo de defensivos",
            "Desmatamento"
          ],
          "exp": "Também usa controle da erosão e folhas de leguminosas para nutrir o solo, conservando a água e a biodiversidade."
        },
        {
          "tipo": "mc",
          "p": "O que caracteriza a produção AGROFLORESTAL?",
          "ops": [
            "Plantar em meio às árvores, aproveitando a sombra e as folhas que caem",
            "Derrubar todas as árvores antes de plantar",
            "Plantar só um tipo de planta",
            "Usar muito fertilizante artificial"
          ],
          "exp": "As folhas que caem no chão viram fertilizante natural."
        },
        {
          "tipo": "mc",
          "p": "O que são alimentos orgânicos?",
          "ops": [
            "Alimentos produzidos sem fertilizantes artificiais e sem defensivos agrícolas",
            "Alimentos feitos em fábricas",
            "Alimentos congelados",
            "Alimentos com muito agrotóxico"
          ],
          "exp": "A agricultura orgânica ajuda na conservação ambiental e na produção de alimentos de qualidade."
        },
        {
          "tipo": "mc",
          "p": "Qual atividade é feita pelas comunidades tradicionais e permite que a natureza se renove?",
          "ops": [
            "Extrativismo vegetal",
            "Mineração",
            "Garimpo ilegal",
            "Pecuária extensiva"
          ],
          "exp": "Extrativismo vegetal é coletar frutos, raízes, fibras e flores para consumo e comércio local, sem destruir a floresta."
        },
        {
          "tipo": "mc",
          "p": "O que os seringueiros extraem das árvores?",
          "ops": [
            "Látex (seiva), usado para fazer borracha",
            "Castanhas",
            "Óleo de babaçu",
            "Madeira para móveis"
          ],
          "exp": "Eles fazem sulcos (cortes) na árvore, a seringueira, para o látex escorrer."
        },
        {
          "tipo": "mc",
          "p": "O que fazem os castanheiros?",
          "ops": [
            "Coletam os cocos que caem e retiram as castanhas-do-brasil",
            "Cortam árvores para vender madeira",
            "Pescam no mar",
            "Extraem petróleo"
          ],
          "exp": "Eles pegam os cocos do chão, tiram as sementes (castanhas) e as vendem."
        },
        {
          "tipo": "mc",
          "p": "As quebradeiras de coco-babaçu usam a palha da palmeira para fazer…",
          "ops": [
            "Bolsas, cestos e chapéus",
            "Pneus",
            "Plástico",
            "Gasolina"
          ],
          "exp": "Das castanhas do coco-babaçu elas também extraem óleo."
        },
        {
          "tipo": "mc",
          "p": "O que significa superexploração?",
          "ops": [
            "Exploração acima do limite",
            "Exploração do espaço",
            "Cuidar muito da natureza",
            "Reciclar o lixo"
          ],
          "exp": "É usar os recursos naturais mais rápido do que a natureza consegue repor."
        },
        {
          "tipo": "mc",
          "p": "A peteca é uma brincadeira de origem…",
          "ops": [
            "Indígena",
            "Japonesa",
            "Europeia",
            "Africana"
          ],
          "exp": "As crianças indígenas faziam a peteca com palha de milho e penas de aves."
        },
        {
          "tipo": "vf",
          "p": "As comunidades tradicionais, como quilombolas e ribeirinhos, são guardiãs da preservação ambiental.",
          "v": true,
          "exp": "Verdadeiro. Elas dependem de águas limpas, solos saudáveis e florestas para viver."
        },
        {
          "tipo": "vf",
          "p": "A monocultura (plantar só um tipo de planta) faz bem para o solo.",
          "v": false,
          "exp": "Falso! A monocultura pode prejudicar o solo."
        },
        {
          "tipo": "vf",
          "p": "O desmatamento fica ainda mais grave quando são usadas queimadas.",
          "v": true,
          "exp": "Verdadeiro. O fogo destrói tudo rapidamente e pode se espalhar."
        },
        {
          "tipo": "vf",
          "p": "Ecológico é aquilo que se refere à relação dos seres vivos entre si e com o ambiente em que vivem.",
          "v": true,
          "exp": "Verdadeiro! Essa é a definição do livro."
        },
        {
          "tipo": "sort",
          "p": "Essa prática AJUDA ou PREJUDICA o meio ambiente?",
          "cats": [
            "💚 Ajuda",
            "💔 Prejudica"
          ],
          "itens": [
            [
              "🍂 Compostagem de restos orgânicos",
              0,
              "Transforma restos em adubo."
            ],
            [
              "🌱 Adubação natural",
              0,
              "Nutre o solo sem química artificial."
            ],
            [
              "💧 Irrigação por gotejamento",
              0,
              "Economiza água."
            ],
            [
              "🌳 Reflorestar com espécies nativas",
              0,
              "Recupera áreas degradadas."
            ],
            [
              "🌴 Sistema agroflorestal",
              0,
              "Planta junto com as árvores."
            ],
            [
              "🔥 Queimada",
              1,
              "Destrói o solo, a fauna e a flora."
            ],
            [
              "☠️ Uso excessivo de agrotóxicos",
              1,
              "Contamina o solo e a água."
            ],
            [
              "🪓 Desmatamento ilegal",
              1,
              "Retira a vegetação sem autorização."
            ],
            [
              "⛏️ Garimpo ilegal com mercúrio",
              1,
              "Contamina rios e peixes."
            ],
            [
              "🌾 Monocultura",
              1,
              "Prejudica o solo."
            ]
          ],
          "exp": "Boas práticas conservam o solo, a água e a biodiversidade."
        },
        {
          "tipo": "sort",
          "p": "Quem faz o quê? Ligue cada produto à comunidade!",
          "cats": [
            "🌳 Seringueiros",
            "🥥 Castanheiros",
            "🧺 Quebradeiras de coco-babaçu"
          ],
          "itens": [
            [
              "🧴 Látex",
              0,
              "Seiva da seringueira."
            ],
            [
              "🛞 Borracha",
              0,
              "Feita com o látex."
            ],
            [
              "🌰 Castanha-do-brasil",
              1,
              "Retirada dos cocos que caem."
            ],
            [
              "🫒 Óleo de babaçu",
              2,
              "Tirado das castanhas do babaçu."
            ],
            [
              "👒 Chapéu de palha",
              2,
              "Feito com a palha da palmeira."
            ],
            [
              "🧺 Cesto de palha",
              2,
              "Feito com a palha da palmeira."
            ]
          ],
          "exp": "Todas essas atividades são extrativismo vegetal, que conserva a floresta."
        }
      ]
    }
  ]
};
