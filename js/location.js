(function(){
  "use strict";
  const allTrees=TreeStorage.getTrees();
  const mapped=allTrees.filter(t=>Number.isFinite(Number(t.latitude))&&Number.isFinite(Number(t.longitude)));
  const map=L.map("treeMap").setView(mapped.length?[Number(mapped[0].latitude),Number(mapped[0].longitude)]:[20.5937,78.9629],mapped.length?10:4);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);
  const colors={Healthy:"#12b76a",Moderate:"#e9b949","Needs Attention":"#ee8a34",Critical:"#e04b60"};
  const markers=[];
  mapped.forEach(tree=>{
    const icon=L.divIcon({className:"custom-marker",html:`<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${colors[tree.health]||"#12b76a"};border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35);transform:rotate(-45deg)"></div>`,iconSize:[28,28],iconAnchor:[14,28]});
    const marker=L.marker([Number(tree.latitude),Number(tree.longitude)],{icon}).addTo(map).bindPopup(`<strong>${TreeApp.escape(tree.name)}</strong><br>${TreeApp.escape(tree.health)}<br>${TreeApp.escape(tree.location)}<br><a href="tree-details.html?id=${encodeURIComponent(tree.id)}">View details</a>`);
    markers.push({tree,marker});
  });
  if(mapped.length)map.fitBounds(markers.map(m=>m.marker.getLatLng()),{padding:[40,40],maxZoom:13});
  document.getElementById("mapSearch").addEventListener("input",event=>{
    const query=event.target.value.toLowerCase();
    markers.forEach(({tree,marker})=>{
      const match=[tree.name,tree.location,tree.species,tree.id].join(" ").toLowerCase().includes(query);
      if(match){marker.addTo(map);if(query)marker.openPopup();}else{marker.removeFrom(map);}
    });
  });
  document.getElementById("mappedTrees").innerHTML=mapped.length?`<div class="table-wrap"><table><thead><tr><th>Tree</th><th>Health</th><th>Coordinates</th><th>Location</th><th></th></tr></thead><tbody>${mapped.map(t=>`<tr><td><strong>${TreeApp.escape(t.name)}</strong><br><small>${TreeApp.escape(t.id)}</small></td><td><span class="status-badge ${TreeApp.statusClass(t.health)}">${TreeApp.escape(t.health)}</span></td><td>${t.latitude}, ${t.longitude}</td><td>${TreeApp.escape(t.location)}</td><td><a class="btn btn-sm btn-secondary" href="tree-details.html?id=${encodeURIComponent(t.id)}">View</a></td></tr>`).join("")}</tbody></table></div>`:'<div class="empty-state"><i class="fa-solid fa-map-location-dot"></i><h3>No mapped trees yet</h3><p>Add valid latitude and longitude when registering a tree.</p><a class="btn btn-primary" href="add-tree.html">Register Tree</a></div>';
})();
