(function () {
  "use strict";
  const page = document.body.dataset.page;
  const fallbackImage = "https://images.unsplash.com/photo-1519336056116-7dbb78cf99c1?auto=format&fit=crop&w=900&q=80";

  if (page === "add-tree") initAddTree();
  if (page === "my-trees") initMyTrees();
  if (page === "tree-details") initTreeDetails();

  function initAddTree() {
    const form = document.getElementById("treeForm");
    const idInput = document.getElementById("treeId");
    const editId = TreeApp.getQuery("edit");
    let imageData = "";
    const existing = editId ? TreeStorage.getTree(editId) : null;
    idInput.value = existing ? existing.id : TreeStorage.generateTreeId();
    if (existing) populateForm(form, existing, idInput);
    document.querySelector(".page-head h1").textContent = existing ? "Edit Tree Profile" : "Register a New Tree";
    document.querySelector('[type="submit"]').innerHTML = existing ? '<i class="fa-solid fa-floppy-disk"></i> Save Changes' : '<i class="fa-solid fa-seedling"></i> Register Tree';
    document.getElementById("plantingDate").addEventListener("change", event => {
      document.getElementById("agePreview").innerHTML = `<i class="fa-solid fa-clock"></i> Estimated age: <strong>${TreeApp.calculateAge(event.target.value)}</strong>`;
    });
    document.getElementById("treeImage").addEventListener("change", event => {
      const file = event.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) return TreeApp.toast("Invalid image","Choose a PNG or JPG file.","error");
      if (file.size > 2_500_000) return TreeApp.toast("Image too large","Choose an image smaller than 2.5 MB.","error");
      const reader = new FileReader();
      reader.onload = () => { imageData = reader.result; const preview=document.getElementById("imagePreview");preview.src=imageData;preview.style.display="block"; };
      reader.readAsDataURL(file);
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!validateForm(form)) return TreeApp.toast("Check the form","Please correct the highlighted fields.","error");
      const data = Object.fromEntries(new FormData(form).entries());
      data.image = imageData || (existing ? existing.image : "");
      if (existing) {
        TreeStorage.updateTree(existing.id, data);
        TreeApp.toast("Tree updated","The profile has been saved.","success");
      } else {
        TreeStorage.createTree(data);
        TreeApp.toast("Tree registered","Your new tree profile is ready.","success");
      }
      setTimeout(() => location.href = `tree-details.html?id=${encodeURIComponent(data.id)}`, 650);
    });
    form.addEventListener("reset", () => setTimeout(() => { idInput.value=TreeStorage.generateTreeId();document.getElementById("imagePreview").style.display="none";document.getElementById("agePreview").innerHTML='<i class="fa-solid fa-clock"></i> Select a planting date to calculate age.'; },0));
  }

  function populateForm(form, tree, idInput) {
    ["name","species","plantingDate","location","latitude","longitude","description"].forEach(key => {
      if (form.elements[key]) form.elements[key].value = tree[key] ?? "";
    });
    idInput.value = tree.id;
    const health = form.querySelector(`[name="health"][value="${tree.health}"]`);
    if (health) health.checked=true;
    if (tree.image) { document.getElementById("imagePreview").src=tree.image;document.getElementById("imagePreview").style.display="block"; }
    document.getElementById("agePreview").innerHTML = `<i class="fa-solid fa-clock"></i> Estimated age: <strong>${TreeApp.calculateAge(tree.plantingDate)}</strong>`;
  }

  function validateForm(form) {
    let valid=true;
    form.querySelectorAll("[required]").forEach(input => {
      const invalid = !input.value.trim();
      input.classList.toggle("invalid", invalid);
      const error=input.parentElement.querySelector(".field-error");
      if (error) error.textContent=invalid ? "This field is required." : "";
      if (invalid) valid=false;
    });
    ["latitude","longitude"].forEach(name => {
      const input=form.elements[name], value=Number(input.value);
      if (input.value && !Number.isFinite(value)) { input.classList.add("invalid");valid=false; }
      if (name==="latitude" && input.value && (value < -90 || value > 90)) { input.classList.add("invalid");valid=false; }
      if (name==="longitude" && input.value && (value < -180 || value > 180)) { input.classList.add("invalid");valid=false; }
    });
    return valid;
  }

  function initMyTrees() {
    const collection=document.getElementById("treeCollection");
    let view=localStorage.getItem("treeGuardian.view") || "grid";
    const filters={search:"",species:"",location:"",health:"",date:""};
    const trees=TreeStorage.getTrees();
    const species=[...new Set(trees.map(t=>t.species))].sort();
    const locations=[...new Set(trees.map(t=>t.location))].sort();
    document.getElementById("speciesFilter").insertAdjacentHTML("beforeend",species.map(v=>`<option>${TreeApp.escape(v)}</option>`).join(""));
    document.getElementById("locationFilter").insertAdjacentHTML("beforeend",locations.map(v=>`<option>${TreeApp.escape(v)}</option>`).join(""));
    document.getElementById("treeSearch").addEventListener("input",e=>{filters.search=e.target.value.toLower;render();});
    document.getElementById("speciesFilter").addEventListener("change",e=>{filters.species=e.target.value;render();});
    document.getElementById("locationFilter").addEventListener("change",e=>{filters.location=e.target.value;render();});
    document.getElementById("healthFilter").addEventListener("change",e=>{filters.health=e.target.value;render();});
    document.getElementById("dateFilter").addEventListener("change",e=>{filters.date=e.target.value;render();});
    document.getElementById("gridView").addEventListener("click",()=>setView("grid"));
    document.getElementById("listView").addEventListener("click",()=>setView("list"));
    function setView(next){view=next;localStorage.setItem("treeGuardian.view",next);render();}
    function render(){
      const filtered=TreeStorage.getTrees().filter(tree=>{
        const hay=[tree.name,tree.species,tree.id,tree.location].join(" ").toLowerCase();
        return (!filters.search || hay.includes(filters.search)) && (!filters.species || tree.species===filters.species) &&
          (!filters.location || tree.location===filters.location) && (!filters.health || tree.health===filters.health) &&
          (!filters.date || tree.plantingDate.startsWith(filters.date));
      });
      collection.className=view==="grid"?"tree-grid":"tree-list";
      collection.innerHTML=filtered.length?filtered.map(treeCard).join(""):'<div class="empty-state" style="grid-column:1/-1"><i class="fa-solid fa-seedling"></i><h3>No trees found</h3><p>Try changing the filters or register a new tree.</p><a class="btn btn-primary" href="add-tree.html">Register Tree</a></div>';
      collection.querySelectorAll("[data-delete]").forEach(button=>button.addEventListener("click",()=>{
        if(!TreeApp.confirmDelete(button.dataset.delete))return;
        TreeStorage.deleteTree(button.dataset.delete);TreeApp.toast("Tree deleted","The record was removed.","success");render();
      }));
    }
    render();
  }

  function treeCard(tree) {
    return `<article class="tree-card"><div class="tree-card-image"><img src="${tree.image||fallbackImage}" alt="${TreeApp.escape(tree.name)}"><span class="status-badge ${TreeApp.statusClass(tree.health)}">${TreeApp.escape(tree.health)}</span></div><div class="tree-card-body"><div><h3>${TreeApp.escape(tree.name)}</h3><p class="species">${TreeApp.escape(tree.species)}</p><div class="tree-meta"><div><i class="fa-solid fa-barcode"></i>${TreeApp.escape(tree.id)}</div><div><i class="fa-solid fa-calendar"></i>${TreeApp.formatDate(tree.plantingDate)} · ${TreeApp.calculateAge(tree.plantingDate)}</div><div><i class="fa-solid fa-location-dot"></i>${TreeApp.escape(tree.location)}</div></div></div><div class="tree-card-actions"><a class="btn btn-sm btn-secondary" href="tree-details.html?id=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-eye"></i> Details</a><a class="btn btn-sm btn-secondary" href="tree-health.html?id=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-heart-pulse"></i> Health</a><a class="btn btn-sm btn-secondary" href="qr-generator.html?id=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-qrcode"></i> QR</a><a class="btn btn-sm btn-secondary" href="add-tree.html?edit=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-pen"></i> Edit</a><button class="btn btn-sm btn-danger" data-delete="${TreeApp.escape(tree.id)}"><i class="fa-solid fa-trash"></i></button></div></div></article>`;
  }

  function initTreeDetails() {
    const id=TreeApp.getQuery("id");
    const tree=id?TreeStorage.getTree(id):null;
    const container=document.getElementById("treeDetails");
    if(!tree){container.innerHTML='<div class="empty-state panel"><i class="fa-solid fa-tree"></i><h2>Tree not found</h2><p>Select a registered tree from My Trees.</p><a class="btn btn-primary" href="my-trees.html">View Trees</a></div>';return;}
    const score=tree.health==="Healthy"?92:tree.health==="Moderate"?72:tree.health==="Needs Attention"?48:24;
    const maintenance=tree.maintenance||[];
    const history=tree.healthHistory||[];
    container.innerHTML=`<div class="page-head"><div><h1>${TreeApp.escape(tree.name)}</h1><p>${TreeApp.escape(tree.id)} · ${TreeApp.escape(tree.species)}</p></div><div class="action-row"><a class="btn btn-secondary" href="add-tree.html?edit=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-pen"></i>Edit</a><a class="btn btn-secondary" href="tree-health.html?id=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-heart-pulse"></i>Health Check</a><a class="btn btn-primary" href="qr-generator.html?id=${encodeURIComponent(tree.id)}"><i class="fa-solid fa-qrcode"></i>Generate QR</a></div></div>
      <div class="tree-detail-cover"><img src="${tree.image||fallbackImage}" alt="${TreeApp.escape(tree.name)}"><div class="tree-detail-cover-content"><div><h1>${TreeApp.escape(tree.name)}</h1><p><i class="fa-solid fa-location-dot"></i> ${TreeApp.escape(tree.location)}</p></div><span class="status-badge ${TreeApp.statusClass(tree.health)}">${TreeApp.escape(tree.health)}</span></div></div>
      <div class="tree-detail-grid"><section class="panel"><div class="panel-head"><div><h3>Tree Profile</h3><p>Registration and location details</p></div></div><div class="detail-meta-grid"><div class="detail-item"><span>Tree ID</span><strong>${TreeApp.escape(tree.id)}</strong></div><div class="detail-item"><span>Scientific Name</span><strong>${TreeApp.escape(tree.species)}</strong></div><div class="detail-item"><span>Planting Date</span><strong>${TreeApp.formatDate(tree.plantingDate)}</strong></div><div class="detail-item"><span>Calculated Age</span><strong>${TreeApp.calculateAge(tree.plantingDate)}</strong></div><div class="detail-item"><span>Latitude</span><strong>${tree.latitude ?? "Not provided"}</strong></div><div class="detail-item"><span>Longitude</span><strong>${tree.longitude ?? "Not provided"}</strong></div></div><h3 style="margin-top:24px">Description</h3><p>${TreeApp.escape(tree.description)}</p></section>
      <aside class="panel"><div class="panel-head"><div><h3>Current Health</h3><p>Based on latest report</p></div></div><div class="health-ring" style="--score:${score}%"><strong>${score}</strong><span>Health score</span></div><p style="text-align:center">Current status: <span class="status-badge ${TreeApp.statusClass(tree.health)}">${TreeApp.escape(tree.health)}</span></p></aside>
      <section class="panel"><div class="panel-head"><div><h3>Growth & Care Timeline</h3><p>Planting and maintenance history</p></div></div><div class="timeline"><div class="timeline-item"><strong>Tree registered</strong><span>${TreeApp.formatDate(tree.createdAt.slice(0,10))}</span></div>${maintenance.map(item=>`<div class="timeline-item"><strong>${TreeApp.escape(item.type)} · ${TreeApp.escape(item.description)}</strong><span>${TreeApp.formatDate(item.date)}</span></div>`).join("")}${history.slice(0,5).map(item=>`<div class="timeline-item"><strong>Health check · ${TreeApp.escape(item.status)}</strong><span>${TreeApp.formatDate(item.checkDate)}</span></div>`).join("")}</div></section>
      <section class="panel"><div class="panel-head"><div><h3>Health History</h3><p>Recent observations</p></div></div>${history.length?history.slice(0,5).map(item=>`<div class="record-card"><div class="record-card-head"><strong>${TreeApp.escape(item.status)}</strong><span class="muted">${TreeApp.formatDate(item.checkDate)}</span></div><p>${TreeApp.escape(item.notes||"No additional notes.")}</p></div>`).join(""):'<div class="empty-state"><i class="fa-solid fa-heart-pulse"></i><p>No health reports recorded yet.</p></div>'}</section></div>`;
  }
})();
