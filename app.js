(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const STORE = "finanpro_v2_data", PROFILE = "finanpro_v2_profile";
  const today = new Date(), dateISO = d => { const x = new Date(d); return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,10); };
  const money = n => Number(n || 0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  const emptyData = () => ({transactions:[],goals:[],trips:[],essentials:[],monthlyLimit:0});
  const read = () => { try { const x=JSON.parse(localStorage.getItem(STORE))||{}; return {...emptyData(),...x,transactions:x.transactions||[],goals:x.goals||[],trips:x.trips||[],essentials:x.essentials||[]}; } catch { return emptyData(); } };
  let data=read(), profile=(()=>{try{return JSON.parse(localStorage.getItem(PROFILE))||{};}catch{return {};}})();
  const save=()=>localStorage.setItem(STORE,JSON.stringify(data)), monthKey=dateISO(today).slice(0,7);
  const isThisMonth=t=>(t.date||"").slice(0,7)===monthKey;
  const totals=items=>items.reduce((a,t)=>{if(t.type==="income")a.income+=Number(t.amount);else a.expense+=Number(t.amount);return a;},{income:0,expense:0});
  const toast=msg=>{const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400);};
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function renderTransactions(){
    const sorted=[...data.transactions].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id), filter=$("transactionFilter").value;
    const html=items=>items.length?items.map(t=>`<div class="transaction-item"><div class="transaction-left"><span class="transaction-icon">${t.type==="income"?"↗":"↘"}</span><div><div class="transaction-name">${esc(t.description)}</div><div class="transaction-meta">${esc(t.category)} • ${new Date(t.date+"T12:00:00").toLocaleDateString("pt-BR")}</div></div></div><div><span class="transaction-value ${t.type}">${t.type==="income"?"+":"−"} ${money(t.amount)}</span> <button class="delete-button" data-delete-transaction="${t.id}" aria-label="Excluir">×</button></div></div>`).join(""):'<div class="empty-state">Nenhuma movimentação registrada.</div>';
    $("recentTransactions").innerHTML=html(sorted.slice(0,5)); $("allTransactions").innerHTML=html(filter==="all"?sorted:sorted.filter(t=>t.type===filter));
  }
  function renderGoals(){
    $("goalsList").innerHTML=data.goals.length?data.goals.map(g=>{const pct=Math.min(100,g.saved/g.target*100);return `<article class="goal-card"><h3>◉ ${esc(g.name)}</h3><p>${money(g.saved)} guardados de ${money(g.target)}</p><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="goal-footer"><span>${pct.toFixed(0)}% concluído</span><span>Faltam ${money(Math.max(0,g.target-g.saved))}</span></div><button class="button button-outline" data-deposit="${g.id}">＋ Depositar</button></article>`}).join(""):'<div class="empty-state">Você ainda não criou uma meta.</div>';
  }
  function renderTrips(){$("tripsList").innerHTML=data.trips.length?data.trips.map(t=>`<article class="goal-card"><h3>✈ ${esc(t.name)}</h3><p>Orçamento planejado: ${money(t.budget)}</p><div class="notice">Planejamento criado. Registre seus gastos na área de movimentações usando a categoria Viagem.</div></article>`).join(""):'<div class="empty-state">Nenhuma viagem planejada.</div>';}
  function renderReport(){
    const expenses=data.transactions.filter(t=>t.type==="expense"&&isThisMonth(t)), groups={};
    expenses.forEach(t=>groups[t.category]=(groups[t.category]||0)+Number(t.amount));
    const entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]), max=entries[0]?.[1]||1;
    $("reportCategories").innerHTML=entries.length?entries.map(([n,v])=>`<div class="category-row"><span>${esc(n)}</span><div class="category-track"><div class="category-fill" style="width:${v/max*100}%"></div></div><b>${money(v)}</b></div>`).join(""):'<div class="empty-state">Registre despesas neste mês para visualizar a distribuição.</div>';
  }
  function renderProtection(){
    const monthExpenses=data.transactions.filter(t=>t.type==="expense"&&isThisMonth(t)).reduce((s,t)=>s+Number(t.amount),0);
    const income=totals(data.transactions).income, expense=totals(data.transactions).expense, balance=income-expense;
    const reserve=data.essentials.filter(x=>!x.paid).reduce((s,x)=>s+Number(x.amount),0);
    const safe=balance-reserve, limit=Number(data.monthlyLimit)||0, pct=limit>0?monthExpenses/limit*100:0;
    $("safeToSpend").textContent=money(safe); $("essentialReserve").textContent=money(reserve);
    $("monthlyLimitValue").textContent=limit?money(limit):"Não definido";
    $("limitUsage").textContent=limit?`${money(monthExpenses)} utilizados neste mês`:"Defina seu limite mensal";
    $("budgetProgress").style.width=Math.min(100,pct)+"%"; $("budgetPercentage").textContent=limit?`${pct.toFixed(0)}% do limite utilizado`:"Limite ainda não definido";
    const alert=$("budgetAlert"); alert.classList.remove("warning","danger","critical");
    let title="Proteção ativada", message="Cadastre seu limite e acompanhe suas despesas.";
    if(safe<0){alert.classList.add("critical");title="Atenção: contas essenciais sem cobertura";message=`Faltam ${money(Math.abs(safe))} para cobrir o saldo reservado das contas essenciais.`;}
    else if(limit&&pct>=100){alert.classList.add("critical");title="Limite mensal ultrapassado";message="Você atingiu ou ultrapassou seu limite de gastos. Evite novas despesas não essenciais.";}
    else if(limit&&pct>=90){alert.classList.add("danger");title="Atenção: limite quase atingido";message="Você já utilizou pelo menos 90% do limite mensal.";}
    else if(limit&&pct>=70){alert.classList.add("warning");title="Alerta de gastos";message="Você já utilizou pelo menos 70% do limite mensal.";}
    else if(limit){message="Seus gastos estão abaixo da faixa de alerta. Continue acompanhando.";}
    $("alertTitle").textContent=title;$("alertMessage").textContent=message;
    $("essentialList").innerHTML=data.essentials.length?data.essentials.map(x=>`<div class="essential-item"><div><b>${esc(x.name)}</b><small>${esc(x.category)} • ${money(x.amount)}</small></div><div class="essential-actions"><label class="paid-label"><input type="checkbox" data-paid="${x.id}" ${x.paid?"checked":""}> Paga</label><button class="delete-button" data-delete-essential="${x.id}" aria-label="Excluir conta">×</button></div></div>`).join(""):'<div class="empty-state">Nenhuma conta essencial cadastrada.</div>';
    $("monthlyLimitInput").value=limit||"";
  }
  function render(){
    const all=totals(data.transactions), month=totals(data.transactions.filter(isThisMonth)), balance=all.income-all.expense;
    ["balanceValue","transactionsBalance"].forEach(id=>$(id).textContent=money(balance));
    $("incomeValue").textContent=money(month.income);$("expenseValue").textContent=money(month.expense);
    $("transactionsIncome").textContent=money(month.income);$("transactionsExpense").textContent=money(month.expense);
    $("reportIncome").textContent=money(month.income);$("reportExpense").textContent=money(month.expense);$("reportBalance").textContent=money(month.income-month.expense);
    $("monthLabel").textContent=today.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
    const max=Math.max(month.income,month.expense,1);$("incomeBar").style.height=Math.max(5,month.income/max*120)+"px";$("expenseBar").style.height=Math.max(5,month.expense/max*120)+"px";
    renderTransactions();renderGoals();renderTrips();renderReport();renderProtection();
    const name=profile.name||"";$("welcomeTitle").textContent=name?`Olá, ${name}! Que bom ter você aqui.`:"Olá! Que bom ter você aqui.";$("profileButton").textContent=name?name.charAt(0).toUpperCase():"U";
  }
  function showPage(page){
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));const target=$("page-"+page);if(target)target.classList.add("active-page");
    document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
    const active=document.querySelector(`.nav-link[data-page="${page}"]`);
    $("pageTitle").textContent=active?active.textContent.trim():({dashboard:"Visão geral",transactions:"Receitas e despesas",savings:"Meu cofrinho",trips:"Viagens",reports:"Relatórios",tax:"De Olho no Imposto",protect:"Proteção financeira"}[page]||"FinanPro");
    $("sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});
  }
  function openTransaction(type){
    $("transactionType").value=type;$("transactionModalTitle").textContent=type==="income"?"Adicionar receita":"Adicionar despesa";
    $("transactionDescription").value="";$("transactionAmount").value="";$("transactionDate").value=dateISO(new Date());$("transactionCategory").value=type==="income"?"Salário":"Alimentação";$("transactionDialog").showModal();
  }
  document.addEventListener("click",e=>{
    const page=e.target.closest("[data-page]");if(page){showPage(page.dataset.page);return;}
    const op=e.target.closest("[data-open-transaction]");if(op){openTransaction(op.dataset.openTransaction);return;}
    const del=e.target.closest("[data-delete-transaction]");if(del){data.transactions=data.transactions.filter(t=>t.id!==Number(del.dataset.deleteTransaction));save();render();toast("Movimentação excluída.");return;}
    const dep=e.target.closest("[data-deposit]");if(dep){$("depositGoalId").value=dep.dataset.deposit;$("depositAmount").value="";$("depositDialog").showModal();return;}
    if(e.target.closest("#newEssentialButton")){$("essentialForm").reset();$("essentialDialog").showModal();return;}
    const de=e.target.closest("[data-delete-essential]");if(de){data.essentials=data.essentials.filter(x=>x.id!==Number(de.dataset.deleteEssential));save();render();toast("Conta removida.");}
  });
  $("essentialList").addEventListener("change",e=>{const id=Number(e.target.dataset.paid);if(!id)return;const item=data.essentials.find(x=>x.id===id);if(item){item.paid=e.target.checked;save();render();toast(item.paid?"Conta marcada como paga.":"Conta marcada como pendente.");}});
  $("transactionFilter").addEventListener("change",renderTransactions);
  $("transactionForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("transactionAmount").value);if(!amount||amount<=0)return;data.transactions.push({id:Date.now(),type:$("transactionType").value,description:$("transactionDescription").value.trim(),amount,category:$("transactionCategory").value,date:$("transactionDate").value});save();$("transactionDialog").close();render();toast("Movimentação salva!");});
  $("essentialForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("essentialAmount").value);if(!amount||amount<=0)return;data.essentials.push({id:Date.now(),name:$("essentialName").value.trim(),amount,category:$("essentialCategory").value,paid:false});save();$("essentialDialog").close();render();toast("Conta essencial cadastrada!");});
  $("saveMonthlyLimit").addEventListener("click",()=>{const n=Number($("monthlyLimitInput").value);if(n<0||!Number.isFinite(n)){toast("Informe um limite válido.");return;}data.monthlyLimit=n;save();render();toast("Limite mensal salvo!");});
  $("quickLimitSlider").addEventListener("input",e=>{const v=Number(e.target.value);$("sliderValue").textContent=money(v);$("monthlyLimitInput").value=v;});
  $("newGoalButton").addEventListener("click",()=>$("goalDialog").showModal());
  $("goalForm").addEventListener("submit",e=>{e.preventDefault();data.goals.push({id:Date.now(),name:$("goalName").value.trim(),target:Number($("goalTarget").value),saved:0});save();$("goalDialog").close();$("goalForm").reset();render();toast("Meta criada!");});
  $("depositForm").addEventListener("submit",e=>{e.preventDefault();const g=data.goals.find(x=>x.id===Number($("depositGoalId").value)),n=Number($("depositAmount").value);if(!g||n<=0)return;g.saved+=n;save();$("depositDialog").close();render();toast("Depósito registrado!");});
  $("newTripButton").addEventListener("click",()=>$("tripDialog").showModal());
  $("tripForm").addEventListener("submit",e=>{e.preventDefault();data.trips.push({id:Date.now(),name:$("tripName").value.trim(),budget:Number($("tripBudget").value)});save();$("tripDialog").close();$("tripForm").reset();render();toast("Viagem planejada!");});
  $("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
  $("profileButton").addEventListener("click",()=>{const n=prompt("Como podemos chamar você?",profile.name||"");if(n!==null){profile.name=n.trim().slice(0,40);localStorage.setItem(PROFILE,JSON.stringify(profile));render();toast("Perfil atualizado.");}});
  $("todayLabel").textContent=today.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});$("yearLabel").textContent=today.getFullYear();
  render();if(!profile.welcomed)$("welcomeDialog").showModal();
  $("welcomeForm").addEventListener("submit",e=>{e.preventDefault();const n=$("welcomeName").value.trim();if(n)profile.name=n;profile.welcomed=true;localStorage.setItem(PROFILE,JSON.stringify(profile));$("welcomeDialog").close();render();toast("Bem-vindo(a) ao FinanPro!");});
})();