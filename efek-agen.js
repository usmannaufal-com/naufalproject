/* Efek "website dirakit kursor", mulai dari bagian "Karya pilihan" ke bawah.
   Pasang file ini lewat tag script tepat sebelum penutup body. */
(function () {
  function mulai() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver || !Element.prototype.animate) return;
    var judul = [].find.call(document.querySelectorAll('h1,h2,h3'), function (h) { return /karya pilihan/i.test(h.textContent); });
    if (!judul) return;
    var awal = judul.closest('section') || judul.parentElement, bagian = [], n = awal;
    // bagian "Karya pilihan" beserta semua yang ada di bawahnya
    while (n && n !== document.body) {
      if (n === awal) bagian.push(n);
      for (var s = n.nextElementSibling; s; s = s.nextElementSibling)
        if (!/^(SCRIPT|STYLE)$/.test(s.tagName) && getComputedStyle(s).position !== 'fixed') bagian.push(s);
      n = n.parentElement;
    }

    var WARNA = ['#4cc9f0', '#f72585', '#b388ff', '#ffd166', '#06d6a0', '#ff7b54'];
    var HP = innerWidth < 700, cepat = 1, mati = false, selesai = 0, aktif = 0;
    var unit = [], antre = [];

    var css = document.createElement('style');
    css.textContent =
      'html{overflow-x:clip}.ag-sembunyi{opacity:0!important;transition:none!important}' +
      '.ag-lapis{position:absolute;left:0;top:0;width:0;height:0;z-index:9990;pointer-events:none}' +
      '.ag-kotak{position:absolute;border:1.5px solid #3b9eff;background:rgba(59,158,255,.16);box-sizing:border-box}' +
      '.ag-kotak i{position:absolute;width:7px;height:7px;background:#fff;border:1px solid #3b9eff}' +
      '.ag-kursor{position:absolute;left:0;top:0;width:16px;height:18px;filter:drop-shadow(0 1px 2px #0008)}' +
      '.ag-kursor b{position:absolute;left:12px;top:16px;font:600 10px/1 system-ui,sans-serif;color:#10081c;padding:3px 5px;border-radius:3px;white-space:nowrap}' +
      '.ag-bar{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9995;display:flex;gap:10px;align-items:center;padding:7px 10px;border-radius:10px;background:#1b1228ee;color:#eee;border:1px solid #ffffff22;font:12px system-ui,sans-serif;white-space:nowrap}' +
      '.ag-bar span.j{width:60px;height:3px;background:#ffffff22}.ag-bar span.j u{display:block;height:100%;width:0;background:#b388ff}' +
      '.ag-bar button{all:unset;cursor:pointer;padding:3px 8px;border-radius:6px;background:#ffffff18}.ag-bar button:focus-visible{outline:2px solid #b388ff}';
    document.head.appendChild(css);

    var lapis = document.createElement('div'); lapis.className = 'ag-lapis'; lapis.setAttribute('aria-hidden', 'true'); document.body.appendChild(lapis);

    // Satu "layer" = teks, gambar, tombol, isian, atau sebuah kartu utuh
    function kartu(el) {
      var c = getComputedStyle(el), r = el.getBoundingClientRect();
      var berbingkai = parseFloat(c.borderTopWidth) > 0 || !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.backgroundImage !== 'none';
      return berbingkai && r.height > 40 && r.height < innerHeight * 0.7;
    }
    function kumpul(el) {
      var r = el.getBoundingClientRect();
      if (r.width < 2 && !el.children.length) return;
      var teks = [].some.call(el.childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); });
      if (/^(H1|H2|H3|H4|P|A|BUTTON|IMG|VIDEO|IFRAME|INPUT|SELECT|TEXTAREA|LABEL|LI|SVG)$/i.test(el.tagName) || teks || kartu(el)) {
        if (r.width > 4 && r.height > 4) unit.push(el);
        return;
      }
      [].forEach.call(el.children, kumpul);
    }
    bagian.forEach(kumpul);
    if (!unit.length) return;

    function kursor(i) {
      var k = document.createElement('div'); k.className = 'ag-kursor';
      var w = WARNA[i % WARNA.length];
      k.innerHTML = '<svg width="16" height="18" viewBox="0 0 16 18"><path d="M1 1l14 7-6 2-3 7z" fill="' + w + '" stroke="#fff"/></svg>' +
        (i % 3 === 0 ? '<b style="background:' + w + '">agen ' + (i + 1) + '</b>' : '');
      lapis.appendChild(k); return k;
    }
    function ke(x, y) { return 'translate(' + x + 'px,' + y + 'px)'; }

    // Kursor latar yang berkeliaran
    var liar = [];
    for (var i = 0; i < (HP ? 5 : 12); i++) liar.push(kursor(i + 1));
    function jalan() {
      if (mati) return;
      var tampak = awal.getBoundingClientRect().top < innerHeight * 0.85 && selesai < unit.length;
      lapis.style.visibility = tampak || aktif ? '' : 'hidden';
      bar.style.display = tampak || aktif ? '' : 'none';
      if (tampak) liar.forEach(function (k) {
        var x = 8 + Math.random() * (document.documentElement.clientWidth - 40), y = scrollY + 60 + Math.random() * (innerHeight - 130);
        k.style.transition = 'transform ' + (0.9 / cepat) + 's ease-in-out';
        k.style.transform = ke(x, y);
      });
      setTimeout(jalan, 950 / cepat);
    }

    var bar = document.createElement('div'); bar.className = 'ag-bar';
    bar.innerHTML = '<span class="n"></span><span class="j"><u></u></span><button type="button">1x</button><button type="button" aria-label="Matikan efek">✕</button>';
    document.body.appendChild(bar);
    var tombol = bar.querySelectorAll('button');
    tombol[0].onclick = function () { cepat = cepat === 1 ? 2 : 1; this.textContent = cepat + 'x'; };
    tombol[1].onclick = berhenti;
    function hitung() {
      bar.querySelector('.n').textContent = (liar.length + aktif) + ' agen · ' + selesai + '/' + unit.length + ' layer';
      bar.querySelector('u').style.width = (selesai / unit.length * 100) + '%';
    }

    function berhenti() {
      mati = true; io.disconnect();
      unit.forEach(function (e) { e.classList.remove('ag-sembunyi'); });
      lapis.remove(); bar.remove();
    }

    var nomor = 0;
    function rakit(el) {
      var r = el.getBoundingClientRect();
      if (r.width < 4) { el.classList.remove('ag-sembunyi'); selesai++; return hitung(); }
      var x = r.left + scrollX, y = r.top + scrollY, i = nomor++, t = 650 / cepat;
      var teks = /^(H1|H2|H3|H4|P)$/.test(el.tagName);
      var kotak = document.createElement('div'); kotak.className = 'ag-kotak';
      kotak.style.cssText = 'left:' + x + 'px;top:' + y + 'px';
      kotak.innerHTML = '<i style="left:-4px;top:-4px"></i><i style="right:-4px;top:-4px"></i><i style="left:-4px;bottom:-4px"></i><i style="right:-4px;bottom:-4px"></i>';
      lapis.appendChild(kotak);
      var k = kursor(i); aktif++; hitung();
      var opsi = { duration: t, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' };
      kotak.animate([{ width: '8px', height: '4px' }, { width: r.width + 'px', height: r.height + 'px' }], opsi);
      k.animate([{ transform: ke(x, y) }, { transform: ke(x + r.width, y + r.height) }], opsi);
      setTimeout(function () {
        if (mati) return;
        el.classList.remove('ag-sembunyi');
        el.animate(teks ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }] : [{ opacity: 0 }, { opacity: 1 }], { duration: t * 0.8, easing: teks ? 'steps(18)' : 'ease-out' });
        kotak.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t, fill: 'forwards' });
        k.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t, fill: 'forwards' });
        setTimeout(function () { kotak.remove(); k.remove(); aktif--; selesai++; if (!mati) hitung(); }, t);
      }, t);
    }

    var sibuk = false;
    function proses() {
      if (sibuk || mati) return;
      var el = antre.shift(); if (!el) return;
      sibuk = true; rakit(el);
      setTimeout(function () { sibuk = false; proses(); }, (antre.length > 6 ? 60 : 160) / cepat);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); antre.push(e.target); } });
      proses();
    }, { rootMargin: '0px 0px -8% 0px' });
    unit.forEach(function (e) {
      // lewati yang sudah terlewat di atas layar
      if (e.getBoundingClientRect().bottom < 0) { selesai++; return; }
      e.classList.add('ag-sembunyi'); io.observe(e);
    });
    // elemen paling bawah halaman tidak boleh tertahan oleh rootMargin
    addEventListener('scroll', function () {
      if (mati || innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
      unit.forEach(function (e) {
        if (e.classList.contains('ag-sembunyi') && antre.indexOf(e) < 0 && e.getBoundingClientRect().top < innerHeight) { io.unobserve(e); antre.push(e); }
      });
      proses();
    }, { passive: true });
    // kalau keyboard fokus ke isian, langsung tampilkan
    document.addEventListener('focusin', function (e) { var u = e.target.closest('.ag-sembunyi'); if (u) u.classList.remove('ag-sembunyi'); });
    hitung(); jalan();
  }
  if (document.readyState === 'complete') setTimeout(mulai, 300);
  else addEventListener('load', function () { setTimeout(mulai, 300); });
})();
