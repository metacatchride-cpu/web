/* Vehicle cards: "Book this unit", the "price / 10h" line and the detail dialog */
(function(){
  var C=window.CATCHRIDE,base=document.body.dataset.base||'';
  var modal=document.getElementById('vModal');
  var units={};C.fleet.forEach(function(c){c.units.forEach(function(u){units[u.id]=Object.assign({cat:c},u)})});

  // One place to edit: the "price / 10h include driver + gas" on every card comes from data.js (field p10).
  document.querySelectorAll('[data-p10]').forEach(function(e){var u=units[e.dataset.p10];if(u&&u.p10)e.textContent=u.p10});
  document.querySelectorAll('[data-p6]').forEach(function(e){var u=units[e.dataset.p6];if(u&&u.p6)e.textContent=u.p6});

  document.querySelectorAll('[data-pick-svc]').forEach(function(b){b.addEventListener('click',function(){
    if(window.CRBooking){CRBooking.pick(b.dataset.pickSvc,b.dataset.pickUnit);if(modal&&modal.open)modal.close();CRBooking.scrollToForm()}
  })});
  if(!modal)return;
  var $=function(id){return document.getElementById(id)};
  document.querySelectorAll('[data-detail]').forEach(function(b){b.addEventListener('click',function(){
    var u=units[b.dataset.detail];if(!u)return;
    $('vmName').textContent=u.n;
    $('vmSpec').innerHTML=u.spec.split(' · ').map(function(s){return '<span class="chip">'+s.replace(/</g,'&lt;')+'</span>'}).join(' ');
    $('vmPrice').innerHTML='<span class="text-2xl font-extrabold">'+u.price+'</span><span class="text-sm text-forest/60"> / '+u.per+'</span>';
    var p10=$('vmPrice10');
    if(p10){var h='';if(u.p10)h+='<span class="text-xl font-extrabold">'+u.p10+'</span><span class="text-sm text-forest/60"> / 10h include driver + gas</span>';if(u.p6)h+=(h?'<br>':'')+'<span class="text-lg font-extrabold">'+u.p6+'</span><span class="text-sm text-forest/60"> / 6h half day, include driver + gas</span>';if(u.driverOnly)h+='<br><span class="text-sm text-forest/60">Rented with a driver only.</span>';p10.hidden=!h;p10.innerHTML=h}
    var alt=u.n.replace(/"/g,'&quot;');
    $('vmImg').className='vehicle-img';$('vmImg').removeAttribute('role');$('vmImg').removeAttribute('aria-label');delete $('vmImg').dataset.failed;
    $('vmImg').innerHTML=u.img?'<img src="'+base+u.img+'" alt="'+alt+'" width="800" height="500" onerror="crImgFail(this)">':'';
    if(!u.img&&window.crImgFail){$('vmImg').innerHTML='<img alt="'+alt+'" width="800" height="500">';crImgFail($('vmImg').firstChild)}
    $('vmNote').textContent=(u.cat.svc==='Private Charter'||u.driverOnly)?'Driver included. Photos are for reference only; the actual unit may vary depending on fleet availability.':'Photos are for reference only; the actual unit may vary depending on fleet availability.';
    var bk=$('vmBook');bk.dataset.pickSvc=u.cat.svc;bk.dataset.pickUnit=u.n;
    modal.showModal();if(window.crIcons)crIcons();
  })});
  $('vmBook').addEventListener('click',function(){CRBooking.pick(this.dataset.pickSvc,this.dataset.pickUnit);modal.close();CRBooking.scrollToForm()});
  $('vmClose').addEventListener('click',function(){modal.close()});
  modal.addEventListener('click',function(e){if(e.target===modal)modal.close()});
})();
