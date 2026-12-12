(function () {
  "use strict";
  const trees = TreeStorage.getTrees();
  const counts = status => trees.filter(tree => tree.health === status).length;
  const stats = [
    ["Total Trees", trees.length, "fa-tree", "green"],
    ["Healthy", counts("Healthy"), "fa-circle-check", "lime"],
    ["Moderate", counts("Moderate"), "fa-circle-half-stroke", "gold"],
    ["Needs Attention", counts("Needs Attention"), "fa-triangle-exclamation", "purple"],
    ["Critical", counts("Critical"), "fa-circle-xmark", "red"],
    ["QR Codes", trees.length, "fa-qrcode", "blue"]
  ];
  document.querySelector("[data-dashboard-stats]").innerHTML = stats.map(([label,value,icon,color]) =>
    `<article class="stat-card ${color}"><div class="stat-card-head"><span>${label}</span><span class="stat-icon"><i class="fa-solid ${icon}"></i></span></div><strong data-counter="${value}">0</strong><span>Live from saved records</span></article>`
  ).join("");
  TreeApp.initCounters();

  const alertContainer = document.querySelector("[data-alerts]");
  const alerts = trees.filter(tree => ["Needs Attention","Critical"].includes(tree.health));
  alertContainer.innerHTML = alerts.length ? alerts.slice(0,5).map(tree =>
    `<div class="alert-item ${tree.health === "Critical" ? "critical" : ""}"><i class="fa-solid fa-triangle-exclamation"></i><div><strong>${TreeApp.escape(tree.name)}</strong><span>${TreeApp.escape(tree.health)} · ${TreeApp.escape(tree.location)}</span></div></div>`
  ).join("") : '<div class="empty-state"><i class="fa-solid fa-shield-heart"></i><p>No trees currently need attention.</p></div>';

  const recent = [...trees].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
  document.querySelector("[data-recent-trees]").innerHTML = recent.length ? `<table><thead><tr><th>Tree</th><th>Status</th><th>Location</th><th>Registered</th></tr></thead><tbody>${recent.map(tree =>
    `<tr><td><a class="table-tree" href="tree-details.html?id=${encodeURIComponent(tree.id)}"><img src="${tree.image || "https://images.unsplash.com/photo-1519336056116-7dbb78cf99c1?auto=format&fit=crop&w=160&q=70"}" alt=""><div><strong>${TreeApp.escape(tree.name)}</strong><br><small>${TreeApp.escape(tree.id)}</small></div></a></td><td><span class="status-badge ${TreeApp.statusClass(tree.health)}">${TreeApp.escape(tree.health)}</span></td><td>${TreeApp.escape(tree.location)}</td><td>${TreeApp.formatDate(tree.createdAt.slice(0,10))}</td></tr>`
  ).join("")}</tbody></table>` : '<div class="empty-state"><i class="fa-solid fa-tree"></i><p>No trees registered yet.</p><a class="btn btn-primary" href="add-tree.html">Register First Tree</a></div>';

  const activity = TreeStorage.getActivity().slice(0,6);
  document.querySelector("[data-recent-activity]").innerHTML = activity.length ? activity.map(item =>
    `<div class="activity-item"><div class="activity-icon"><i class="fa-solid ${item.type==="health"?"fa-heart-pulse":item.type==="delete"?"fa-trash":"fa-tree"}"></i></div><div><p>${TreeApp.escape(item.text)}</p><small>${new Date(item.createdAt).toLocaleString()}</small></div></div>`
  ).join("") : '<div class="empty-state"><i class="fa-solid fa-clock-rotate-left"></i><p>Activity will appear here.</p></div>';

  const notificationList = document.querySelector("[data-notification-list]");
  notificationList.innerHTML = alerts.length ? alerts.slice(0,4).map(tree =>
    `<div class="notification-item"><i class="fa-solid fa-triangle-exclamation"></i><div><p>${TreeApp.escape(tree.name)} is ${TreeApp.escape(tree.health.toLowerCase())}</p><small>${TreeApp.escape(tree.location)}</small></div></div>`
  ).join("") : '<div class="notification-item"><i class="fa-solid fa-circle-check"></i><div><p>No urgent alerts</p><small>All records are up to date</small></div></div>';

  const chartText = getComputedStyle(document.documentElement).getPropertyValue("--muted");
  const chartGrid = getComputedStyle(document.documentElement).getPropertyValue("--border");
  const healthLabels = ["Healthy","Moderate","Needs Attention","Critical"];
  const healthValues = healthLabels.map(counts);
  new Chart(document.getElementById("healthChart"), { type:"doughnut", data:{labels:healthLabels,datasets:[{data:healthValues,backgroundColor:["#12b76a","#e9b949","#ee8a34","#e04b60"],borderWidth:0}]}, options:{responsive:true,maintainAspectRatio:false,cutout:"68%",plugins:{legend:{position:"bottom",labels:{color:chartText,padding:18}}}}});

  const monthMap = {};
  trees.forEach(tree => { const key=tree.createdAt.slice(0,7); monthMap[key]=(monthMap[key]||0)+1; });
  const months=[]; for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push(d.toISOString().slice(0,7));}
  new Chart(document.getElementById("plantingChart"), { type:"line", data:{labels:months.map(m=>new Date(`${m}-01`).toLocaleDateString(undefined,{month:"short"})),datasets:[{label:"Trees planted",data:months.map(m=>monthMap[m]||0),borderColor:"#12b76a",backgroundColor:"rgba(18,183,106,.12)",fill:true,tension:.35,borderWidth:3,pointRadius:4}]}, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0,color:chartText},grid:{color:chartGrid}},x:{ticks:{color:chartText},grid:{display:false}}}}});
  const speciesMap={};trees.forEach(t=>speciesMap[t.species]=(speciesMap[t.species]||0)+1);
  new Chart(document.getElementById("speciesChart"), { type:"bar", data:{labels:Object.keys(speciesMap),datasets:[{label:"Trees",data:Object.values(speciesMap),backgroundColor:"#0b9e62",borderRadius:8}]}, options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0,color:chartText},grid:{color:chartGrid}},x:{ticks:{color:chartText},grid:{display:false}}}}});
})();
