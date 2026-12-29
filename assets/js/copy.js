// Tombol salin untuk elemen [data-copy]. Tanpa JS, teks tetap bisa dipilih manual.
//   <pre class="code-block" data-copy="Terminal"><code>…</code></pre>  → bilah berlabel + tombol
//   <code data-copy>nama</code>                                       → tombol kecil di sebelahnya
(function () {
  var targets = document.querySelectorAll('[data-copy]');
  if (!targets.length) return;

  var status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  document.body.appendChild(status);

  function selectText(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  // Dipakai saat Clipboard API tidak tersedia, misalnya di http://.
  function legacyCopy(text) {
    var area = document.createElement('textarea');
    var ok = false;
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  Array.prototype.forEach.call(targets, function (el) {
    var block = el.tagName === 'PRE';
    var source = block ? el.querySelector('code') : el;
    var name = block ? el.getAttribute('data-copy') : source.textContent;
    var timer;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = block ? 'copy-btn' : 'copy-btn copy-btn-inline';
    btn.textContent = 'Salin';
    btn.setAttribute('aria-label', (block ? 'Salin kode ' : 'Salin ') + name);

    function show(label, message) {
      btn.textContent = label;
      status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(function () { btn.textContent = 'Salin'; status.textContent = ''; }, 2000);
    }
    function done() { show('✓ Tersalin', name + ' tersalin'); }
    function fallback() {
      var ok = legacyCopy(source.textContent);
      btn.focus();
      if (ok) { done(); return; }
      selectText(source);
      show('Tekan Ctrl+C', 'Teks sudah dipilih. Tekan Ctrl+C untuk menyalin.');
    }

    btn.addEventListener('click', function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(source.textContent).then(done, fallback);
      } else {
        fallback();
      }
    });

    if (block) {
      var wrap = document.createElement('div');
      var bar = document.createElement('div');
      var label = document.createElement('span');
      wrap.className = 'code-copy';
      bar.className = 'code-copy-bar';
      label.textContent = name;
      bar.appendChild(label);
      bar.appendChild(btn);
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(bar);
      wrap.appendChild(el);
    } else {
      el.parentNode.insertBefore(btn, el.nextSibling);
    }
  });
})();
