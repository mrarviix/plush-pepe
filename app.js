(() => {
  const KEY = "plushPepeSave_v1";
  const defaults = {coins:100, level:1, xp:0, hunger:85, mood:90, energy:80, clean:85, lastDaily:"", lastTick:Date.now()};
  let state;
  try { state = {...defaults, ...JSON.parse(localStorage.getItem(KEY) || "{}")}; }
  catch { state = {...defaults}; }
  const $ = id => document.getElementById(id);
  const clamp = n => Math.max(0, Math.min(100, n));
  function save(){ state.lastTick=Date.now(); localStorage.setItem(KEY, JSON.stringify(state)); }
  function render(){
    $("coins").textContent=state.coins;
    $("level").textContent=`РІВЕНЬ ${state.level}`;
    $("xpText").textContent=`${state.xp} / 100 XP`;
    $("xpBar").style.width=`${state.xp}%`;
    [["hunger",state.hunger],["mood",state.mood],["energy",state.energy]].forEach(([name,val])=>{
      $(name+"Value").textContent=val+"%"; $(name+"Bar").style.width=val+"%";
    });
    $("dailyBtn").disabled=state.lastDaily===new Date().toDateString();
    $("dailyBtn").textContent=$("dailyBtn").disabled?"Вже отримано ✓":"Забрати\n+25 🪙";
    $("dailyBtn").style.opacity=$("dailyBtn").disabled?".55":"1";
  }
  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900)}
  function gainXP(amount){
    state.xp+=amount;
    while(state.xp>=100){state.xp-=100;state.level++;state.coins+=20;toast("Новий рівень! +20 🪙");}
  }
  function action(type){
    if(type==="feed"){
      if(state.coins<10)return toast("Не вистачає монет!");
      if(state.hunger>=100)return toast("Пепе вже ситий!");
      state.coins-=10;state.hunger=clamp(state.hunger+25);state.mood=clamp(state.mood+4);gainXP(8);$("message").textContent="Дякую за смаколик! 🍎";
    } else if(type==="play"){
      if(state.energy<15)return toast("Пепе втомився. Час відпочити!");
      state.mood=clamp(state.mood+18);state.energy=clamp(state.energy-12);gainXP(12);$("message").textContent="Ура! Як весело гратися! 🎾";
    } else if(type==="sleep"){
      state.energy=clamp(state.energy+30);state.mood=clamp(state.mood+3);gainXP(5);$("message").textContent="Солодких снів... 🌙";
    } else if(type==="clean"){
      state.clean=clamp(state.clean+25);state.mood=clamp(state.mood+5);gainXP(5);$("message").textContent="Тепер я чистенький! 🫧";
    }
    save();render();
  }
  document.querySelectorAll("[data-action]").forEach(btn=>btn.addEventListener("click",()=>action(btn.dataset.action)));
  $("dailyBtn").addEventListener("click",()=>{
    const today=new Date().toDateString();
    if(state.lastDaily===today)return;
    state.lastDaily=today;state.coins+=25;gainXP(5);save();render();toast("Щоденний бонус: +25 🪙");
  });
  $("shopNav").addEventListener("click",()=>toast("Магазин додамо в наступному оновленні"));
  $("profileNav").addEventListener("click",()=>toast(`Рівень ${state.level} · ${state.coins} монет`));

  // Повільне зменшення потреб між входами. Це демо-логіка; серверний час додамо пізніше.
  const elapsed=Math.max(0,Date.now()-(state.lastTick||Date.now()));
  const hours=Math.min(24,elapsed/3600000);
  state.hunger=clamp(state.hunger-Math.floor(hours*2));
  state.mood=clamp(state.mood-Math.floor(hours*1));
  state.energy=clamp(state.energy-Math.floor(hours*1.5));
  save();render();

  if(window.Telegram?.WebApp){
    const tg=window.Telegram.WebApp;
    tg.ready();tg.expand();
    try{tg.setHeaderColor("#100d19");tg.setBackgroundColor("#100d19");}catch(_){}
  }
})();