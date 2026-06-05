const Documentation = {

  mountStyle: function () {
    const style = document.createElement('link');
    style.href = 'documentation.css';
    style.rel = 'stylesheet';

    return style;
  },

  mountSidebar: function () {
    const sidebar = document.createElement('section');
    sidebar.classList.add('sidebar');

    const nav = document.querySelector('.table-of-contents ul');
    if (nav) sidebar.appendChild(nav);

    const background = document.createElement('div');
    background.classList.add('background');
    sidebar.appendChild(background);

    return sidebar;
  },

  mountContents: function () {
    const contents = document.createElement('section');
    contents.classList.add('contents');

    const background = document.createElement('div');
    background.classList.add('background');
    contents.appendChild(background);

    const svgs = document.querySelectorAll('[data-marpit-svg]');
    if (svgs.length) {

      let count = 1;
      svgs.forEach((svg, i) => {
        if (
          i == 0 ||
          i == (svgs.length - 1) ||
          (svg.querySelector('section') && svg.querySelector('section').innerHTML == '')
        ) return;

        const content = document.createElement('div');
        content.classList.add('content');
        content.setAttribute('data-content-id', `#${count}`);

        const contentImage = document.createElement('div');
        contentImage.classList.add('image');
        if (svg.querySelector('img[alt="Print"]'))
          contentImage.appendChild(svg.querySelector('img[alt="Print"]'));

        const contentMarkdown = document.createElement('div');
        contentMarkdown.classList.add('markdown');
        contentMarkdown.innerHTML = svg.querySelector('section').innerHTML;
        if (contentMarkdown.firstElementChild)
          contentMarkdown.firstElementChild.remove();

        let codes = contentMarkdown.querySelectorAll('marp-pre code, pre code');
        if (codes.length)
          codes.forEach(code => {
            let parent = code.parentElement;
            let pre = document.createElement('pre');

            contentMarkdown.insertBefore(pre, parent);

            pre.appendChild(code);
            parent.remove();
          });

        let ps = contentMarkdown.querySelectorAll('p');
        if (ps.length)
          ps.forEach(p => {
            if (p.innerHTML == '&nbsp;' || p.innerHTML == '&nbsp;<br>\n&nbsp;')
              p.remove();
          });

        let ths = contentMarkdown.querySelectorAll('th');
        if (ths.length)
          ths.forEach(th => {
            if (th.innerText.includes('Funcional'))
              th.innerText = '';
          });

        let children = Array.from(contentMarkdown.children);
        let div;
        if (children.length) {
          contentMarkdown.innerHTML = '';

          let childs = 1;
          children.forEach(child => {
            if (child.nodeName == 'H3') return;
            if (child.nodeName == 'H1' || child.nodeName == 'H2') {
              div = document.createElement('div');
              div.classList.add('item');
              div.setAttribute('data-content-item-id', `#${count}?${childs}`);
              childs++;
            }

            div.appendChild(child);

            contentMarkdown.appendChild(div);
          });
        }

        count++;

        content.appendChild(contentImage);
        content.appendChild(contentMarkdown);
        contents.appendChild(content);
      });
    }

    return contents;
  },

  mountHeader: function () {
    const header = document.createElement('header');
    header.classList.add('header');

    const menuMobile = document.createElement('button');
    menuMobile.classList.add('menu-mobile');
    menuMobile.type = 'button';
    menuMobile.innerHTML = `
      <svg class="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 12H20M4 6H20M4 18H20" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></path>
      </svg>
    `

    const logo = document.createElement('div');
    logo.classList.add('logo');
    logo.innerHTML = `
      <svg class="icon" viewBox="0 0 80 39" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M79.4559 21.0679H74.3684L74.3489 28.1826C74.3489 31.6035 77.2689 32.2993 79.4832 32.3929C79.7736 32.4046 80.0017 32.6463 80.0017 32.9387V37.5486C80.0017 37.8585 79.7483 38.1022 79.4383 38.0944C75.6062 38.0028 72.4133 36.9658 70.509 35.0107C67.8444 32.274 67.9067 29.1455 67.9262 28.8707L67.9828 9.20301C67.9828 8.90283 68.2284 8.65918 68.5286 8.65918H73.8675C74.1696 8.65918 74.4152 8.90673 74.4133 9.20886L74.3684 15.6744H79.4559C79.758 15.6744 80.0017 15.9181 80.0017 16.2202V20.5221C80.0017 20.8243 79.758 21.0679 79.4559 21.0679Z" fill="#0A4EE4"/>
        <path d="M32.6922 36.6948L32.7059 5.75477C32.7059 5.45264 32.4622 5.20898 32.1601 5.20898H26.8114C26.5093 5.20898 26.2656 5.45264 26.2656 5.75477V36.6948C26.2656 36.9969 26.5093 37.2406 26.8114 37.2406H32.1464C32.4486 37.2406 32.6922 36.9969 32.6922 36.6948Z" fill="#0A4EE4"/>
        <path d="M61.2526 24.6068C59.6153 23.9909 57.4438 23.527 55.5239 23.2112C54.5726 23.0435 53.8144 22.7999 53.2667 22.4841C52.3291 22.0066 52.3154 20.5251 53.2394 19.9872C54.288 19.2757 56.8493 19.342 57.9311 20.1412C58.3463 20.3868 58.6777 20.837 58.9155 21.375C58.9954 21.5563 59.1962 21.6498 59.3853 21.5933L64.2037 20.1256C64.5254 20.0281 64.6794 19.6655 64.5351 19.3615C63.9289 18.0769 62.9835 16.9854 61.6951 16.1219C58.549 13.851 52.0581 13.8841 49.0446 16.2388C46.3469 17.9795 45.6744 22.7434 47.7582 25.2013C49.5222 27.3065 52.3681 28.0608 55.1262 28.6417L55.1535 28.6476C56.3523 28.8347 58.4029 29.2382 59.0519 29.7177C60.0772 30.3297 59.97 31.7468 58.9876 32.4057C58.436 32.813 57.5452 33.0197 56.3386 33.0197C54.0074 33.0158 52.4499 32.1679 51.7463 30.2089C51.68 30.0257 51.4714 29.9126 51.2823 29.9633L46.4268 31.2205C46.1267 31.2985 45.9493 31.6104 46.0389 31.9067C46.5847 33.6746 47.6393 35.1404 49.185 36.1735C54.3758 39.6607 65.9541 38.766 65.7846 30.5948C65.7846 29.0004 65.3674 27.7119 64.541 26.7607C63.732 25.8309 62.6249 25.1058 61.2487 24.6068H61.2526Z" fill="#0A4EE4"/>
        <path d="M42.5212 14.8066H37.0927C36.7912 14.8066 36.5469 15.051 36.5469 15.3524V36.6945C36.5469 36.9959 36.7912 37.2402 37.0927 37.2402H42.5212C42.8227 37.2402 43.067 36.9959 43.067 36.6945V15.3524C43.067 15.051 42.8227 14.8066 42.5212 14.8066Z" fill="#0A4EE4"/>
        <path d="M39.8054 7.42062C37.8445 7.42062 36.2539 5.83006 36.2539 3.86914V7.61749C36.2539 9.57841 37.8445 11.169 39.8054 11.169C41.7663 11.169 43.3569 9.57841 43.3569 7.61749V3.86914C43.3569 5.83006 41.7663 7.42062 39.8054 7.42062Z" fill="#E64E36"/>
        <path d="M43.3451 4.20081C43.5283 2.24795 42.0937 0.51632 40.1409 0.333097C38.188 0.149873 36.4564 1.58444 36.2732 3.53729C36.0899 5.49015 37.5245 7.22177 39.4774 7.405C41.4302 7.58822 43.1618 6.15366 43.3451 4.20081Z" fill="#0A4EE4"/>
        <path d="M11.8259 14.4463C5.29409 14.4463 0 19.7404 0 26.2722C0 32.8041 5.29409 38.0982 11.8259 38.0982C18.3578 38.0982 23.6519 32.8041 23.6519 26.2722C23.6519 19.7404 18.3578 14.4463 11.8259 14.4463ZM11.8259 32.077C8.61946 32.077 6.02115 29.4787 6.02115 26.2722C6.02115 23.0657 8.61946 20.4674 11.8259 20.4674C15.0324 20.4674 17.6307 23.0657 17.6307 26.2722C17.6307 29.4787 15.0324 32.077 11.8259 32.077Z" fill="#0A4EE4"/>
      </svg>
    `

    header.appendChild(menuMobile);
    header.appendChild(logo);

    return header;
  },

  mountFooter: function () {
    const footer = document.createElement('footer');
    footer.classList.add('footer');
    footer.innerHTML = `
      <p>© 2025, Olist Ecommerce</p>
    `

    return footer;
  },

  mountChatStyle: function () {
    const style = document.createElement('link');
    style.href = 'chat.css';
    style.rel = 'stylesheet';
    return style
  },

  mountChatbot: function () {
    const chatWrapper = document.createElement('div');

    // Todo o HTML do Chat é inserido por aqui:
    chatWrapper.innerHTML = `
      <button id="chatbot-toggle-btn" class="chatbot-toggle-btn hidden">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
      </button>

      <div id="chatbot-widget-container" class="chatbot-widget-container hidden">
          <div class="chatbot-header">
              <h3>Assistente Olist</h3>
              <button id="chatbot-close-btn" class="chatbot-close-btn">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
                      <path d="M9.70710678,8.29289322 L14,12.585 L18.2928932,8.29289322 C18.6834175,7.90236893 19.3165825,7.90236893 19.7071068,8.29289322 C20.0976311,8.68341751 20.0976311,9.31658249 19.7071068,9.70710678 L15.415,14 L19.7071068,18.2928932 C20.0976311,18.6834175 20.0976311,19.3165825 19.7071068,19.7071068 C19.3165825,20.0976311 18.6834175,20.0976311 18.2928932,19.7071068 L14,15.415 L9.70710678,19.7071068 C9.31658249,20.0976311 8.68341751,20.0976311 8.29289322,19.7071068 C7.90236893,19.3165825 7.90236893,18.6834175 8.29289322,18.2928932 L12.585,14 L8.29289322,9.70710678 C7.90236893,9.31658249 7.90236893,8.68341751 8.29289322,8.29289322 C8.68341751,7.90236893 9.31658249,7.90236893 9.70710678,8.29289322 Z" fill-rule="nonzero"></path>
                  </svg>
              </button>
          </div>

          <div class="chatbot-messages-area" id="chatbot-messages-area"></div>

          <div class="chatbot-input-area">
              <textarea id="chatbot-input" placeholder="Digite sua dúvida aqui..." rows="1" autocomplete="off"></textarea>
              <button id="chatbot-send-btn" class="chatbot-send-btn">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
              </button>
          </div>
      </div>
    `;

    return chatWrapper;
  },

  setMenuMobile: function (header, sidebar) {
    if (!header || !sidebar) return;

    const menuMobile = header.querySelector('.menu-mobile');
    if (menuMobile)
      menuMobile.addEventListener('click', () => {
        sidebar.classList.add('-active');
      });

    const background = sidebar.querySelector('.background');
    if (background)
      background.addEventListener('click', () => {
        sidebar.classList.remove('-active');
      });
  },

  setTabs: function (sidebar, contents) {
    if (!sidebar || !contents) return;

    const allTabs = sidebar.querySelectorAll('a');
    const allContents = contents.querySelectorAll('.content');
    const allContentsItems = contents.querySelectorAll('.content .item');

    if (allTabs.length && allContents.length)
      allTabs.forEach(tab => {
        const tabParent = tab.parentElement;
        const tabIndex =
          Array.from(tabParent.parentElement.children).indexOf(tabParent) + (
            tabParent.nodeName == 'H3' ? 1 : 2
          );

        tab.href = `#${Number(tab.hash.replace('#', '')) - 1}?${tabIndex}`;
        tab.addEventListener('click', () => {

          allTabs.forEach(t => { t.classList.remove('-active') });
          allContents.forEach(c => { c.classList.remove('-active') });
          allContentsItems.forEach(ci => { ci.classList.remove('-active') });

          let tabContentItem = contents.querySelector(`[data-content-item-id="${tab.hash}"]`);
          if (tabContentItem) {
            let tabContent = tabContentItem.closest('[data-content-id]');
            tabContent.classList.add('-active');
            tabContentItem.classList.add('-active');
            tab.classList.add('-active');
          }

          sidebar.classList.remove('-active');
        });
      });
  },

  markFirstTab: function (sidebar) {
    if (!sidebar) return;

    const allTabs = sidebar.querySelectorAll('a');
    if (allTabs.length)
      window.location.hash == ''
        ? allTabs[0].click()
        : sidebar.querySelector(`a[href="${location.hash}"]`)
          ? sidebar.querySelector(`a[href="${location.hash}"]`).click()
          : allTabs[0].click()
  },

  init: function () {
    // 1 - PREPARA OS ELEMENTOS EM MEMÓRIA (Antes de limpar o Body)
    const style = this.mountStyle();
    const chatStyle = this.mountChatStyle();
    const header = this.mountHeader();
    const footer = this.mountFooter();
    const sidebar = this.mountSidebar();
    const contents = this.mountContents();
    const chatbot = this.mountChatbot();

    this.setMenuMobile(header, sidebar);
    this.setTabs(sidebar, contents);
    this.markFirstTab(sidebar);

    // 2 - LIMPA O CORPO ORIGINAL
    document.body.innerHTML = '';

    // 3 - INJETA O LOADER (Imediatamente para evitar tela branca, com CSS inline absoluto)
    const persistentLoader = document.createElement('div');
    persistentLoader.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background-color:#f9f8f8; z-index:999999; display:flex; justify-content:center; align-items:center; transition: opacity 0.8s ease; ';

    // Injeta a animação no próprio elemento para não depender do head
    persistentLoader.innerHTML = `
         <style>@keyframes olist-spin { 100% { transform: rotate(360deg); } }</style>
         <div style="width: 50px; height: 50px; border: 4px solid rgba(10, 78, 228, 0.2); border-top-color: #0A4EE4; border-radius: 50%; animation: olist-spin 1s linear infinite;"></div>
       `;
    document.body.appendChild(persistentLoader);

    // 4 - MONTA A INTERFACE (Por baixo do loader que cobre toda a tela)
    document.body.appendChild(style);
    document.body.appendChild(chatStyle);
    document.body.appendChild(header);
    document.body.appendChild(sidebar);
    document.body.appendChild(contents);
    document.body.appendChild(footer);

    while (chatbot.firstChild) {
      document.body.appendChild(chatbot.firstChild);
    }

    document.body.classList.add('js-loaded');

    // 5 - ESPERA 2 SEGUNDOS E REMOVE O LOADER
    setTimeout(() => {
      persistentLoader.style.opacity = '0';

      // Libera o widget de chat
      window.dispatchEvent(new Event('ChatbotDOMReady'));

      setTimeout(() => {
        persistentLoader.remove();
      }, 800);

    }, 2000);
  }
}

Documentation.init();