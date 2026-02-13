(() => {
  const path = location.pathname.toLowerCase();
  if (!path.includes('podcast-show-notes')) return;

  const notesContainer = document.getElementById('notesContent');
  const search = document.getElementById('notesSearch');
  fetch('episodes-data.json')
    .then((r) => r.json())
    .then((episodes) => {

      const escapeHtml = (str) =>
        String(str).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

      const renderItem = (item) => {
        const body = '<span>' + escapeHtml(item.text) + '</span>';
        const links = (item.links || [])
          .map((l) => '<a href="' + escapeHtml(l.href) + '" target="_blank" rel="noreferrer">' + escapeHtml(l.text || l.href) + '</a>')
          .join(' ');
        const linkWrap = links ? '<div class="item-links">' + links + '</div>' : '';
        return item.type === 'bullet'
          ? '<li>' + body + linkWrap + '</li>'
          : '<p>' + body + linkWrap + '</p>';
      };

      const render = (filter = '') => {
        const q = filter.trim().toLowerCase();
        const html = episodes
          .filter((e) => {
            if (!q) return true;
            const hay = (
              e.title + ' ' +
              Object.values(e.sections || {}).flat().map((x) => x.text || '').join(' ') + ' ' +
              Object.values(e.sections || {}).flat().map((x) => (x.links || []).map((l) => l.text + ' ' + l.href).join(' ')).join(' ')
            ).toLowerCase();
            return hay.includes(q);
          })
          .map((e) => {
            const sectionOrder = ['Bio', 'Show Links', 'Connect', 'Game Dev Advice Links', 'Summary', 'Quotes', 'Other'];
            const sectionHtml = sectionOrder
              .filter((name) => ((e.sections || {})[name] || []).length > 0)
              .map((name) => {
                const items = e.sections[name] || [];
                const bullets = items.filter((i) => i.type === 'bullet').map(renderItem).join('');
                const paras = items.filter((i) => i.type !== 'bullet').map(renderItem).join('');
                const bulletsHtml = bullets ? '<ul>' + bullets + '</ul>' : '';
                return '<section class="episode-section"><h4>' + escapeHtml(name) + '</h4>' + paras + bulletsHtml + '</section>';
              })
              .join('');
            const thumb = e.primaryThumbnail || 'assets/images/youtube-header.jpg';
            const ytCta = e.primaryYoutubeUrl
              ? '<a class="mini-yt" href="' + escapeHtml(e.primaryYoutubeUrl) + '" target="_blank" rel="noreferrer">Open Episode on YouTube</a>'
              : '';

            return (
              '<article class="episode">' +
              '<details>' +
              '<summary><img class="episode-thumb" src="' + escapeHtml(thumb) + '" alt="YouTube thumbnail for ' + escapeHtml(e.title) + '" /><h3>' + escapeHtml(e.title) + '</h3></summary>' +
              ytCta +
              sectionHtml +
              '</details>' +
              '</article>'
            );
          })
          .join('');

        notesContainer.innerHTML = html || '<p>No matching episodes found.</p>';
      };

      render();
      if (search) {
        search.addEventListener('input', (e) => render(e.target.value));
      }
    });
})();

