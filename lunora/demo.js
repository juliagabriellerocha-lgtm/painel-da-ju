// Lunora — modo demonstração: carrega uma pessoa de exemplo (Camila) para mostrar o app funcionando.
(function(){
  window.LUNORA_DEMO = true;
  var KEY = "lunoraCacheV1";
  try{ if(localStorage.getItem(KEY) || sessionStorage.getItem("lnDemoEmpty")) return; }catch(e){ return; }
  function d(off){ var x = new Date(); x.setDate(x.getDate()+off); return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); }
  var mk = d(0).slice(0,7), ALL = ["seg","ter","qua","qui","sex","sab","dom"], UT = ["seg","ter","qua","qui","sex"];
  var habits = [
    {id:"h_agua", nome:"Beber 2 L de água", em:"💧", periodo:"manha", tipo:"agua"},
    {id:"h_treino", nome:"Treino do dia", em:"🏋️", periodo:"manha", tipo:"treino"},
    {id:"h_cardapio", nome:"Seguir o cardápio", em:"🥗", periodo:"tarde"},
    {id:"h_estudo", nome:"Bloco de estudo", em:"📚", periodo:"noite"},
    {id:"h_gastos", nome:"Anotar os gastos do dia", em:"💰", periodo:"noite"},
    {id:"h_leitura", nome:"Ler 20 minutos", em:"📖", periodo:"noite"},
    {id:"h_sono", nome:"Rotina do sono", em:"🌙", periodo:"noite"}
  ];
  var habitLog = {}, sleep = {}, mood = {}, focus = [];
  var pattern = [[1,1,1,1,1,0,1],[1,1,0,1,1,1,1],[1,0,1,1,0,1,1],[1,1,1,0,1,1,0],[1,1,1,1,1,1,1],[1,0,1,1,1,0,1]];
  for(var i=1;i<=6;i++){
    var k = d(-i), log = {}; habits.forEach(function(h,ix){ if(pattern[i-1][ix]) log[h.id] = true; }); habitLog[k] = log;
    sleep[k] = {deitou:["22:40","23:10","22:30","22:50","23:30","22:20"][i-1], acordou:["06:30","06:40","06:20","06:30","07:10","06:30"][i-1]};
    mood[k] = {v:[4,5,3,4,4,5][i-1]};
    focus.push({d:k, min:[50,25,75,50,25,100][i-1], label:["Projeto de TCC","Relatório mensal","Inglês","Projeto de TCC","Planejar a semana","Relatório mensal"][i-1], away:[0,1,0,2,0,0][i-1], full:true});
  }
  habitLog[d(0)] = {h_agua:true, h_treino:true};
  // Travessia da Camila: 9 passos feitos, no segundo trecho
  var tv = {q:{}, qi:-1, ritmo:1, rasc:{}, rec:7, alvo:"Terminar o TCC sem virar a noite", inicio:d(-10),
    res:{pts:{adiar:5, perfeicao:4, fuga:3, sim:2}, ordem:["adiar","perfeicao","fuga","sim"]}, feitos:{},
    regs:[{d:d(-3), f:"emocao", e:"Preocupação", r:"Preocupação: abri o e-mail da orientadora"}, {d:d(-1), f:"respirar", r:"2 min de respiração"}]};
  [["adiar0","O capítulo 2 do TCC"],["adiar1","Abrir o arquivo e escrever o título"],["adiar2","Reler o último parágrafo"],["adiar3","Medo de errar, Cansaço"],["adiar4","Depois do jantar, vou escrever uma página, na mesa da sala"],["adiar5","Deixar os artigos abertos"],["adiar6","Ter companhia e saber por onde começar"],["perfeicao0","Três ideias claras e as fontes citadas"],["perfeicao1",""]]
    .forEach(function(x,i){ tv.feitos[x[0]] = {d:d(i-9), r:x[1]}; });
  // Quarenta Velas da Camila: 12 dias feitos, na etapa Perdoar
  var velas = {q:{c:"familia", t:"meses", r:"vezes", g:"pouco", h:"noite", m:10}, qi:-1, ok:true, ini:d(-13), causa:"Que eu e meu irmão voltemos a conversar.", f:{}, rasc:{},
    int:[{id:"i1", t:"Pela saúde da vó Neusa", d:d(-9), g:null}, {id:"i2", t:"Entrevista da Bia", d:d(-8), g:d(-3)}],
    gr:[{id:"g1", t:"Meu irmão respondeu a mensagem de aniversário", d:d(-4)}]};
  ["O silêncio entre nós dois","","A decisão dele de responder","Tenho saudade e tenho orgulho","","Em acreditar que ainda dá tempo","Que a gente volte a conversar sem brigar","O almoço de domingo","Ter ficado de fora da festa","Das coisas que falei no Natal","","Não discuto por mensagem"].forEach(function(r,i){ velas.f[i+1] = {d:d(i-12), r:r}; });
  var inteira = {q:{0:2,1:1,2:0,3:2,4:2,5:2,6:1,7:1,8:2,9:1}, q2:null, qi:-1, ok:true, ord:["limite","voz","valor","rumo","vinculo"], f:{}, rasc:{}};
  ["Mensagens de trabalho à noite","Aperto no peito","Ao grupo que marca tudo no domingo","","Cuidar de mim não é abandonar ninguém","Saio da conversa e volto depois","Que meu irmão leve a vó ao médico","Você cancelou em cima da hora. Fiquei chateada. Me avisa antes?"].forEach(function(r,i){ inteira.f[i]={d:d(i-8),r:r}; });
  var estrada = {mo:"espera", v:1, f:{0:{d:d(-3),r:"Senhor, eu cansei de fingir que não ligo."},1:{d:d(-2),r:"Fé, respeito e bom humor"},2:{d:d(-1),r:""}}, m:{}, ol:{}, ca:[], rasc:{}};
  var estalo = {ok:true, i0:{pad:2,num:1,log:3,mem:2,ate:2}, lv:{pad:3,num:2,log:3,mem:3,ate:2}, st:{log:1}, ac:{pad:[9,11],num:[6,11],log:[8,11],mem:[7,11],ate:[7,11]}, dias:{}, at:null, er:[{a:"num",l:2,s:40213,v:d(-1)},{a:"ate",l:2,s:7751,v:d(2)}]};
  [3,4,0,3,5,4,0,4,5].forEach(function(n,i){ if(n) estalo.dias[d(i-9)] = [n,5]; });
  var carta = {d:{n:"Doce da Camila", v:"bolos por encomenda", p:"famílias do meu bairro", g:"comemorar sem passar o dia na cozinha", o:"vender", l:"poucas", t:"perto"}, qi:7, ok:true, f:{}, rv:{0:{ok:1,d:d(-3)}}, rasc:{}, med:"", num:{},
    p:{0:"Escolher a data da encomenda", 1:"Receba uma ideia de festa toda quinta e saia quando quiser", 2:"Guia de quantos doces pedir por convidado", 3:"Abri a agenda de fevereiro"}};
  for(var ci=0; ci<4; ci++) carta.f[ci] = {d:d(ci-6), v:d(ci-4)};
  // Jardim da Camila: Paciência em flor e Diligência na segunda semana
  var jardim = {q:{paciencia:3,diligencia:3,temperanca:2,gratidao:1}, qi:-1, ok:true, at:null, rasc:{}, f:{}, ord:["paciencia","diligencia","temperanca","gratidao","mansidao","humildade","prudencia","justica","fortaleza","fe","esperanca","caridade"]};
  for(var ji=0; ji<37; ji++){ var jk = ji<28 ? "paciencia-"+ji : "diligencia-"+(ji-28); jardim.f[jk] = {d:d(ji-37), s:ji%7===6?"v":ji%5===3?"t":ji===11?"e":"v", r:({6:"Fim de tarde, com fome e a casa bagunçada.", 13:"Minha mãe. Ouvi a mesma história até o fim.", 17:"Consegui na segunda vez", 20:"A fila do banco. Rezei em vez de reclamar.", 27:"Parei de brigar com o relógio.", 34:"No celular, antes das nove."})[ji]||""}; }
  // Meu ano da Camila: metas, aniversários, estante, Bíblia, viagens, desejos e atividades
  var hj = new Date(), ano = hj.getFullYear(), anoM = hj.getMonth()>=10 ? ano+1 : ano;
  function dm(off){ var x = new Date(); x.setDate(x.getDate()+off); return {dia:x.getDate(), mes:x.getMonth()+1}; }
  var gen = {}, exo = {}; for(var bi=1; bi<=50; bi++) gen[bi] = d(-40+Math.floor(bi/2)); for(bi=1; bi<=17; bi++) exo[bi] = d(-14+Math.floor(bi/2));
  var nvA = dm(6), nvB = dm(33);
  var vidaC = {
    metas:[{id:"mt1", t:"Ler 12 livros", ano:anoM, area:"leitura", alvo:12, un:"livros", auto:"livros", atual:0}, {id:"mt2", t:"Treinar 150 dias", ano:anoM, area:"saude", alvo:150, un:"dias", auto:"treinos", atual:0}, {id:"mt3", t:"Guardar R$ 3.000", ano:anoM, area:"dinheiro", alvo:3000, un:"reais", auto:"", atual:450}, {id:"mt4", t:"Entregar o TCC", ano:anoM, area:"estudos", alvo:null, un:"", auto:"", ok:null}, {id:"mt5", t:"Voltar a nadar", ano:anoM, area:"saude", alvo:null, un:"", auto:"", ok:d(-2)}],
    niver:[{id:"nv1", nome:"Vó Neusa", dia:nvA.dia, mes:nvA.mes, ano:null}, {id:"nv2", nome:"Bia", dia:nvB.dia, mes:nvB.mes, ano:1996}],
    telas:[{id:"tl1", t:"Mistério na Serra", k:"serie", s:"vendo", tp:2, ep:4, n:8}],
    biblia:{canon:"catolica", lidos:{0:gen, 1:exo}, notas:[{id:"bn1", r:"Êxodo 14", t:"O mar só abriu depois do primeiro passo.", d:d(-6)}], pos:1},
    uf:{SP:"f", MG:"f", RJ:"f", BA:"f", SC:"f", CE:"q", MA:"q", RS:"q"}, paises:[{id:"ps1", n:"Portugal", s:"q"}, {id:"ps2", n:"Argentina", s:"f"}],
    desejos:[{id:"ds1", t:"Fone sem fio", v:320, g:210}, {id:"ds2", t:"Curso de cerâmica", v:480, g:90}],
    ativ:[[-1,"natacao",35,1.2,2],[-4,"corrida",32,5,3],[-8,"caminhada",45,4,1],[-11,"corrida",30,4.5,2],[-15,"natacao",40,1.4,2],[-18,"corrida",28,4,2],[-24,"caminhada",50,4.6,1],[-31,"corrida",26,3.6,3],[-38,"natacao",30,1,2]].map(function(x,i){ return {id:"at"+i, d:d(x[0]), k:x[1], min:x[2], km:x[3], z:x[4]}; })
  };
  var wlog = {}; [-2,-3,-5,-6,-9,-10,-12,-13,-16,-17,-20,-22,-23,-26,-27,-30,-33,-34,-37,-41,-44,-45,-48,-52,-55,-58,-62,-66].forEach(function(o){ wlog[d(o)] = true; });
  var state = {
    workout: {plan:{seg:"Inferiores: agachamento, leg press e panturrilha", ter:"Superiores: supino, desenvolvimento e tríceps", qua:"Descanso", qui:"Posterior e glúteo: flexora e abdutor", sex:"Costas e bíceps: puxador, remada e rosca", sab:"Core e caminhada", dom:"Descanso"}, log:wlog},
    reading: {items:[{id:"bk1", title:"Dom Casmurro", author:"Machado de Assis", status:"lendo", pag:148, pags:256}, {id:"bk2", title:"A Hora da Estrela", author:"Clarice Lispector", status:"quero_ler"}, {id:"bk3", title:"Vidas Secas", author:"Graciliano Ramos", status:"concluido", pag:176, pags:176, fim:d(-20)}], targetPerMonth:1},
    __updatedAt: Date.now(),
    agenda: [
      {id:"ag1", date:d(0), time:"18:30", title:"Consulta no dentista", place:"Clínica Sorriso"},
      {id:"ag2", date:d(1), time:"10:00", title:"Reunião de alinhamento com a equipe"},
      {id:"ag3", date:d(3), time:"20:00", title:"Jantar com as amigas", place:"Bistrô da Praça"},
      {id:"ag4", date:d(9), time:"09:00", title:"Prova de inglês"}
    ],
    dayPlan: { blocks: [
      {id:"b1", ini:"07:00", fim:"07:30", txt:"Café da manhã", area:"diet", dias:ALL},
      {id:"b2", ini:"07:40", fim:"08:40", txt:"Treino do dia", area:"treino", dias:["seg","ter","qua","qui","sex","sab"]},
      {id:"b3", ini:"09:00", fim:"17:30", txt:"Trabalho", area:"profissional", dias:UT},
      {id:"b4", ini:"12:00", fim:"13:00", txt:"Almoço", area:"diet", dias:ALL},
      {id:"b5", ini:"19:30", fim:"20:00", txt:"Jantar", area:"diet", dias:ALL},
      {id:"b6", ini:"20:00", fim:"21:00", txt:"Bloco de estudo", area:"academico", dias:UT},
      {id:"b7", ini:"21:30", fim:"21:50", txt:"Leitura", area:"leitura", dias:ALL},
      {id:"b8", ini:"22:00", fim:"22:30", txt:"Rotina do sono: desacelerar", area:"rotina", dias:ALL},
      {id:"b9", ini:"19:00", fim:"19:30", txt:"Revisão da semana", area:"projecoes", dias:["dom"]}
    ]},
    ju: {
      vida: vidaC,
      travessia: tv,
      velas: velas,
      jardim: jardim,
      estrada: estrada,
      inteira: inteira,
      estalo: estalo,
      carta: carta,
      profile: {name:"Camila", areas:["treino","dieta","estudos","financas","trabalho","leitura","fe"], wake:"06:30", sleep:"22:30", workIni:"09:00", workFim:"17:30", treinoTurno:"manha", estudoHora:"20:00", done:true, since:d(-30)},
      tasks: [
        {id:"t1", texto:"Pagar a fatura do cartão", data:d(0), feita:false, triade:"urgente", tag:"pessoal"},
        {id:"t2", texto:"Revisar capítulo 2 do TCC", data:d(0), feita:false, triade:"importante", tag:"pessoal"},
        {id:"t3", texto:"Responder e-mail do cliente", data:d(0), feita:false, triade:"importante", tag:"trabalho"},
        {id:"t4", texto:"Organizar fotos do celular", data:d(0), feita:false, triade:"circunstancial", tag:"pessoal"},
        {id:"t5", texto:"Renovar a matrícula da academia", data:d(2), feita:false, triade:"importante", tag:"pessoal"},
        {id:"t6", texto:"Comprar presente da mãe", data:d(5), feita:false, triade:"importante", tag:"pessoal"},
        {id:"t7", texto:"Enviar relatório mensal", data:d(-1), feita:true, triade:"importante", tag:"trabalho"}
      ],
      habits: habits, habitLog: habitLog, sleep: sleep, sleepGoal: 8, mood: mood, focus: focus,
      cycle: {starts:[], len:28, dur:5},
      money: {
        saldoInicial: null,
        tx: [
          {id:"x1", tipo:"entrada", valor:4800, desc:"Salário", cat:"salario", data:mk+"-05"},
          {id:"x2", tipo:"saida", valor:1450, desc:"Aluguel", cat:"casa", data:mk+"-05"},
          {id:"x3", tipo:"saida", valor:612.4, desc:"Mercado do mês", cat:"mercado", data:mk+"-06"},
          {id:"x4", tipo:"saida", valor:89.9, desc:"Farmácia", cat:"saude", data:mk+"-08"},
          {id:"x5", tipo:"saida", valor:146, desc:"Restaurante", cat:"comida", data:mk+"-09"},
          {id:"x6", tipo:"saida", valor:220, desc:"Combustível", cat:"transporte", data:mk+"-10"},
          {id:"x7", tipo:"saida", valor:180, desc:"Curso de inglês", cat:"estudos", data:mk+"-10"}
        ],
        subs: [{id:"s1", nome:"Streaming", valor:39.9, dia:15}, {id:"s2", nome:"Academia", valor:119.9, dia:20}],
        bills: [{id:"bl1", nome:"Luz", valor:168, recorrente:true, dia:22, pagos:{}, pago:false}, {id:"bl2", nome:"Internet", valor:99.9, recorrente:true, dia:25, pagos:{}, pago:false}]
      }
    }
  };
  try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){}
})();
