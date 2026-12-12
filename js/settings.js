(function(){
  "use strict";
  const trees=TreeStorage.getTrees();
  const select=document.getElementById("reminderTree");
  select.innerHTML=trees.length?trees.map(t=>`<option value="${TreeApp.escape(t.id)}">${TreeApp.escape(t.name)}</option>`).join(""):'<option value="">No trees registered</option>';
  document.getElementById("reminderDate").min=new Date().toISOString().slice(0,10);
  const form=document.getElementById("reminderForm");
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const type=document.getElementById("reminderType").value;
    const date=document.getElementById("reminderDate").value;
    if(!select.value||!type||!date)return TreeApp.toast("Complete reminder","Choose a tree, task and due date.","error");
    const reminders=TreeStorage.getReminders();
    reminders.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),treeId:select.value,type,date,completed:false});
    TreeStorage.saveReminders(reminders);TreeApp.toast("Reminder added","Your maintenance task is scheduled.","success");render();
    form.reset();
  });
  function render(){
    const reminders=TreeStorage.getReminders().sort((a,b)=>a.date.localeCompare(b.date));
    document.getElementById("reminderList").innerHTML=reminders.length?reminders.map(r=>{
      const tree=TreeStorage.getTree(r.treeId);
      return `<div class="reminder-row"><i class="fa-solid ${r.completed?"fa-circle-check":"fa-clock"}"></i><div><strong>${TreeApp.escape(r.type)} · ${TreeApp.escape(tree?.name||"Deleted tree")}</strong><span>Due ${TreeApp.formatDate(r.date)}${r.completed?" · Completed":""}</span></div><button class="btn btn-sm btn-secondary" data-complete="${r.id}" ${r.completed?"disabled":""}>Mark done</button><button class="btn btn-sm btn-danger" data-remove="${r.id}"><i class="fa-solid fa-trash"></i></button></div>`;
    }).join(""):'<div class="empty-state"><i class="fa-solid fa-bell-slash"></i><p>No maintenance reminders scheduled.</p></div>';
    document.querySelectorAll("[data-complete]").forEach(button=>button.addEventListener("click",()=>{
      const reminders=TreeStorage.getReminders();const reminder=reminders.find(r=>r.id===button.dataset.complete);
      if(reminder){reminder.completed=true;TreeStorage.saveReminders(reminders);const tree=TreeStorage.getTree(reminder.treeId);if(tree)TreeStorage.addMaintenance(reminder.treeId,{type:reminder.type,date:reminder.date,description:"Scheduled reminder completed"});TreeApp.toast("Reminder complete","The maintenance task was recorded.","success");render();}
    }));
    document.querySelectorAll("[data-remove]").forEach(button=>button.addEventListener("click",()=>{
      TreeStorage.saveReminders(TreeStorage.getReminders().filter(r=>r.id!==button.dataset.remove));render();
    }));
  }
  render();
})();
