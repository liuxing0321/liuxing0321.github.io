/* ===== 2027 新年 · 首页入场烟花、彩絮与祝福 =====
   只在首页 index.html 引入；仅在元旦档期（2026-12-20 至 2027-01-16）显示，
   档期外不执行任何逻辑。预览可在地址后加 ?ny=1 强制显示。 */
(function(){
  'use strict';

  var now = new Date();
  var START = new Date(2026, 11, 20, 0, 0, 0);   /* 2026-12-20 */
  var END   = new Date(2027, 0, 16, 0, 0, 0);    /* 2027-01-16 */
  var force = /[?&]ny=1(&|$)/.test(location.search);
  if(!force && (now < START || now >= END)) return;
  if(document.getElementById('ny-root')) return;

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var root = document.createElement('div');
  root.className = 'ny';
  root.id = 'ny-root';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '2027 新年祝福');
  root.innerHTML =
    '<canvas class="ny-canvas" aria-hidden="true"></canvas>' +
    '<div class="ny-card">' +
      '<p class="ny-year">2027</p>' +
      '<h2 class="ny-title">新年快乐</h2>' +
      '<p class="ny-rule" aria-hidden="true"><i></i></p>' +
      '<p class="ny-to">祝老师童鞋们</p>' +
      '<p class="ny-wish"><span>新年快乐，</span><span>学术长青，</span><span>阖家幸福</span></p>' +
      '<button class="ny-enter" type="button">进入主页</button>' +
    '</div>';

  var closed = false;
  var rafId = 0;

  function close(){
    if(closed) return;
    closed = true;
    root.classList.remove('is-on');
    root.classList.add('is-out');
    document.documentElement.classList.remove('ny-lock');
    document.removeEventListener('keydown', onKey, true);
    if(rafId) cancelAnimationFrame(rafId);
    if(cleanupCanvas) cleanupCanvas();
    setTimeout(function(){
      if(root.parentNode) root.parentNode.removeChild(root);
    }, 720);
  }

  function onKey(e){
    if(e.key === 'Escape' || e.key === 'Esc'){ e.preventDefault(); close(); }
  }

  var cleanupCanvas = null;

  function initCanvas(canvas){
    var ctx = canvas.getContext('2d');
    if(!ctx) return function(){};
    var w = 0, h = 0, dpr = 1;

    var COLORS = ['#F2C14E','#E2412F','#F6E7C8','#5CB8A6','#E86A92','#8FA7E8','#F0A93B'];
    var confetti = [], rockets = [], sparks = [];
    var lastLaunch = -1e9, launchEvery = 620, prevT = 0, firstFrame = true;

    function newConfetti(initial){
      var isRibbon = Math.random() < 0.4;
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : -24 - Math.random() * h * 0.25,
        w: 5 + Math.random() * 5,
        h: 9 + Math.random() * 9,
        vy: 0.55 + Math.random() * 0.95,
        drift: (Math.random() - 0.5) * 0.35,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.07,
        ph: Math.random() * Math.PI * 2,
        sw: 0.35 + Math.random() * 0.85,
        fl: 0.012 + Math.random() * 0.02,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        rib: isRibbon
      };
    }

    function resize(){
      w = window.innerWidth || document.documentElement.clientWidth || 1;
      h = window.innerHeight || document.documentElement.clientHeight || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0b0907';
      ctx.fillRect(0, 0, w, h);

      var n = Math.max(34, Math.min(120, Math.round(w * h / 15000)));
      confetti.length = 0;
      for(var i = 0; i < n; i++) confetti.push(newConfetti(true));
    }

    function launch(){
      var x = w * (0.12 + Math.random() * 0.76);
      var ty = h * (0.16 + Math.random() * 0.28);
      var g = 0.14;
      var vy = -Math.sqrt(Math.max(40, 2 * g * (h + 10 - ty)));
      rockets.push({
        x: x, y: h + 6, ty: ty,
        vx: (Math.random() - 0.5) * 0.6 + (w * 0.5 - x) / w * 0.3,
        vy: vy,
        color: Math.random() < 0.5 ? '#F2C14E' : '#F6E7C8'
      });
    }

    function explode(r){
      var narrow = w < 600;
      var n = Math.round((narrow ? 64 : 96) + Math.random() * 40);
      var base = COLORS[(Math.random() * COLORS.length) | 0];
      var alt  = COLORS[(Math.random() * COLORS.length) | 0];
      var two = Math.random() < 0.55;
      var scale = narrow ? 0.82 : 1;
      for(var i = 0; i < n; i++){
        var a = Math.random() * Math.PI * 2;
        var sp = (0.8 + Math.random() * 5.6) * scale;
        sparks.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * sp * (0.45 + Math.random() * 0.75),
          vy: Math.sin(a) * sp * (0.45 + Math.random() * 0.75),
          life: 55 + Math.random() * 45,
          age: 0,
          color: (two && (i % 2)) ? alt : base,
          size: 1.2 + Math.random() * 1.5
        });
      }
      if(sparks.length > 900) sparks.splice(0, sparks.length - 900);
    }

    function frame(t){
      rafId = requestAnimationFrame(frame);
      if(document.hidden){ prevT = t; return; }
      if(!prevT) prevT = t;
      var dt = Math.min(2.4, Math.max(0.2, (t - prevT) / 16.667));
      prevT = t;

      /* 拖尾 */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(11,9,7,0.16)';
      ctx.fillRect(0, 0, w, h);

      /* 升空 */
      if(t - lastLaunch > launchEvery){
        lastLaunch = t;
        launchEvery = 520 + Math.random() * 640;
        if(firstFrame){
          firstFrame = false;
          /* 开场即有两朵烟花，不必等火箭升起 */
          explode({ x: w * 0.30, y: h * 0.34 });
          explode({ x: w * 0.70, y: h * 0.26 });
        }
        launch();
      }

      /* 火箭 */
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for(var i = rockets.length - 1; i >= 0; i--){
        var r = rockets[i];
        var px = r.x, py = r.y;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.14 * dt;
        r.vy *= Math.pow(0.994, dt);
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        if(r.vy >= 0 || r.y <= r.ty){
          explode(r);
          rockets.splice(i, 1);
        }
      }

      /* 火花 */
      for(var j = sparks.length - 1; j >= 0; j--){
        var s = sparks[j];
        s.age += dt;
        if(s.age >= s.life){ sparks.splice(j, 1); continue; }
        var f = Math.pow(0.976, dt);
        s.vx *= f;
        s.vy = s.vy * f + 0.03 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        var k = 1 - s.age / s.life;
        ctx.globalAlpha = Math.max(0, Math.pow(k, 1.5) * 0.95);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.5 + k * 0.6), 0, 6.2832);
        ctx.fill();
      }

      /* 彩絮 */
      ctx.globalCompositeOperation = 'source-over';
      for(var c = 0; c < confetti.length; c++){
        var q = confetti[c];
        q.y += q.vy * dt;
        q.x += (q.drift + Math.sin(q.y * 0.012 + q.ph) * q.sw) * dt;
        q.rot += q.vr * dt;
        if(q.y > h + 30){
          confetti[c] = newConfetti(false);
          continue;
        }
        if(q.x < -30) q.x = w + 20;
        else if(q.x > w + 30) q.x = -20;
        var squash = 0.38 + Math.abs(Math.cos(q.y * q.fl + q.ph)) * 0.62;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        ctx.scale(1, squash);
        ctx.globalAlpha = q.rib ? 0.86 : 0.72;
        ctx.fillStyle = q.color;
        if(q.rib){
          ctx.fillRect(-q.w / 2, -q.h, q.w, q.h * 2);
        }else{
          ctx.fillRect(-q.w / 2, -(q.w + 2) / 2, q.w, q.w + 2);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(frame);

    return function cleanup(){
      window.removeEventListener('resize', resize);
    };
  }

  function show(){
    document.documentElement.classList.add('ny-lock');
    document.body.appendChild(root);

    if(!reduce){
      var canvas = root.querySelector('.ny-canvas');
      cleanupCanvas = initCanvas(canvas) || null;
    }else{
      root.classList.add('ny-static');
    }

    requestAnimationFrame(function(){
      root.classList.add('is-on');
    });

    document.addEventListener('keydown', onKey, true);
    var btn = root.querySelector('.ny-enter');
    btn.addEventListener('click', close);
    root.addEventListener('click', function(e){ if(e.target === root) close(); });
    setTimeout(function(){
      try{ btn.focus({ preventScroll: true }); }catch(err){ btn.focus(); }
    }, 60);
  }

  if(document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
