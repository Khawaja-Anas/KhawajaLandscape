
(function(){
  const track  = document.getElementById('testiTrack');
  const prev   = document.getElementById('testiPrev');
  const next   = document.getElementById('testiNext');
  const dots   = document.querySelectorAll('.testi-dot');
  if(!track||!prev||!next) return;

  const isDesktop = ()=> window.innerWidth >= 768;
  const GAP = 16; // matches 1rem gap set in CSS for desktop

  /* ── MOBILE: simple dot-based slider (unchanged behaviour) ── */
  let mCurrent = 0;
  let mTimer   = null;
  const mCards  = Array.from(track.querySelectorAll('.t-card'));
  const mTotal  = mCards.length;

  function mGoTo(idx){
    mCurrent = (idx + mTotal) % mTotal;
    const cardW = mCards[0].offsetWidth;
    track.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)';
    track.style.transform  = `translateX(-${mCurrent * cardW}px)`;
    dots.forEach((d,i)=> d.classList.toggle('active', i === mCurrent));
  }
  function mStart(){ mStop(); mTimer = setInterval(()=> mGoTo(mCurrent+1), 4500); }
  function mStop(){ clearInterval(mTimer); }

  /* ── DESKTOP: infinite clone-based loop ── */
  let cloned = false;
  let dCurrent = 0; // index into the *real* cards (0-based), for logical tracking
  let dTimer   = null;

  function buildClones(){
    if(cloned) return;
    cloned = true;
    // Clone all original cards and append + prepend
    const originals = Array.from(track.querySelectorAll('.t-card:not(.t-clone)'));
    originals.forEach(c=>{
      const after  = c.cloneNode(true); after.classList.add('t-clone');
      const before = c.cloneNode(true); before.classList.add('t-clone');
      track.appendChild(after);
      track.insertBefore(before, track.firstChild);
    });
  }

  function destroyClones(){
    track.querySelectorAll('.t-clone').forEach(c=> c.remove());
    cloned = false;
  }

  function dCardW(){
    return track.querySelector('.t-card').offsetWidth + GAP;
  }

  // Jump instantly (no transition) to position idx among ALL nodes (clones included)
  function dJumpTo(absoluteIdx){
    track.style.transition = 'none';
    track.style.transform  = `translateX(-${absoluteIdx * dCardW()}px)`;
  }

  // Slide with transition to absolute position
  function dSlideTo(absoluteIdx){
    track.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)';
    track.style.transform  = `translateX(-${absoluteIdx * dCardW()}px)`;
  }

  // On desktop, with N originals prepended, real cards start at index N
  function dOriginalCount(){ return track.querySelectorAll('.t-card:not(.t-clone)').length; }

  // Current absolute index (real cards start at offset = originalCount)
  let dAbsolute = 0;

  function dInit(){
    buildClones();
    const n = dOriginalCount();
    dAbsolute = n; // start at first real card
    dJumpTo(dAbsolute);
    // After a tick, enable transitions
    requestAnimationFrame(()=>{ track.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)'; });
  }

  function dStep(dir){ // dir: +1 or -1
    const n = dOriginalCount();
    const totalAll = track.querySelectorAll('.t-card').length; // originals + 2*originals clones
    dAbsolute += dir;
    dSlideTo(dAbsolute);

    // After transition, silently jump if we've gone into clone territory
    track.addEventListener('transitionend', function onEnd(){
      track.removeEventListener('transitionend', onEnd);
      // If we went past the last real card into the after-clones
      if(dAbsolute >= n + n){ dAbsolute = n; dJumpTo(dAbsolute); }
      // If we went before the first real card into the before-clones
      if(dAbsolute < n){ dAbsolute = n + n - 1; dJumpTo(dAbsolute); }
    });
  }

  function dStart(){ dStop(); dTimer = setInterval(()=> dStep(1), 4500); }
  function dStop(){ clearInterval(dTimer); }

  /* ── Touch support (works for both) ── */
  let touchStartX = 0;
  track.addEventListener('touchstart', e=>{ touchStartX = e.touches[0].clientX; }, {passive:true});
  track.addEventListener('touchend',   e=>{
    const diff = touchStartX - e.changedTouches[0].clientX;
    if(Math.abs(diff) > 40){
      if(isDesktop()){ dStop(); dStep(diff>0?1:-1); dStart(); }
      else           { mStop(); mGoTo(mCurrent+(diff>0?1:-1)); mStart(); }
    }
  }, {passive:true});

  /* ── Arrow buttons ── */
  prev.addEventListener('click', ()=>{
    if(isDesktop()){ dStop(); dStep(-1); dStart(); }
    else           { mStop(); mGoTo(mCurrent-1); mStart(); }
  });
  next.addEventListener('click', ()=>{
    if(isDesktop()){ dStop(); dStep(1); dStart(); }
    else           { mStop(); mGoTo(mCurrent+1); mStart(); }
  });

  /* ── Dot buttons (mobile only) ── */
  dots.forEach(d=> d.addEventListener('click', ()=>{
    mStop(); mGoTo(+d.dataset.index); mStart();
  }));

  /* ── Init / resize ── */
  function init(){
    if(isDesktop()){
      mStop();
      track.style.transition = 'none';
      dInit();
      dStart();
    } else {
      dStop();
      if(cloned) destroyClones();
      track.style.transition = 'none';
      track.style.transform  = `translateX(-${mCurrent * mCards[0].offsetWidth}px)`;
      requestAnimationFrame(()=>{ track.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)'; });
      mStart();
    }
  }

  let resizeTimer;
  window.addEventListener('resize', ()=>{
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(()=> init(), 150);
  });

  init();
})();
