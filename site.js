// Runs before the page is drawn, so nothing flashes in the wrong language or colours.
// Remembers a choice only once a visitor makes one, in their own browser. Nothing is sent.
(() => {
    const root = document.documentElement;
    const german = root.lang === 'de';

    function read(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    }

    function save(key, value) {
        try {
            if (value) localStorage.setItem(key, value);
            else localStorage.removeItem(key);
        } catch { /* Private windows may refuse. The choice then lasts for this page. */ }
    }

    // ── Language: only the start page chooses by itself. A link to any other page opens that page. ──

    const languages = navigator.languages || [navigator.language];
    const preferred = read('language') || languages.map((tag) => tag.slice(0, 2).toLowerCase()).find((tag) => tag === 'de' || tag === 'en');
    if (/^\/(index\.html)?$/.test(location.pathname) && preferred === 'de') {
        location.replace(`de.html${location.search}${location.hash}`);
        return;
    }

    // ── Light and dark ──

    const themeColors = [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) => ({
        meta, color: meta.content, theme: meta.media ? 'dark' : 'light',
    }));

    function applyTheme(choice) {
        const theme = choice === 'light' || choice === 'dark' ? choice : null;
        if (theme) root.dataset.theme = theme;
        else delete root.dataset.theme;
        const chosen = themeColors.find((entry) => entry.theme === theme);
        for (const { meta, color } of themeColors) meta.content = chosen ? chosen.color : color;
    }

    applyTheme(read('theme'));

    // Built here, because without this script the buttons would do nothing.
    function themeMenu() {
        const label = german ? 'Darstellung' : 'Appearance';
        const choices = german
            ? [['', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']]
            : [['', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']];
        const menu = document.createElement('details');
        menu.className = 'menu';
        menu.innerHTML = `<summary aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg></summary><div class="menu-items"></div>`;
        const buttons = choices.map(([value, text]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = text;
            button.addEventListener('click', () => {
                save('theme', value);
                applyTheme(value);
                mark(value);
                menu.open = false;
                menu.querySelector('summary').focus();
            });
            menu.lastElementChild.append(button);
            return { button, value };
        });
        const mark = (current) => {
            for (const { button, value } of buttons) button.setAttribute('aria-pressed', String(value === current));
        };
        mark(root.dataset.theme || '');
        return menu;
    }

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelector('.nav-links').append(themeMenu());
        for (const link of document.querySelectorAll('[data-language]')) {
            link.addEventListener('click', () => save('language', link.dataset.language));
        }

        const menus = [...document.querySelectorAll('.menu')];
        document.addEventListener('click', (event) => {
            for (const menu of menus) if (!menu.contains(event.target)) menu.open = false;
        });
        document.addEventListener('keydown', (event) => {
            const open = event.key === 'Escape' && menus.find((menu) => menu.open);
            if (!open) return;
            open.open = false;
            open.querySelector('summary').focus();
        });
    });
})();
