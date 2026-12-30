document.oninput=()=>document.querySelectorAll('.row').forEach(r=>{
 r.hidden=!r.textContent.toLowerCase().includes(document.querySelector('#find').value.toLowerCase())||['day','statut','service'].some(k=>{
 const v=document.getElementById(k).value;return v&&v!==r.dataset[k]})
})
