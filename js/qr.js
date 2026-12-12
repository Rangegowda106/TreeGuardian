(function(){
  "use strict";
  const trees=TreeStorage.getTrees();
  const select=document.getElementById("qrTree");
  const frame=document.getElementById("qrFrame");
  const requested=TreeApp.getQuery("id");
  select.innerHTML=trees.length?trees.map(t=>`<option value="${TreeApp.escape(t.id)}">${TreeApp.escape(t.name)} · ${TreeApp.escape(t.id)}</option>`).join(""):'<option value="">No trees registered</option>';
  if(requested&&trees.some(t=>t.id===requested))select.value=requested;
  let currentUrl="";
  function publicUrl(tree){const base=new URL("public-tree.html",window.location.href);base.searchParams.set("id",tree.id);return base.href;}
  function generate(){
    const tree=trees.find(t=>t.id===select.value);
    if(!tree){TreeApp.toast("No tree selected","Register a tree before generating a QR code.","warning");return;}
    frame.innerHTML="";
    currentUrl=publicUrl(tree);
    new QRCode(frame,{text:currentUrl,width:240,height:240,colorDark:"#062b20",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.H});
    document.getElementById("qrTreeName").textContent=tree.name;
    document.getElementById("qrTreeId").textContent=tree.id;
    document.getElementById("qrUrl").textContent=currentUrl;
    document.getElementById("downloadQr").disabled=false;
    document.getElementById("printQr").disabled=false;
  }
  document.getElementById("generateQr").addEventListener("click",generate);
  document.getElementById("downloadQr").addEventListener("click",()=>{
    const canvas=frame.querySelector("canvas");
    const image=frame.querySelector("img");
    const source=canvas||image;
    if(!source)return;
    const link=document.createElement("a");
    link.download=`${select.value}-TreeGuardian-QR.png`;
    link.href=canvas?canvas.toDataURL("image/png"):source.src;
    link.click();
  });
  document.getElementById("printQr").addEventListener("click",()=>window.print());
  if(requested)generate();
})();
