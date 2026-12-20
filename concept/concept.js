/* CatchRide concept: hero crossfade (5 s autoplay), swipe rails with drag + arrows, running text, quick WhatsApp booking. */
(function(){
  var C=window.CATCHRIDE||{},WA=C.waNumber||'6281586187875';
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var wa=function(t){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)};
  document.querySelectorAll('[data-year]').forEach(function(e){e.textContent=new Date().getFullYear()});
  document.querySelectorAll('[data-wa]').forEach(function(a){a.href=wa(C.helloMsg||'Hello CatchRide');a.target='_blank';a.rel='noopener noreferrer'});
  var top=document.querySelector('[data-top]');if(top)top.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

  // Menu: open/close, Escape closes and returns focus, page scroll locked while open.
  var mb=document.querySelector('.menu-btn'),menu=document.getElementById('menu');
  if(mb&&menu){var head=document.querySelector('.head');var set=function(o){if(o)menu.style.setProperty('--menu-top',head.getBoundingClientRect().bottom+'px');menu.hidden=!o;mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu');document.body.style.overflow=o?'hidden':''};
    mb.addEventListener('click',function(){set(menu.hidden)});
    menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){set(false);mb.focus()}});
    matchMedia('(min-width:64rem)').addEventListener('change',function(m){if(m.matches)set(false)})}

  // Hero: crossfading slides, dots, arrows, swipe, autoplay that pauses on hover/focus and when the tab is hidden.
  document.querySelectorAll('[data-fade]').forEach(function(root){
    var slides=[].slice.call(root.querySelectorAll('.slide')),dots=root.querySelector('.dots'),i=0,timer;
    slides.forEach(function(s,n){
      var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-label','Slide '+(n+1));
      b.addEventListener('click',function(){go(n,true)});dots.appendChild(b);
      s.querySelectorAll('a').forEach(function(a){a.tabIndex=n?-1:0});
    });
    function go(n,user){
      slides[i].classList.remove('is-on');slides[i].setAttribute('aria-hidden','true');slides[i].querySelectorAll('a').forEach(function(a){a.tabIndex=-1});
      i=(n+slides.length)%slides.length;
      slides[i].classList.add('is-on');slides[i].removeAttribute('aria-hidden');slides[i].querySelectorAll('a').forEach(function(a){a.tabIndex=0});
      [].forEach.call(dots.children,function(d,k){d.setAttribute('aria-selected',k===i)});
      if(user)restart();
    }
    function restart(){clearInterval(timer);if(!reduce)timer=setInterval(function(){go(i+1)},5000)}
    root.querySelector('.prev').addEventListener('click',function(){go(i-1,true)});
    root.querySelector('.next').addEventListener('click',function(){go(i+1,true)});
    root.addEventListener('mouseenter',function(){clearInterval(timer)});root.addEventListener('mouseleave',restart);
    root.addEventListener('focusin',function(){clearInterval(timer)});root.addEventListener('focusout',restart);
    document.addEventListener('visibilitychange',function(){document.hidden?clearInterval(timer):restart()});
    var x0=null;root.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    root.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(i+(dx<0?1:-1),true);x0=null});
    slides.forEach(function(s,n){if(n)s.setAttribute('aria-hidden','true')});
    go(0);restart();
  });

  // Fleet cards from data.js, so prices stay in one place.
  var rail=document.getElementById('fleet');
  if(rail&&C.fleet){
    var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    rail.innerHTML=C.fleet.map(function(cat){return cat.units.map(function(u){
      var spec=u.spec.split(' · ').slice(0,2).join(', ');
      var per=u.per.indexOf('10h')===0?'10 hours, driver and fuel':u.per;
      var drv=u.p10?'<p class="card-d">With driver and fuel: '+esc(u.p10)+' for 10 hours</p>':(cat.svc==='Private Charter'||u.driverOnly?'<p class="card-d">Driver included</p>':'');
      var link='../?svc='+encodeURIComponent(cat.svc)+'&unit='+encodeURIComponent(u.n)+'#book';
      return '<li class="card"><div class="card-img"><span class="card-tag">'+esc(cat.t)+'</span><img src="../'+esc(u.img)+'" alt="'+esc(u.n)+'" loading="lazy" width="800" height="500"></div>'+
        '<div class="card-body"><h3 class="card-t">'+esc(u.n)+'</h3><p class="card-s">'+esc(spec)+'</p>'+
        '<p class="card-p"><b>'+esc(u.price)+'</b><span>/ '+esc(per)+'</span></p>'+drv+
        '<div class="card-act"><a class="pill pill-line" href="'+link+'">Book this car</a></div></div></li>';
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
    addEventListener('pointerup',function(){if(!down)return;down=false;if(r.classList.contains('dragging')){r.classList.remove('dragging');var c=r.querySelector('.card');if(c){var w=c.getBoundingClientRect().width+16;r.scrollTo({left:Math.round(r.scrollLeft/w)*w,behavior:reduce?'auto':'smooth'})}}});
    r.addEventListener('click',function(e){if(moved>5){e.preventDefault();e.stopPropagation()}},true);
  });

  // Running text: two identical runs so the loop is seamless.
  var t=document.querySelector('.ticker-track');
  if(t){var items=['Open 24 hours','Pick-up anywhere in Bali','Airport transfers','Self drive or with a driver','Hiace charters for groups','Guides in 5 languages'];
    var run='<span>'+items.map(function(x){return x+'<i></i>'}).join('')+'</span>';t.innerHTML=run+run}

  // Quick booking: hands off to WhatsApp with the chosen service and date.
  var f=document.getElementById('quickBook');
  if(f){var d=document.getElementById('qDate'),n=new Date();d.min=n.toISOString().slice(0,10);
    f.addEventListener('submit',function(e){e.preventDefault();var s=document.getElementById('qSvc').value;
      var day=d.value?new Date(d.value+'T00:00').toLocaleDateString('en-GB',{dateStyle:'full'}):'';
      open(wa("Hello CatchRide, I'd like to enquire about *"+s+"*"+(day?" on "+day:"")+". Please confirm availability and the price. Thank you!"),'_blank','noopener')})}
})();
