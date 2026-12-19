/* Guest reviews. Reviews live in data.js (CATCHRIDE.reviews.items). Any section with data-reviews is filled in;
   with no reviews it stays hidden. To show reviews on another page, copy the #reviews section from about/index.html
   and add <script src=".../js/reviews.js"></script> after data.js. Optional data-max="6" limits how many cards show.
   Elements with data-hide-when-reviews (the homepage's "Why CatchRide?") are hidden once reviews exist. */
(function(){
  if(!window.CATCHRIDE)return;
  var R=CATCHRIDE.reviews||{},all=(R.items||[]).filter(function(r){return r&&r.text}),base=document.body.dataset.base||'';
  if(!all.length)return;
  var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var star='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>';
  var stars=function(n){n=Math.max(0,Math.min(5,Math.round(n||0)));var h='';for(var i=0;i<5;i++)h+='<span class="'+(i<n?'on':'')+'">'+star+'</span>';return '<span class="rv-stars" role="img" aria-label="'+n+' out of 5 stars">'+h+'</span>'};
  var G='<svg class="rv-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  var g0=!!R.googleUrl; // Google branding only once reviews come from a Google listing
  var avg=all.reduce(function(a,r){return a+(+r.rating||5)},0)/all.length;
  var card=function(r){
    return '<article class="rv-card'+(r.photo?' has-photo':'')+'">'+
      (r.photo?'<div class="rv-photo"><img src="'+base+esc(r.photo)+'" alt="Photo from '+esc(r.name)+'\'s trip with CatchRide" loading="lazy" decoding="async">'+(r.trip?'<span class="rv-tag">'+esc(r.trip)+'</span>':'')+'</div>':'')+
      '<div class="rv-body">'+stars(r.rating||5)+'<blockquote class="rv-text">'+esc(r.text)+'</blockquote>'+
      '<footer class="rv-who"><span class="rv-av" aria-hidden="true">'+esc((r.name||'?').trim().charAt(0).toUpperCase())+'</span><span><b class="block truncate">'+esc(r.name)+'</b><span class="block text-xs text-forest/55">'+esc([r.date,!r.photo&&r.trip].filter(Boolean).join(' · '))+'</span></span>'+(g0?G:'')+'</footer></div></article>';
  };
  document.querySelectorAll('[data-reviews]').forEach(function(root){
    var max=+root.dataset.max||all.length,items=all.slice(0,max);
    var track=root.querySelector('[data-rv-track]');
    root.querySelector('[data-rv-summary]').innerHTML='<span class="rv-score"><span class="rv-num">'+avg.toFixed(1)+'</span>'+stars(avg)+'<span>'+(g0?G+' ':'')+all.length+(g0?' Google':' guest')+' review'+(all.length>1?'s':'')+'</span></span>';
    var w=R.writeUrl,g=R.googleUrl;
    root.querySelector('[data-rv-cta]').innerHTML=(g?'<a class="rv-link" href="'+esc(g)+'" target="_blank" rel="noopener">See all</a>':'')+(w?'<a class="rv-link pri" href="'+esc(w)+'" target="_blank" rel="noopener">'+G+' Write a review</a>':'');
    track.innerHTML=items.map(card).join('');
    root.classList.toggle('rv-one',items.length===1);root.classList.toggle('rv-two',items.length===2);
    root.hidden=false;
    var prev=root.querySelector('[data-rv-prev]'),next=root.querySelector('[data-rv-next]'),nav=root.querySelector('.rv-nav');
    var step=function(d){var c=track.querySelector('.rv-card');track.scrollBy({left:d*((c?c.offsetWidth:280)+16),behavior:'smooth'})};
    var upd=function(){nav.style.display=track.scrollWidth<=track.clientWidth+4?'none':'';prev.disabled=track.scrollLeft<4;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-4};
    prev.addEventListener('click',function(){step(-1)});next.addEventListener('click',function(){step(1)});
    track.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();
  });
  document.querySelectorAll('[data-hide-when-reviews]').forEach(function(e){e.hidden=true});
  if(window.crIcons)crIcons();
})();
