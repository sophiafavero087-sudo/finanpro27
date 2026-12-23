(() => {
  const $ = (id) => document.getElementById(id);
  const STORE = "finanpro_v2_data";
  const PROFILE = "finanpro_v2_profile";
  const today = new Date();
  const dateISO = (d) => { const x = new Date(d); return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,10); };
  const money = (n) => Number(n || 0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {transactions:[],goals:[],trips:[]}; } catch { return {transactions:[],goals:[],trips:[]}; } };
  let data = read();
  let profile = (() => { try { return JSON.parse(localStorage.getItem(PROFILE)) || {}; } catch { return {}; } })();
  const save = () => localStorage.setItem(STORE, JSON.stringify(data));
  const monthKey = dateISO(today).slice(0,7);
  const isThisMonth = (item) => (item.date || "").slice(0,7) === monthKey;
  const totals = (items=data.transactions) => items.reduce((a,t)=>{ if(t.type==="income") a.income+=Number(t.amount); else a.expense+=Number(t.amount); return a; },{income:0,expense:0});
  const toast = (message) => { const el=$("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); };
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render(){
    const all=totals(), month=totals(data.transactions.filter(isThisMonth)), balance=all.income-all.expense;
    $("balanceValue").textContent=money(balance); $("incomeValue").textContent=money(month.income); $("expenseValue").textContent=money(month.expense);
    $("transactionsBalance").textContent=money(balance); $("transactionsIncome").textContent=money(month.income); $("transactionsExpense").textContent=money(month.expense);
    $("reportIncome").textContent=money(month.income); $("reportExpense").textContent=money(month.expense); $("reportBalance").textContent=money(month.income-month.expense);
    $("monthLabel").textContent=today.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
    const max=Math.max(month.income,month.expense,1);
    $("incomeBar").style.height=Math.max(5,month.income/max*120)+"px"; $("expenseBar").style.height=Math.max(5,month.expense/max*120)+"px";
    renderTransactions(); renderGoals(); renderTrips(); renderReport();
    const name=profile.name || ""; $("welcomeTitle").textContent=name?`Olá, ${name}! Que bom ter você aqui.`:"Olá! Que bom ter você aqui.";
    $("profileButton").textContent=name?name.charAt(0).toUpperCase():"U";
  }
  function transactionHTML(t){
    const sign=t.type==="income"?"+":"−", cls=t.type, symbol=t.type==="income"?"↗":"↘";
    return `<div class="transaction-item"><div class="transaction-left"><span class="transaction-icon">${symbol}</span><div><div class="transaction-name">${escapeHTML(t.description)}</div><div class="transaction-meta">${escapeHTML(t.category)} • ${new Date(t.date+"T12:00:00").toLocaleDateString("pt-BR")}</div></div></div><div><span class="transaction-value ${cls}">${sign} ${money(t.amount)}</span><button class="delete-button" data-delete-transaction="${t.id}" aria-label="Excluir movimentação">×</button></div></div>`;
  }
  function renderTransactions(){
    const sorted=[...data.transactions].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
    const recent=sorted.slice(0,5);
    $("recentTransactions").innerHTML=recent.length?recent.map(transactionHTML).join(""):'<div class="empty-state">Nenhuma movimentação registrada. Adicione sua primeira receita ou despesa.</div>';
    const filter=$("transactionFilter").value;
    const filtered=filter==="all"?sorted:sorted.filter(t=>t.type===filter);
    $("allTransactions").innerHTML=filtered.length?filtered.map(transactionHTML).join(""):'<div class="empty-state">Nenhuma movimentação encontrada.</div>';
  }
  function renderGoals(){
    $("goalsList").innerHTML=data.goals.length?data.goals.map(g=>{const pct=Math.min(100,g.saved/g.target*100);return `<article class="goal-card"><h3>◉ ${escapeHTML(g.name)}</h3><p>${money(g.saved)} guardados de ${money(g.target)}</p><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="goal-footer"><span>${pct.toFixed(0)}% concluído</span><span>Faltam ${money(Math.max(0,g.target-g.saved))}</span></div><button class="button button-outline" data-deposit="${g.id}">＋ Depositar</button></article>`}).join(""):'<div class="empty-state">Você ainda não criou uma meta. Toque em “Nova meta” para começar.</div>';
  }
  function renderTrips(){
    $("tripsList").innerHTML=data.trips.length?data.trips.map(t=>`<article class="goal-card"><h3>✈ ${escapeHTML(t.name)}</h3><p>Orçamento planejado: ${money(t.budget)}</p><div class="notice">Planejamento criado. Registre seus gastos na área de movimentações usando a categoria Viagem.</div></article>`).join(""):'<div class="empty-state">Nenhuma viagem planejada. Crie uma viagem para organizar seu orçamento.</div>';
  }
  function renderReport(){
    const expenses=data.transactions.filter(t=>t.type==="expense"&&isThisMonth(t));
    const groups={}; expenses.forEach(t=>groups[t.category]=(groups[t.category]||0)+Number(t.amount));
    const entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]); const max=entries[0]?.[1]||1;
    $("reportCategories").innerHTML=entries.length?entries.map(([name,value])=>`<div class="category-row"><span>${escapeHTML(name)}</span><div class="category-track"><div class="category-fill" style="width:${value/max*100}%"></div></div><b>${money(value)}</b></div>`).join(""):'<div class="empty-state">Registre despesas neste mês para visualizar a distribuição por categoria.</div>';
  }
  function showPage(page){
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));
    const target=$("page-"+page); if(target) target.classList.add("active-page");
    document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
    const active=document.querySelector(`.nav-link[data-page="${page}"]`);
    $("pageTitle").textContent=active?active.textContent.trim():({dashboard:"Visão geral",transactions:"Receitas e despesas",savings:"Meu cofrinho",trips:"Viagens",reports:"Relatórios",tax:"De Olho no Imposto",protect:"Proteja seu dinheiro"}[page]||"FinanPro");
    $("sidebar").classList.remove("open"); window.scrollTo({top:0,behavior:"smooth"});
  }
  function openTransaction(type){
    $("transactionType").value=type; $("transactionModalTitle").textContent=type==="income"?"Adicionar receita":"Adicionar despesa";
    $("transactionDescription").value=""; $("transactionAmount").value=""; $("transactionDate").value=dateISO(new Date());
    $("transactionCategory").value=type==="income"?"Salário":"Alimentação";
    $("transactionDialog").showModal();
  }
  document.addEventListener("click",e=>{
    const page=e.target.closest("[data-page]"); if(page){showPage(page.dataset.page);return;}
    const open=e.target.closest("[data-open-transaction]"); if(open){openTransaction(open.dataset.openTransaction);return;}
    const del=e.target.closest("[data-delete-transaction]"); if(del){data.transactions=data.transactions.filter(t=>t.id!==Number(del.dataset.deleteTransaction));save();render();toast("Movimentação excluída.");return;}
    const dep=e.target.closest("[data-deposit]"); if(dep){$("depositGoalId").value=dep.dataset.deposit;$("depositAmount").value="";$("depositDialog").showModal();}
  });
  $("transactionFilter").addEventListener("change",renderTransactions);
  $("transactionForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("transactionAmount").value);if(!amount||amount<=0)return;data.transactions.push({id:Date.now(),type:$("transactionType").value,description:$("transactionDescription").value.trim(),amount,category:$("transactionCategory").value,date:$("transactionDate").value});save();$("transactionDialog").close();render();toast("Movimentação salva com sucesso!");});
  $("newGoalButton").addEventListener("click",()=>$("goalDialog").showModal());
  $("goalForm").addEventListener("submit",e=>{e.preventDefault();data.goals.push({id:Date.now(),name:$("goalName").value.trim(),target:Number($("goalTarget").value),saved:0});save();$("goalDialog").close();$("goalForm").reset();render();toast("Meta criada!");});
  $("depositForm").addEventListener("submit",e=>{e.preventDefault();const goal=data.goals.find(g=>g.id===Number($("depositGoalId").value));const amount=Number($("depositAmount").value);if(!goal||amount<=0)return;goal.saved+=amount;save();$("depositDialog").close();render();toast("Depósito registrado!");});
  $("newTripButton").addEventListener("click",()=>$("tripDialog").showModal());
  $("tripForm").addEventListener("submit",e=>{e.preventDefault();data.trips.push({id:Date.now(),name:$("tripName").value.trim(),budget:Number($("tripBudget").value)});save();$("tripDialog").close();$("tripForm").reset();render();toast("Viagem planejada!");});
  $("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
  $("profileButton").addEventListener("click",()=>{const name=prompt("Como podemos chamar você?",profile.name||"");if(name!==null){profile.name=name.trim().slice(0,40);localStorage.setItem(PROFILE,JSON.stringify(profile));render();toast("Perfil atualizado.");}});
  $("todayLabel").textContent=today.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});
  $("yearLabel").textContent=today.getFullYear();
  render();
  if(!profile.welcomed){$("welcomeDialog").showModal();}
  $("welcomeForm").addEventListener("submit",e=>{e.preventDefault();const name=$("welcomeName").value.trim();if(name)profile.name=name;profile.welcomed=true;localStorage.setItem(PROFILE,JSON.stringify(profile));$("welcomeDialog").close();render();toast("Bem-vindo(a) ao FinanPro!");});
})();