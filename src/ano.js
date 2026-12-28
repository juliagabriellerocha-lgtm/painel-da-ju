
  // =====================================================================
  // Meu ano: metas por ano, datas com contagem, semana em blocos, estante,
  // plano bíblico, viagens, desejos, painel do corpo e busca geral.
  // Tudo fica em state.ju.vida; livros usam a lista antiga state.reading.
  // =====================================================================
  JU_ICONS.search = '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>';
  JU_ICONS.map = '<path d="m3 6.500 6-2.500 6 2.500 6-2.500v13.500L15 20l-6-2.500L3 20zM9 4v13.500M15 6.500V20"/>';
  JU_ICONS.gift = '<rect x="4" y="10" width="16" height="10.500" rx="2"/><path d="M3 7h18v3H3zM12 7v13.500M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>';
  JU_ICONS.edit = '<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/>';
  var AN_AREAS = [["saude","Saúde"],["estudos","Estudos"],["leitura","Leitura"],["dinheiro","Dinheiro"],["trabalho","Trabalho"],["casa","Casa"],["fe","Fé"],["pessoas","Pessoas"],["lazer","Lazer"]];
  var AN_TONE = {saude:"habitos",estudos:"sono",leitura:"agua",dinheiro:"financas",trabalho:"tarefas",casa:"treino",fe:"agenda",pessoas:"bemestar",lazer:"financas"};
  var AN_MES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  function vida(){
    var j = J(), v = j.vida && typeof j.vida==="object" ? j.vida : (j.vida = {});
    ["metas","niver","telas","paises","desejos","ativ"].forEach(function(k){ if(!Array.isArray(v[k])) v[k] = []; });
    if(!v.uf || typeof v.uf!=="object") v.uf = {};
    if(!v.biblia || typeof v.biblia!=="object") v.biblia = {canon:"catolica", lidos:{}, notas:[]};
    v.biblia.lidos = v.biblia.lidos || {}; v.biblia.notas = v.biblia.notas || [];
    return v;
  }
  function anById(list, id){ return list.filter(function(x){ return x.id===id; })[0]; }
  function anDel(kind, id){ return '<button class="ju-del" data-an="del:'+kind+':'+esc(id)+'" aria-label="Apagar">'+ico("trash")+'</button>'; }
  function anFalta(n){ return n===0 ? "é hoje" : n===1 ? "amanhã" : n<0 ? "há "+(-n)+(n===-1?" dia":" dias") : "faltam "+n+" dias"; }
  function anNum(n){ return (Number(n)||0).toLocaleString("pt-BR",{maximumFractionDigits:2}); }
  function anHead(ic, t, tn, btn){ return '<div class="ju-head" style="'+tone(tn)+'"><span class="ic">'+ico(ic)+'</span><h3>'+t+'</h3>'+(btn||'')+'</div>'; }
  function anPlus(act, label){ return '<button class="ju-plus" data-an="'+act+'" aria-label="'+label+'">'+ico("plus")+'</button>'; }
  function anSeg(items, cur, act){ return '<div class="an-seg">'+items.map(function(x){ return '<button type="button" data-an="'+act+':'+x[0]+'" class="'+(x[0]===cur?"on":"")+'" aria-pressed="'+(x[0]===cur)+'">'+x[1]+'</button>'; }).join("")+'</div>'; }
  function anBar(p, c){ return '<div class="ju-progress"'+(c?' style="--c:'+c+'"':'')+'><i style="width:'+Math.max(0,Math.min(100,p||0)).toFixed(0)+'%"></i></div>'; }

  // ---------- Metas do ano ----------
  var AN_AUTO = [["","Eu atualizo"],["livros","Livros terminados"],["treinos","Treinos feitos"],["biblia","Capítulos da Bíblia"]];
  function anTreinos(y){ var d = {}; Object.keys(state.workout.log||{}).forEach(function(k){ if(state.workout.log[k] && k.slice(0,4)===y) d[k] = 1; }); vida().ativ.forEach(function(a){ if(a.d.slice(0,4)===y) d[a.d] = 1; }); return Object.keys(d).length; }
  function anAtual(m){
    var y = String(m.ano);
    if(m.auto==="livros") return ((state.reading||{}).items||[]).filter(function(b){ return b.status==="concluido" && String(b.fim||"").slice(0,4)===y; }).length;
    if(m.auto==="treinos") return anTreinos(y);
    if(m.auto==="biblia"){ var n = 0, L = vida().biblia.lidos; Object.keys(L).forEach(function(b){ Object.keys(L[b]).forEach(function(c){ if(String(L[b][c]).slice(0,4)===y) n++; }); }); return n; }
    return +m.atual||0;
  }
  function anFeita(m){ return m.alvo ? anAtual(m) >= m.alvo : !!m.ok; }
  function sheetMeta(id, pre){
    var m = id ? anById(vida().metas, id) : (pre||{}), y = new Date().getFullYear(), an = String(m.ano || (new Date().getMonth()>=10 ? y+1 : y));
    openSheet(id ? "Editar meta" : "Nova meta",
      '<label class="ju-field">Qual é a meta?<input name="t" placeholder="Ex.: ler 12 livros" autocomplete="off" value="'+esc(m.t||"")+'"></label>'+
      '<div class="ju-field">Para que ano'+seg("ano", [String(y),String(y+1),String(y+2)].concat(+an<y||+an>y+2?[an]:[]).map(function(x){ return [x,x]; }), an)+'</div>'+
      '<div class="ju-field">Área'+seg("area", AN_AREAS, m.area||"saude")+'</div>'+
      '<div class="ju-two"><label class="ju-field">Chegar em (opcional)<input name="alvo" inputmode="decimal" placeholder="12" value="'+(m.alvo?anNum(m.alvo):"")+'"></label><label class="ju-field">De quê<input name="un" placeholder="livros, R$, km" autocomplete="off" value="'+esc(m.un||"")+'"></label></div>'+
      '<div class="ju-field">Quem conta'+seg("auto", AN_AUTO, m.auto||"")+'</div>',
      function(f){ var t = f.t.value.trim(); if(!t) return "Escreva a meta."; var a = parseMoney(f.alvo.value), au = segVal(f,"auto");
        if(au && !a) return "Para contar sozinha, a meta precisa de um número.";
        var o = id ? m : {id:uid("mt"), atual:+m.atual||0}; o.t = t; o.ano = +segVal(f,"ano"); o.area = segVal(f,"area"); o.alvo = a>0?a:null; o.un = f.un.value.trim(); o.auto = au;
        if(!id) vida().metas.push(o); save(); toast(id?"Meta atualizada":"Meta criada para "+o.ano); });
  }
  var AN_SUG = [{t:"Ler 12 livros",area:"leitura",alvo:12,un:"livros",auto:"livros"},{t:"Treinar 150 dias",area:"saude",alvo:150,un:"dias",auto:"treinos"},{t:"Guardar R$ 3.000",area:"dinheiro",alvo:3000,un:"reais"},{t:"Terminar um curso",area:"estudos"}];
  function viewMetasAno(){
    var y = new Date().getFullYear(), ms = vida().metas, anos = [y, y+1];
    ms.forEach(function(m){ if(anos.indexOf(+m.ano)<0) anos.push(+m.ano); }); anos.sort();
    return '<button class="ju-btn primary block" data-an="meta">'+ico("plus")+' Nova meta</button>'+anos.map(function(a){
      var L = ms.filter(function(m){ return +m.ano===a; }), ok = L.filter(anFeita).length, dd = daysTo(a+"-12-31"), areas = AN_AREAS.filter(function(x){ return L.some(function(m){ return m.area===x[0]; }); });
      return '<section class="ju-card"><div class="an-yr"><h2 class="num">'+a+'</h2><span class="ju-muted">'+(a===y?"faltam "+dd+" dias":a<y?"já passou":"começa em "+daysTo(a+"-01-01")+" dias")+'</span>'+(L.length?'<span class="an-pill">'+ok+' de '+L.length+'</span>':'')+'</div>'+
        (L.length ? areas.map(function(x){ return '<div style="'+tone(AN_TONE[x[0]])+';margin-top:12px"><span class="an-pill">'+x[1]+'</span>'+L.filter(function(m){ return m.area===x[0]; }).map(function(m){
          var f = anFeita(m), v = anAtual(m), p = m.alvo ? Math.min(100, v/m.alvo*100) : 0;
          return '<div class="an-goal'+(f?" ok":"")+'" style="border:0"><div class="top"><button class="an-box'+(f?" on":"")+'" '+(m.alvo?'disabled aria-label="'+(f?"Alcançada":"Em andamento")+'"':'data-an="metaok:'+m.id+'" aria-label="'+(f?"Desmarcar":"Concluir")+' meta"')+'>'+ico("check")+'</button>'+
            '<button class="t" data-an="meta:'+m.id+'" style="border:0;background:none;text-align:left;padding:4px 0;cursor:pointer;min-height:32px">'+esc(m.t)+'</button>'+anDel("metas",m.id)+'</div>'+
            (m.alvo ? anBar(p)+'<div class="num2">'+(m.auto?'<span>'+anNum(v)+'</span>':'<input data-anmeta="'+m.id+'" inputmode="decimal" aria-label="Quanto já fez" value="'+anNum(v)+'">')+'<span>de '+anNum(m.alvo)+' '+esc(m.un||"")+(m.auto?' · conta sozinha':'')+'</span><b>'+Math.round(p)+'%</b></div>' : '')+'</div>'; }).join("")+'</div>'; }).join("")
        : '<p class="ju-empty">Nenhuma meta para '+a+'. Comece com uma destas:</p><div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:10px">'+AN_SUG.map(function(s,i){ return '<button class="an-mini" data-an="sug:'+a+':'+i+'">+ '+s.t+'</button>'; }).join("")+'</div>')+'</section>'; }).join("")+
      '<button class="ju-more" data-go="sonhos">Ver o mural dos sonhos '+ico("chev")+'</button>';
  }

  // ---------- Datas: feriados, aniversários, compromissos e provas ----------
  function anPascoa(y){ var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114; return new Date(y, Math.floor(n/31)-1, n%31+1); }
  var anFerMemo = {};
  function anFeriados(y){
    if(anFerMemo[y]) return anFerMemo[y];
    var p = anPascoa(y), F = [["01-01","Ano Novo"],["04-21","Tiradentes"],["05-01","Dia do Trabalho"],["09-07","Independência"],["10-12","Nossa Senhora Aparecida"],["11-02","Finados"],["11-15","Proclamação da República"],["11-20","Consciência Negra"],["12-25","Natal"]].map(function(x){ return {d:y+"-"+x[0], t:x[1]}; });
    F.push({d:dKey(addDays(p,-47)), t:"Carnaval", fac:1},{d:dKey(addDays(p,-2)), t:"Sexta-feira Santa"},{d:dKey(p), t:"Páscoa", fac:2},{d:dKey(addDays(p,60)), t:"Corpus Christi", fac:1});
    return anFerMemo[y] = F.sort(function(a,b){ return a.d.localeCompare(b.d); });
  }
  function anNiverProx(n){ var y = new Date().getFullYear(), mk = function(a){ return dKey(new Date(a, n.mes-1, n.dia)); }, k = mk(y); return k < todayKey() ? mk(y+1) : k; }
  function anDatas(ate){
    var k = todayKey(), y = new Date().getFullYear(), D = [];
    anFeriados(y).concat(anFeriados(y+1)).forEach(function(f){ D.push({d:f.d, t:f.t, c:"feriado", s:f.fac===1?"ponto facultativo":f.fac===2?"domingo de Páscoa":"feriado nacional"}); });
    vida().niver.forEach(function(n){ var d = anNiverProx(n); D.push({d:d, t:n.nome, c:"niver", id:n.id, s:n.ano ? "faz "+(+d.slice(0,4)-n.ano)+" anos" : "aniversário"}); });
    (state.agenda||[]).forEach(function(a){ if(a && a.date) D.push({d:a.date, t:a.title||"Compromisso", c:"agenda", s:[a.time,a.place].filter(Boolean).join(" · ")||"compromisso"}); });
    (J().studies||[]).forEach(function(s){ if(!s.feito && (s.tipo==="prova"||s.tipo==="entrega"||s.tipo==="prazo")) D.push({d:s.fim||s.data, t:s.titulo, c:"estudo", s:s.tipo}); });
    return D.filter(function(x){ return x.d>=k && (!ate || x.d<=ate); }).sort(function(a,b){ return a.d.localeCompare(b.d); });
  }
  var AN_DC = {feriado:"treino", niver:"bemestar", agenda:"tarefas", estudo:"sono"}, anDF = "todos";
  function sheetNiver(id){
    var n = id ? anById(vida().niver, id) : {};
    openSheet(id?"Editar aniversário":"Novo aniversário",
      '<label class="ju-field">De quem<input name="nome" autocomplete="off" placeholder="Nome" value="'+esc(n.nome||"")+'"></label>'+
      '<div class="ju-two"><label class="ju-field">Dia<input name="dia" type="number" min="1" max="31" inputmode="numeric" value="'+(n.dia||"")+'"></label><label class="ju-field">Mês<select name="mes">'+AN_MES.map(function(m,i){ return '<option value="'+(i+1)+'"'+((n.mes||new Date().getMonth()+1)===i+1?" selected":"")+'>'+m+'</option>'; }).join("")+'</select></label></div>'+
      '<label class="ju-field">Ano em que nasceu (opcional)<input name="ano" type="number" inputmode="numeric" min="1900" max="'+new Date().getFullYear()+'" value="'+(n.ano||"")+'"></label>',
      function(f){ var nome = f.nome.value.trim(), d = +f.dia.value, m = +f.mes.value; if(!nome) return "De quem é o aniversário?"; if(!(d>=1 && d<=new Date(2024,m,0).getDate())) return "Confira o dia.";
        var o = id ? n : {id:uid("nv")}; o.nome = nome; o.dia = d; o.mes = m; o.ano = +f.ano.value||null; if(!id) vida().niver.push(o); save(); toast("Aniversário salvo"); });
  }
  function viewDatas(){
    var D = anDatas().filter(function(x){ return anDF==="todos" || x.c===anDF; }), G = {}, ord = [];
    D.forEach(function(x){ var m = x.d.slice(0,7); if(!G[m]){ G[m] = []; ord.push(m); } G[m].push(x); });
    return '<div class="ju-grid"><button class="ju-btn primary" data-an="niver">'+ico("gift")+' Aniversário</button><button class="ju-btn soft" data-act="event">'+ico("plus")+' Compromisso</button></div>'+
      anSeg([["todos","Tudo"],["feriado","Feriados"],["niver","Aniversários"],["agenda","Compromissos"],["estudo","Provas e prazos"]], anDF, "df")+
      (ord.length ? ord.map(function(m){ return '<section class="ju-card"><span class="ju-label">'+AN_MES[+m.slice(5)-1]+' de '+m.slice(0,4)+'</span>'+G[m].map(function(x){
        var n = daysTo(x.d); return '<div class="an-date" style="'+tone(AN_DC[x.c])+'"><span class="d"><b>'+x.d.slice(8)+'</b><small>'+JU_WEEK[parseKey(x.d).getDay()]+'</small></span><span class="n">'+esc(x.t)+'<small>'+esc(x.s)+' · <b style="color:'+(n<=7?"var(--j-rose-ink)":"inherit")+'">'+anFalta(n)+'</b></small></span>'+(x.id?anDel("niver",x.id):'<span></span>')+'</div>'; }).join("")+'</section>'; }).join("")
      : '<section class="ju-card"><p class="ju-empty">'+(anDF==="niver"?"Cadastre os aniversários de quem você ama e veja quantos dias faltam.":"Nada por aqui ainda.")+'</p></section>');
  }

  // ---------- Semana em blocos e mês ----------
  var anW = 0, anMode = "semana", anMOff = 0, anMSel = null;
  function anFer(k){ return anFeriados(+k.slice(0,4)).filter(function(f){ return f.d===k; })[0]; }
  function viewSemana(){
    var tabs = anSeg([["semana","Semana"],["mes","Mês"]], anMode, "wm"), k0 = todayKey();
    if(anMode==="mes"){
      var b = new Date(), d0 = new Date(b.getFullYear(), b.getMonth()+anMOff, 1), mk = monthKey(d0), nd = new Date(d0.getFullYear(), d0.getMonth()+1, 0).getDate(), sel = anMSel && anMSel.slice(0,7)===mk ? anMSel : (mk===monthKey(b)?k0:mk+"-01");
      var ev = function(k){ var r = []; var f = anFer(k); if(f) r.push({t:f.t, c:"feriado", s:f.fac?"facultativo":"feriado"}); (state.agenda||[]).forEach(function(a){ if(a && a.date===k) r.push({t:a.title, c:"agenda", s:a.time||"compromisso"}); }); vida().niver.forEach(function(n){ if(+k.slice(5,7)===n.mes && +k.slice(8)===n.dia) r.push({t:n.nome, c:"niver", s:"aniversário"}); }); J().tasks.forEach(function(t){ if(t.data===k) r.push({t:t.texto, c:"estudo", s:t.feita?"feita":"tarefa"}); }); return r; };
      var cells = ["D","S","T","Q","Q","S","S"].map(function(x){ return '<span class="wd">'+x+'</span>'; }).join(""); for(var i=0;i<d0.getDay();i++) cells += '<span></span>';
      for(var d=1; d<=nd; d++){ var k = mk+"-"+String(d).padStart(2,"0"), E = ev(k), h = E.some(function(x){ return x.c==="feriado"; });
        cells += '<button data-an="md:'+k+'" class="'+(k===sel?"today":"")+'" aria-label="'+d+(E.length?', '+E.length+' itens':'')+'"><span style="font-size:16px;font-weight:'+(k===k0?700:400)+';color:'+(h?"var(--j-orange)":"var(--j-ink)")+'">'+d+'</span><span style="display:flex;gap:2px;height:7px">'+E.slice(0,3).map(function(x){ return '<i style="'+tone(AN_DC[x.c])+';width:6px;height:6px;border-radius:50%;background:var(--c)"></i>'; }).join("")+'</span></button>'; }
      var S = ev(sel);
      return tabs+'<section class="ju-card"><div class="ju-month"><button data-an="mo:-1" aria-label="Mês anterior">'+ico("back")+'</button><h3>'+AN_MES[d0.getMonth()]+'<small>'+d0.getFullYear()+'</small></h3><button data-an="mo:1" aria-label="Próximo mês">'+ico("chev")+'</button></div><div class="ju-cal">'+cells+'</div></section>'+
        '<section class="ju-card"><span class="ju-label">'+parseKey(sel).toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"})+'</span>'+(S.length?S.map(function(x){ return '<div class="ju-row"><span>'+esc(x.t)+'</span><span class="an-pill" style="'+tone(AN_DC[x.c])+'">'+esc(x.s)+'</span></div>'; }).join(""):'<p class="ju-empty" style="margin-top:8px">Dia livre.</p>')+'</section>';
    }
    var ws = addDays(weekStart(new Date()), anW*7), days = [], lo = 1440, hi = 0;
    for(var q=0;q<7;q++){ var dt = addDays(ws,q), key = dKey(dt), dk = DAY_KEYS[dt.getDay()], it = [];
      ((state.dayPlan&&state.dayPlan.blocks)||[]).forEach(function(bk){ if(bk.dias && bk.dias.indexOf(dk)<0) return; var a = toMin(bk.ini), z = toMin(bk.fim); if(z<=a) z = 1440; it.push({a:a, z:z, t:blockLabelFor(bk,dk), c:AREA_COLOR[bk.area]||"--rotina"}); });
      (state.agenda||[]).forEach(function(a){ if(a && a.date===key && a.time){ var s = toMin(a.time); it.push({a:s, z:Math.min(1440,s+60), t:a.title, c:"--j-red"}); } });
      it.sort(function(x,y){ return x.a-y.a || y.z-x.z; });
      var cl = [], end = -1; it.forEach(function(x){ if(x.a>=end){ cl.push([]); end = x.z; } else end = Math.max(end,x.z); var g = cl[cl.length-1], l = 0; while(g.some(function(o){ return o.l===l && o.z>x.a; })) l++; x.l = l; g.push(x); lo = Math.min(lo,x.a); hi = Math.max(hi,x.z); });
      cl.forEach(function(g){ var n = Math.max.apply(null,g.map(function(o){ return o.l; }))+1; g.forEach(function(o){ o.n = n; }); });
      days.push({d:dt, k:key, it:it}); }
    if(hi<=lo){ lo = 420; hi = 1320; }
    var h0 = Math.floor(lo/60), h1 = Math.ceil(hi/60), H = (h1-h0)*44, hrs = ""; for(var hh=h0+1;hh<h1;hh++) hrs += '<span style="top:'+((hh-h0)*44)+'px">'+hh+'h</span>';
    return tabs+'<section class="ju-card"><div class="ju-month"><button data-an="wk:-1" aria-label="Semana anterior">'+ico("back")+'</button><h3>'+fmtDay(ws)+' a '+fmtDay(addDays(ws,6))+'<small>'+(anW===0?"esta semana":anW===1?"semana que vem":"")+'</small></h3><button data-an="wk:1" aria-label="Próxima semana">'+ico("chev")+'</button></div>'+
      '<div class="an-week" tabindex="0" role="region" aria-label="Grade da semana"><div class="in"><div class="hd hr"></div>'+days.map(function(x){ var f = anFer(x.k); return '<div class="hd'+(x.k===k0?" on":"")+'">'+JU_WEEK[x.d.getDay()]+'<b>'+x.d.getDate()+'</b>'+(f?'<em>'+esc(f.t)+'</em>':'')+'</div>'; }).join("")+
      '<div class="hr" style="height:'+H+'px">'+hrs+'</div>'+days.map(function(x){ return '<div class="co" style="height:'+H+'px">'+x.it.map(function(o){ return '<div class="bl" title="'+esc(o.t)+'" style="--c:color-mix(in srgb,var('+o.c+') 82%,#1d1220);top:'+((o.a/60-h0)*44).toFixed(1)+'px;height:'+Math.max(17,(o.z-o.a)/60*44).toFixed(1)+'px;left:'+(o.l/o.n*100)+'%;width:'+(100/o.n)+'%">'+esc(o.t)+'</div>'; }).join("")+'</div>'; }).join("")+'</div></div></section>'+
      '<div class="ju-grid"><button class="ju-btn soft" data-act="event">'+ico("plus")+' Compromisso</button><button class="ju-btn ghost" data-legacy="rotina">Ajustar horários</button></div>';
  }

  // ---------- Estante: livros, séries e filmes ----------
  var anEst = "livros", AN_CV = ["#7A3148","#0E5552","#8B6B4A","#59467F","#2E6795","#9A5426"];
  function anCv(t){ var h = 0; String(t).split("").forEach(function(c){ h = (h*31+c.charCodeAt(0))%997; }); return '<span class="cv" style="background:'+AN_CV[h%AN_CV.length]+'" aria-hidden="true">'+esc(String(t).trim().charAt(0).toUpperCase())+'</span>'; }
  function anLivros(){ if(!state.reading || typeof state.reading!=="object") state.reading = {items:[], targetPerMonth:1}; if(!Array.isArray(state.reading.items)) state.reading.items = []; return state.reading.items; }
  function sheetLivro(id){
    var b = id ? anById(anLivros(), id) : {};
    openSheet(id?"Atualizar livro":"Novo livro",
      '<label class="ju-field">Título<input name="t" autocomplete="off" value="'+esc(b.title||"")+'"></label><label class="ju-field">Autor (opcional)<input name="a" autocomplete="off" value="'+esc(b.author||"")+'"></label>'+
      '<div class="ju-field">Situação'+seg("s", [["lendo","Lendo"],["quero_ler","Quero ler"],["concluido","Terminei"]], b.status||"lendo")+'</div>'+
      '<div class="ju-two"><label class="ju-field">Parei na página<input name="p" type="number" min="0" inputmode="numeric" value="'+(b.pag||"")+'"></label><label class="ju-field">Total de páginas<input name="n" type="number" min="1" inputmode="numeric" value="'+(b.pags||"")+'"></label></div>',
      function(f){ var t = f.t.value.trim(); if(!t) return "Qual é o livro?"; var p = +f.p.value||0, n = +f.n.value||0; if(n && p>n) return "A página passou do total."; var o = id ? b : {id:uid("book")};
        o.title = t; o.author = f.a.value.trim(); o.status = segVal(f,"s"); o.pag = p; o.pags = n; if(o.status==="concluido"){ o.fim = o.fim||todayKey(); if(n) o.pag = n; } else delete o.fim; if(!id) anLivros().push(o); save(); toast("Estante atualizada"); });
  }
  function sheetTela(id){
    var b = id ? anById(vida().telas, id) : {};
    openSheet(id?"Onde você parou?":"Nova série ou filme",
      '<label class="ju-field">Título<input name="t" autocomplete="off" value="'+esc(b.t||"")+'"></label><div class="ju-field">Tipo'+seg("k", [["serie","Série"],["filme","Filme"]], b.k||"serie")+'</div>'+
      '<div class="ju-field">Situação'+seg("s", [["vendo","Vendo"],["quero","Quero ver"],["visto","Terminei"]], b.s||"vendo")+'</div>'+
      '<div class="ju-two"><label class="ju-field">Temporada<input name="tp" type="number" min="1" inputmode="numeric" value="'+(b.tp||"")+'"></label><label class="ju-field">Episódio<input name="ep" type="number" min="0" inputmode="numeric" value="'+(b.ep||"")+'"></label></div>'+
      '<label class="ju-field">Episódios na temporada (opcional)<input name="n" type="number" min="1" inputmode="numeric" value="'+(b.n||"")+'"></label>',
      function(f){ var t = f.t.value.trim(); if(!t) return "Qual é o título?"; var o = id ? b : {id:uid("tl")}; o.t = t; o.k = segVal(f,"k"); o.s = segVal(f,"s"); o.tp = +f.tp.value||null; o.ep = +f.ep.value||null; o.n = +f.n.value||null; if(!id) vida().telas.push(o); save(); toast("Estante atualizada"); });
  }
  function viewEstante(){
    var liv = anEst==="livros", L = liv ? anLivros() : vida().telas, st = liv ? [["lendo","Lendo"],["quero_ler","Quero ler"],["concluido","Terminados"]] : [["vendo","Vendo"],["quero","Quero ver"],["visto","Terminados"]], fk = liv?"status":"s";
    var row = function(b){
      var id = b.id, cur = b[fk]===st[0][0], fim = b[fk]===st[2][0];
      var p = liv ? (b.pags ? (b.pag||0)/b.pags*100 : null) : (b.k==="serie" && b.n ? (b.ep||0)/b.n*100 : null);
      var sub = liv ? [b.author, cur && b.pag ? "página "+b.pag+(b.pags?" de "+b.pags:"") : ""] : [b.k==="filme"?"filme":"série", cur && b.ep ? "T"+(b.tp||1)+" E"+b.ep : ""];
      return '<div class="an-book">'+anCv(liv?b.title:b.t)+'<div><div class="nm">'+esc(liv?b.title:b.t)+'<small>'+esc(sub.filter(Boolean).join(" · "))+'</small></div>'+(cur && p!=null ? anBar(p) : '')+'</div><div class="an-side">'+
        (cur && !liv && b.k==="serie" ? '<button class="an-mini" data-an="ep:'+id+'">+1 ep.</button>' : '')+'<button class="an-mini" data-an="'+(liv?"livro:":"tela:")+id+'">'+(cur?"Atualizar":"Editar")+'</button>'+(fim||!cur ? anDel(liv?"livros":"telas",id) : '')+'</div></div>'; };
    return anSeg([["livros","Livros"],["telas","Séries e filmes"]], anEst, "est")+'<button class="ju-btn primary block" data-an="'+(liv?"livro":"tela")+'">'+ico("plus")+(liv?" Novo livro":" Nova série ou filme")+'</button>'+
      (L.length ? st.map(function(s){ var I = L.filter(function(b){ return b[fk]===s[0]; }); return I.length ? '<section class="ju-card"><span class="ju-label">'+s[1]+' · '+I.length+'</span>'+I.map(row).join("")+'</section>' : ''; }).join("") : '<section class="ju-card"><p class="ju-empty">Guarde o que você está '+(liv?"lendo":"vendo")+' e nunca mais esqueça onde parou.</p></section>')+
      (liv && lnArea("fe") ? '<button class="ju-more" data-go="biblia">Meu plano de leitura da Bíblia '+ico("chev")+'</button>' : '');
  }

  // ---------- Plano bíblico (católica: 73 livros; evangélica: 66) ----------
  var AN_BIB = "Gênesis 50|Êxodo 40|Levítico 27|Números 36|Deuteronômio 34|Josué 24|Juízes 21|Rute 4|1 Samuel 31|2 Samuel 24|1 Reis 22|2 Reis 25|1 Crônicas 29|2 Crônicas 36|Esdras 10|Neemias 13|*Tobias 14|*Judite 16|Ester 10|*1 Macabeus 16|*2 Macabeus 15|Jó 42|Salmos 150|Provérbios 31|Eclesiastes 12|Cântico 8|*Sabedoria 19|*Eclesiástico 51|Isaías 66|Jeremias 52|Lamentações 5|*Baruc 6|Ezequiel 48|Daniel 14|Oseias 14|Joel 3|Amós 9|Abdias 1|Jonas 4|Miqueias 7|Naum 3|Habacuc 3|Sofonias 3|Ageu 2|Zacarias 14|Malaquias 4|Mateus 28|Marcos 16|Lucas 24|João 21|Atos 28|Romanos 16|1 Coríntios 16|2 Coríntios 13|Gálatas 6|Efésios 6|Filipenses 4|Colossenses 4|1 Tessalonicenses 5|2 Tessalonicenses 3|1 Timóteo 6|2 Timóteo 4|Tito 3|Filêmon 1|Hebreus 13|Tiago 5|1 Pedro 5|2 Pedro 3|1 João 5|2 João 1|3 João 1|Judas 1|Apocalipse 22".split("|").map(function(s,i){ var m = /^(\*?)(.+) (\d+)$/.exec(s); return {i:i, n:m[2], c:+m[3], dc:!!m[1]}; });
  var anBk = null;
  function anBib(){
    var B = vida().biblia, cat = B.canon!=="evangelica", L = AN_BIB.filter(function(b){ return cat || !b.dc; }).map(function(b){ return {i:b.i, n:b.n, c:!cat && b.n==="Daniel" ? 12 : b.c}; }), tot = 0, li = 0;
    L.forEach(function(b){ var r = B.lidos[b.i]||{}; b.l = 0; for(var c=1;c<=b.c;c++) if(r[c]) b.l++; tot += b.c; li += b.l; });
    var ix = 0; if(B.pos!=null) L.forEach(function(b,q){ if(b.i===B.pos) ix = q; });
    var prox = null; for(var q=0;q<L.length && !prox;q++){ var b = L[(ix+q)%L.length], r2 = B.lidos[b.i]||{}; for(var c2=1;c2<=b.c;c2++) if(!r2[c2]){ prox = {b:b, c:c2}; break; } }
    return {L:L, tot:tot, li:li, prox:prox, cat:cat};
  }
  function anLer(bi, c, on){ var B = vida().biblia, r = B.lidos[bi] || (B.lidos[bi] = {}); if(on) r[c] = todayKey(); else delete r[c]; if(on) B.pos = +bi; }
  function viewBiblia(){
    var B = vida().biblia, x = anBib(), y = new Date().getFullYear(), alvo = B.fim || (new Date().getMonth()>=10?y+1:y)+"-12-31", dd = Math.max(1, daysTo(alvo)+1), f = x.tot-x.li, rit = f/dd, p = x.li/x.tot*100;
    var sel = anBk!=null ? x.L.filter(function(b){ return b.i===anBk; })[0] : null;
    return '<section class="ju-card an-bib"><span class="ju-label">Bíblia '+(x.cat?"católica, 73 livros":"evangélica, 66 livros")+'</span><h2>'+(x.prox?(x.li?"Você está em ":"Comece em ")+esc(x.prox.b.n)+" "+x.prox.c:"Você leu a Bíblia inteira")+'</h2>'+anBar(p,"var(--j-petrol)")+
        '<p class="ju-muted" style="margin:7px 0 12px">'+x.li+' de '+anNum(x.tot)+' capítulos · '+p.toFixed(1).replace(".",",")+'%</p>'+
        (x.prox?'<div class="ju-grid"><button class="ju-btn primary" data-an="ler:'+x.prox.b.i+':'+x.prox.c+'">'+ico("check")+' Li '+esc(x.prox.b.n)+' '+x.prox.c+'</button><button class="ju-btn ghost" data-an="bnota">Anotar reflexão</button></div>':'')+'</section>'+
      '<section class="ju-card"><div class="an-3"><div><b>'+anNum(f)+'</b><small>capítulos faltam</small></div><div><b>'+(f?rit.toFixed(1).replace(".",","):"0")+'</b><small>por dia para terminar a tempo</small></div><div><b>'+(rit?Math.max(1,Math.round(rit*4)):0)+' min</b><small>por dia, a uns 4 min por capítulo</small></div></div>'+
        '<label class="ju-field" style="margin-top:14px">Quero terminar até<input type="date" id="anBibFim" value="'+alvo+'" min="'+todayKey()+'"></label></section>'+
      '<section class="ju-card"><span class="ju-label">Toque num livro para marcar capítulos</span><div class="an-books" style="margin-top:10px">'+x.L.map(function(b){ return '<button data-an="bk:'+b.i+'" class="'+(anBk===b.i?"on":"")+'" style="--p:'+(b.l/b.c*100).toFixed(0)+'%">'+esc(b.n)+'<small>'+b.l+'/'+b.c+'</small></button>'; }).join("")+'</div></section>'+
      (sel ? '<section class="ju-card" id="anCaps">'+anHead("book", esc(sel.n), "agua")+'<div class="an-caps">'+Array.apply(null,Array(sel.c)).map(function(_,i){ var on = (B.lidos[sel.i]||{})[i+1]; return '<button data-an="cap:'+sel.i+':'+(i+1)+'" class="'+(on?"on":"")+'" aria-pressed="'+!!on+'">'+(i+1)+'</button>'; }).join("")+'</div><div class="ju-grid"><button class="ju-btn soft" data-an="bktudo:'+sel.i+'">Marcar tudo</button><button class="ju-btn ghost" data-an="bkaqui:'+sel.i+'">Ler a partir daqui</button></div></section>' : '')+
      (B.notas.length ? '<section class="ju-card"><span class="ju-label">Minhas reflexões</span>'+B.notas.slice().reverse().map(function(n){ return '<div class="ju-row"><span><small class="ju-muted">'+esc(n.r)+' · '+fmtDay(parseKey(n.d))+'</small><br>'+esc(n.t)+'</span>'+anDel("notas",n.id)+'</div>'; }).join("")+'</section>' : '')+
      '<section class="ju-card"><div class="ju-field">Minha Bíblia</div>'+anSeg([["catolica","Católica"],["evangelica","Evangélica"]], x.cat?"catolica":"evangelica", "canon")+'<p class="ju-muted" style="margin:8px 0 0">O número de capítulos pode variar um pouco conforme a edição.</p></section>';
  }

  // ---------- Viagens ----------
  var AN_UF = {RR:[3,1,"Roraima"],AP:[5,1,"Amapá"],AM:[2,2,"Amazonas"],PA:[4,2,"Pará"],MA:[5,2,"Maranhão"],CE:[6,2,"Ceará"],RN:[7,2,"Rio Grande do Norte"],AC:[1,3,"Acre"],RO:[2,3,"Rondônia"],TO:[4,3,"Tocantins"],PI:[5,3,"Piauí"],PE:[6,3,"Pernambuco"],PB:[7,3,"Paraíba"],MT:[3,4,"Mato Grosso"],GO:[4,4,"Goiás"],BA:[5,4,"Bahia"],SE:[6,4,"Sergipe"],AL:[7,4,"Alagoas"],MS:[3,5,"Mato Grosso do Sul"],DF:[4,5,"Distrito Federal"],MG:[5,5,"Minas Gerais"],ES:[6,5,"Espírito Santo"],SP:[4,6,"São Paulo"],RJ:[5,6,"Rio de Janeiro"],PR:[4,7,"Paraná"],SC:[4,8,"Santa Catarina"],RS:[4,9,"Rio Grande do Sul"]};
  function sheetPais(){ openSheet("Novo destino", '<label class="ju-field">País ou cidade<input name="n" autocomplete="off" placeholder="Ex.: Itália"></label><div class="ju-field">'+seg("s", [["q","Quero ir"],["f","Já fui"]], "q")+'</div>', function(f){ var n = f.n.value.trim(); if(!n) return "Para onde?"; vida().paises.push({id:uid("ps"), n:n, s:segVal(f,"s")}); save(); toast("Destino salvo"); }); }
  function viewViagens(){
    var v = vida(), U = Object.keys(AN_UF), fui = U.filter(function(u){ return v.uf[u]==="f"; }).length, q = U.filter(function(u){ return v.uf[u]==="q"; }).length+v.paises.filter(function(p){ return p.s==="q"; }).length, pf = v.paises.filter(function(p){ return p.s==="f"; }).length;
    return '<section class="ju-card"><div class="an-3" style="margin-bottom:16px"><div><b>'+fui+'<small style="display:inline;font-size:16px">/27</small></b><small>estados visitados</small></div><div><b>'+pf+'</b><small>outros destinos já vividos</small></div><div><b>'+q+'</b><small>na lista de desejos</small></div></div>'+
      '<div class="an-map" role="group" aria-label="Estados do Brasil">'+U.map(function(u){ var a = AN_UF[u], s = v.uf[u]; return '<button data-an="uf:'+u+'" class="'+(s||"")+'" style="grid-column:'+a[0]+';grid-row:'+a[1]+'" title="'+a[2]+'" aria-label="'+a[2]+': '+(s==="f"?"já fui":s==="q"?"quero ir":"não marcado")+'">'+u+'</button>'; }).join("")+'</div>'+
      '<p class="ju-muted" style="text-align:center;margin:12px 0 0">Toque: quero ir, depois já fui, depois desmarca.</p></section>'+
      '<section class="ju-card">'+anHead("globe","Mundo e cidades","agua",anPlus("pais","Novo destino"))+(v.paises.length?v.paises.map(function(p){ return '<div class="ju-row"><span>'+esc(p.n)+'</span><span style="display:flex;gap:6px;align-items:center"><button class="an-mini" data-an="paisok:'+p.id+'">'+(p.s==="f"?"✓ Já fui":"Quero ir")+'</button>'+anDel("paises",p.id)+'</span></div>'; }).join(""):'<p class="ju-empty">Para onde você sonha ir? Guarde aqui.</p>')+'</section>';
  }

  // ---------- Desejos ----------
  function sheetDesejo(id){ var d = id ? anById(vida().desejos,id) : {};
    openSheet(id?"Editar desejo":"Novo desejo", '<label class="ju-field">O que você quer<input name="t" autocomplete="off" value="'+esc(d.t||"")+'"></label><div class="ju-two"><label class="ju-field">Preço (R$)<input name="v" inputmode="decimal" placeholder="0,00" value="'+(d.v?anNum(d.v):"")+'"></label><label class="ju-field">Já guardei (R$)<input name="g" inputmode="decimal" placeholder="0,00" value="'+(d.g?anNum(d.g):"")+'"></label></div>',
      function(f){ var t = f.t.value.trim(); if(!t) return "O que você quer?"; var o = id ? d : {id:uid("ds")}; o.t = t; o.v = parseMoney(f.v.value)||0; o.g = parseMoney(f.g.value)||0; if(!id) vida().desejos.push(o); save(); toast("Desejo salvo"); }); }
  function sheetGuardar(id){ var d = anById(vida().desejos,id); openSheet("Guardar para: "+d.t, '<label class="ju-field">Quanto guardou agora (R$)<input name="g" inputmode="decimal" placeholder="0,00"></label>', function(f){ var g = parseMoney(f.g.value); if(!g) return "Informe o valor."; d.g = Math.max(0,(d.g||0)+g); save(); toast("Guardado. Já são "+money(d.g)); }); }
  function viewDesejos(){
    var D = vida().desejos, ab = D.filter(function(d){ return !d.ok; }), ok = D.filter(function(d){ return d.ok; }), tv = ab.reduce(function(a,d){ return a+(d.v||0); },0), tg = ab.reduce(function(a,d){ return a+(d.g||0); },0);
    return '<button class="ju-btn primary block" data-an="desejo">'+ico("plus")+' Novo desejo</button>'+(D.length ? (tv?'<section class="ju-card"><span class="ju-label">Guardado para os seus desejos</span><div class="ju-mid">'+money(tg)+' <small class="ju-muted" style="font-size:14px">de '+money(tv)+'</small></div><div style="margin-top:8px">'+anBar(tg/tv*100,"var(--j-gold)")+'</div></section>':'')+
      '<section class="ju-card">'+(ab.length?ab.map(function(d){ var p = d.v ? Math.min(100,(d.g||0)/d.v*100) : 0; return '<div class="an-goal"><div class="top"><button class="an-box" data-an="desok:'+d.id+'" aria-label="Marcar como conquistado">'+ico("check")+'</button><button class="t" data-an="desejo:'+d.id+'" style="border:0;background:none;text-align:left;padding:4px 0;cursor:pointer;min-height:32px">'+esc(d.t)+'<small>'+(d.v?money(d.v):"sem preço ainda")+'</small></button>'+anDel("desejos",d.id)+'</div>'+(d.v?anBar(p,"var(--j-gold)")+'<div class="num2"><span>'+money(d.g||0)+(p>=100?" · já dá para comprar":" · faltam "+money(d.v-(d.g||0)))+'</span><button class="an-mini" style="margin-left:auto" data-an="guardar:'+d.id+'">Guardar</button></div>':'')+'</div>'; }).join(""):'<p class="ju-empty">Tudo conquistado por aqui.</p>')+'</section>'+
      (ok.length?'<section class="ju-card"><span class="ju-label">Conquistados · '+ok.length+'</span>'+ok.map(function(d){ return '<div class="ju-row"><span>'+esc(d.t)+'</span><button class="an-mini" data-an="desok:'+d.id+'">Desfazer</button></div>'; }).join("")+'</section>':'') : '<section class="ju-card"><p class="ju-empty">Coloque aqui o que você quer comprar, o preço, e vá guardando aos poucos.</p></section>');
  }

  // ---------- Painel do corpo ----------
  var AN_ATV = [["forca","Força","var(--j-orange)"],["corrida","Corrida","var(--j-petrol)"],["caminhada","Caminhada","var(--j-green)"],["bike","Bike","var(--j-sky)"],["natacao","Natação","var(--j-lav)"],["pilates","Pilates","var(--j-rose-ink)"],["outro","Outro","var(--j-faint)"]];
  var AN_MUS = [["ombros","Ombros",/ombro|desenvolvimento|eleva[cç]/i],["peito","Peito",/peito|supino|peck deck,|peck deck t/i],["bracos","Braços",/b[ií]ceps|tr[ií]ceps|rosca|bra[cç]o/i],["core","Abdômen",/core|abd[oô]m|prancha/i],["costas","Costas",/costas|puxador|remada|pull ?down|dorsa/i],["gluteos","Glúteos",/gl[uú]teo|abdutor|leg |agacha|inferior/i],["coxas","Coxas",/perna|quadr[ií]|posterior(?!,)|flexora|extensora|leg |agacha|inferior/i],["pantu","Panturrilha",/panturrilha|inferior/i]];
  var AN_ACT_M = {corrida:["coxas","pantu","gluteos"], caminhada:["pantu"], bike:["coxas","gluteos"], natacao:["ombros","costas","bracos"], pilates:["core"]};
  function anPlano(d){ return String(((state.workout||{}).plan||{})[DAY_KEYS[d.getDay()]]||""); }
  function anEhTreino(p){ return !!p && !/^(descanso|alongar|livre)/i.test(p.trim()); }
  function anMusculos(k){ var o = {}; if((state.workout.log||{})[k]){ var p = anPlano(parseKey(k)); AN_MUS.forEach(function(m){ if(m[2].test(p)) o[m[0]] = 1; }); } vida().ativ.forEach(function(a){ if(a.d===k) (a.m||AN_ACT_M[a.k]||[]).forEach(function(m){ o[m] = 1; }); }); return o; }
  function anRecup(){ var R = {}; AN_MUS.forEach(function(m){ R[m[0]] = 100; }); for(var i=3;i>=0;i--){ var o = anMusculos(todayKey(-i)); Object.keys(o).forEach(function(m){ R[m] = [15,45,75,95][i]; }); } return R; }
  function anMinForca(k){ if(!(state.workout.log||{})[k]) return 0; var s = gym().sess[k]; if(s && s.ini && s.fim) return Math.min(180, Math.max(1, Math.round((s.fim-s.ini)/60000))); return plannedMinutes(DAY_KEYS[parseKey(k).getDay()]) || 45; }
  function sheetAtiv(){
    openSheet("Registrar atividade", '<div class="ju-field">O que você fez'+seg("k", AN_ATV.map(function(a){ return [a[0],a[1]]; }), "corrida")+'</div>'+
      '<div class="ju-two"><label class="ju-field">Minutos<input name="min" type="number" min="1" max="600" inputmode="numeric" placeholder="30"></label><label class="ju-field">Distância em km (opcional)<input name="km" inputmode="decimal" placeholder="5"></label></div>'+
      '<div class="ju-field">Como foi o esforço'+seg("z", [["1","Leve, dava para conversar"],["2","Moderado"],["3","Forte, faltou fôlego"]], "2")+'</div><label class="ju-field">Dia<input name="d" type="date" max="'+todayKey()+'" value="'+todayKey()+'"></label>',
      function(f){ var m = +f.min.value; if(!(m>0)) return "Quantos minutos?"; if(f.d.value>todayKey()) return "Escolha hoje ou um dia que já passou."; vida().ativ.push({id:uid("at"), k:segVal(f,"k"), min:Math.min(600,m), km:parseMoney(f.km.value)||null, z:+segVal(f,"z"), d:f.d.value||todayKey()}); save(); toast("Atividade registrada"); }, {noFocus:true});
  }
  function anBoneco(R){
    var c = function(m){ var v = R[m]; return v>=90?"var(--j-green)":v>=60?"var(--j-gold)":"var(--j-red)"; }, r = function(x,y,w,h,q,f){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+q+'" fill="'+f+'"/>'; }, p = function(x,back){
      var g = "var(--j-line)", s = '<circle cx="'+(x+45)+'" cy="14" r="11" fill="'+g+'"/>'+r(x+40,24,10,9,3,g);
      s += r(x+18,34,16,17,8,c("ombros"))+r(x+56,34,16,17,8,c("ombros"))+r(x+15,53,12,31,6,c("bracos"))+r(x+63,53,12,31,6,c("bracos"))+r(x+13,86,10,28,5,g)+r(x+67,86,10,28,5,g);
      s += back ? r(x+29,36,32,42,9,c("costas"))+r(x+31,80,28,12,5,g)+r(x+28,94,16,21,8,c("gluteos"))+r(x+46,94,16,21,8,c("gluteos")) : r(x+29,36,15,24,7,c("peito"))+r(x+46,36,15,24,7,c("peito"))+r(x+31,62,28,34,8,c("core"))+r(x+29,98,32,14,7,g);
      return s+r(x+28,back?117:114,15,back?41:44,7,c("coxas"))+r(x+47,back?117:114,15,back?41:44,7,c("coxas"))+r(x+29,161,13,36,6,back?c("pantu"):g)+r(x+48,161,13,36,6,back?c("pantu"):g)+'<text x="'+(x+45)+'" y="212" text-anchor="middle" font-size="11" fill="var(--j-soft)">'+(back?"costas":"frente")+'</text>'; };
    return '<svg viewBox="8 0 184 216" role="img" aria-label="Recuperação por grupo muscular">'+p(5)+p(105,1)+'</svg>';
  }
  function viewCorpo(){
    var R = anRecup(), v = vida(), ls = lastSleep(), k0 = todayKey(), A = v.ativ, meta = +J().sleepGoal||8;
    var ps = ls && ls.h ? Math.min(100, ls.h/meta*100) : null, hm2 = J().mood[k0], pm = hm2 && hm2.v ? hm2.v*20 : null, rv = AN_MUS.reduce(function(a,m){ return a+R[m[0]]; },0)/AN_MUS.length;
    var parts = [[ps,.45],[rv,.35],[pm,.2]].filter(function(x){ return x[0]!=null; }), w = parts.reduce(function(a,x){ return a+x[1]; },0), pr = ps!=null ? Math.round(parts.reduce(function(a,x){ return a+x[0]*x[1]; },0)/w) : null;
    var ws = weekStart(new Date()), wk = [], mx = 1; for(var i=7;i>=0;i--){ var s0 = addDays(ws,-7*i), o = {l:fmtDay(s0), t:0, p:{}}; for(var d=0;d<7;d++){ var k = dKey(addDays(s0,d)); if(k>k0) break; var mf = anMinForca(k); if(mf){ o.p.forca = (o.p.forca||0)+mf; o.t += mf; } A.forEach(function(a){ if(a.d===k){ o.p[a.k] = (o.p[a.k]||0)+a.min; o.t += a.min; } }); } mx = Math.max(mx,o.t); wk.push(o); }
    var has = {}; wk.forEach(function(o){ Object.keys(o.p).forEach(function(k){ has[k] = 1; }); });
    var pv = "", np = 0, nf = 0; for(var j=0;j<7;j++){ var dj = addDays(ws,j), kj = dKey(dj), pl = anEhTreino(anPlano(dj)), fe = !!(state.workout.log||{})[kj] || A.some(function(a){ return a.d===kj; }); if(pl) np++; if(fe) nf++; pv += '<div><span class="'+(pl?"p ":"")+(fe?"f":"")+'">'+(fe?"✓":"")+'</span>'+JU_WEEK[dj.getDay()]+'</div>'; }
    var heat = "", h0 = addDays(ws,-7*17), dias = 0; for(var h=0;h<126;h++){ var kh = dKey(addDays(h0,h)), on = !!(state.workout.log||{})[kh] || A.some(function(a){ return a.d===kh; }); if(on) dias++; heat += '<i class="'+(kh>k0?"x":on?"a":"")+'"></i>'; }
    var c4 = todayKey(-27), Z = [0,0,0,0], zt = 0; A.forEach(function(a){ if(a.d>=c4){ Z[a.z||2] += a.min; zt += a.min; } });
    return '<section class="ju-card" style="display:flex;gap:16px;align-items:center">'+ring((pr||0)/100, pr==null?"?":pr, "PRONTIDÃO", pr==null||pr>=75?"var(--j-green)":pr>=50?"var(--j-gold)":"var(--j-red)", 98)+'<div style="flex:1;min-width:0"><h2 style="font-size:23px">'+(pr==null?"Registre sua noite":pr>=75?"Corpo pronto para puxar":pr>=50?"Vá no moderado hoje":"Dia de pegar leve")+'</h2><p class="ju-muted" style="margin:4px 0 0">'+(ps==null?"Com o sono de ontem eu consigo estimar como você está.":"Sono "+hm(ls.h)+" · músculos "+Math.round(rv)+"%"+(pm!=null?" · humor "+hm2.v+" de 5":""))+'</p>'+(ps==null?'<button class="ju-more" data-act="sleep">Registrar noite '+ico("chev")+'</button>':'')+'</div></section>'+
      '<button class="ju-btn primary block" data-an="ativ">'+ico("plus")+' Registrar atividade</button>'+
      '<section class="ju-card">'+anHead("heart","Recuperação por músculo","treino")+'<div class="an-body">'+anBoneco(R)+'<div class="an-mus">'+AN_MUS.map(function(m){ var x = R[m[0]]; return '<div><span>'+m[1]+'</span>'+anBar(x, x>=90?"var(--j-green)":x>=60?"var(--j-gold)":"var(--j-red)")+'<b>'+x+'%</b></div>'; }).join("")+'</div></div></section>'+
      '<section class="ju-card">'+anHead("target","Planejado e feito","tarefas",'<span class="an-pill">'+nf+' de '+np+'</span>')+'<div class="an-pv">'+pv+'</div><p class="ju-muted" style="margin:10px 0 0">Contorno é treino planejado, preenchido é treino feito. Nesta semana: '+nf+(nf===1?' dia feito, ':' dias feitos, ')+np+(np===1?' planejado':' planejados')+'.</p></section>'+
      '<section class="ju-card">'+anHead("chart","Minutos por semana","treino")+'<div class="an-stack">'+wk.map(function(o){ return '<div><span>'+(o.t||"")+'</span><p>'+AN_ATV.map(function(a){ return o.p[a[0]] ? '<i style="height:'+(o.p[a[0]]/mx*106).toFixed(0)+'px;background:'+a[2]+'"></i>' : ''; }).join("")+'</p><span>'+o.l+'</span></div>'; }).join("")+'</div><div class="an-leg">'+AN_ATV.filter(function(a){ return has[a[0]]; }).map(function(a){ return '<span><i style="background:'+a[2]+'"></i>'+a[1]+'</span>'; }).join("")+'</div></section>'+
      '<section class="ju-card">'+anHead("trend","Esforço nas últimas 4 semanas","agua")+(zt?[["1","Leve","var(--j-green)"],["2","Moderado","var(--j-gold)"],["3","Forte","var(--j-red)"]].map(function(z){ return '<div class="ju-row" style="border:0;padding:6px 0"><span style="width:78px">'+z[1]+'</span><span style="flex:1">'+anBar(Z[z[0]]/zt*100,z[2])+'</span><b class="num">'+Math.round(Z[z[0]]/zt*100)+'%</b></div>'; }).join(""):'<p class="ju-empty">Registre corrida, bike, Pilates ou caminhada para ver quanto foi leve e quanto foi forte.</p>')+'</section>'+
      '<section class="ju-card">'+anHead("grid","Constância em 18 semanas","treino",'<span class="an-pill">'+dias+(dias===1?" dia":" dias")+'</span>')+'<div class="an-heat" role="img" aria-label="'+dias+' dias com treino em 18 semanas">'+heat+'</div></section>'+
      (A.length?'<section class="ju-card"><span class="ju-label">Últimas atividades</span>'+A.slice().sort(function(a,b){ return b.d.localeCompare(a.d); }).slice(0,6).map(function(a){ var n = AN_ATV.filter(function(x){ return x[0]===a.k; })[0]; return '<div class="ju-row"><span>'+(n?n[1]:"Atividade")+'<br><small class="ju-muted">'+fmtDay(parseKey(a.d))+' · '+a.min+' min'+(a.km?' · '+anNum(a.km)+' km · '+Math.floor(a.min/a.km)+':'+String(Math.round(a.min/a.km%1*60)%60).padStart(2,"0")+' por km':'')+'</small></span>'+anDel("ativ",a.id)+'</div>'; }).join("")+'</section>':'')+
      '<p class="ju-muted" style="margin:0 4px">São estimativas simples: cada músculo volta aos 100% cerca de 4 dias depois do treino, e a prontidão junta sono, músculos e humor. Não substituem orientação profissional. Dor diferente do cansaço pede descanso e avaliação.</p>';
  }

  // ---------- Central "Meu ano" e busca ----------
  function viewAno(){
    var v = vida(), y = new Date().getFullYear(), yy = v.metas.some(function(m){ return +m.ano===y; }) ? y : y+1, M = v.metas.filter(function(m){ return +m.ano===yy; }), nx = anDatas()[0], le = anLivros().filter(function(b){ return b.status==="lendo"; }).length, b = anBib(), uf = Object.keys(v.uf).filter(function(u){ return v.uf[u]==="f"; }).length;
    var T = [["metasano","Metas do ano",M.length?M.filter(anFeita).length+" de "+M.length+" em "+yy:"Escolha as de "+yy,"target","financas"],["datas","Datas",nx?nx.t+", "+anFalta(daysTo(nx.d)):"Aniversários e feriados","gift","bemestar"],["semana","Semana e mês","Seu tempo em blocos","cal","tarefas"],["estante","Estante",le?le+" em leitura":"Livros, séries e filmes","book","sono"]];
    if(lnArea("fe")) T.push(["biblia","Plano bíblico",b.li?(b.li/b.tot*100).toFixed(1).replace(".",",")+"% lido":"Um capítulo de cada vez","cross","agenda"]);
    if(lnArea("treino")) T.push(["corpo","Painel do corpo","Prontidão e recuperação","dumb","treino"]);
    T.push(["viagens","Viagens",uf?uf+" de 27 estados":"Onde fui e quero ir","map","agua"],["desejos","Desejos",v.desejos.length?v.desejos.filter(function(d){ return !d.ok; }).length+" na lista":"Guardar para comprar","star","financas"]);
    return '<label class="an-find">'+ico("search")+'<input id="anBusca" type="search" enterkeyhint="search" placeholder="Buscar em tudo" aria-label="Buscar em tudo"></label><div id="anHits"></div>'+
      '<div class="an-tiles">'+T.map(function(t){ return '<button class="an-tile" data-go="'+t[0]+'" style="'+tone(t[4])+'"><i>'+ico(t[3])+'</i><span><b>'+t[1]+'</b><small>'+esc(t[2])+'</small></span></button>'; }).join("")+'</div>'+
      '<section class="ju-card"><span class="ju-label">Escreva e a Lunora guarda no lugar certo</span><ul style="margin:10px 0 0;padding-left:18px;font-size:14px;line-height:1.75"><li>meta ler 12 livros em '+(y+1)+'</li><li>aniversário da Bia 12/05</li><li>gastei 38 no mercado</li><li>lendo Dom Casmurro</li><li>corri 5 km em 32 min</li><li>quero conhecer Itália</li></ul><button class="ju-more" data-go="inicio">Ir para a caixa de entrada '+ico("chev")+'</button></section>';
  }
  function anBuscar(q){
    q = lnNorm(q).trim(); if(q.length<2) return "";
    var H = [], v = vida(), add = function(t, s, go, lg){ if(t && lnNorm(t).indexOf(q)>-1) H.push([t,s,go,lg]); };
    J().tasks.forEach(function(t){ add(t.texto, t.feita?"tarefa feita":"tarefa", "tarefas"); });
    (state.agenda||[]).forEach(function(a){ if(a) add([a.title,a.place].filter(Boolean).join(" · "), a.date?fmtDay(parseKey(a.date)):"agenda", a.date>=todayKey()?"datas":"plano"); });
    v.metas.forEach(function(m){ add(m.t,"meta "+m.ano,"metasano"); }); v.niver.forEach(function(n){ add(n.nome,"aniversário "+n.dia+"/"+n.mes,"datas"); }); v.desejos.forEach(function(d){ add(d.t,"desejo","desejos"); }); v.paises.forEach(function(p){ add(p.n,"viagem","viagens"); }); v.telas.forEach(function(p){ add(p.t,p.k==="filme"?"filme":"série","estante"); });
    anLivros().forEach(function(b){ add([b.title,b.author].filter(Boolean).join(" · "),"livro","estante"); }); J().habits.forEach(function(h){ add(h.nome,"hábito","tracker"); }); v.biblia.notas.forEach(function(n){ add(n.t,"reflexão","biblia"); });
    allTx().forEach(function(t){ add(t.desc, money(t.valor), "financas"); }); J().money.bills.concat(J().money.subs).forEach(function(b){ add(b.nome,"conta","financas"); });
    (J().studies||[]).forEach(function(s){ add(s.titulo,"estudo","estudos"); }); (J().mural||[]).forEach(function(d){ add(d.titulo,"sonho","sonhos"); }); shopData().items.concat(shopData().extras).forEach(function(i){ add(i.text,"compras","compras"); });
    Object.keys(J().mood).forEach(function(k){ var n = J().mood[k]; if(n && n.nota) add(n.nota.slice(0,120), "diário "+fmtDay(parseKey(k)), "bemestar"); });
    return '<section class="ju-card" aria-live="polite">'+(H.length?H.slice(0,20).map(function(h){ return '<button class="an-hit" data-go="'+h[2]+'"><span>'+esc(h[0])+'</span><small>'+esc(h[1])+'</small></button>'; }).join("")+(H.length>20?'<p class="ju-muted" style="margin:8px 0 0">Mais '+(H.length-20)+'. Escreva mais uma palavra para afinar.</p>':''):'<p class="ju-empty">Não encontrei nada com esse nome.</p>')+'</section>';
  }
  function anHome(){
    var v = vida(), y = new Date().getFullYear(), yy = v.metas.some(function(m){ return +m.ano===y && !anFeita(m); }) || !v.metas.some(function(m){ return +m.ano===y+1; }) ? y : y+1, M = v.metas.filter(function(m){ return +m.ano===yy; }), D = anDatas(dKey(addDays(new Date(),45))), nv = D.filter(function(x){ return x.c==="niver"; })[0], nx = D.filter(function(x){ return x!==nv; })[0], le = anLivros().filter(function(b){ return b.status==="lendo"; })[0];
    var L = [M.length?["metasano","Metas de "+yy, M.filter(anFeita).length+" de "+M.length]:["metasano","Escolha suas metas de "+(new Date().getMonth()>=10?y+1:y),"Começar"]];
    if(nv) L.push(["datas","Aniversário: "+nv.t, anFalta(daysTo(nv.d))]); if(nx) L.push(["datas", nx.t, anFalta(daysTo(nx.d))]);
    if(le) L.push(["estante", le.title, le.pags?Math.round((le.pag||0)/le.pags*100)+"%":"lendo"]);
    return '<section class="ju-card">'+anHead("star","Meu ano","financas")+'<div class="an-home">'+L.map(function(l){ return '<button data-go="'+l[0]+'"><span>'+esc(l[1])+'</span><b>'+esc(l[2])+'</b></button>'; }).join("")+'</div><button class="ju-more" data-go="ano">Ver tudo '+ico("chev")+'</button></section>';
  }

  // ---------- Caixa de entrada: descobre onde guardar ----------
  var anLivre = false;
  var AN_GC = [["mercado",/mercado|feira|a[cç]ougue|hortifruti/],["comida",/ifood|lanche|restaurante|pizza|almo[cç]o|jantar|caf[eé]|padaria|p[aã]o/],["transporte",/uber|gasolina|combust|[oô]nibus|ped[aá]gio|estacionamento|t[aá]xi/],["saude",/farm[aá]cia|rem[eé]dio|consulta|exame/],["beleza",/sal[aã]o|unha|cabelo|maquiagem/],["casa",/casa|aluguel|m[oó]vel|faxina/],["contas",/luz|[aá]gua|internet|conta|boleto|fatura/],["estudos",/curso|livro|faculdade/],["pet",/pet|ra[cç][aã]o|veterin/],["fe",/d[ií]zimo|doa[cç]|oferta/],["lazer",/cinema|show|bar|festa|viagem/]];
  function anRota(raw){
    var s = String(raw||"").trim(), n = lnNorm(s), m, y = new Date().getFullYear(), cap = function(t){ t = t.replace(/[\s,.;:]+$/,"").trim(); return t.charAt(0).toUpperCase()+t.slice(1); };
    if((m = /^(gastei|paguei|comprei|recebi|ganhei)\b\s*(.*)$/i.exec(s)) && /\d/.test(m[2])){
      var vm = /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?!\s*(?:\/|h\b|:))\s*(?:reais|conto)?/i.exec(m[2]), val = vm && parseMoney(/^\d+\.\d{1,2}$/.test(vm[1]) ? vm[1].replace(".",",") : vm[1].indexOf(",")<0 ? vm[1].replace(/\./g,"") : vm[1]), dp = vm ? m[2].slice(vm.index+vm[0].length).trim() : "";
      if(vm && !/r\$|reais|conto/i.test(vm[0]) && dp && !/^(,|\.|de|do|da|dos|das|no|na|nos|nas|em|com|pra|para|hoje|ontem|dia|por|pelo|pela)(\s|$)/i.test(dp)) val = 0;
      if(val>0){ var ent = /^(recebi|ganhei)/i.test(m[1]), p = lnParse(m[2].replace(vm[0]," ")), dt = p.date && p.date<=todayKey() ? p.date : (/\bontem\b/i.test(s)?todayKey(-1):todayKey()), de = cap(p.title.replace(/\bontem\b/i,"").replace(/^\s*(de|do|da|no|na|em|com|o|a|r\$)\s+/i,"").trim()), ct = "outros"; AN_GC.some(function(g){ return g[1].test(s.toLowerCase()) && (ct = g[0]); });
        return {ic:ent?"↑":"↓", l:(ent?"Entrada de ":"Gasto de ")+money(val), go:"financas", f:function(){ J().money.tx.unshift({id:uid("tx"), tipo:ent?"entrada":"saida", valor:val, desc:de, cat:ent?(/comiss/i.test(s)?"comissao":/sal[aá]rio/i.test(s)?"salario":"extra"):ct, data:dt}); }}; } }
    if((m = /^metas?\s*:?\s+(.+)$/i.exec(s)) && !/^metas?\s+(do|da|de)\b/i.test(s)){
      var t = m[1], a = /\b(?:em|para|ate|até|de)\s+(20\d\d)\b/i.exec(t), an = a ? +a[1] : (new Date().getMonth()>=10?y+1:y); if(a) t = t.replace(a[0]," "); t = cap(t.replace(/\s+/g," ")); var nb = /(r\$\s*)?(\d[\d.]*(?:,\d+)?)\s*([a-zà-ú]+)?/i.exec(t), al = nb ? parseMoney(nb[2].replace(/^(\d+)\.(\d{3})$/,"$1$2")) : null, un = nb ? (nb[1]?"reais":nb[3]||"") : "", tl = lnNorm(t);
      var ar = /livr|\bler\b/.test(tl)?"leitura":/trein|corr|academia|peso|agua|dormir/.test(tl)?"saude":/r\$|guardar|economi|divida|reais/.test(tl)?"dinheiro":/estud|curso|ingles|faculdade/.test(tl)?"estudos":/biblia|rezar|orac|missa|terco/.test(tl)?"fe":/casa|reforma/.test(tl)?"casa":/vend|client|trabalh|emprego/.test(tl)?"trabalho":"lazer";
      var au = al && /livro/.test(tl) ? "livros" : al && /capitulo/.test(tl) && /biblia/.test(tl) ? "biblia" : "";
      return t && {l:"Meta de "+an, go:"metasano", f:function(){ vida().metas.push({id:uid("mt"), t:t, ano:an, area:ar, alvo:al||null, un:un, auto:au, atual:0}); }}; }
    if((m = /^(?:anivers[aá]rio|niver)\s+(?:d[aeo]\s+)?(.+?)[\s,]+(?:(?:em|dia|no dia)\s+)?(\d{1,2})(?:\/(\d{1,2})|\s+de\s+([a-zç]+))\s*$/i.exec(s))){
      var me = m[3] ? +m[3] : AN_MES.map(lnNorm).indexOf(lnNorm(m[4]))+1, di = +m[2]; if(me>=1 && me<=12 && di>=1 && di<=new Date(2024,me,0).getDate()) return {l:"Aniversário, "+di+"/"+me, go:"datas", f:function(){ vida().niver.push({id:uid("nv"), nome:cap(m[1]), dia:di, mes:me, ano:null}); }}; }
    if((m = /^(?:corri|caminhei|andei|pedalei|nadei|fiz pilates)\b(.*)$/i.exec(s))){
      var km = /(\d+(?:[.,]\d+)?)\s*km/i.exec(s), mi = /(\d+)\s*min/i.exec(s), ho = /(\d+)\s*h(?:oras?)?\s*(\d{1,2})?\b/i.exec(s), mt = mi ? +mi[1] + (ho&&!ho[2]?ho[1]*60:0) : ho ? ho[1]*60+(+ho[2]||0) : 0, tk = /^corri/i.test(s)?"corrida":/^pedal/i.test(s)?"bike":/^nad/i.test(s)?"natacao":/pilates/i.test(s)?"pilates":"caminhada";
      if(mt>0) return {l:"Atividade de "+mt+" min", go:"corpo", f:function(){ vida().ativ.push({id:uid("at"), k:tk, min:Math.min(600,mt), km:km?parseFloat(km[1].replace(",",".")):null, z:2, d:/\bontem\b/i.test(s)?todayKey(-1):todayKey()}); }}; }
    if((m = /^(lendo|livro\s*:|quero ler|terminei de ler|terminei o livro)\s+(.+)$/i.exec(s))){ var sl = /^quero/i.test(m[1])?"quero_ler":/^termin/i.test(m[1])?"concluido":"lendo"; return {l:"Estante, "+({quero_ler:"quero ler",concluido:"terminado",lendo:"lendo"})[sl], go:"estante", f:function(){ var nm = cap(m[2]), ex = anLivros().filter(function(b){ return lnNorm(b.title)===lnNorm(nm); })[0]; var o = ex||{id:uid("book"), title:nm, author:""}; o.status = sl; if(sl==="concluido"){ o.fim = o.fim||todayKey(); if(o.pags) o.pag = o.pags; } else delete o.fim; if(!ex) anLivros().push(o); }}; }
    if((m = /^(assistindo|vendo|quero assistir|s[eé]rie\s*:|filme\s*:)\s+(.+)$/i.exec(s))) return {l:"Estante, séries e filmes", go:"estante", tela:1, f:function(){ vida().telas.push({id:uid("tl"), t:cap(m[2]), k:/^filme/i.test(m[1])?"filme":"serie", s:/^(assistindo|vendo)/i.test(m[1])?"vendo":"quero"}); }};
    if((m = /^(?:quero conhecer|quero viajar para|viagem\s*:|sonho em conhecer)\s+(?:(?:o|a|os|as)\s+)?(.+)$/i.exec(s))) return {l:"Viagens, quero ir", go:"viagens", f:function(){ var nm = cap(m[1]), u = Object.keys(AN_UF).filter(function(k){ return lnNorm(AN_UF[k][2])===lnNorm(nm); })[0]; if(u) vida().uf[u] = vida().uf[u]||"q"; else vida().paises.push({id:uid("ps"), n:nm, s:"q"}); }};
    if((m = /^(?:desejo\s*:?|quero comprar)\s+(.+)$/i.exec(s))){ var pz = /(?:por\s+)?(?:r\$\s*(\d[\d.,]*)|(\d[\d.,]*)\s*reais)/i.exec(m[1]), pv = pz ? parseMoney((pz[1]||pz[2]).replace(/^(\d+)\.(\d{3})$/,"$1$2"))||0 : 0; return {l:"Lista de desejos", go:"desejos", f:function(){ vida().desejos.push({id:uid("ds"), t:cap(pz?m[1].replace(pz[0]," ").replace(/\s+/g," "):m[1]), v:pv, g:0}); }}; }
    if((m = /^(?:lista|mercado|compras)\s*:\s*(.+)$/i.exec(s)) || (m = /^(?:acabou|acabaram)\s+(?:(?:o|a|os|as)\s+)?(.+)$/i.exec(s))){ var its = m[1].split(/,| e /).map(cap).filter(Boolean); return its.length && {l:"Compras, "+its.length+(its.length>1?" itens":" item"), go:"compras", f:function(){ its.forEach(function(i){ shopData().items.push({id:uid("c"), text:i, category:"Outros", checked:false}); }); }}; }
    return null;
  }
  var anPrev0 = lnPreview, anSave0 = lnQuickSave, anTar0 = viewTarefas, anDots0 = habitDots;
  lnPreview = function(p){
    if(!p || !p.title){ anLivre = false; return '<span class="ln-hint">Escreva e eu guardo no lugar certo: <i>dentista amanhã 15h</i> · <i>gastei 38 no mercado</i> · <i>meta ler 12 livros</i></span>'; }
    var i = document.getElementById("lnQuick"), r = i && anRota(i.value); if(!r) return anPrev0(p);
    return anLivre ? anPrev0(p)+'<button type="button" class="ln-tag an-to" data-antipo>Guardar em: '+esc(r.l)+'</button>' : '<span class="ln-tag an-to">Vai para: '+esc(r.l)+'</span><button type="button" class="ln-tag" style="cursor:pointer;min-height:30px" data-antipo>Guardar como tarefa</button>';
  };
  lnQuickSave = function(){
    var i = document.getElementById("lnQuick"), r = i && !anLivre && anRota(i.value); if(!r){ anSave0(); anLivre = false; return; }
    r.f(); if(r.go==="estante") anEst = r.tela ? "telas" : "livros"; lnQuickTri = null; i.value = ""; save(); toast("Guardado em "+({financas:"Finanças",metasano:"Metas do ano",datas:"Datas",corpo:"Painel do corpo",estante:"Estante",viagens:"Viagens",desejos:"Desejos",compras:"Compras"})[r.go]);
  };
  // Tarefas por categoria
  var anTM = "quando", AN_TC = [["pessoas","Pessoas para responder",/\b(responder|retornar|ligar|mandar mensagem|falar com|avisar|chamar|whats|parabenizar)\b/],["trabalho","Trabalho",/\b(cliente|reuniao|relatorio|proposta|cotacao|planilha|fornecedor|pedido|venda|vaga|curriculo|entrevista)\b/],["conteudo","Conteúdo",/\b(post|roteiro|gravar|legenda|carrossel|reels|story|stories|editar video|conteudo)\b/],["estudos","Estudos",/\b(estudar|prova|aula|curso|tcc|revisar|capitulo|faculdade|atividade|matricula)\b/],["casa","Casa",/\b(casa|limpar|lavar|consertar|mercado|comprar|faxina|arrumar|organizar)\b/],["dinheiro","Dinheiro",/\b(pagar|boleto|fatura|banco|imposto|orcamento|cartao)\b/],["saude","Saúde",/\b(medic|consulta|exame|dentista|treino|academia|vacina)/]];
  function anCat(t){ var n = lnNorm(t.texto); for(var i=0;i<AN_TC.length;i++) if(AN_TC[i][2].test(n)) return AN_TC[i][0]; return t.tag==="trabalho" ? "trabalho" : "pessoal"; }
  viewTarefas = function(){
    var P = J().tasks.filter(function(t){ return !t.feita; }), s = J().tasks.length ? anSeg([["quando","Por data"],["cat","Por categoria"]], anTM, "tm") : "";
    if(anTM!=="cat" || !J().tasks.length) return s+anTar0();
    return s+lnQuickBar()+(P.length ? AN_TC.concat([["pessoal","Pessoal"]]).map(function(c){ var L = P.filter(function(t){ return anCat(t)===c[0]; }).sort(function(a,b){ return a.data.localeCompare(b.data); }); return L.length ? '<section class="ju-card"><span class="ju-label">'+c[1]+' · '+L.length+'</span><ul class="ju-list" style="margin-top:10px">'+L.map(taskRow).join("")+'</ul></section>' : ''; }).join("") : '<section class="ju-card"><p class="ju-empty">Nada pendente. Aproveite.</p></section>');
  };
  habitDots = function(h){ var n = 0, rec = 0, cur = 0; for(var i=364;i>=0;i--){ var on = habitDone(h, todayKey(-i)); if(on){ cur++; if(cur>rec) rec = cur; if(i<30) n++; } else cur = 0; } return anDots0(h)+'<small class="an-30">'+n+' dos últimos 30 dias'+(rec>1?' · recorde de '+rec+' dias seguidos':'')+'</small>'; };

  // ---------- eventos ----------
  document.addEventListener("click", function(e){
    if(!e.target.closest) return;
    if(e.target.closest("[data-antipo]")){ e.preventDefault(); anLivre = !anLivre; var q = document.getElementById("lnQuick"), pv = document.getElementById("lnQuickPrev"); if(q && pv) pv.innerHTML = lnPreview(lnParse(q.value)); return; }
    var t = e.target.closest("[data-an]"); if(!t || !t.closest(".ju")) return;
    var a = t.dataset.an.split(":"), k = a[0], id = a[1], v = vida(), x, re = function(){ renderView(juView); };
    if(k==="del"){ armDelete(t, function(){ var L = id==="livros" ? anLivros() : id==="notas" ? v.biblia.notas : v[id], ix = L.map(function(o){ return o.id; }).indexOf(a[2]); if(ix>-1) L.splice(ix,1); save(); toast("Apagado"); }); return; }
    if(k==="meta") sheetMeta(id); else if(k==="niver") sheetNiver(); else if(k==="livro") sheetLivro(id); else if(k==="tela") sheetTela(id); else if(k==="pais") sheetPais(); else if(k==="desejo") sheetDesejo(id); else if(k==="guardar") sheetGuardar(id); else if(k==="ativ") sheetAtiv();
    else if(k==="metaok"){ x = anById(v.metas,id); x.ok = x.ok ? null : todayKey(); save(); if(x.ok) toast("Meta alcançada!"); }
    else if(k==="sug"){ x = JSON.parse(JSON.stringify(AN_SUG[+a[2]])); x.id = uid("mt"); x.ano = +id; x.atual = 0; v.metas.push(x); save(); toast("Meta criada para "+id); }
    else if(k==="df"){ anDF = id; re(); } else if(k==="wm"){ anMode = id; re(); } else if(k==="wk"){ anW += +id; re(); } else if(k==="mo"){ anMOff += +id; anMSel = null; re(); } else if(k==="md"){ anMSel = id; re(); } else if(k==="est"){ anEst = id; re(); } else if(k==="tm"){ anTM = id; re(); }
    else if(k==="ep"){ x = anById(v.telas,id); x.ep = (x.ep||0)+1; x.tp = x.tp||1; if(x.n && x.ep>=x.n){ x.ep = x.n; x.s = "visto"; toast("Temporada terminada"); } save(); }
    else if(k==="ler"){ anLer(id, a[2], true); save(); toast("Capítulo lido"); }
    else if(k==="cap"){ anLer(id, a[2], !(v.biblia.lidos[id]||{})[a[2]]); save(); }
    else if(k==="bk"){ anBk = anBk===+id ? null : +id; re(); var c = document.getElementById("anCaps"); if(c) c.scrollIntoView({block:"nearest"}); }
    else if(k==="bktudo"){ x = anBib().L.filter(function(b){ return b.i===+id; })[0]; for(var i=1;i<=x.c;i++) if(!(v.biblia.lidos[id]||{})[i]) anLer(id,i,true); save(); toast(x.n+" completo"); }
    else if(k==="bkaqui"){ v.biblia.pos = +id; save(); window.scrollTo(0,0); }
    else if(k==="canon"){ v.biblia.canon = id; save(); }
    else if(k==="bnota"){ x = anBib().prox; openSheet("Reflexão", '<label class="ju-field">Passagem<input name="r" autocomplete="off" value="'+(x?esc(x.b.n+" "+x.c):"")+'"></label><label class="ju-field">O que ficou no coração<textarea name="t"></textarea></label>', function(f){ if(!f.t.value.trim()) return "Escreva sua reflexão."; v.biblia.notas.push({id:uid("bn"), r:f.r.value.trim(), t:f.t.value.trim(), d:todayKey()}); save(); toast("Reflexão guardada"); }); }
    else if(k==="uf"){ x = v.uf[id]; if(!x) v.uf[id] = "q"; else if(x==="q") v.uf[id] = "f"; else delete v.uf[id]; save(); }
    else if(k==="paisok"){ x = anById(v.paises,id); x.s = x.s==="f"?"q":"f"; save(); }
    else if(k==="desok"){ x = anById(v.desejos,id); x.ok = x.ok ? null : todayKey(); save(); if(x.ok) toast("Conquista registrada!"); }
  });
  document.addEventListener("change", function(e){
    var t = e.target; if(!t || !t.dataset) return;
    if(t.dataset.anmeta){ var m = anById(vida().metas, t.dataset.anmeta), n = parseMoney(t.value), f = m && anFeita(m); if(m && n!=null && n>=0){ m.atual = n; save(); if(!f && anFeita(m)) toast("Meta alcançada!"); } else if(m) t.value = anNum(m.atual); }
    if(t.id==="anBibFim" && t.value>=todayKey()){ vida().biblia.fim = t.value; save(); }
  });
  document.addEventListener("input", function(e){ if(e.target && e.target.id==="anBusca"){ var h = document.getElementById("anHits"); if(h) h.innerHTML = anBuscar(e.target.value); } });
