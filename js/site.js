/* CatchRide site script (every page): menu, homepage fleet cards from data.js that swipe or drag,
   running text (items from data-items), guest reviews and the car rental category bar. main.js handles WhatsApp links, the year and UTM carry-over;
   booking.js runs the enquiry form. */
(function(){
  var C=window.CATCHRIDE||{};
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var top=document.querySelector('[data-top]');if(top)top.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

  // Menu: open/close, Escape closes and returns focus, page scroll locked while open.
  var mb=document.querySelector('.menu-btn'),menu=document.getElementById('menu');
  if(mb&&menu){var head=document.querySelector('.head');var set=function(o){if(o)menu.style.setProperty('--menu-top',head.getBoundingClientRect().bottom+'px');menu.hidden=!o;mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu');document.body.style.overflow=o?'hidden':''};
    mb.addEventListener('click',function(){set(menu.hidden)});
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){set(false);mb.focus()}});
    matchMedia('(min-width:64rem)').addEventListener('change',function(m){if(m.matches)set(false)})}

  // Fleet cards from data.js, so prices stay in one place.
  var rail=document.getElementById('fleet');
  if(rail&&C.fleet){
    rail.innerHTML=C.fleet.map(function(cat){return cat.units.map(function(u){
      var spec=u.spec.split(' · ').slice(0,2).join(', ');
      var per=u.per.indexOf('10h')===0?'10 hours, driver and fuel':u.per;
      var drv=u.p10?'<p class="card-d">With driver and fuel: '+esc(u.p10)+' for 10 hours</p>':(cat.svc==='Private Charter'||u.driverOnly?'<p class="card-d">Driver included</p>':'');
      return '<li class="card"><div class="card-img"><span class="card-tag">'+esc(cat.t)+'</span><img src="'+esc(u.img)+'" alt="'+esc(u.n)+'" loading="lazy" width="800" height="500"></div>'+
        '<div class="card-body"><h3 class="card-t">'+esc(u.n)+'</h3><p class="card-s">'+esc(spec)+'</p>'+
        '<p class="card-p"><b>'+esc(u.price)+'</b><span>/ '+esc(per)+'</span></p>'+drv+
        '<div class="card-act"><button class="pill pill-line" type="button" data-book-svc="'+esc(cat.svc)+'" data-book-unit="'+esc(u.n)+'">Book this car</button></div></div></li>';
    }).join('')}).join('');
  }

  // Rails: arrows page by visible width, mouse drag scrolls (touch uses native swipe), arrows disable at the ends.
  document.querySelectorAll('.rail').forEach(function(r){
    var prev=document.querySelector('[data-rail-prev="'+r.id+'"]'),next=document.querySelector('[data-rail-next="'+r.id+'"]');
    var page=function(d){var c=r.querySelector('.card');var w=c?c.getBoundingClientRect().width+16:300;r.scrollBy({left:d*w*Math.max(1,Math.floor(r.clientWidth/w)),behavior:reduce?'auto':'smooth'})};
    var upd=function(){if(prev)prev.disabled=r.scrollLeft<8;if(next)next.disabled=r.scrollLeft+r.clientWidth>=r.scrollWidth-8};
    if(prev)prev.addEventListener('click',function(){page(-1)});if(next)next.addEventListener('click',function(){page(1)});
    r.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
    r.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();page(1)}if(e.key==='ArrowLeft'){e.preventDefault();page(-1)}});
    var down=false,sx=0,sl=0,moved=0;
    r.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=0;sx=e.clientX;sl=r.scrollLeft});
    addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));if(moved>5)r.classList.add('dragging');r.scrollLeft=sl-dx});
    // The click that ends a drag fires right after pointerup; clear the flag once it has been handled,
    // so later clicks, key presses and taps (e.g. "Book this car") are never swallowed.
    addEventListener('pointerup',function(){if(!down)return;down=false;setTimeout(function(){moved=0},0);if(r.classList.contains('dragging')){r.classList.remove('dragging');var c=r.querySelector('.card');if(c){var w=c.getBoundingClientRect().width+16;r.scrollTo({left:Math.round(r.scrollLeft/w)*w,behavior:reduce?'auto':'smooth'})}}});
    r.addEventListener('click',function(e){if(moved>5){e.preventDefault();e.stopPropagation()}},true);
  });

  // Running text: two identical runs so the loop is seamless.
  var t=document.querySelector('.ticker-track');
  if(t){var items=t.dataset.items?t.dataset.items.split('|'):['Open 24 hours','Pick-up anywhere in Bali','Airport transfers','Self drive or with a driver','Hiace charters for groups','Guides in 5 languages'];
    var run='<span>'+items.map(function(x){return x+'<i></i>'}).join('')+'</span>';t.innerHTML=run+run}

  // "Book this car" fills in the enquiry form below and moves to it.
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-book-svc]');if(!b||!window.CRBooking)return;
    CRBooking.pick(b.dataset.bookSvc,b.dataset.bookUnit);CRBooking.scrollToForm();
  });

  // Guest reviews from data.js, shown as a row of cards (swipe when there are several).
  var R=(C.reviews&&C.reviews.items||[]).filter(function(r){return r&&r.text}),rv=document.getElementById('reviews');
  if(rv&&R.length){
    var stars=function(n){n=Math.max(0,Math.min(5,Math.round(n||5)));return '<p class="stars" role="img" aria-label="'+n+' out of 5 stars">'+'★★★★★'.slice(0,n)+'<span>'+'★★★★★'.slice(n)+'</span></p>'};
    var list=rv.querySelector('[data-quotes]');
    list.innerHTML=R.map(function(r){return '<figure class="q">'+stars(r.rating)+'<blockquote>“'+esc(r.text)+'”</blockquote><figcaption>'+esc([r.name,r.date].filter(Boolean).join(', '))+(r.trip?'<span>'+esc(r.trip)+'</span>':'')+'</figcaption></figure>'}).join('');
    rv.hidden=false;
  }

  // Car rental category bar: mark the category currently on screen.
  var cn=document.querySelector('[data-cat-nav]');
  if(cn&&'IntersectionObserver' in window){
    var links=[].slice.call(cn.querySelectorAll('a[href^="#"]')),seen={};
    var mark=function(id){links.forEach(function(a){if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})};
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){seen[e.target.id]=e.isIntersecting});
      var cur=links.map(function(a){return a.getAttribute('href').slice(1)}).filter(function(id){return seen[id]})[0];
      if(cur)mark(cur);
    },{rootMargin:'-30% 0px -60% 0px'});
    links.forEach(function(a){var t=document.getElementById(a.getAttribute('href').slice(1));if(t)io.observe(t)});
  }
})();
