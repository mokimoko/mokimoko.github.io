// One player per page. No YouTube requests until a visitor chooses to play.
(() => {
    const albums = document.querySelectorAll('.ost-album');
    if (!albums.length || !window.HTMLDialogElement) return;
    const tiber = !!document.querySelector('.tib-char-grid');
    const prefix = tiber ? 'tib' : 'asi';
    const player = document.createElement('dialog');
    player.className = 'ost-player ' + (tiber ? 'ost-tiber' : 'ost-asi');
    player.setAttribute('aria-labelledby', 'ost-now');
    player.innerHTML = `
        <div class="ost-bar">
            <span>${tiber ? '✦ &nbsp; The Tiberian Empire' : '♫ &nbsp; ASI &nbsp; / &nbsp; Audio archive'}</span>
            <button type="button" aria-label="Close player" autofocus>×</button>
        </div>
        <div class="ost-deck">
            <div class="ost-left">
                <div class="ost-screen"></div>
                <div class="ost-controls">
                    <div><div class="ost-artist"></div><h2 id="ost-now"></h2></div>
                    <a target="_blank" rel="noopener">Open on YouTube ↗</a>
                </div>
            </div>
            <div class="ost-tracks">
                <div class="ost-meta"><strong>Tracklist</strong><span></span></div>
                <div class="ost-list"></div>
            </div>
        </div>`;
    document.body.append(player);
    const find = selector => player.querySelector(selector);
    const screen = find('.ost-screen');
    const list = find('.ost-list');
    find('button').onclick = () => player.close();
    player.addEventListener('click', event => {
        event.stopPropagation();
        if (event.target === player) player.close();
    });
    player.addEventListener('close', () => {
        screen.replaceChildren();
        list.replaceChildren();
    });

    function open(album) {
        const id = new URL(album.href).searchParams.get('list');
        const tracks = JSON.parse(album.dataset.tracks);
        const title = album.querySelector('.ost-title').textContent;
        const artist = album.querySelector('.ost-artist').textContent;
        const cover = album.querySelector('img').src;
        find('#ost-now').textContent = title;
        find('.ost-artist').textContent = artist;
        find('.ost-meta span').textContent = album.querySelector('.ost-info').textContent;
        find('a').href = album.href;
        player.classList.toggle('ost-single', !tracks.length);
        const poster = document.createElement('button');
        poster.type = 'button';
        poster.className = 'ost-poster';
        poster.setAttribute('aria-label', 'Play ' + title);
        poster.innerHTML = '<img alt=""><img alt=""><span aria-hidden="true">▶</span>';
        poster.querySelectorAll('img').forEach(img => img.src = cover);
        screen.replaceChildren(poster);

        function play(index) {
            const video = tracks[index]?.[0];
            // A local file cannot send the HTTP referrer required by the embedded player.
            if (location.protocol === 'file:') {
                window.open(video ? 'https://www.youtube.com/watch?v='+video+'&list='+id : album.href, '_blank', 'noopener');
                return;
            }
            const frame = document.createElement('iframe');
            const url = new URL('https://www.youtube-nocookie.com/embed/' + (video || 'videoseries'));
            url.search = new URLSearchParams({list:id, autoplay:1, playsinline:1});
            frame.title = title + ' on YouTube';
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            frame.src = url;
            screen.replaceChildren(frame);
            frame.focus({preventScroll:true});
        }
        poster.onclick = () => play(0);
        list.replaceChildren();
        tracks.forEach(([, name, seconds], i) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.innerHTML = '<small></small><span></span><small></small>';
            row.firstChild.textContent = String(i+1).padStart(2,'0');
            row.children[1].textContent = name;
            row.lastChild.textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
            row.onclick = () => play(i);
            list.append(row);
        });
        player.showModal();
        player.scrollTop = list.scrollTop = 0;
    }

    const menus = new Map();
    for (const card of document.querySelectorAll('.'+prefix+'-char-card')) {
        const menu = card.querySelector('.'+prefix+'-char-menu');
        if (menu) menus.set(card.querySelector('.'+prefix+'-char-name').textContent.trim(),menu);
    }
    for (const album of albums) {
        const activate = event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            event.stopPropagation();
            open(album);
        };
        album.setAttribute('aria-haspopup','dialog');
        album.addEventListener('click',activate);
        const menu = menus.get(album.dataset.character);
        if (!menu) continue;
        const link = document.createElement('a');
        link.className = 'ost-listen';
        link.href = album.href;
        link.textContent = '♫  Listen to ' + album.querySelector('.ost-title').textContent;
        link.setAttribute('aria-haspopup','dialog');
        link.addEventListener('click',activate);
        menu.insertBefore(link,menu.querySelector(':scope > :not(.ost-listen)'));
    }
})();
