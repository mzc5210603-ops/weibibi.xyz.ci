/* COLORLAB · 纯前端视觉工具 · 零依赖 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* 标签切换 */
  $$('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      $$('.tab').forEach(function (t) { t.classList.remove('active'); });
      $$('.view').forEach(function (v) { v.classList.remove('active'); });
      tab.classList.add('active');
      $('#view-' + tab.getAttribute('data-tab')).classList.add('active');
    });
  });

  /* 复制 */
  $$('.cp').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.getAttribute('data-copy'));
      if (!el) return;
      var text = el.value !== undefined ? el.value : el.textContent;
      if (!text || text === '—') return;
      var done = function () { var o = btn.textContent; btn.textContent = 'OK'; setTimeout(function () { btn.textContent = o; }, 1200); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { fb(text, done); });
      else fb(text, done);
    });
  });
  function fb(t, cb) {
    var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); cb(); } catch (e) {} document.body.removeChild(ta);
  }

  /* 01 渐变 */
  var gradType = 'linear';
  function gradUpdate() {
    var a = $('#gradAngle').value, c1 = $('#gradC1').value, c2 = $('#gradC2').value;
    $('#gradAngleOut').textContent = a + '°';
    $('#gradC1Hex').textContent = c1.toUpperCase();
    $('#gradC2Hex').textContent = c2.toUpperCase();
    var css = gradType === 'linear'
      ? 'linear-gradient(' + a + 'deg, ' + c1 + ', ' + c2 + ')'
      : 'radial-gradient(circle, ' + c1 + ', ' + c2 + ')';
    $('#gradPreview').style.background = css;
    $('#gradCode').textContent = 'background: ' + css + ';';
  }
  $$('[data-grad-type]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-grad-type]').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); gradType = b.getAttribute('data-grad-type');
      $('#gradAngle').disabled = gradType === 'radial'; gradUpdate();
    });
  });
  ['#gradAngle', '#gradC1', '#gradC2'].forEach(function (id) { $(id).addEventListener('input', gradUpdate); });
  gradUpdate();

  /* 02 阴影 */
  function hexRgb(hex) {
    var h = hex.replace('#', '');
    return [parseInt(h.substr(0,2),16), parseInt(h.substr(2,2),16), parseInt(h.substr(4,2),16)];
  }
  function shadowUpdate() {
    var x = $('#shX').value, y = $('#shY').value, b = $('#shB').value, s = $('#shS').value;
    var a = ($('#shAlpha').value / 100).toFixed(2), rgb = hexRgb($('#shColor').value);
    $('#shXOut').textContent = x + 'px'; $('#shYOut').textContent = y + 'px';
    $('#shBOut').textContent = b + 'px'; $('#shSOut').textContent = s + 'px';
    $('#shAlphaOut').textContent = a;
    var css = x + 'px ' + y + 'px ' + b + 'px ' + s + 'px rgba(' + rgb.join(',') + ',' + a + ')';
    $('#shadowBox').style.boxShadow = css;
    $('#shadowCode').textContent = 'box-shadow: ' + css + ';';
  }
  ['#shX', '#shY', '#shB', '#shS', '#shAlpha', '#shColor'].forEach(function (id) { $(id).addEventListener('input', shadowUpdate); });
  shadowUpdate();

  /* 03 圆角 */
  function radiusUpdate(src) {
    var vals = {};
    $$('.rad').forEach(function (r) {
      var c = r.getAttribute('data-corner');
      if ($('#radLink').checked && src && src !== c) r.value = src === undefined ? r.value : document.querySelector('.rad[data-corner="' + src + '"]').value;
      vals[c] = r.value;
      document.querySelector('.rad-out[data-corner="' + c + '"]').textContent = r.value;
    });
    var v = [vals.tl, vals.tr, vals.br, vals.bl].map(function (x) { return x + 'px'; });
    var css = new Set(v).size === 1 ? v[0] : v.join(' ');
    $('#radiusBox').style.borderRadius = css;
    $('#radiusCode').textContent = 'border-radius: ' + css + ';';
  }
  $$('.rad').forEach(function (r) { r.addEventListener('input', function () { radiusUpdate(r.getAttribute('data-corner')); }); });
  $('#radLink').addEventListener('change', function () { if (this.checked) radiusUpdate('tl'); });

  /* 04 哈希 */
  var hashTimer;
  function hashUpdate() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(function () {
      var t = $('#hashInput').value;
      ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'].forEach(function (algo) {
        var id = 'h' + algo.replace('SHA-', '');
        if (!window.crypto || !window.crypto.subtle) { $('#' + id).textContent = '浏览器不支持'; return; }
        var buf = new TextEncoder().encode(t);
        window.crypto.subtle.digest(algo, buf).then(function (d) {
          var hex = Array.prototype.map.call(new Uint8Array(d), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
          $('#' + id).textContent = hex;
        });
      });
    }, 120);
  }
  $('#hashInput').addEventListener('input', hashUpdate); hashUpdate();

  /* 05 摩斯 */
  var MORSE = {
    A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',
    K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',
    U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',
    '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....',
    '7':'--...','8':'---..','9':'----.',
    '.':'.-.-.-',',':'--..--','?':'..--..','!':'-.-.--','/':'-..-.','@':'.--.-.','-':'-....-'
  };
  var REV = {}; Object.keys(MORSE).forEach(function (k) { REV[MORSE[k]] = k; });
  function morseEncode() {
    var t = $('#morseText').value.toUpperCase();
    $('#morseCode').value = t.split('').map(function (c) { return c === ' ' ? '/' : (MORSE[c] || ''); }).filter(Boolean).join(' ');
  }
  function morseDecode() {
    var t = $('#morseCode').value.trim();
    $('#morseText').value = t.split(/\s+/).map(function (c) { return c === '/' ? ' ' : (REV[c] || '?'); }).join('');
  }
  $('#morseEncode').addEventListener('click', morseEncode);
  $('#morseDecode').addEventListener('click', morseDecode);
  $('#morseToText').addEventListener('click', morseDecode);

  /* 06 单位换算 */
  var UNITS = {
    length:{name:'长度',base:'m',list:{'毫米':0.001,'厘米':0.01,'米':1,'千米':1000,'英寸':0.0254,'英尺':0.3048,'英里':1609.344}},
    weight:{name:'重量',base:'kg',list:{'毫克':0.000001,'克':0.001,'千克':1,'吨':1000,'盎司':0.0283495,'磅':0.453592}},
    temp:{name:'温度',base:'c',list:{'摄氏度':'c','华氏度':'f','开尔文':'k'}},
    data:{name:'数据',base:'B',list:{'字节':1,'KB':1024,'MB':1048576,'GB':1073741824,'TB':1099511627776}}
  };
  var curUnit = 'length';
  function fillUnits() {
    var list = UNITS[curUnit].list, f = $('#unitFrom'), t = $('#unitTo');
    f.innerHTML = ''; t.innerHTML = '';
    Object.keys(list).forEach(function (n) {
      f.add(new Option(n, n)); t.add(new Option(n, n));
    });
    if (list['米']) { f.value = '米'; t.value = '英尺'; }
    else if (list['千克']) { f.value = '千克'; t.value = '磅'; }
    else if (list['摄氏度']) { f.value = '摄氏度'; t.value = '华氏度'; }
    else { f.value = '字节'; t.value = 'MB'; }
    unitConvert();
  }
  function toBase(v, from) {
    var l = UNITS[curUnit].list;
    if (curUnit === 'temp') {
      if (from === '摄氏度') return v;
      if (from === '华氏度') return (v - 32) * 5 / 9;
      return v - 273.15;
    }
    return v * l[from];
  }
  function fromBase(v, to) {
    var l = UNITS[curUnit].list;
    if (curUnit === 'temp') {
      if (to === '摄氏度') return v;
      if (to === '华氏度') return v * 9 / 5 + 32;
      return v + 273.15;
    }
    return v / l[to];
  }
  function unitConvert() {
    var v = parseFloat($('#unitVal').value);
    if (isNaN(v)) { $('#unitResult').textContent = '—'; return; }
    var r = fromBase(toBase(v, $('#unitFrom').value), $('#unitTo').value);
    $('#unitResult').textContent = (Math.round(r * 1e9) / 1e9).toString();
  }
  $$('[data-unit]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-unit]').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); curUnit = b.getAttribute('data-unit'); fillUnits();
    });
  });
  ['#unitVal', '#unitFrom', '#unitTo'].forEach(function (id) { $(id).addEventListener('input', unitConvert); $(id).addEventListener('change', unitConvert); });
  $('#unitSwap').addEventListener('click', function () {
    var f = $('#unitFrom'), t = $('#unitTo'), v = f.value; f.value = t.value; t.value = v; unitConvert();
  });
  fillUnits();

  /* 07 随机 */
  $('#randGo').addEventListener('click', function () {
    var min = parseInt($('#randMin').value, 10), max = parseInt($('#randMax').value, 10), n = parseInt($('#randCount').value, 10);
    if (isNaN(min) || isNaN(max) || isNaN(n) || n < 1 || min > max) { $('#randOut').value = '参数无效'; return; }
    var pool = [], total = max - min + 1;
    if ($('#randUnique').checked && n > total) { $('#randOut').value = '数量超过可选范围'; return; }
    if ($('#randUnique').checked) {
      for (var i = min; i <= max; i++) pool.push(i);
      for (var j = pool.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var tmp = pool[j]; pool[j] = pool[k]; pool[k] = tmp; }
      $('#randOut').value = pool.slice(0, n).join('\n');
    } else {
      var out = [];
      for (var m = 0; m < n; m++) out.push(min + Math.floor(Math.random() * total));
      $('#randOut').value = out.join('\n');
    }
  });
  $('#randCopy').addEventListener('click', function () { var t = $('#randOut').value; if (t) { if (navigator.clipboard) navigator.clipboard.writeText(t); else fb(t, function () {}); } });

  /* 08 计时 */
  var timerMode = 'stopwatch', running = false, elapsed = 0, cdTotal = 0, tickHandle = null;
  function fmt(ms) {
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m) + ':' + (sec < 10 ? '0' + sec : sec);
  }
  function render() {
    if (timerMode === 'stopwatch') $('#clock').textContent = fmt(elapsed);
    else {
      var left = Math.max(0, cdTotal - elapsed);
      $('#clock').textContent = fmt(left);
      if (left <= 0) { running = false; clearInterval(tickHandle); }
    }
  }
  $$('.mode-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.mode-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); timerMode = b.getAttribute('data-mode');
      $('#countdownSet').style.display = timerMode === 'countdown' ? 'flex' : 'none';
      running = false; clearInterval(tickHandle); elapsed = 0; render();
    });
  });
  $('#timerStart').addEventListener('click', function () {
    if (running) return;
    if (timerMode === 'countdown' && elapsed === 0) {
      var m = parseInt($('#cdMin').value, 10);
      if (isNaN(m) || m <= 0) { $('#clock').textContent = '请输入分钟'; return; }
      cdTotal = m * 60000;
    }
    running = true;
    var last = Date.now();
    tickHandle = setInterval(function () {
      var now = Date.now(); elapsed += now - last; last = now; render();
    }, 100);
  });
  $('#timerPause').addEventListener('click', function () { running = false; clearInterval(tickHandle); });
  $('#timerReset').addEventListener('click', function () { running = false; clearInterval(tickHandle); elapsed = 0; cdTotal = 0; render(); });
  render();
})();
