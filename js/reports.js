(function(){
  "use strict";
  const trees=TreeStorage.getTrees();
  const count=status=>trees.filter(t=>t.health===status).length;
  const stats=[["Total Trees",trees.length,"fa-tree","green"],["Healthy",count("Healthy"),"fa-circle-check","lime"],["Moderate",count("Moderate"),"fa-circle-half-stroke","gold"],["Critical",count("Critical"),"fa-circle-xmark","red"]];
  document.querySelector("[data-report-stats]").innerHTML=stats.map(([label,value,icon,color])=>`<article class="stat-card ${color}"><div class="stat-card-head"><span>${label}</span><span class="stat-icon"><i class="fa-solid ${icon}"></i></span></div><strong data-counter="${value}">0</strong><span>Current stored records</span></article>`).join("");
  TreeApp.initCounters();
  document.querySelector("[data-generated-date]").textContent=new Date().toLocaleString();
  document.getElementById("printReport").addEventListener("click",()=>window.print());
  const text=getComputedStyle(document.documentElement).getPropertyValue("--muted");
  const grid=getComputedStyle(document.documentElement).getPropertyValue("--border");
  const labels=["Healthy","Moderate","Needs Attention","Critical"];
  new Chart(document.getElementById("reportHealth"),{type:"pie",data:{labels,datasets:[{data:labels.map(count),backgroundColor:["#12b76a","#e9b949","#ee8a34","#e04b60"],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom",labels:{color:text}}}}});
  const species={};trees.forEach(t=>species[t.species]=(species[t.species]||0)+1);
  new Chart(document.getElementById("reportSpecies"),{type:"bar",data:{labels:Object.keys(species),datasets:[{data:Object.values(species),backgroundColor:"#0b9e62",borderRadius:8}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0,color:text},grid:{color:grid}},x:{ticks:{color:text},grid:{display:false}}}}});
  const months=[];const monthly={};trees.forEach(t=>monthly[t.createdAt.slice(0,7)]=(monthly[t.createdAt.slice(0,7)]||0)+1);for(let i=11;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push(d.toISOString().slice(0,7));}
  new Chart(document.getElementById("reportMonthly"),{type:"line",data:{labels:months.map(m=>new Date(`${m}-01`).toLocaleDateString(undefined,{month:"short",year:"2-digit"})),datasets:[{data:months.map(m=>monthly[m]||0),borderColor:"#12b76a",backgroundColor:"rgba(18,183,106,.13)",fill:true,tension:.35,borderWidth:3}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0,color:text},grid:{color:grid}},x:{ticks:{color:text},grid:{display:false}}}}});
  const locations={};trees.forEach(t=>locations[t.location]=(locations[t.location]||0)+1);
  new Chart(document.getElementById("reportLocations"),{type:"bar",data:{labels:Object.keys(locations),datasets:[{data:Object.values(locations),backgroundColor:"#6aaee8",borderRadius:8}]},options:{indexAxis:"y",responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{precision:0,color:text},grid:{color:grid}},y:{ticks:{color:text},grid:{display:false}}}}});
  const history=trees.flatMap(t=>(t.healthHistory||[]).map(r=>({...r,treeName:t.name,treeId:t.id}))).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  document.getElementById("reportHistory").innerHTML=history.length?`<div class="table-wrap"><table><thead><tr><th>Tree</th><th>Status</th><th>Date</th><th>Observation</th></tr></thead><tbody>${history.slice(0,10).map(r=>`<tr><td>${TreeApp.escape(r.treeName)}</td><td><span class="status-badge ${TreeApp.statusClass(r.status)}">${TreeApp.escape(r.status)}</span></td><td>${TreeApp.formatDate(r.checkDate)}</td><td>${TreeApp.escape(r.notes||r.pestObservation)}</td></tr>`).join("")}</tbody></table></div>`:'<div class="empty-state"><i class="fa-solid fa-chart-column"></i><p>No health history available yet.</p></div>';
})();
