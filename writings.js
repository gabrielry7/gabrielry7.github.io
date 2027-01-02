// Tabs of the About me page, and the Daily Writings read from writings.json.
(function () {
  const about = document.getElementById('about');
  const box = document.getElementById('writings');
  const tabs = document.querySelectorAll('.tabs a');
  let loaded;

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function link(text, href) {
    const a = el('a', text);
    a.href = href;
    return a;
  }
  function longDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  function load() {
    loaded = loaded || fetch('writings.json', { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    }).then(function (data) { return data.writings; });
    return loaded;
  }
  function showList(writings) {
    if (!writings.length) return box.replaceChildren(el('p', 'The first one is coming soon.'));
    const ul = el('ul', '', 'writing-list');
    writings.forEach(function (w) {
      const li = el('li');
      li.append(link(w.title, '#writings/' + w.id), el('span', longDate(w.date), 'writing-date'));
      ul.append(li);
    });
    box.replaceChildren(ul);
  }
  // A picture is one line of the text: [picture 0123456789abcdef.jpg: caption]
  const PICTURE = /^\[picture ([0-9a-f]{16}\.jpg)(?:: ?(.*))?\][ \t]*$/;
  function picture(name, caption) {
    const figure = el('figure'), img = el('img');
    img.src = 'pictures/' + name;
    img.alt = caption || '';
    figure.append(img);
    if (caption) figure.append(el('figcaption', caption));
    return figure;
  }
  function showBody(article, body) {
    let lines = [];
    function flush() {
      if (lines.length) article.append(el('p', lines.join('\n')));
      lines = [];
    }
    body.split('\n').forEach(function (line) {
      const found = line.match(PICTURE);
      if (found || !line.trim()) flush(); else lines.push(line);
      if (found) article.append(picture(found[1], found[2]));
    });
    flush();
  }
  function showOne(w) {
    const article = el('article', '', 'writing');
    article.append(el('h2', w.title), el('span', longDate(w.date), 'writing-date'));
    showBody(article, w.body);
    box.replaceChildren(article, link('← All writings', '#writings'));
  }
  async function route() {
    const [tab, id] = location.hash.slice(1).split('/');
    const writing = tab === 'writings';
    about.hidden = writing;
    box.hidden = !writing;
    tabs.forEach(function (a) {
      if (a.hash === (writing ? '#writings' : '#about')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!writing) return;
    const asked = location.hash;
    try {
      const writings = await load();
      if (location.hash !== asked) return;
      const one = id && writings.find(function (w) { return w.id === id; });
      if (one) showOne(one); else showList(writings);
    } catch (e) {
      loaded = null;
      box.replaceChildren(el('p', 'The writings could not be loaded. Please reload the page.'));
    }
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
})();
