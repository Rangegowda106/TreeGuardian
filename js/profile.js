(function(){
  "use strict";
  const profile=TreeStorage.getProfile();
  const form=document.getElementById("profileForm");
  let photo=profile.photo||"";
  ["fullName","email","phone","organization"].forEach(key=>form.elements[key].value=profile[key]||"");
  document.querySelector("[data-profile-org]").textContent=profile.organization||"Independent steward";
  document.getElementById("profilePreview").src=photo||"https://ui-avatars.com/api/?name=Tree+Guardian&background=0b9e62&color=fff";
  document.getElementById("profilePicture").addEventListener("change",event=>{
    const file=event.target.files[0];if(!file)return;
    if(file.size>2_500_000)return TreeApp.toast("Image too large","Choose an image smaller than 2.5 MB.","error");
    const reader=new FileReader();reader.onload=()=>{photo=reader.result;document.getElementById("profilePreview").src=photo;};reader.readAsDataURL(file);
  });
  form.addEventListener("submit",event=>{
    event.preventDefault();let valid=true;
    form.querySelectorAll("[required]").forEach(input=>{const invalid=!input.value.trim()||input.type==="email"&&!input.validity.valid;input.classList.toggle("invalid",invalid);const error=input.parentElement.querySelector(".field-error");if(error)error.textContent=invalid?"Enter a valid value.":"";if(invalid)valid=false;});
    if(!valid)return TreeApp.toast("Check your profile","Please correct the highlighted fields.","error");
    const data=Object.fromEntries(new FormData(form).entries());data.photo=photo;TreeStorage.saveProfile(data);TreeApp.toast("Profile saved","Your changes were stored locally.","success");setTimeout(()=>location.reload(),650);
  });
  const trees=TreeStorage.getTrees(),reports=trees.flatMap(t=>t.healthHistory||[]),maintenance=trees.flatMap(t=>t.maintenance||[]);
  const score=Math.min(100,trees.length*10+reports.length*5+maintenance.length*8);
  document.querySelector("[data-profile-trees]").textContent=trees.length;
  document.querySelector("[data-profile-healthy]").textContent=trees.filter(t=>t.health==="Healthy").length;
  document.querySelector("[data-profile-reports]").textContent=reports.length;
  document.querySelector("[data-profile-maintenance]").textContent=maintenance.length;
  document.querySelector("[data-green-score]").textContent=score;
  document.querySelector("[data-score-progress]").style.width=`${score}%`;
})();
