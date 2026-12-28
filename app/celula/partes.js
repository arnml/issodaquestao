// Questões recontadas com as nossas palavras. Letra conferida no gabarito oficial do Inep
// (2º dia, caderno 7 azul, aplicação regular) em 28/12/2026. `pagina` é a página do PDF.
const NOVO = (ano) => `https://download.inep.gov.br/enem/provas_e_gabaritos/${ano}_PV_impresso_D2_CD7.pdf`;
const ANTIGO = (ano) => `https://download.inep.gov.br/educacao_basica/enem/provas/${ano}/${ano}_PV_impresso_D2_CD7.pdf`;

export const prova = (q) => `${q.ano >= 2022 ? NOVO(q.ano) : ANTIGO(q.ano)}#page=${q.pagina}`;

export const PARTES = [
  {
    id: "membrana",
    nome: "Membrana plasmática",
    cor: "#5fd3c4",
    oque: "É o limite da célula: uma camada dupla de fosfolipídios com proteínas no meio. Ela controla o que entra e o que sai, e as peças dela se movem, como num mosaico fluido.",
    questoes: [
      {
        ano: 2019, numero: 116, pagina: 10, certa: "B",
        texto: "Quanto mais os fosfolipídios se atraem, menos fluida é a membrana. A prova desenha cinco membranas, mudando o tamanho das caudas e as dobras (insaturações). Qual é a mais fluida?",
        opcoes: [
          "Caudas curtas e retas",
          "Caudas curtas, todas com dobra",
          "Caudas curtas, só algumas com dobra",
          "Caudas longas e retas",
          "Caudas longas, com dobra",
        ],
        porque: "Cauda curta tem menos contato com a vizinha, e a dobra impede que elas se encostem bem. Menos atração, mais fluidez.",
      },
      {
        ano: 2017, numero: 116, pagina: 9, certa: "A",
        texto: "Juntaram uma célula de camundongo com uma humana e marcaram as proteínas de membrana de cada uma com uma cor. Logo depois, cada cor estava de um lado. Aos 40 minutos, estavam misturadas. Por quê?",
        opcoes: [
          "As proteínas se movem livremente no plano da camada de lipídios",
          "As proteínas ficam presas em certas regiões",
          "As proteínas ajudam os fosfolipídios a se deslocar",
          "Os anticorpos é que fazem as proteínas se moverem",
          "Os anticorpos travam as proteínas",
        ],
        porque: "A membrana é fluida: as proteínas deslizam de lado entre os fosfolipídios.",
      },
      {
        ano: 2019, numero: 130, pagina: 15, certa: "E",
        texto: "O feijão ficou salgado. A cozinheira pôs batatas cruas na panela e, depois de cozidas, elas estavam salgadas. Como o sal entrou nas batatas?",
        opcoes: [
          "Osmose, que transporta só o solvente",
          "Fagocitose, porque o sal é sólido",
          "Exocitose, porque o sal saiu da água para a batata",
          "Pinocitose, porque o sal estava dissolvido",
          "Difusão, a favor do gradiente de concentração",
        ],
        porque: "O sal foi de onde havia mais para onde havia menos: difusão. Osmose é o nome para o movimento da água.",
      },
    ],
  },
  {
    id: "nucleo",
    nome: "Núcleo",
    cor: "#8f7bff",
    oque: "Guarda quase todo o DNA da célula, organizado em cromossomos. Tem um envoltório com poros. A bolinha escura de dentro é o nucléolo, onde começam a ser montados os ribossomos.",
    questoes: [
      {
        ano: 2023, numero: 134, pagina: 15, certa: "E",
        texto: "Um teste procura micronúcleos: pedacinhos de DNA embrulhados que aparecem perto do núcleo quando algo dá errado na divisão da célula. De onde eles vêm?",
        opcoes: ["Nucléolos", "Lisossomos", "Ribossomos", "Mitocôndrias", "Cromossomos"],
        porque: "Na divisão, o DNA do núcleo está em cromossomos. O pedaço que se perde deles fica de fora e vira um micronúcleo.",
      },
    ],
  },
  {
    id: "ribossomo",
    nome: "Ribossomo",
    cor: "#ffd23f",
    oque: "É a máquina que monta proteínas. Ele lê o RNA mensageiro de três em três letras e vai juntando os aminoácidos. Não tem membrana: fica solto ou preso no retículo rugoso.",
    questoes: [
      {
        ano: 2018, numero: 110, pagina: 7, certa: "A",
        ligacao: "A questão é sobre o código que o ribossomo lê.",
        texto: "Um estudante chamou de “código genético” o conjunto dos genes mapeados da cevada. O uso está errado. O que é, cientificamente, o código genético?",
        opcoes: [
          "Trincas de nucleotídeos que codificam os aminoácidos",
          "A posição de todos os genes de um genoma",
          "A codificação das sequências repetidas",
          "Todos os RNAs mensageiros de um organismo",
          "Todas as sequências de bases de um organismo",
        ],
        porque: "Código genético é a regra de tradução: cada trinca vale um aminoácido (ou manda parar). O conjunto do DNA é o genoma.",
      },
    ],
  },
  {
    id: "reticulo",
    nome: "Retículo endoplasmático rugoso",
    cor: "#ff8fb1",
    oque: "Bolsas de membrana ligadas ao núcleo, cheias de ribossomos na superfície (por isso “rugoso”). Faz proteínas que vão para fora da célula, para a membrana ou para os lisossomos.",
    questoes: [
      {
        ano: 2018, numero: 117, pagina: 9, certa: "D",
        texto: "Uma empresa quer a linhagem de células que mais produz hormônios proteicos. Olhando os desenhos de cinco linhagens, qual escolher?",
        opcoes: [
          "I: núcleo pequeno e escuro, 1 retículo rugoso, 2 mitocôndrias",
          "II: núcleo grande com bordas escuras, 2 retículos, 5 mitocôndrias",
          "III: núcleo pequeno e escuro, 2 retículos, 4 mitocôndrias",
          "IV: núcleo grande e claro, nucléolo grande, 4 retículos, 3 mitocôndrias",
          "V: núcleo grande com bordas escuras, 1 retículo, 2 mitocôndrias",
        ],
        porque: "Muita proteína pede muito retículo rugoso, nucléolo grande (mais ribossomos) e DNA pouco compactado, que aparece claro e pode ser lido.",
      },
    ],
  },
  {
    id: "golgi",
    nome: "Complexo golgiense",
    cor: "#ff9f43",
    oque: "Uma pilha de bolsas achatadas. Recebe proteínas e lipídios, faz os ajustes finais, empacota em vesículas e manda cada uma para o seu destino. Também dá origem aos lisossomos.",
    semQuestao: { texto: "Nas provas que conferimos, não achamos uma questão só sobre ele. Ele trabalha em dupla com o retículo rugoso.", ir: "reticulo" },
    questoes: [],
  },
  {
    id: "mitocondria",
    nome: "Mitocôndria",
    cor: "#ff6b5e",
    oque: "Faz a maior parte da respiração celular: usa o oxigênio para tirar energia dos nutrientes e guardar em ATP. As dobras de dentro são as cristas. Ela tem DNA próprio.",
    questoes: [
      {
        ano: 2022, numero: 127, pagina: 17, certa: "E",
        texto: "Ursos acordam da dormência com ajuda da termogenina, uma proteína da mitocôndria que impede os prótons de chegar à ATP sintase e, assim, gera calor. Em que etapa ela interfere?",
        opcoes: ["Glicólise", "Fermentação láctica", "Ciclo do ácido cítrico", "Oxidação do piruvato", "Fosforilação oxidativa"],
        porque: "Fosforilação oxidativa é a etapa em que os prótons passam pela ATP sintase e o ATP é feito. Sem essa passagem, a energia sai como calor.",
      },
      {
        ano: 2019, numero: 127, pagina: 14, certa: "E",
        texto: "O DNP, remédio perigoso e proibido, leva os prótons de volta para dentro da mitocôndria por fora do caminho normal, que é o da enzima. Por que isso emagrece?",
        opcoes: [
          "Obstrui a cadeia respiratória e gasta mais ácidos graxos",
          "Bloqueia o ciclo de Krebs e gasta mais energia",
          "Diminui o acetil-CoA e gasta mais piruvato",
          "Inibe a glicólise e aumenta a absorção de glicose",
          "Reduz a produção de ATP e gasta mais nutrientes",
        ],
        porque: "Com menos ATP por molécula de alimento, a célula precisa queimar mais para ter a mesma energia.",
      },
      {
        ano: 2023, numero: 127, pagina: 12, certa: "C",
        texto: "O cianeto se liga à última enzima da cadeia respiratória (a citocromo c oxidase) e para a cadeia inteira. O que passa a se acumular na célula?",
        opcoes: ["ATP", "Água", "NADH", "Gás carbônico", "Citocromo c oxidase"],
        porque: "O NADH entrega elétrons à cadeia. Com a cadeia parada, ele não tem para quem entregar e se acumula.",
      },
    ],
  },
  {
    id: "lisossomo",
    nome: "Lisossomo",
    cor: "#b4e64c",
    oque: "Uma bolsa cheia de enzimas digestivas. Faz a digestão dentro da célula: quebra o que entrou e recicla partes velhas dela mesma.",
    questoes: [
      {
        ano: 2025, numero: 103, pagina: 4, certa: "A",
        texto: "Sem a enzima lipase ácida, as células não digerem certos tipos de gordura, que se acumulam, principalmente no fígado. Que estrutura está falhando?",
        opcoes: ["Lisossomos", "Ribossomos", "Mitocôndrias", "Peroxissomos", "Retículo endoplasmático liso"],
        porque: "Digestão dentro da célula é trabalho do lisossomo, e as enzimas dele funcionam em meio ácido.",
      },
    ],
  },
  {
    id: "citoesqueleto",
    nome: "Citoesqueleto",
    cor: "#7cc4ff",
    oque: "Uma rede de filamentos de proteína. Sustenta a forma da célula, leva vesículas de um lado para o outro e permite que ela se mova.",
    questoes: [
      {
        ano: 2024, numero: 115, pagina: 9, certa: "C",
        texto: "Amebas tratadas com a droga citocalasina B perderam o formato e o movimento normais, ao contrário das não tratadas. O que a droga afetou?",
        opcoes: ["Vacúolos", "Mitocôndrias", "Microfilamentos", "Material genético", "Membrana plasmática"],
        porque: "Forma e movimento ameboide dependem dos microfilamentos de actina, que são parte do citoesqueleto.",
      },
    ],
  },
];
