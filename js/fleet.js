/* Car and van cards (car rental, private charter): keep the "with driver" prices in step with data.js and make
   "Book this car" fill in the booking form. */
(function(){
  var C=window.CATCHRIDE;
  var units={};C.fleet.forEach(function(c){c.units.forEach(function(u){units[u.id]=Object.assign({cat:c},u)})});

  // One place to edit: the "price / 10h include driver + gas" on every card comes from data.js (field p10).
  document.querySelectorAll('[data-p10]').forEach(function(e){var u=units[e.dataset.p10];if(u&&u.p10)e.textContent=u.p10});
  document.querySelectorAll('[data-p6]').forEach(function(e){var u=units[e.dataset.p6];if(u&&u.p6)e.textContent=u.p6});

  document.querySelectorAll('[data-pick-svc]').forEach(function(b){b.addEventListener('click',function(){
    if(window.CRBooking){CRBooking.pick(b.dataset.pickSvc,b.dataset.pickUnit);CRBooking.scrollToForm()}
  })});
})();
