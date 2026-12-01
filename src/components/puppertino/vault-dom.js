/* Local trusted renderer. No secrets, storage, networking, HTML insertion or generic RPC. */
(function () {
  'use strict';
  var rows = [],
    onlyFavorites = false;
  function send(action, id) {
    var message = { action: action };
    if (id) message.id = id;
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(message));
  }
  function render() {
    var term = document.getElementById('search').value.toLocaleLowerCase('pt-BR');
    var sort = document.getElementById('sort').value;
    var selected = rows.filter(function (r) {
      return (!onlyFavorites || r.favorite) && r.name.toLocaleLowerCase('pt-BR').includes(term);
    });
    selected.sort(function (a, b) {
      if (sort === 'created') return b.createdAt.localeCompare(a.createdAt);
      if (sort === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
      if (sort === 'favorite' && a.favorite !== b.favorite)
        return Number(b.favorite) - Number(a.favorite);
      return a.name.localeCompare(b.name, 'pt-BR');
    });
    var list = document.getElementById('rows');
    list.replaceChildren();
    selected.forEach(function (r) {
      var li = document.createElement('li'),
        button = document.createElement('button');
      button.className = 'credential p-list-row';
      button.setAttribute('aria-label', r.name + (r.favorite ? ', favorita' : ''));
      var badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = Array.from(r.name)[0] || '◈';
      badge.setAttribute('aria-hidden', 'true');
      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = r.name;
      button.append(badge, name);
      if (r.favorite) {
        var star = document.createElement('span');
        star.textContent = '★';
        star.className = 'star';
        star.setAttribute('aria-hidden', 'true');
        button.append(star);
      }
      var chevron = document.createElement('span');
      chevron.className = 'chevron';
      chevron.textContent = '›';
      chevron.setAttribute('aria-hidden', 'true');
      button.append(chevron);
      button.addEventListener('click', function () {
        send('open', r.id);
      });
      li.append(button);
      list.append(li);
    });
    document.getElementById('count').textContent =
      selected.length + (selected.length === 1 ? ' credencial' : ' credenciais');
    document.getElementById('empty').hidden = selected.length !== 0;
    document.getElementById('empty').querySelector('h2').textContent = rows.length
      ? 'Nenhum resultado encontrado.'
      : 'Nenhuma credencial cadastrada.';
    document.getElementById('all').setAttribute('aria-pressed', String(!onlyFavorites));
    document.getElementById('favorites').setAttribute('aria-pressed', String(onlyFavorites));
  }
  function receive(event) {
    try {
      var data = JSON.parse(event.data);
      if (
        !data ||
        !Array.isArray(data.rows) ||
        data.rows.length > 2000 ||
        typeof data.tokens !== 'object'
      )
        return;
      rows = data.rows.filter(function (r) {
        return typeof r.id === 'string' && typeof r.name === 'string' && r.name.length <= 200;
      });
      if (typeof data.fontScale === 'number' && Number.isFinite(data.fontScale))
        document.documentElement.style.fontSize =
          16 * Math.max(1, Math.min(3, data.fontScale)) + 'px';
      Object.keys(data.tokens).forEach(function (key) {
        if (/^--[a-z-]+$/.test(key) && typeof data.tokens[key] === 'string') {
          document.documentElement.style.setProperty(key, data.tokens[key]);
          document.body.style.setProperty(key, data.tokens[key]);
        }
      });
      document.body.classList.toggle('p-dark-mode', data.dark === true);
      render();
    } catch (_) {
      /* Reject malformed host messages without echoing payloads. */
    }
  }
  document.addEventListener('message', receive);
  window.addEventListener('message', receive);
  document.getElementById('search').addEventListener('input', render);
  document.getElementById('sort').addEventListener('change', render);
  document.getElementById('all').addEventListener('click', function () {
    onlyFavorites = false;
    render();
  });
  document.getElementById('favorites').addEventListener('click', function () {
    onlyFavorites = true;
    render();
  });
  ['add', 'first'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      send('add');
    });
  });
  document.getElementById('import').addEventListener('click', function () {
    send('backup');
  });
  document.getElementById('lock').addEventListener('click', function () {
    send('lock');
  });
  var lastActivity = 0;
  ['touchstart', 'keydown', 'input'].forEach(function (name) {
    document.addEventListener(
      name,
      function () {
        if (performance.now() - lastActivity > 1000) {
          lastActivity = performance.now();
          send('activity');
        }
      },
      { passive: true },
    );
  });
  send('ready');
})();
