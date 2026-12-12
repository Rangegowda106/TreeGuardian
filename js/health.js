(function(){
  "use strict";
  const trees=TreeStorage.getTrees();
  const select=document.getElementById("healthTree");
  const requested=TreeApp.getQuery("id");
  select.innerHTML=trees.length?trees.map(t=>`<option value="${TreeApp.escape(t.id)}">${TreeApp.escape(t.name)} · ${TreeApp.escape(t.id)}</option>`).join(""):'<option value="">No trees registered</option>';
  if(requested && trees.some(t=>t.id===requested)) select.value=requested;
  document.getElementById("checkDate").value=new Date().toISOString().slice(0,10);
  const form=document.getElementById("healthForm");
  form.addEventListener("submit",event=>{
    event.preventDefault();
    let valid=true;
    form.querySelectorAll("[required]").forEach(input=>{const invalid=!input.value.trim();input.classList.toggle("invalid",invalid);const error=input.parentElement.querySelector(".field-error");if(error)error.textContent=invalid?"This field is required.":"";if(invalid)valid=false;});
    if(!valid||!select.value)return TreeApp.toast("Check the report","Complete all required fields.","error");
    const data=Object.fromEntries(new FormData(form).entries());
    TreeStorage.addHealthReport(data.treeId,data);
    TreeApp.toast("Health report saved","The tree profile and history were updated.","success");
    setTimeout(()=>location.reload(),700);
  });
  const labels=["Healthy","Moderate","Needs Attention","Critical"];
  const values=labels.map(label=>trees.filter(t=>t.health===label).length);
  new Chart(document.getElementById("healthOverview"),{type:"doughnut",data:{labels,datasets:[{data:values,backgroundColor:["#12b76a","#e9b949","#ee8a34","#e04b60"],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,cutout:"62%",plugins:{legend:{position:"bottom",labels:{boxWidth:10}}}}});
  const attention=trees.filter(t=>["Needs Attention","Critical"].includes(t.health));
  document.querySelector("[data-health-alerts]").innerHTML=attention.length?attention.map(t=>`<div class="alert-item ${t.health==="Critical"?"critical":""}"><i class="fa-solid fa-triangle-exclamation"></i><div><strong>${TreeApp.escape(t.name)}</strong><span>${TreeApp.escape(t.health)} · ${TreeApp.escape(t.location)}</span></div></div>`).join(""):'<div class="empty-state"><i class="fa-solid fa-shield-heart"></i><p>No urgent alerts.</p></div>';
  const history=trees.flatMap(t=>(t.healthHistory||[]).map(report=>({...report,treeName:t.name,treeId:t.id}))).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  document.getElementById("healthHistory").innerHTML=history.length?`<div class="table-wrap"><table><thead><tr><th>Tree</th><th>Status</th><th>Check Date</th><th>Observations</th></tr></thead><tbody>${history.map(r=>`<tr><td><strong>${TreeApp.escape(r.treeName)}</strong><br><small>${TreeApp.escape(r.treeId)}</small></td><td><span class="status-badge ${TreeApp.statusClass(r.status)}">${TreeApp.escape(r.status)}</span></td><td>${TreeApp.formatDate(r.checkDate)}</td><td>${TreeApp.escape(r.leafCondition)} · ${TreeApp.escape(r.pestObservation)}</td></tr>`).join("")}</tbody></table></div>`:'<div class="empty-state"><i class="fa-solid fa-notes-medical"></i><p>No health reports have been submitted.</p></div>';
})();
