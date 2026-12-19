/* Guest reviews on the About page. The reviews themselves live in data.js (CATCHRIDE.reviews). */
(function(){
  var root=document.getElementById('reviews');if(!root||!window.CATCHRIDE)return;
  var R=CATCHRIDE.reviews||{},items=(R.items||[]).filter(function(r){return r&&r.text}),base=document.body.dataset.base||'';
  var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var star='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>';
  var stars=function(n){n=Math.max(0,Math.min(5,Math.round(n||0)));var h='';for(var i=0;i<5;i++)h+='<span class="'+(i<n?'on':'')+'">'+star+'</span>';return '<span class="rv-stars" role="img" aria-label="'+n+' out of 5 stars">'+h+'</span>'};
  var G='<svg class="rv-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  var wa='https://wa.me/'+CATCHRIDE.waNumber+'?text='+encodeURIComponent("Hello CatchRide, I'd like to share how my trip went.");
  var writeUrl=R.writeUrl||R.googleUrl||'';
  var cta=writeUrl?'<a class="btn btn-amber" href="'+esc(writeUrl)+'" target="_blank" rel="noopener">'+G+' Write a review</a>':'<a class="btn btn-amber" href="'+wa+'" target="_blank" rel="noopener"><i aria-hidden="true" class="w-5 h-5" data-lucide="message-circle"></i> Share your moment</a>';
  var head=root.querySelector('[data-rv-summary]'),track=root.querySelector('[data-rv-track]'),ctaBox=root.querySelector('[data-rv-cta]');
  ctaBox.innerHTML=cta+(R.googleUrl&&items.length?'<a class="btn btn-ghost" href="'+esc(R.googleUrl)+'" target="_blank" rel="noopener">See all on Google</a>':'');

  if(!items.length){
    root.classList.add('rv-empty');
    track.innerHTML='<div class="rv-invite"><span class="rv-quote" aria-hidden="true">&ldquo;</span><p class="serif text-amber text-2xl md:text-3xl leading-snug">Your Bali moment could be the first one here.</p><p class="mt-4 text-white/70 max-w-md">Rode with us? Send us a few words and a photo from your trip, and we will share it with future guests.</p></div>';
    if(window.crIcons)crIcons();return;
  }
  var avg=items.reduce(function(a,r){return a+(+r.rating||5)},0)/items.length;
  head.innerHTML='<div class="rv-score"><span class="rv-num">'+avg.toFixed(1)+'</span><span>'+stars(avg)+'<span class="block text-sm text-white/60 mt-1">'+G+' '+items.length+' Google review'+(items.length>1?'s':'')+'</span></span></div>';
  track.innerHTML=items.map(function(r){
    var init=esc((r.name||'?').trim().charAt(0).toUpperCase());
    return '<article class="rv-card'+(r.photo?' has-photo':'')+'">'+
      (r.photo?'<div class="rv-photo"><img src="'+base+esc(r.photo)+'" alt="Photo from '+esc(r.name)+'\'s trip with CatchRide" loading="lazy" decoding="async">'+(r.trip?'<span class="rv-tag">'+esc(r.trip)+'</span>':'')+'</div>':'')+
      '<div class="rv-body">'+stars(r.rating||5)+'<blockquote class="rv-text">'+esc(r.text)+'</blockquote>'+
      '<footer class="rv-who"><span class="rv-av" aria-hidden="true">'+init+'</span><span><b>'+esc(r.name)+'</b><span class="block text-xs text-forest/55">'+esc([r.date,!r.photo&&r.trip].filter(Boolean).join(' · '))+'</span></span>'+G+'</footer></div></article>';
  }).join('');
  var prev=root.querySelector('[data-rv-prev]'),next=root.querySelector('[data-rv-next]');
  var step=function(d){var c=track.querySelector('.rv-card');track.scrollBy({left:d*((c?c.offsetWidth:320)+20),behavior:'smooth'})};
  var upd=function(){prev.disabled=track.scrollLeft<4;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-4};
  prev.addEventListener('click',function(){step(-1)});next.addEventListener('click',function(){step(1)});
  track.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();
  root.querySelector('.rv-nav').hidden=track.scrollWidth<=track.clientWidth+4;
  if(window.crIcons)crIcons();
})();
