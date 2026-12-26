"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const config = window.PORTAL_CONFIG || {};
  const endpoint = String(config.apiUrl || "").trim();
  const demo = !endpoint && new URLSearchParams(location.search).get("demo") === "1";
  const demoClosed = demo && new URLSearchParams(location.search).get("closed") === "1";
  const EXAMS = { HALF_YEARLY:"Half Yearly Examination", QUARTERLY:"Quarterly / Arrear Examination", ANNUAL:"Annual Examination" };
  const DEFAULT_EXAMS = ["HALF_YEARLY","QUARTERLY"];
  let publication = "CHECKING", academicYear = config.defaultAcademicYear || "2026–2027";
  let requireCode = false, currentResults = [], current = null, searchedReg = "", searchedCode = "", requestVersion = 0, statusSeq = 0, busy = false;
  const theme = () => {
    let value;
    try { value = localStorage.getItem("madrasa-theme"); } catch (_) {}
    if (!["light","dark"].includes(value)) value = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setTheme(value);
  };
  function setTheme(value) {
    document.documentElement.dataset.theme = value;
    $("theme-text").textContent = value === "dark" ? "Light mode" : "Dark mode";
    $("theme").setAttribute("aria-label", value === "dark" ? "Switch to light mode" : "Switch to dark mode");
    $("theme-icon").textContent = value === "dark" ? "☀" : "◐";
  }
  theme();
  $("theme").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next); try { localStorage.setItem("madrasa-theme",next); } catch (_) {}
  });
  if (demo) {
    const b = document.createElement("div"); b.className = "demo-banner";
    b.textContent = "DEMO PREVIEW — sample data only. Not an official result.";
    document.body.prepend(b);
  }
  function setMessage(text) {
    $("lookup-message").textContent = text || "";
    $("lookup-message").hidden = !text;
  }
  function clearResult() {
    currentResults = []; current = null; searchedReg = ""; searchedCode = "";
    $("results").hidden = true; $("marksheet").hidden = false; $("exam-pending").hidden = true;
    $("exam-tabs").replaceChildren();
    ["student-name","student-register","student-branch","student-year","mark-exam","mark-session","theory","internal","total","theory-max","internal-max","total-max","attendance"].forEach(id => $(id).textContent = "");
  }
  function applyPublication(data) {
    const next = data.status === "PUBLISHED" ? "PUBLISHED" : data.status === "CLOSED" ? "CLOSED" : "ERROR";
    if (next !== "PUBLISHED") { requestVersion++; clearResult(); }
    publication = next;
    if (typeof data.academicYear === "string" && data.academicYear.trim()) academicYear = data.academicYear;
    $("academic-year").textContent = academicYear;
    $("footer-year").textContent = "ACADEMIC YEAR " + academicYear;
    $("copyright-year").textContent = (academicYear.match(/\d{4}/) || [String(new Date().getFullYear())])[0];
    requireCode = data.requireAccessCode === true;
    $("code-field").hidden = !requireCode;
    $("access-code").required = requireCode;
    if (!requireCode) $("access-code").value = "";
    $("pub-dot").className = "state-dot " + (next === "PUBLISHED" ? "open" : next === "CLOSED" ? "closed" : "error");
    $("pub-text").textContent = next === "PUBLISHED" ? "Results Published" : next === "CLOSED" ? "Result Not Published Yet" : "Result service unavailable";
    $("pub-note").textContent = next === "PUBLISHED" ? "Enter your registration number to view your available examination results." : next === "CLOSED" ? (data.notice || "Results will be available after the official announcement.") : "Please try again shortly or contact the Madrasa administration.";
    $("lookup-button").disabled = next !== "PUBLISHED" || busy;
    const exams = Array.isArray(data.exams) ? data.exams.filter(e=>EXAMS[e]) : DEFAULT_EXAMS;
    $("exam-items").replaceChildren();
    for (const exam of exams) {
      const div = document.createElement("div"); div.className = "exam-item";
      const title = document.createElement("strong"); title.textContent = EXAMS[exam];
      const status = document.createElement("span"), dot = document.createElement("i");
      dot.className = "state-dot " + (next === "PUBLISHED" ? "open" : next === "CLOSED" ? "closed" : "error");
      status.append(dot, document.createTextNode(next === "PUBLISHED" ? "PUBLISHED" : next === "CLOSED" ? "NOT PUBLISHED" : "UNAVAILABLE"));
      div.append(title,status); $("exam-items").append(div);
    }
  }
  function demoData(action,params) {
    const status = demoClosed ? "CLOSED" : "PUBLISHED";
    if(action === "status" || status === "CLOSED") return {status, academicYear:"2026–2027",exams:DEFAULT_EXAMS,requireAccessCode:false};
    if ((params.register || "").toUpperCase() !== "DTM-DEMO-01") return {status,code:"NOT_FOUND"};
    const base = {name:"Sample Student",register:"DTM-DEMO-01",branch:"Pallavaram",year:"First Year",state:"READY",academicYear:"2026–2027",internal:9,internalMax:10};
    return {status,code:"OK",academicYear:"2026–2027",results:[
      {...base,exam:"HALF_YEARLY",theory:13,theoryMax:15,total:22,totalMax:25},
      {...base,exam:"QUARTERLY",theory:35,theoryMax:40,total:44,totalMax:50}
    ]};
  }
  async function api(action,params={}) {
    if(demo) return demoData(action,params);
    if(!endpoint) return {status:"CLOSED",notice:"Results will be available after the official announcement.",exams:DEFAULT_EXAMS};
    const url = new URL(endpoint);
    if(url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") throw Error("Invalid endpoint");
    if(!/\/exec$/.test(url.pathname) && !["localhost","127.0.0.1"].includes(url.hostname)) throw Error("Invalid endpoint");
    const controller = new AbortController(); const timer = setTimeout(()=>controller.abort(),18000);
    try {
      let response;
      if(action === "status") {
        url.searchParams.set("action","status"); url.searchParams.set("_",String(Date.now()));
        response = await fetch(url,{method:"GET",cache:"no-store",redirect:"follow",credentials:"omit",signal:controller.signal});
      } else {
        response = await fetch(url,{method:"POST",body:new URLSearchParams({action,...params}),redirect:"follow",credentials:"omit",signal:controller.signal});
      }
      if(!response.ok) throw Error("Unavailable");
      const body = await response.json();
      if(!body || typeof body.status !== "string") throw Error("Bad response");
      return body;
    } finally {clearTimeout(timer);}
  }
  async function refreshStatus() {
    const seq = ++statusSeq;
    try {
      const status = await api("status");
      if (seq !== statusSeq) return;
      applyPublication(status);
    } catch (_) { if(seq===statusSeq) applyPublication({status:"ERROR",exams:DEFAULT_EXAMS}); }
  }
  function shown(value) { return value === null || value === undefined ? "—" : String(value); }
  function selectExam(exam) {
    const entry = currentResults.find(r => r.exam === exam);
    if(!entry) return;
    current = entry;
    for(const tab of $("exam-tabs").children) tab.setAttribute("aria-pressed", String(tab.dataset.exam === exam));
    if(entry.state === "PENDING") {
      $("marksheet").hidden = true; $("download").hidden = true; $("exam-pending").hidden = false;
      setMessage("This examination result is not available yet.");
      return;
    }
    setMessage(""); $("marksheet").hidden = false; $("download").hidden = false; $("exam-pending").hidden = true;
    $("mark-exam").textContent = (EXAMS[entry.exam] || entry.exam).toUpperCase();
    $("mark-session").textContent = "ACADEMIC YEAR " + (entry.academicYear || academicYear);
    $("student-name").textContent = shown(entry.name); $("student-register").textContent = shown(entry.register);
    $("student-branch").textContent = shown(entry.branch); $("student-year").textContent = shown(entry.year);
    $("theory").textContent = shown(entry.theory); $("internal").textContent = shown(entry.internal); $("total").textContent = shown(entry.total);
    $("theory-max").textContent = shown(entry.theoryMax); $("internal-max").textContent = shown(entry.internalMax); $("total-max").textContent = shown(entry.totalMax);
    $("attendance").hidden = entry.state !== "ABSENT";
    $("attendance").textContent = entry.state === "ABSENT" ? "ABSENT (AAA)" : "";
  }
  function renderResults(data,reg,code,previous) {
    currentResults = (data.results || []).filter(r=>EXAMS[r.exam] && ["READY","ABSENT","PENDING"].includes(r.state));
    searchedReg = reg; searchedCode = code;
    if(!currentResults.length){setMessage("Result not available yet. Please check again later.");return;}
    $("results").hidden = false; $("exam-selection").hidden = currentResults.length < 2;
    $("exam-tabs").replaceChildren();
    for(const entry of currentResults){
      const button = document.createElement("button"); button.type="button"; button.dataset.exam=entry.exam; button.textContent=EXAMS[entry.exam]; button.setAttribute("aria-pressed","false");
      button.addEventListener("click",()=>selectExam(entry.exam)); $("exam-tabs").append(button);
    }
    const initial=currentResults.find(r=>r.exam===previous) || currentResults.find(r=>r.state!=="PENDING") || currentResults[0];
    selectExam(initial.exam);
    $("results").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  }
  async function handleLookup(reg,code,previous) {
    const token = ++requestVersion;
    busy = true; $("lookup-button").disabled=true; $("lookup-button").firstChild.textContent="CHECKING… "; setMessage(""); clearResult();
    try {
      const data = await api("lookup",{register:reg,accessCode:code});
      if(token!==requestVersion) return;
      if(data.status !== "PUBLISHED"){applyPublication(data);setMessage(data.status==="CLOSED"?"Result Not Published Yet.":"Result service unavailable.");return;}
      if(data.code === "OK") renderResults(data,reg,code,previous);
      else if(data.code === "NOT_FOUND" || data.code === "INVALID_ACCESS") setMessage("Result not found. Please check your Registration Number and access code, if required.");
      else if(data.code === "PENDING") setMessage("Your result is not available yet. Please check again later.");
      else setMessage("Unable to display this result. Please contact the Madrasa administration.");
    } catch(_){if(token===requestVersion) {clearResult();setMessage("Unable to connect. Please try again.");}}
    finally {busy=false;$("lookup-button").firstChild.textContent="SHOW RESULTS ";$("lookup-button").disabled=publication!=="PUBLISHED";}
  }
  $("lookup-form").addEventListener("submit",async event=>{
    event.preventDefault(); setMessage("");
    if(publication!=="PUBLISHED"){setMessage("Result Not Published Yet.");return;}
    const reg=$("register").value.trim().toUpperCase(); const code=$("access-code").value.trim();
    if(!/^[A-Z0-9./_-]{1,40}$/.test(reg)){setMessage("Please enter a valid Registration Number.");return;}
    await handleLookup(reg,code,null);
  });
  $("refresh").addEventListener("click",()=>{setMessage("");refreshStatus();});
  $("new-search").addEventListener("click",()=>{requestVersion++;clearResult();setMessage("");$("register").value="";$("access-code").value="";$("register").focus();});
  $("download").addEventListener("click",async()=>{
    if(!current || current.state==="PENDING" || publication!=="PUBLISHED") return;
    const selected=current.exam, reg=searchedReg, code=searchedCode, token=++requestVersion;
    $("download").disabled=true; $("download").lastChild.textContent=" PREPARING PDF…";
    try{
      const fresh=await api("lookup",{register:reg,accessCode:code});
      if(token!==requestVersion)return;
      if(fresh.status!=="PUBLISHED"){applyPublication(fresh);setMessage("Result Not Published Yet.");return;}
      const entry=(fresh.results||[]).find(r=>r.exam===selected && ["READY","ABSENT"].includes(r.state));
      if(!entry){setMessage("This result is no longer available.");return;}
      currentResults=fresh.results; selectExam(selected);
      await window.downloadMarksheet(entry, EXAMS[entry.exam], demo);
    } catch(_){setMessage("PDF could not be downloaded. Please try again.");}
    finally{$("download").disabled=false;$("download").lastChild.textContent=" DOWNLOAD MARK SHEET PDF";}
  });
  refreshStatus();
  setInterval(refreshStatus, Math.max(15000,Number(config.refreshMs)||30000));
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshStatus();});
})();
