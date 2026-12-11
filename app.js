const $=s=>document.querySelector(s);
const sample=[{number:1,name:"الفاتحة",meaning:"گشاینده",verses:[
{n:1,a:"بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",t:"به نام خداوند بخشنده مهربان."},
{n:2,a:"الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",t:"ستایش مخصوص خداوندی است که پروردگار جهانیان است."},
{n:3,a:"الرَّحْمَٰنِ الرَّحِيمِ",t:"بخشنده و مهربان است."},
{n:4,a:"مَالِكِ يَوْمِ الدِّينِ",t:"مالک روز جزاست."},
{n:5,a:"إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",t:"تنها تو را می‌پرستیم و تنها از تو یاری می‌جوییم."},
{n:6,a:"اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",t:"ما را به راه راست هدایت فرما."},
{n:7,a:"صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",t:"راه کسانی که به آنان نعمت دادی؛ نه کسانی که مورد خشم قرار گرفتند و نه گمراهان."}
]}];
let corpus=sample,activeSurah=null,activeVerse=null,mode="mushaf";
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem("noor_"+k))??d}catch{return d}};
const put=(k,v)=>localStorage.setItem("noor_"+k,JSON.stringify(v));
const bookmarks=get("bookmarks",[]),notes=get("notes",{}),read=get("read",[]);
function showView(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.querySelectorAll(".nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===id));if(id==="savedView")renderSaved();if(id==="quranView")renderSurahs();}
window.showView=showView;
document.querySelectorAll(".nav button").forEach(b=>b.onclick=()=>showView(b.dataset.view));
$("#todayDate").textContent=new Intl.DateTimeFormat("fa-IR",{dateStyle:"long"}).format(new Date());
function key(s,v){return `${s}:${v}`}
function renderSurahs(){let q=$("#surahFilter").value.trim();$("#surahList").innerHTML=corpus.filter(s=>s.name.includes(q)||String(s.number).includes(q)).map(s=>`<button class="surah" data-s="${s.number}"><span><b>${s.name}</b><br><small>${s.meaning||"سوره"} · ${s.verses.length} آیه</small></span><span class="pill">${s.number}</span></button>`).join("")||'<div class="empty">سوره‌ای پیدا نشد.</div>';document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>openSurah(+b.dataset.s));}
function openSurah(n){activeSurah=corpus.find(s=>s.number===n);$("#surahList").hidden=true;$("#reader").hidden=false;$("#surahTitle").textContent=activeSurah.name;renderVerses();}
function renderVerses(){const s=activeSurah;$("#verses").innerHTML=s.verses.map(v=>{let k=key(s.number,v.n);return `<article class="verse"><div class="tiny">﴿ ${v.n} ﴾</div><div class="arabic">${v.a}</div><div class="trans">${v.t||""}</div><div class="verse-actions"><button class="mini" data-note="${v.n}">یادداشت</button><button class="mini" data-book="${v.n}">${bookmarks.includes(k)?"★ نشان‌شده":"☆ نشان‌گذاری"}</button><button class="mini" data-read="${v.n}">خواندم ✓</button><button class="mini" data-audio="${v.n}">▶ صوت</button></div></article>`}).join("");document.querySelectorAll("[data-note]").forEach(b=>b.onclick=()=>openNote(s.number,+b.dataset.note));document.querySelectorAll("[data-book]").forEach(b=>b.onclick=()=>toggleBookmark(s.number,+b.dataset.book));document.querySelectorAll("[data-read]").forEach(b=>b.onclick=()=>markRead(s.number,+b.dataset.read));document.querySelectorAll("[data-audio]").forEach(b=>b.onclick=()=>alert("برای پخش صوت، فایل صوتی معتبر این آیه باید به بسته آفلاین افزوده شود."));}
$("#backSurahs").onclick=()=>{$("#reader").hidden=true;$("#surahList").hidden=false;};
$("#surahFilter").oninput=renderSurahs;
function toggleBookmark(s,v){let k=key(s,v),i=bookmarks.indexOf(k);if(i<0)bookmarks.push(k);else bookmarks.splice(i,1);put("bookmarks",bookmarks);renderVerses();}
function markRead(s,v){let k=key(s,v);if(!read.includes(k))read.push(k);put("read",read);updateProgress();renderVerses();}
function updateProgress(){$("#readCount").textContent=read.length.toLocaleString("fa-IR");$("#progressBar").style.width=Math.min(100,read.length/6236*100)+"%";}
function openNote(s,v){activeVerse={s,v};let k=key(s,v);$("#modalTitle").textContent=`یادداشت · سوره ${corpus.find(x=>x.number===s)?.name}، آیه ${v}`;$("#noteText").value=notes[k]||"";$("#noteModal").classList.add("open");$("#toggleBookmark").textContent=bookmarks.includes(k)?"★ حذف نشان":"♡ نشان‌گذاری";}
$("#closeModal").onclick=()=>$("#noteModal").classList.remove("open");
$("#saveNote").onclick=()=>{let k=key(activeVerse.s,activeVerse.v);notes[k]=$("#noteText").value;put("notes",notes);$("#noteModal").classList.remove("open");};
$("#toggleBookmark").onclick=()=>{toggleBookmark(activeVerse.s,activeVerse.v);openNote(activeVerse.s,activeVerse.v);};
function renderSaved(){let items=[...bookmarks.map(k=>({k,type:"نشان"})),...Object.keys(notes).filter(k=>notes[k]).map(k=>({k,type:"یادداشت"}))];$("#savedList").innerHTML=items.length?items.map(x=>`<div class="listrow"><span>${x.type} · ${x.k.replace(":"," / ")}</span><button class="mini" data-goto="${x.k}">رفتن به آیه</button></div>`).join(""):'<div class="empty">هنوز آیه‌ای نشان‌گذاری یا یادداشت نشده است.</div>';document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{let [s,v]=b.dataset.goto.split(":").map(Number);showView("quranView");openSurah(s);setTimeout(()=>document.querySelectorAll(".verse")[v-1]?.scrollIntoView({behavior:"smooth"}),50);});}
$("#readingMode").onclick=()=>{mode=mode==="mushaf"?"verse":"mushaf";$("#readingMode").textContent=mode==="mushaf"?"حالت آیه‌محور":"حالت مصحف";alert("در این نسخه نمایشی، ساختار آیه‌محور فعال است؛ صفحه‌بندی مصحف عثمان‌طه پس از افزودن داده صفحه‌بندی‌شده فعال می‌شود.");};
$("#searchInput").oninput=()=>{let q=$("#searchInput").value.trim();if(!q){$("#searchResults").innerHTML="";return;}let hits=[];corpus.forEach(s=>s.verses.forEach(v=>{if((v.a+" "+(v.t||"")).includes(q))hits.push({s,v})}));$("#searchResults").innerHTML=hits.length?hits.map(h=>`<div class="verse"><b>${h.s.name} · آیه ${h.v.n}</b><div class="arabic">${h.v.a}</div><p class="muted">${h.v.t||""}</p></div>`).join(""):'<div class="empty">در داده‌های نصب‌شده نتیجه‌ای پیدا نشد.</div>';};
$("#exportBtn").onclick=()=>{let blob=new Blob([JSON.stringify({bookmarks,notes,read},null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="noor-backup.json";a.click();URL.revokeObjectURL(a.href);};
$("#dataImport").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let data=JSON.parse(await f.text());if(!Array.isArray(data.surahs)||!data.surahs.every(s=>s.number&&s.name&&Array.isArray(s.verses)))throw Error("ساختار فایل معتبر نیست");corpus=data.surahs;put("corpus",corpus);renderSurahs();alert("داده با موفقیت در این نشست بارگذاری شد. برای ماندگاری، نسخه بسته‌بندی‌شده داده لازم است.");}catch(err){alert("فایل JSON معتبر نیست: "+err.message)}};
let savedCorpus=get("corpus",null);if(savedCorpus)corpus=savedCorpus;
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false;});$("#installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;}};
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");let dark=document.body.classList.contains("dark");document.documentElement.style.setProperty("--paper",dark?"#101b17":"#fbfdfb");document.documentElement.style.setProperty("--card",dark?"#17251f":"#fff");document.documentElement.style.setProperty("--ink",dark?"#e2eee8":"#18342d");document.documentElement.style.setProperty("--line",dark?"#2a3c34":"#e6eee9");document.documentElement.style.setProperty("--muted",dark?"#9aafa5":"#73847e");};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
updateProgress();renderSurahs();