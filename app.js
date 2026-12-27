"use strict";
/* PocketBank — original fictional mobile banking brand. Front-end only:
   accounts, balances, transfers, cards and goals live in this browser's
   localStorage. Passwords are kept only as salted hashes, never in plain
   text and never sent anywhere. */
const store={get(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f;}catch(e){return f;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function hashPw(pw,salt){let h1=0xdeadbeef^salt.length,h2=0x41c6ce57;const s=salt+"::"+pw;
 for(let r=0;r<4000;r++){for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);}
 return (h2>>>0).toString(16).padStart(8,"0")+(h1>>>0).toString(16).padStart(8,"0");}
const users=()=>store.get("pb_users",[]);
const session=()=>store.get("pb_session",null);
const currentUser=()=>{const s=session();return s?users().find(u=>u.email===s.email)||null:null;};
const fmt=n=>"৳"+Math.round(Number(n)||0).toLocaleString("en-IN");
const fmt2=n=>"৳"+(Number(n)||0).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const ref=()=>"PB-2026-"+Math.floor(100000+Math.random()*900000);
const todayStr=()=>new Date().toISOString().slice(0,10);
function daysAgo(d){const t=new Date();t.setDate(t.getDate()-d);return t.toISOString().slice(0,10);}
function prettyDate(s){try{return new Date(s+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});}catch(e){return s;}}

const ACCOUNTS=[
 {id:"current",name:"Pocket Current",cls:"c1",rate:2.5,desc:"Everyday spending with a free debit card, instant transfers and no monthly fee when you keep ৳5,000 average balance."},
 {id:"savings",name:"Pocket Savings",cls:"c2",rate:6.75,desc:"6.75% yearly profit, paid monthly. Round up every card payment and watch small change turn into real savings."},
 {id:"student",name:"Pocket Student",cls:"c3",rate:4.0,desc:"For students aged 16–25: zero fees, free campus transfers, study-goal pots and a card that works online."}
];
const OPERATORS=["TeleLink","BanglaMobile","CityCell","NovaNet","DeshPhone"];
const BILLERS={
 Electricity:["Dhaka Power Distribution","Chattogram Electric Supply","Rajshahi Power Board","Khulna Electric Zone"],
 Gas:["City Gas Distribution","Northern Gas Supply"],
 Water:["Dhaka Water Supply","Chattogram Water Board"],
 Internet:["FiberNest Broadband","SpeedLine Internet","HomeWave WiFi"],
 "TV & Streaming":["CableVision BD","StreamPlus Monthly"]
};
const FEES=[
 {s:"PocketBank to PocketBank transfer",c:"Transfers",f:"Free",limit:"৳2,00,000 / day"},
 {s:"Transfer to another bank (instant)",c:"Transfers",f:"৳15 flat",limit:"৳5,00,000 / day"},
 {s:"Transfer to another bank (regular)",c:"Transfers",f:"৳5 flat",limit:"৳10,00,000 / day"},
 {s:"Mobile recharge",c:"Payments",f:"Free",limit:"৳5,000 / day"},
 {s:"Utility bill payment",c:"Payments",f:"Free",limit:"৳1,00,000 / bill"},
 {s:"ATM withdrawal (PocketBank ATM)",c:"Cards",f:"Free",limit:"৳1,00,000 / day"},
 {s:"ATM withdrawal (other bank)",c:"Cards",f:"৳15",limit:"৳50,000 / day"},
 {s:"Debit card — yearly fee",c:"Cards",f:"৳350 (free first year)",limit:"—"},
 {s:"Virtual card",c:"Cards",f:"Free",limit:"৳2,00,000 / month online"},
 {s:"Account maintenance (Current)",c:"Accounts",f:"৳0 with ৳5,000 avg. balance, else ৳50/month",limit:"—"},
 {s:"Account maintenance (Savings)",c:"Accounts",f:"Free",limit:"—"},
 {s:"Account maintenance (Student)",c:"Accounts",f:"Free",limit:"—"},
 {s:"Cash deposit at agent point",c:"Cash",f:"Free up to ৳50,000/day",limit:"৳2,00,000 / day"},
 {s:"Cash out at agent point",c:"Cash",f:"0.8% (min ৳10)",limit:"৳1,00,000 / day"},
 {s:"Remittance received into PocketBank",c:"Transfers",f:"Free + 2.5% government incentive",limit:"No limit"},
 {s:"Statement download (PDF/CSV)",c:"Accounts",f:"Free",limit:"Last 24 months"},
 {s:"Card replacement (lost/damaged)",c:"Cards",f:"৳200",limit:"Delivered in 3–5 days"},
 {s:"Cheque book (25 leaves)",c:"Accounts",f:"৳150",limit:"—"}
];
const CARD_TYPES=[
 {name:"Pocket Debit",fee:"৳350/year · free first year",limit:"ATM ৳1,00,000/day · POS ৳2,00,000/day",perks:["Free PocketBank ATM withdrawals","Contactless tap to pay","Instant freeze in the app","5% cashback on groceries, Fridays"],cls:"blue"},
 {name:"Pocket Virtual",fee:"Free forever",limit:"Online ৳2,00,000/month",perks:["Created in 30 seconds in the app","New number whenever you want","Perfect for subscriptions","Set a limit per website"],cls:"darkc"},
 {name:"Pocket Platinum",fee:"৳1,500/year",limit:"ATM ৳2,00,000/day · POS ৳5,00,000/day",perks:["Airport lounge access, 4 visits/year","2% cashback everywhere","Travel insurance included","Priority support line"],cls:"darkc"}
];
const CAT_ICON={"Salary":"💼","Transfer":"↗️","Received":"↙️","Recharge":"📱","Bills":"🧾","Groceries":"🛒","Food":"🍽️","Transport":"🚌","Shopping":"🛍️","Fees":"🏦","Savings":"🐷","Cash":"💵","Health":"💊","Education":"🎓","Other":"•"};

function seedData(){
 const tx=[
  [0,"Salary — December","Salary",68500,"current"],[1,"Transfer to Amma","Transfer",-15000,"current"],
  [1,"Mobile recharge — TeleLink","Recharge",-200,"current"],[2,"Groceries — FreshMart Dhanmondi","Groceries",-3240,"current"],
  [3,"Received from Rakib Hasan","Received",5000,"current"],[3,"Electricity bill — Dhaka Power","Bills",-1850,"current"],
  [4,"Ride — city trip","Transport",-340,"current"],[5,"Savings round-up","Savings",-160,"current"],
  [5,"Round-up received","Savings",160,"savings"],[6,"Lunch with colleagues","Food",-780,"current"],
  [7,"Internet — FiberNest Broadband","Bills",-999,"current"],[8,"ATM withdrawal — Banani","Cash",-10000,"current"],
  [9,"Received from Nusrat Jahan","Received",2500,"current"],[10,"Pharmacy — MediPlus","Health",-640,"current"],
  [11,"Online course — design basics","Education",-1499,"current"],[12,"Savings profit — November","Savings",412,"savings"],
  [13,"Transfer to Tanvir Ahmed","Transfer",-3000,"current"],[14,"Groceries — FreshMart Uttara","Groceries",-2875,"current"],
  [15,"Bus pass top-up","Transport",-500,"current"],[16,"Shopping — winter jacket","Shopping",-4200,"current"],
  [18,"Gas bill — City Gas","Bills",-1080,"current"],[20,"Received — remittance from Dubai","Received",45000,"current"],
  [22,"Mobile recharge — BanglaMobile","Recharge",-150,"current"],[24,"Savings deposit","Savings",-10000,"current"],
  [24,"Savings deposit received","Savings",10000,"savings"],[26,"Coffee — BeanHarbor","Food",-420,"current"],
  [28,"Student account top-up","Transfer",-2000,"current"],[28,"Received from Current","Received",2000,"student"]
 ].map((t,i)=>({id:"tx"+i+"_"+Date.now(),date:daysAgo(t[0]),title:t[1],cat:t[2],amount:t[3],account:t[4],ref:"PB-2026-"+(482100+i*137),status:"Completed"}));
 return {
  balances:{current:84250,savings:126480,student:6350},
  tx,
  contacts:[
   {id:"c1",name:"Amma (Fatema Begum)",phone:"01712345678",bank:"PocketBank",fav:true},
   {id:"c2",name:"Rakib Hasan",phone:"01898765432",bank:"PocketBank",fav:true},
   {id:"c3",name:"Nusrat Jahan",phone:"01911223344",bank:"PocketBank",fav:false},
   {id:"c4",name:"Tanvir Ahmed",phone:"01655667788",bank:"Other bank",fav:false},
   {id:"c5",name:"Sharmin Akter",phone:"01599887766",bank:"PocketBank",fav:false},
   {id:"c6",name:"House rent — Mr. Chowdhury",phone:"01733445566",bank:"Other bank",fav:true}
  ],
  goals:[
   {id:"g1",name:"Eid shopping",target:30000,saved:18500,icon:"🌙"},
   {id:"g2",name:"New laptop",target:95000,saved:42000,icon:"💻"},
   {id:"g3",name:"Cox's Bazar trip",target:45000,saved:12750,icon:"🏖️"}
  ],
  cards:[
   {id:"card1",type:"Pocket Debit",last4:"4821",cls:"blue",frozen:false,online:true,atm:true,contactless:true,limit:100000},
   {id:"card2",type:"Pocket Virtual",last4:"9034",cls:"darkc",frozen:false,online:true,atm:false,contactless:false,limit:50000}
  ],
  requests:[{id:"r1",from:"Rakib Hasan",amount:1200,note:"Lunch share",date:daysAgo(2),status:"Pending"}],
  dueBills:[
   {id:"b1",cat:"Electricity",biller:"Dhaka Power Distribution",account:"DP-884120",amount:1925,due:daysAgo(-4)},
   {id:"b2",cat:"Internet",biller:"FiberNest Broadband",account:"FN-552310",amount:999,due:daysAgo(-9)},
   {id:"b3",cat:"Gas",biller:"City Gas Distribution",account:"CG-771204",amount:1080,due:daysAgo(-12)}
  ],
  notifications:[
   {id:"n1",text:"Salary credited to Pocket Current.",date:daysAgo(0),read:false},
   {id:"n2",text:"Electricity bill of ৳1,925 is due soon.",date:daysAgo(1),read:false},
   {id:"n3",text:"Your Savings account earned ৳412 profit in November.",date:daysAgo(12),read:true}
  ],
  settings:{hideBalance:false,notifTx:true,notifOffers:false,biometric:true}
 };
}
function dataKey(){const u=currentUser();return u?"pb_data_"+u.email:null;}
function getData(){const k=dataKey();if(!k)return null;let d=store.get(k,null);if(!d){d=seedData();store.set(k,d);}return d;}
function saveData(d){const k=dataKey();if(k)store.set(k,d);}
function toast(msg,kind){let w=$("#toastWrap");if(!w){w=document.createElement("div");w.id="toastWrap";document.body.appendChild(w);}
 const t=document.createElement("div");t.className="toast"+(kind?" "+kind:"");t.textContent=msg;w.appendChild(t);
 setTimeout(()=>{t.style.opacity="0";setTimeout(()=>t.remove(),300);},4200);}
function modal(html){closeModal();const bg=document.createElement("div");bg.className="modal-bg";bg.id="modalBg";
 bg.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
 bg.addEventListener("click",e=>{if(e.target===bg)closeModal();});document.body.appendChild(bg);return bg;}
function closeModal(){const m=$("#modalBg");if(m)m.remove();}
function applyTheme(){if(store.get("pb_theme","light")==="dark")document.body.classList.add("dark");}
function renderChrome(){
 const page=location.pathname.split("/").pop()||"index.html";const user=currentUser();
 const links=[["index.html","Home"],["products.html","Accounts"],["cards.html","Cards"],["fees.html","Fees & limits"],["about.html","About"],["faq.html","Help"]];
 const h=$("#siteHeader");
 if(h)h.innerHTML=`<div class="topbar"><div class="wrap"><span>🎉 Open an account in <b>5 minutes</b> — no branch visit, no paperwork queue</span><span>Savings profit <b>6.75%</b> · Transfers between PocketBank accounts are <b>free</b></span></div></div>
 <header><div class="nav"><a class="logo" href="index.html"><i>◉</i>Pocket<span>Bank</span></a>
 <nav class="main">${links.map(l=>`<a href="${l[0]}" class="${page===l[0]?"active":""}">${l[1]}</a>`).join("")}</nav>
 <div class="nav-actions"><button class="icon-btn" id="themeBtn" aria-label="Switch colour theme">${document.body.classList.contains("dark")?"☀️":"🌙"}</button>
 ${user?`<a class="btn ghost sm" href="dashboard.html">👤 ${esc(user.name.split(" ")[0])}</a>`:`<a class="btn ghost sm" href="login.html">Log in</a>`}
 <a class="btn lime sm" href="${user?"dashboard.html":"signup.html"}">${user?"Open app":"Open account"}</a></div></div></header>`;
 const tb=$("#themeBtn");if(tb)tb.onclick=()=>{const dark=document.body.classList.toggle("dark");store.set("pb_theme",dark?"dark":"light");tb.textContent=dark?"☀️":"🌙";toast(dark?"Dark theme on.":"Light theme on.");};
 const f=$("#siteFooter");
 if(f)f.innerHTML=`<footer><div class="wrap"><div class="footer-grid">
 <div><a class="logo" href="index.html"><i>◉</i>Pocket<span style="color:var(--lime)">Bank</span></a>
 <p>Your whole bank, in your pocket. Send, save, pay bills and grow your money from one calm, clear app — built for Bangladesh.</p>
 <p class="small">PocketBank PLC · Head office: Gulshan Avenue, Dhaka 1212<br>Hotline 16247 (24/7) · hello@pocketbank.example</p></div>
 <div><h4>Banking</h4><a href="products.html">Accounts</a><a href="cards.html">Cards</a><a href="fees.html">Fees &amp; limits</a><a href="dashboard.html">Open the app</a></div>
 <div><h4>Company</h4><a href="about.html">About us</a><a href="faq.html">Help &amp; FAQ</a><a href="contact.html">Contact</a></div>
 <div><h4>Your account</h4><a href="signup.html">Open an account</a><a href="login.html">Log in</a><a href="forgot.html">Forgot password</a></div>
 </div><p class="small" style="margin-top:28px">© 2026 PocketBank PLC. Deposits are protected up to ৳2,00,000 per depositor under the deposit insurance scheme. Never share your PIN or password with anyone — PocketBank will never ask for them.</p></div></footer>`;
}
function requireLogin(){if(!currentUser()){location.href="login.html?next=dashboard.html";return false;}return true;}
function addTx(d,title,cat,amount,account){const t={id:"tx"+Date.now()+Math.floor(Math.random()*999),date:todayStr(),title,cat,amount,account,ref:ref(),status:"Completed"};d.tx.unshift(t);return t;}
function notify(d,text){d.notifications.unshift({id:"n"+Date.now(),text,date:todayStr(),read:false});}

/* ---------- auth ---------- */
function showErr(msg){const e=$("#formError");if(e){e.textContent=msg;e.style.display="block";}else toast(msg,"err");}
function initSignup(){const form=$("#signupForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),phone=$("#suPhone").value.trim(),pw=$("#suPw").value,pw2=$("#suPw2").value,acct=$("#suAccount").value;
  if(name.length<3)return showErr("Please enter your full name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showErr("Please enter a valid email address.");
  if(!/^01[3-9]\d{8}$/.test(phone))return showErr("Enter a valid Bangladeshi mobile number, like 01712345678.");
  if(pw.length<8)return showErr("Password must be at least 8 characters.");
  if(pw!==pw2)return showErr("Passwords do not match. Please type them again.");
  if(!$("#suAgree").checked)return showErr("Please agree to the account terms to continue.");
  const list=users();if(list.some(u=>u.email===email))return showErr("An account with this email already exists. Try logging in.");
  const salt=Math.random().toString(36).slice(2,12);
  list.push({name,email,phone,accountType:acct,salt,pwHash:hashPw(pw,salt),createdAt:new Date().toISOString()});
  store.set("pb_users",list);store.set("pb_session",{email});
  getData();toast("Welcome to PocketBank, "+name.split(" ")[0]+"! Your account is open.","ok");
  setTimeout(()=>location.href="dashboard.html",700);});}
function initLogin(){const form=$("#loginForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
  const u=users().find(x=>x.email===email);
  if(!u||u.pwHash!==hashPw(pw,u.salt))return showErr("Email or password is incorrect. Check them and try again.");
  store.set("pb_session",{email});toast("Welcome back, "+u.name.split(" ")[0]+"!","ok");
  const next=new URLSearchParams(location.search).get("next");
  setTimeout(()=>location.href=(next&&/^[a-z]+\.html$/.test(next))?next:"dashboard.html",600);});}
function initForgot(){const form=$("#forgotForm");if(!form)return;let step=1;
 form.addEventListener("submit",e=>{e.preventDefault();
  if(step===1){const email=$("#fgEmail").value.trim().toLowerCase();
   if(!users().some(u=>u.email===email))return showErr("No PocketBank account uses that email. Check the spelling or open an account.");
   const code=String(Math.floor(100000+Math.random()*900000));
   const salt=Math.random().toString(36).slice(2,12);
   store.set("pb_reset",{email,salt,codeHash:hashPw(code,salt),expires:Date.now()+15*60000});
   $("#fgStep2").style.display="block";step=2;
   modal(`<div class="success-ic">✉️</div><h3 style="text-align:center">Check your inbox</h3>
   <p style="text-align:center;color:var(--muted)">We sent a 6-digit reset code to <b>${esc(email)}</b>. For this walkthrough the code is shown here:</p>
   <p style="text-align:center;font-size:2rem;font-weight:900;letter-spacing:6px">${code}</p>
   <button class="btn" style="width:100%" onclick="closeModal()">Got it</button>`);
   return;}
  const r=store.get("pb_reset",null),code=$("#fgCode").value.trim(),pw=$("#fgPw").value,pw2=$("#fgPw2").value;
  if(!r||Date.now()>r.expires)return showErr("That code has expired. Request a new one.");
  if(hashPw(code,r.salt)!==r.codeHash)return showErr("That code doesn't match. Check the 6 digits and try again.");
  if(pw.length<8)return showErr("New password must be at least 8 characters.");
  if(pw!==pw2)return showErr("Passwords do not match.");
  const list=users(),u=list.find(x=>x.email===r.email);
  u.salt=Math.random().toString(36).slice(2,12);u.pwHash=hashPw(pw,u.salt);
  store.set("pb_users",list);store.set("pb_reset",null);
  toast("Password updated. Log in with your new password.","ok");
  setTimeout(()=>location.href="login.html",800);});}

/* ---------- home ---------- */
function initHome(){
 const eye=$("#heroEye"),amt=$("#heroBalance");
 if(eye&&amt){let hidden=false;eye.onclick=()=>{hidden=!hidden;amt.firstChild.textContent=hidden?"৳ •••••• ":"৳84,250 ";eye.textContent=hidden?"🙈":"👁️";};}
 const calc=()=>{const m=Number($("#saveMonthly").value),y=Number($("#saveYears").value),r=0.0675/12,n=y*12;
  const fv=m*((Math.pow(1+r,n)-1)/r)*(1+r);
  $("#saveMonthlyOut").textContent=fmt(m)+"/month";$("#saveYearsOut").textContent=y+(y===1?" year":" years");
  $("#saveResult").textContent=fmt(fv);$("#saveDeposited").textContent=fmt(m*n);$("#saveProfit").textContent=fmt(fv-m*n);};
 if($("#saveMonthly")){$("#saveMonthly").addEventListener("input",calc);$("#saveYears").addEventListener("input",calc);calc();}
 $$("[data-app-btn]").forEach(b=>b.onclick=()=>toast("PocketBank is on Android and iPhone — search “PocketBank BD” in your app store, or keep banking right here in the browser.","ok"));
 const nl=$("#newsletterForm");if(nl)nl.addEventListener("submit",e=>{e.preventDefault();
  const em=$("#nlEmail").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return toast("Enter a valid email to join Pocket Tips.","err");
  const list=store.get("pb_newsletter",[]);if(!list.includes(em))list.push(em);store.set("pb_newsletter",list);
  nl.reset();toast("You're in! Pocket Tips lands every Friday morning.","ok");});
}

/* ---------- products ---------- */
function initProducts(){
 const calc=()=>{const p=Number($("#depAmount").value)||0,y=Number($("#depYears").value)||1;
  $("#depOut").textContent=fmt(p);$("#depYearsOut").textContent=y+(y===1?" year":" years");
  const rows=ACCOUNTS.map(a=>{const fv=p*Math.pow(1+a.rate/100,y);return `<tr><td><b>${a.name}</b></td><td>${a.rate.toFixed(2)}%</td><td>${fmt(fv-p)}</td><td><b>${fmt(fv)}</b></td></tr>`;}).join("");
  $("#depTable tbody").innerHTML=rows;};
 if($("#depAmount")){$("#depAmount").addEventListener("input",calc);$("#depYears").addEventListener("input",calc);calc();}
 const sort=$("#acctSort");
 if(sort)sort.onchange=()=>{const grid=$("#acctGrid");const cards=$$("#acctGrid .card");
  cards.sort((a,b)=>sort.value==="rate"?Number(b.dataset.rate)-Number(a.dataset.rate):a.dataset.name.localeCompare(b.dataset.name));
  cards.forEach(c=>grid.appendChild(c));toast("Accounts sorted by "+(sort.value==="rate"?"profit rate":"name")+".");};
}

/* ---------- cards page ---------- */
function initCardsPage(){
 $$("[data-apply-card]").forEach(b=>b.onclick=()=>{
  if(!currentUser()){toast("Open a PocketBank account first — it takes 5 minutes.","err");setTimeout(()=>location.href="signup.html",900);return;}
  const d=getData(),type=b.dataset.applyCard;
  if(d.cards.some(c=>c.type===type)){toast("You already have a "+type+". Manage it in the app.","err");return;}
  d.cards.push({id:"card"+Date.now(),type,last4:String(Math.floor(1000+Math.random()*9000)),cls:type==="Pocket Debit"?"blue":"darkc",frozen:false,online:true,atm:type!=="Pocket Virtual",contactless:type!=="Pocket Virtual",limit:type==="Pocket Platinum"?200000:100000});
  notify(d,"Your "+type+" is ready. Find it under Cards in the app.");saveData(d);
  toast("🎉 Your "+type+" is ready in the app under Cards.","ok");});
}

/* ---------- fees ---------- */
function initFees(){
 const render=()=>{const q=($("#feeSearch").value||"").toLowerCase(),cat=$("#feeCat").value;
  const rows=FEES.filter(f=>(cat==="All"||f.c===cat)&&(f.s.toLowerCase().includes(q)||f.f.toLowerCase().includes(q)));
  $("#feeTable tbody").innerHTML=rows.length?rows.map(f=>`<tr><td><b>${esc(f.s)}</b></td><td><span class="chip">${esc(f.c)}</span></td><td>${esc(f.f)}</td><td>${esc(f.limit)}</td></tr>`).join("")
   :`<tr><td colspan="4">No fees match that search. Try “transfer” or “card”.</td></tr>`;
  $("#feeCount").textContent=rows.length+" of "+FEES.length+" fees shown";};
 if($("#feeSearch")){$("#feeSearch").addEventListener("input",render);$("#feeCat").addEventListener("change",render);render();}
}

/* ---------- faq / contact ---------- */
function initFaq(){$$(".faq-q").forEach(q=>q.onclick=()=>{const item=q.parentElement,open=item.classList.contains("open");
 $$(".faq-item").forEach(i=>{i.classList.remove("open");i.querySelector(".faq-q span:last-child").textContent="+";});
 if(!open){item.classList.add("open");q.querySelector("span:last-child").textContent="−";}});}
function initContact(){const form=$("#contactForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const name=$("#ctName").value.trim(),email=$("#ctEmail").value.trim(),msg=$("#ctMsg").value.trim();
  if(name.length<2)return showErr("Please tell us your name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showErr("Please enter a valid email so we can reply.");
  if(msg.length<10)return showErr("Please write a little more so we can help properly (10+ characters).");
  const list=store.get("pb_support",[]);list.push({name,email,topic:$("#ctTopic").value,msg,at:new Date().toISOString()});store.set("pb_support",list);
  form.reset();toast("Message sent! Reference SUP-"+Math.floor(10000+Math.random()*90000)+" — we reply within one working day.","ok");});}

/* ---------- dashboard app ---------- */
let D=null, selAccount="current", selContact=null;
function balText(n){return D&&D.settings.hideBalance?"৳ ••••••":fmt(n);}
function txRow(t){return `<div class="tx-row" data-tx="${t.id}"><div class="tx-ic">${CAT_ICON[t.cat]||"•"}</div>
 <div class="grow"><b>${esc(t.title)}</b><small>${prettyDate(t.date)} · ${esc(t.cat)} · ${ACCOUNTS.find(a=>a.id===t.account).name}</small></div>
 <div class="${t.amount>=0?"pos":"neg"}">${t.amount>=0?"+":"−"}৳${Math.abs(t.amount).toLocaleString("en-IN")}</div></div>`;}
function renderApp(){
 const u=currentUser();if(!u||!D)return;
 $("#appHello").textContent="Assalamu alaikum, "+u.name.split(" ")[0]+" 👋";
 const total=D.balances.current+D.balances.savings+D.balances.student;
 $("#totalBalance").textContent=balText(total);
 const monthIn=D.tx.filter(t=>t.amount>0&&t.date>=daysAgo(30)).reduce((s,t)=>s+t.amount,0);
 const monthOut=Math.abs(D.tx.filter(t=>t.amount<0&&t.date>=daysAgo(30)).reduce((s,t)=>s+t.amount,0));
 $("#kpiIn").textContent=fmt(monthIn);$("#kpiOut").textContent=fmt(monthOut);
 $("#kpiSaved").textContent=fmt(D.goals.reduce((s,g)=>s+g.saved,0));
 $("#kpiUnread").textContent=D.notifications.filter(n=>!n.read).length;
 $("#acctRow").innerHTML=ACCOUNTS.map(a=>`<div class="acct ${a.cls} ${selAccount===a.id?"sel":""}" data-acct="${a.id}" role="button" tabindex="0">
   <small>${a.name} · ${a.rate.toFixed(2)}% profit</small><b>${balText(D.balances[a.id])}</b><small>Tap to use for payments</small></div>`).join("");
 $$("[data-acct]").forEach(el=>el.onclick=()=>{selAccount=el.dataset.acct;renderApp();toast(ACCOUNTS.find(a=>a.id===selAccount).name+" selected for payments.");});
 $("#recentTx").innerHTML=D.tx.slice(0,6).map(txRow).join("")||"<p>No transactions yet.</p>";
 // insights
 const cats={};D.tx.filter(t=>t.amount<0&&t.date>=daysAgo(30)).forEach(t=>cats[t.cat]=(cats[t.cat]||0)+Math.abs(t.amount));
 const top=Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,6),max=top.length?top[0][1]:1;
 $("#insightBars").innerHTML=top.length?top.map(([c,v])=>`<div class="bar-row"><span>${CAT_ICON[c]||"•"} ${esc(c)}</span><div class="progress"><i style="width:${Math.round(v/max*100)}%"></i></div><b>${fmt(v)}</b></div>`).join(""):"<p>No spending in the last 30 days.</p>";
 // contacts
 $("#contactList").innerHTML=D.contacts.slice().sort((a,b)=>(b.fav-a.fav)||a.name.localeCompare(b.name)).map(c=>
  `<div class="contact-row ${selContact===c.id?"sel":""}" data-contact="${c.id}"><div class="avatar">${esc(c.name[0])}</div>
   <div class="grow" style="flex:1"><b>${esc(c.name)} ${c.fav?"⭐":""}</b><small style="display:block;color:var(--muted)">${esc(c.phone)} · ${esc(c.bank)}</small></div>
   <button class="btn ghost sm" data-fav="${c.id}" title="Favourite">${c.fav?"★":"☆"}</button>
   <button class="btn ghost sm" data-del-contact="${c.id}" title="Remove">✕</button></div>`).join("");
 $$("[data-contact]").forEach(el=>el.onclick=e=>{if(e.target.closest("button"))return;selContact=el.dataset.contact;
  const c=D.contacts.find(x=>x.id===selContact);$("#sendName").value=c.name;$("#sendPhone").value=c.phone;$("#sendBank").value=c.bank;renderApp();updateSendSummary();});
 $$("[data-fav]").forEach(b=>b.onclick=()=>{const c=D.contacts.find(x=>x.id===b.dataset.fav);c.fav=!c.fav;saveData(D);renderApp();});
 $$("[data-del-contact]").forEach(b=>b.onclick=()=>{const c=D.contacts.find(x=>x.id===b.dataset.delContact);
  modal(`<h3>Remove ${esc(c.name)}?</h3><p style="color:var(--muted)">They will be removed from your saved people. Past transfers stay in your activity.</p>
  <div style="display:flex;gap:10px"><button class="btn danger" id="confirmDel">Remove</button><button class="btn ghost" onclick="closeModal()">Keep</button></div>`);
  $("#confirmDel").onclick=()=>{D.contacts=D.contacts.filter(x=>x.id!==c.id);if(selContact===c.id)selContact=null;saveData(D);closeModal();renderApp();toast(c.name+" removed.","ok");};});
 // due bills
 $("#dueBills").innerHTML=D.dueBills.length?D.dueBills.map(b=>`<div class="switch-row"><div><b>${esc(b.biller)}</b><small style="display:block;color:var(--muted)">${esc(b.cat)} · A/C ${esc(b.account)} · due ${prettyDate(b.due)}</small></div>
  <div style="text-align:right"><b>${fmt(b.amount)}</b><br><button class="btn sm" data-pay-due="${b.id}">Pay now</button></div></div>`).join("")
  :"<p>🎉 No bills due. Everything is paid up.</p>";
 $$("[data-pay-due]").forEach(b=>b.onclick=()=>payBill(D.dueBills.find(x=>x.id===b.dataset.payDue)));
 // requests
 $("#requestList").innerHTML=D.requests.length?D.requests.map(r=>`<div class="switch-row"><div><b>${esc(r.from)}</b> requested <b>${fmt(r.amount)}</b>
  <small style="display:block;color:var(--muted)">${esc(r.note||"")} · ${prettyDate(r.date)} · ${esc(r.status)}</small></div>
  ${r.status==="Pending"?`<div style="display:flex;gap:8px"><button class="btn sm" data-req-pay="${r.id}">Pay</button><button class="btn ghost sm" data-req-decline="${r.id}">Decline</button></div>`:""}</div>`).join("")
  :"<p>No money requests right now.</p>";
 $$("[data-req-pay]").forEach(b=>b.onclick=()=>{const r=D.requests.find(x=>x.id===b.dataset.reqPay);
  if(D.balances[selAccount]<r.amount)return toast("Not enough balance in "+ACCOUNTS.find(a=>a.id===selAccount).name+".","err");
  D.balances[selAccount]-=r.amount;r.status="Paid";const t=addTx(D,"Request paid to "+r.from,"Transfer",-r.amount,selAccount);
  notify(D,"You paid "+fmt(r.amount)+" to "+r.from+".");saveData(D);renderApp();successModal("Request paid",r.amount,r.from,t.ref);});
 $$("[data-req-decline]").forEach(b=>b.onclick=()=>{const r=D.requests.find(x=>x.id===b.dataset.reqDecline);r.status="Declined";saveData(D);renderApp();toast("Request declined.");});
 // cards
 $("#cardList").innerHTML=D.cards.map(c=>`<div>
  <div class="bank-card ${c.cls}"><div style="display:flex;justify-content:space-between"><b>◉ PocketBank</b><span>${esc(c.type)}${c.frozen?" · ❄️ Frozen":""}</span></div>
  <div class="num">•••• •••• •••• ${esc(c.last4)}</div>
  <div style="display:flex;justify-content:space-between"><span>${esc(u.name.toUpperCase())}</span><span>Expires 12/29</span></div></div>
  <div class="card" style="margin-top:14px">
   ${[["frozen","Freeze card","Block every payment instantly"],["online","Online payments","Shopping and subscriptions"],["atm","ATM withdrawals","Cash from any ATM"],["contactless","Contactless","Tap to pay in shops"]].map(([k,label,sub])=>
   `<div class="switch-row"><div><b>${label}</b><small style="display:block;color:var(--muted)">${sub}</small></div>
    <button class="toggle ${c[k]?"on":""}" data-card-toggle="${c.id}:${k}" aria-label="${label}"></button></div>`).join("")}
   <label style="margin-top:14px">Daily limit: <b id="limitOut-${c.id}">${fmt(c.limit)}</b>
   <input type="range" min="5000" max="200000" step="5000" value="${c.limit}" data-card-limit="${c.id}"></label>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
    <button class="btn ghost sm" data-card-reveal="${c.id}">Show card number</button>
    <button class="btn ghost sm" data-card-pin="${c.id}">Change PIN</button>
    <button class="btn ghost sm" data-card-lost="${c.id}">Report lost</button></div>
  </div></div>`).join("");
 $$("[data-card-toggle]").forEach(b=>b.onclick=()=>{const[id,k]=b.dataset.cardToggle.split(":");const c=D.cards.find(x=>x.id===id);
  c[k]=!c[k];saveData(D);renderApp();toast(c.type+" •••• "+c.last4+": "+k+" is now "+(c[k]?"on":"off")+".","ok");});
 $$("[data-card-limit]").forEach(r=>r.oninput=()=>{const c=D.cards.find(x=>x.id===r.dataset.cardLimit);c.limit=Number(r.value);
  $("#limitOut-"+c.id).textContent=fmt(c.limit);saveData(D);});
 $$("[data-card-reveal]").forEach(b=>b.onclick=()=>{const c=D.cards.find(x=>x.id===b.dataset.cardReveal);
  modal(`<h3>${esc(c.type)} •••• ${esc(c.last4)}</h3><p style="color:var(--muted)">For your safety the full number is shown only here, and never sent by SMS or email.</p>
  <p style="font-size:1.3rem;font-weight:800;letter-spacing:2px">5312 74•• •••• ${esc(c.last4)}</p>
  <p>Expiry 12/29 · CVV ••• (in the app, tap to view)</p><button class="btn" style="width:100%" onclick="closeModal()">Done</button>`);});
 $$("[data-card-pin]").forEach(b=>b.onclick=()=>{const c=D.cards.find(x=>x.id===b.dataset.cardPin);
  modal(`<h3>Change PIN — •••• ${esc(c.last4)}</h3><form id="pinForm"><div class="form-grid">
  <label>New 4-digit PIN<input id="pinNew" inputmode="numeric" maxlength="4" required></label>
  <label>Type it again<input id="pinNew2" inputmode="numeric" maxlength="4" required></label></div>
  <p class="small">Choose something only you know — not your birth year or phone digits.</p>
  <button class="btn" style="width:100%">Update PIN</button></form>`);
  $("#pinForm").onsubmit=e=>{e.preventDefault();const p=$("#pinNew").value;
   if(!/^\d{4}$/.test(p))return toast("PIN must be exactly 4 digits.","err");
   if(p!==$("#pinNew2").value)return toast("PINs do not match.","err");
   if(["1234","0000","1111"].includes(p))return toast("That PIN is too easy to guess. Pick another.","err");
   closeModal();notify(D,"PIN updated for card •••• "+c.last4+".");saveData(D);renderApp();toast("PIN updated for •••• "+c.last4+".","ok");};});
 $$("[data-card-lost]").forEach(b=>b.onclick=()=>{const c=D.cards.find(x=>x.id===b.dataset.cardLost);
  modal(`<h3>Report card •••• ${esc(c.last4)} lost?</h3><p style="color:var(--muted)">We will freeze it immediately and post a replacement in 3–5 working days (৳200 fee). Your money stays safe.</p>
  <div style="display:flex;gap:10px"><button class="btn danger" id="confirmLost">Freeze &amp; replace</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div>`);
  $("#confirmLost").onclick=()=>{c.frozen=true;c.last4=String(Math.floor(1000+Math.random()*9000));
   notify(D,"Replacement card ending "+c.last4+" is on its way.");saveData(D);closeModal();renderApp();
   toast("Old card frozen. Replacement •••• "+c.last4+" arrives in 3–5 days.","ok");};});
 // goals
 $("#goalList").innerHTML=D.goals.length?D.goals.map(g=>{const pct=Math.min(100,Math.round(g.saved/g.target*100));
  return `<div class="card"><div style="display:flex;justify-content:space-between"><h3>${g.icon} ${esc(g.name)}</h3><span class="chip">${pct}%</span></div>
  <div class="progress"><i style="width:${pct}%"></i></div>
  <p><b>${fmt(g.saved)}</b> of ${fmt(g.target)} · ${fmt(Math.max(0,g.target-g.saved))} to go</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-goal-add="${g.id}">Add money</button>
  <button class="btn ghost sm" data-goal-withdraw="${g.id}">Withdraw</button>
  <button class="btn ghost sm" data-goal-del="${g.id}">Delete</button></div></div>`;}).join("")
  :"<p>No savings goals yet. Create your first one below.</p>";
 $$("[data-goal-add]").forEach(b=>b.onclick=()=>goalMove(b.dataset.goalAdd,1));
 $$("[data-goal-withdraw]").forEach(b=>b.onclick=()=>goalMove(b.dataset.goalWithdraw,-1));
 $$("[data-goal-del]").forEach(b=>b.onclick=()=>{const g=D.goals.find(x=>x.id===b.dataset.goalDel);
  if(g.saved>0){D.balances.savings+=g.saved;addTx(D,"Goal closed — "+g.name,"Savings",g.saved,"savings");}
  D.goals=D.goals.filter(x=>x.id!==g.id);saveData(D);renderApp();toast("Goal deleted. Saved money returned to Pocket Savings.","ok");});
 // notifications
 $("#notifList").innerHTML=D.notifications.length?D.notifications.map(n=>`<div class="notif"><span>${n.read?"":"🔵 "}${esc(n.text)}</span><small style="display:block">${prettyDate(n.date)}</small></div>`).join("")
  :"<p>No notifications.</p>";
 // activity
 renderActivity();
 $$("[data-tx]").forEach(el=>el.onclick=()=>txDetail(el.dataset.tx));
 // settings toggles
 $$("[data-setting]").forEach(b=>{const k=b.dataset.setting;b.classList.toggle("on",!!D.settings[k]);});
}
function goalMove(id,dir){const g=D.goals.find(x=>x.id===id);
 modal(`<h3>${dir>0?"Add money to":"Withdraw from"} ${g.icon} ${esc(g.name)}</h3>
 <p style="color:var(--muted)">${dir>0?"From "+ACCOUNTS.find(a=>a.id===selAccount).name+" ("+fmt(D.balances[selAccount])+" available)":"Back to Pocket Savings"} · Goal balance ${fmt(g.saved)}</p>
 <form id="goalMoveForm"><label>Amount (৳)<input id="gmAmount" type="number" min="10" step="10" required></label>
 <button class="btn" style="width:100%;margin-top:14px">${dir>0?"Add money":"Withdraw"}</button></form>`);
 $("#goalMoveForm").onsubmit=e=>{e.preventDefault();const amt=Number($("#gmAmount").value);
  if(!(amt>=10))return toast("Enter at least ৳10.","err");
  if(dir>0){if(D.balances[selAccount]<amt)return toast("Not enough balance in the selected account.","err");
   D.balances[selAccount]-=amt;g.saved+=amt;addTx(D,"Goal deposit — "+g.name,"Savings",-amt,selAccount);
   if(g.saved>=g.target)notify(D,"🎉 Goal reached: "+g.name+"! Well done.");}
  else{if(g.saved<amt)return toast("That is more than the goal balance.","err");
   g.saved-=amt;D.balances.savings+=amt;addTx(D,"Goal withdrawal — "+g.name,"Savings",amt,"savings");}
  saveData(D);closeModal();renderApp();toast(dir>0?fmt(amt)+" added to "+g.name+".":fmt(amt)+" withdrawn to Pocket Savings.","ok");};}
function renderActivity(){
 const q=($("#txSearch")?.value||"").toLowerCase(),cat=$("#txCat")?.value||"All",dir=$("#txDir")?.value||"All",sort=$("#txSort")?.value||"new";
 let rows=D.tx.filter(t=>(cat==="All"||t.cat===cat)&&(dir==="All"||(dir==="in"?t.amount>0:t.amount<0))&&
  (t.title.toLowerCase().includes(q)||t.cat.toLowerCase().includes(q)||t.ref.toLowerCase().includes(q)));
 rows.sort((a,b)=>sort==="new"?b.date.localeCompare(a.date):sort==="old"?a.date.localeCompare(b.date):
  sort==="high"?Math.abs(b.amount)-Math.abs(a.amount):Math.abs(a.amount)-Math.abs(b.amount));
 $("#activityList").innerHTML=rows.length?rows.map(txRow).join(""):"<p>No transactions match. Try a different search.</p>";
 $("#activityCount").textContent=rows.length+" transactions";
 $$("#activityList [data-tx]").forEach(el=>el.onclick=()=>txDetail(el.dataset.tx));
}
function txDetail(id){const t=D.tx.find(x=>x.id===id);if(!t)return;
 modal(`<div style="text-align:center"><div class="tx-ic" style="margin:0 auto 10px;width:64px;height:64px;font-size:1.8rem">${CAT_ICON[t.cat]||"•"}</div>
 <h3>${esc(t.title)}</h3><p style="font-size:1.7rem;font-weight:900" class="${t.amount>=0?"pos":""}">${t.amount>=0?"+":"−"}৳${Math.abs(t.amount).toLocaleString("en-IN")}</p></div>
 <table><tbody>
 <tr><td>Status</td><td><b>${esc(t.status)}</b></td></tr>
 <tr><td>Date</td><td>${prettyDate(t.date)}</td></tr>
 <tr><td>Category</td><td>${esc(t.cat)}</td></tr>
 <tr><td>Account</td><td>${ACCOUNTS.find(a=>a.id===t.account).name}</td></tr>
 <tr><td>Reference</td><td>${esc(t.ref)}</td></tr></tbody></table>
 <div style="display:flex;gap:10px;margin-top:16px"><button class="btn" id="txRepeat" style="flex:1">Repeat</button>
 <button class="btn ghost" onclick="closeModal()" style="flex:1">Close</button></div>`);
 $("#txRepeat").onclick=()=>{closeModal();switchTab("send");
  $("#sendName").value=t.title.replace(/^(Transfer to|Request paid to)\s+/,"");
  $("#sendAmount").value=Math.abs(t.amount);updateSendSummary();
  toast("Details filled in — check the number, then send.");};}
function successModal(title,amount,to,reference){
 modal(`<div class="success-ic">✓</div><h3 style="text-align:center">${esc(title)}</h3>
 <p style="text-align:center;font-size:1.8rem;font-weight:900;margin:6px 0">${fmt(amount)}</p>
 <p style="text-align:center;color:var(--muted)">to <b>${esc(to)}</b><br>Reference ${esc(reference)} · ${prettyDate(todayStr())}</p>
 <button class="btn" style="width:100%" onclick="closeModal()">Done</button>`);}
function switchTab(name){$$(".app-side button[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
 $$(".tab-panel").forEach(p=>p.classList.toggle("active",p.id==="tab-"+name));
 window.scrollTo({top:0,behavior:"smooth"});}
function sendFee(amount,bank){return bank==="PocketBank"?0:15;}
function updateSendSummary(){const amt=Number($("#sendAmount")?.value)||0,bank=$("#sendBank")?.value||"PocketBank";
 const fee=sendFee(amt,bank);
 if($("#sendSummary"))$("#sendSummary").innerHTML=amt>0?
  `Fee <b>${fee===0?"Free 🎉":fmt(fee)}</b> · Total leaving your account <b>${fmt(amt+fee)}</b> · Arrives <b>instantly</b>`:
  "PocketBank-to-PocketBank transfers are always free and instant.";}
function payBill(bill){if(!bill)return;
 if(D.balances[selAccount]<bill.amount)return toast("Not enough balance in "+ACCOUNTS.find(a=>a.id===selAccount).name+" to pay "+fmt(bill.amount)+".","err");
 modal(`<h3>Pay ${esc(bill.biller)}?</h3><p style="color:var(--muted)">${esc(bill.cat)} · Account ${esc(bill.account)}<br>From ${ACCOUNTS.find(a=>a.id===selAccount).name}</p>
 <p style="font-size:1.7rem;font-weight:900">${fmt(bill.amount)}</p>
 <div style="display:flex;gap:10px"><button class="btn" id="confirmBill" style="flex:1">Pay now</button>
 <button class="btn ghost" onclick="closeModal()" style="flex:1">Cancel</button></div>`);
 $("#confirmBill").onclick=()=>{D.balances[selAccount]-=bill.amount;
  const t=addTx(D,bill.cat+" bill — "+bill.biller,"Bills",-bill.amount,selAccount);
  D.dueBills=D.dueBills.filter(x=>x.id!==bill.id);notify(D,bill.biller+" bill paid: "+fmt(bill.amount)+".");
  saveData(D);closeModal();renderApp();successModal("Bill paid",bill.amount,bill.biller,t.ref);};}
function initDashboard(){
 if(!requireLogin())return;D=getData();const u=currentUser();
 renderApp();
 $$(".app-side button[data-tab]").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
 $$("[data-goto-tab]").forEach(b=>b.onclick=()=>switchTab(b.dataset.gotoTab));
 const tab=new URLSearchParams(location.search).get("tab");if(tab&&$("#tab-"+tab))switchTab(tab);
 $("#hideBalanceBtn").onclick=()=>{D.settings.hideBalance=!D.settings.hideBalance;saveData(D);renderApp();
  toast(D.settings.hideBalance?"Balances hidden. Tap the eye to show them again.":"Balances visible.");};
 $("#markReadBtn").onclick=()=>{D.notifications.forEach(n=>n.read=true);saveData(D);renderApp();toast("All notifications marked as read.","ok");};
 // send
 ["sendAmount","sendBank"].forEach(id=>$("#"+id).addEventListener("input",updateSendSummary));updateSendSummary();
 $$("[data-quick-amt]").forEach(b=>b.onclick=()=>{$("#sendAmount").value=b.dataset.quickAmt;updateSendSummary();});
 $("#sendForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#sendName").value.trim(),phone=$("#sendPhone").value.trim(),bank=$("#sendBank").value,
   amt=Number($("#sendAmount").value),note=$("#sendNote").value.trim(),fee=sendFee(amt,bank);
  if(name.length<2)return toast("Enter the receiver's name.","err");
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number, like 01712345678.","err");
  if(!(amt>=10))return toast("Minimum transfer is ৳10.","err");
  if(amt>200000)return toast("Daily PocketBank transfer limit is ৳2,00,000.","err");
  if(D.balances[selAccount]<amt+fee)return toast("Not enough balance in "+ACCOUNTS.find(a=>a.id===selAccount).name+" ("+fmt(D.balances[selAccount])+" available).","err");
  modal(`<h3>Send ${fmt(amt)} to ${esc(name)}?</h3>
   <table><tbody><tr><td>Number</td><td>${esc(phone)} · ${esc(bank)}</td></tr>
   <tr><td>Fee</td><td>${fee===0?"Free":fmt(fee)}</td></tr>
   <tr><td>Total</td><td><b>${fmt(amt+fee)}</b> from ${ACCOUNTS.find(a=>a.id===selAccount).name}</td></tr>
   ${note?`<tr><td>Note</td><td>${esc(note)}</td></tr>`:""}</tbody></table>
   <div style="display:flex;gap:10px;margin-top:16px"><button class="btn" id="confirmSend" style="flex:1">Confirm send</button>
   <button class="btn ghost" onclick="closeModal()" style="flex:1">Cancel</button></div>`);
  $("#confirmSend").onclick=()=>{D.balances[selAccount]-=(amt+fee);
   const t=addTx(D,"Transfer to "+name,"Transfer",-amt,selAccount);
   if(fee>0)addTx(D,"Transfer fee","Fees",-fee,selAccount);
   if($("#sendSave").checked&&!D.contacts.some(c=>c.phone===phone))
    D.contacts.push({id:"c"+Date.now(),name,phone,bank,fav:false});
   notify(D,"You sent "+fmt(amt)+" to "+name+".");saveData(D);closeModal();
   e.target.reset();updateSendSummary();renderApp();successModal("Money sent",amt,name,t.ref);};});
 // request money
 $("#requestForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#reqName").value.trim(),phone=$("#reqPhone").value.trim(),amt=Number($("#reqAmount").value),note=$("#reqNote").value.trim();
  if(name.length<2)return toast("Who are you requesting from?","err");
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number.","err");
  if(!(amt>=10))return toast("Minimum request is ৳10.","err");
  D.requests.unshift({id:"r"+Date.now(),from:name+" (requested by you)",amount:amt,note:note||"Money request",date:todayStr(),status:"Sent"});
  saveData(D);e.target.reset();renderApp();
  toast("Request for "+fmt(amt)+" sent to "+name+" ("+phone+"). They can pay in one tap.","ok");});
 // own-account transfer
 $("#ownForm").addEventListener("submit",e=>{e.preventDefault();
  const from=$("#ownFrom").value,to=$("#ownTo").value,amt=Number($("#ownAmount").value);
  if(from===to)return toast("Choose two different accounts.","err");
  if(!(amt>=10))return toast("Minimum transfer is ৳10.","err");
  if(D.balances[from]<amt)return toast("Not enough balance in "+ACCOUNTS.find(a=>a.id===from).name+".","err");
  D.balances[from]-=amt;D.balances[to]+=amt;
  addTx(D,"Transfer to "+ACCOUNTS.find(a=>a.id===to).name,"Transfer",-amt,from);
  addTx(D,"Received from "+ACCOUNTS.find(a=>a.id===from).name,"Received",amt,to);
  saveData(D);e.target.reset();renderApp();
  toast(fmt(amt)+" moved to "+ACCOUNTS.find(a=>a.id===to).name+".","ok");});
 // recharge
 $$("[data-recharge-amt]").forEach(b=>b.onclick=()=>{$("#rcAmount").value=b.dataset.rechargeAmt;});
 $("#rechargeForm").addEventListener("submit",e=>{e.preventDefault();
  const phone=$("#rcPhone").value.trim(),op=$("#rcOperator").value,amt=Number($("#rcAmount").value),type=$("#rcType").value;
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number.","err");
  if(!(amt>=20))return toast("Minimum recharge is ৳20.","err");
  if(amt>5000)return toast("Daily recharge limit is ৳5,000.","err");
  if(D.balances[selAccount]<amt)return toast("Not enough balance in the selected account.","err");
  D.balances[selAccount]-=amt;
  const t=addTx(D,"Mobile recharge — "+op+" ("+type+")","Recharge",-amt,selAccount);
  notify(D,fmt(amt)+" "+type.toLowerCase()+" recharge sent to "+phone+".");
  saveData(D);e.target.reset();renderApp();successModal("Recharge successful",amt,phone+" · "+op,t.ref);});
 // bill pay (new)
 const catSel=$("#billCat"),billerSel=$("#billBiller");
 const fillBillers=()=>{billerSel.innerHTML=BILLERS[catSel.value].map(b=>`<option>${esc(b)}</option>`).join("");};
 catSel.addEventListener("change",fillBillers);fillBillers();
 $("#billForm").addEventListener("submit",e=>{e.preventDefault();
  const acct=$("#billAccount").value.trim(),amt=Number($("#billAmount").value);
  if(acct.length<4)return toast("Enter the bill account / meter number.","err");
  if(!(amt>=10))return toast("Enter the bill amount (minimum ৳10).","err");
  if(D.balances[selAccount]<amt)return toast("Not enough balance in the selected account.","err");
  const bill={id:"b"+Date.now(),cat:catSel.value,biller:billerSel.value,account:acct,amount:amt,due:todayStr()};
  D.dueBills.unshift(bill);saveData(D);e.target.reset();fillBillers();renderApp();payBill(bill);});
 // add contact
 $("#contactForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#ncName").value.trim(),phone=$("#ncPhone").value.trim(),bank=$("#ncBank").value;
  if(name.length<2)return toast("Enter their name.","err");
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number.","err");
  if(D.contacts.some(c=>c.phone===phone))return toast("That number is already saved.","err");
  D.contacts.push({id:"c"+Date.now(),name,phone,bank,fav:false});
  saveData(D);e.target.reset();renderApp();toast(name+" saved to your people.","ok");});
 // goals
 $("#goalForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#goalName").value.trim(),target=Number($("#goalTarget").value),icon=$("#goalIcon").value;
  if(name.length<2)return toast("Give your goal a name.","err");
  if(!(target>=100))return toast("Goal target must be at least ৳100.","err");
  D.goals.push({id:"g"+Date.now(),name,target,saved:0,icon});
  saveData(D);e.target.reset();renderApp();toast("Goal created: "+name+" ("+fmt(target)+"). Add money whenever you like.","ok");});
 // activity tools
 ["txSearch","txCat","txDir","txSort"].forEach(id=>$("#"+id).addEventListener("input",renderActivity));
 $("#csvBtn").onclick=()=>{const rows=[["Date","Title","Category","Account","Amount (BDT)","Reference","Status"],
  ...D.tx.map(t=>[t.date,t.title,t.cat,ACCOUNTS.find(a=>a.id===t.account).name,t.amount,t.ref,t.status])];
  const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  a.download="pocketbank-statement.csv";a.click();URL.revokeObjectURL(a.href);
  toast("Statement downloaded as CSV.","ok");};
 $("#printBtn").onclick=()=>window.print();
 // settings
 $$("[data-setting]").forEach(b=>b.onclick=()=>{const k=b.dataset.setting;D.settings[k]=!D.settings[k];
  saveData(D);renderApp();toast("Setting updated.");});
 $("#profileForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#pfName").value.trim(),phone=$("#pfPhone").value.trim();
  if(name.length<3)return toast("Enter your full name.","err");
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number.","err");
  const list=users(),me=list.find(x=>x.email===u.email);me.name=name;me.phone=phone;
  store.set("pb_users",list);renderChrome();renderApp();toast("Profile updated.","ok");});
 $("#pfName").value=u.name;$("#pfPhone").value=u.phone;$("#pfEmail").value=u.email;
 $("#passwordForm").addEventListener("submit",e=>{e.preventDefault();
  const old=$("#pwOld").value,pw=$("#pwNew").value,pw2=$("#pwNew2").value;
  const list=users(),me=list.find(x=>x.email===u.email);
  if(me.pwHash!==hashPw(old,me.salt))return toast("Current password is incorrect.","err");
  if(pw.length<8)return toast("New password must be at least 8 characters.","err");
  if(pw!==pw2)return toast("New passwords do not match.","err");
  me.salt=Math.random().toString(36).slice(2,12);me.pwHash=hashPw(pw,me.salt);
  store.set("pb_users",list);e.target.reset();toast("Password changed successfully.","ok");});
 $("#logoutBtn").onclick=()=>{store.set("pb_session",null);toast("Logged out. Stay safe, "+u.name.split(" ")[0]+".","ok");
  setTimeout(()=>location.href="index.html",700);};
 $("#resetBtn").onclick=()=>modal(`<h3>Reset account data?</h3>
  <p style="color:var(--muted)">Balances, transactions, cards and goals on this device go back to a fresh account. Your login stays the same.</p>
  <div style="display:flex;gap:10px"><button class="btn danger" id="confirmReset" style="flex:1">Yes, reset</button>
  <button class="btn ghost" onclick="closeModal()" style="flex:1">Cancel</button></div>`);
 document.addEventListener("click",e=>{if(e.target.id==="confirmReset"){D=seedData();saveData(D);closeModal();renderApp();toast("Account data reset.","ok");}});
}

document.addEventListener("DOMContentLoaded",()=>{
 applyTheme();renderChrome();
 const page=location.pathname.split("/").pop()||"index.html";
 if(page==="index.html"||page==="")initHome();
 if(page==="signup.html")initSignup();
 if(page==="login.html")initLogin();
 if(page==="forgot.html")initForgot();
 if(page==="products.html")initProducts();
 if(page==="cards.html")initCardsPage();
 if(page==="fees.html")initFees();
 if(page==="faq.html"||page==="index.html"||page==="")initFaq();
 if(page==="contact.html")initContact();
 if(page==="dashboard.html")initDashboard();
});
