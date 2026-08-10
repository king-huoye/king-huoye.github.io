(() => {
    const root = document.documentElement;
    const header = document.querySelector('[data-header]');
    const progress = document.querySelector('.scroll-progress span');
    const themeToggle = document.querySelector('[data-theme-toggle]');
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const navLinks = document.querySelector('[data-nav-links]');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    let storedTheme = null;
    try {
        storedTheme = localStorage.getItem('portfolio-theme');
    } catch (_) {
        storedTheme = null;
    }
    const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    root.dataset.theme = initialTheme;

    const applyThemeMeta = () => {
        themeMeta?.setAttribute('content', root.dataset.theme === 'light' ? '#f4f1e8' : '#0b1020');
    };

    applyThemeMeta();

    themeToggle?.addEventListener('click', () => {
        const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
        root.dataset.theme = nextTheme;
        try {
            localStorage.setItem('portfolio-theme', nextTheme);
        } catch (_) {
            // The selected theme still applies for this page view.
        }
        applyThemeMeta();
    });

    const closeMenu = () => {
        menuToggle?.setAttribute('aria-expanded', 'false');
        menuToggle?.setAttribute('aria-label', '打开导航菜单');
        navLinks?.classList.remove('is-open');
    };

    menuToggle?.addEventListener('click', () => {
        const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
        menuToggle.setAttribute('aria-expanded', String(willOpen));
        menuToggle.setAttribute('aria-label', willOpen ? '关闭导航菜单' : '打开导航菜单');
        navLinks?.classList.toggle('is-open', willOpen);
    });

    navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });

    const updateScrollUI = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
        if (progress) progress.style.width = `${Math.min(ratio * 100, 100)}%`;
        header?.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    updateScrollUI();
    window.addEventListener('scroll', updateScrollUI, { passive: true });

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));

    const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    const sectionObserver = new IntersectionObserver((entries) => {
        const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;
        sectionLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${visible.target.id}`);
        });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: [0, 0.2, 0.6] });

    document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

    document.querySelectorAll('[data-year]').forEach((node) => {
        node.textContent = new Date().getFullYear();
    });
})();
