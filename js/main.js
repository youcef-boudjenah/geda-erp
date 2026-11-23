/**
 * GEDA ERP Enterprise — Precision Client Script
 * Lenis Smooth Scroll Engine + Live 16-Module Search + Video Controls
 */

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------------------------------------------------
    // 1. Lenis Smooth Scroll Engine
    // ------------------------------------------------------------------------
    let lenis = null;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.5,
            infinite: false,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // Intercept anchor clicks for buttery smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        lenis.scrollTo(targetEl, { offset: -24 });
                    }
                }
            });
        });
    }

    // ------------------------------------------------------------------------
    // 2. Real-time Search Filter on 16 Modules Catalog
    // ------------------------------------------------------------------------
    const searchInput = document.getElementById('moduleSearchInput');
    const table = document.getElementById('modulesTable');
    const countDisplay = document.getElementById('catalogCount');

    if (searchInput && table) {
        const rows = table.querySelectorAll('tbody tr');
        const totalRows = rows.length;

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            let visibleCount = 0;

            rows.forEach((row) => {
                const text = row.textContent.toLowerCase();
                if (!query || text.includes(query)) {
                    row.style.display = '';
                    visibleCount++;
                } else {
                    row.style.display = 'none';
                }
            });

            if (countDisplay) {
                if (query) {
                    countDisplay.textContent = `${visibleCount} module(s) sur ${totalRows}`;
                } else {
                    countDisplay.textContent = `${totalRows} modules + Administration offerte`;
                }
            }
        });
    }

    // ------------------------------------------------------------------------
    // 3. Price configurator (modules and prices come from the pricing table)
    // ------------------------------------------------------------------------
    const configurator = document.getElementById('configurator');
    if (configurator && table) {
        const packPrice = Number(configurator.dataset.packPrice);
        const phone = configurator.dataset.whatsapp;
        const toNumber = (text) => Number(text.replace(/\D/g, ''));
        const money = (n) => n.toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' DA';
        const modules = [...table.querySelectorAll('tbody tr')]
            .filter((row) => row.querySelector('.td-offer'))
            .map((row) => ({
                name: row.querySelector('strong').textContent.trim(),
                catalog: toNumber(row.querySelector('.td-strike').textContent),
                offer: toNumber(row.querySelector('.td-offer').textContent),
            }));

        const list = document.getElementById('configuratorList');
        const boxes = modules.map((m) => {
            const label = document.createElement('label');
            label.className = 'cfg-item';
            const box = document.createElement('input');
            box.type = 'checkbox';
            const name = document.createElement('span');
            name.className = 'cfg-name';
            name.textContent = m.name;
            const price = document.createElement('span');
            price.className = 'cfg-price';
            price.textContent = money(m.offer);
            label.append(box, name, price);
            list.append(label);
            return box;
        });

        const out = {
            count: document.getElementById('cfgCount'),
            total: document.getElementById('cfgTotal'),
            saving: document.getElementById('cfgSaving'),
            note: document.getElementById('cfgNote'),
            whatsapp: document.getElementById('cfgWhatsapp'),
        };
        const defaultNote = out.note.textContent;

        const update = () => {
            const picked = modules.filter((m, i) => boxes[i].checked);
            const sum = picked.reduce((t, m) => t + m.offer, 0);
            const catalog = picked.reduce((t, m) => t + m.catalog, 0);
            // The pack covers every module, so it wins as soon as it costs less than the selection.
            const usePack = picked.length > 0 && sum >= packPrice;
            const total = usePack ? packPrice : sum;
            const fullCatalog = modules.reduce((t, m) => t + m.catalog, 0);

            out.count.textContent = `${picked.length} / ${modules.length}`;
            out.total.textContent = money(total);
            out.saving.textContent = money((usePack ? fullCatalog : catalog) - total);
            out.note.classList.toggle('is-pack', usePack);
            if (!picked.length) {
                out.note.textContent = defaultNote;
            } else if (usePack) {
                out.note.textContent = picked.length === modules.length
                    ? `Pack Suite Complète appliqué : ${money(sum - packPrice)} de moins qu'à la carte.`
                    : `Le Pack Suite Complète (les ${modules.length} modules) coûte moins cher que votre sélection : il est appliqué automatiquement.`;
            } else {
                out.note.textContent = `Pour ${money(packPrice - sum)} de plus, le Pack Suite Complète vous donne les ${modules.length} modules.`;
            }

            const chosen = usePack ? `Pack Suite Complète (${modules.length} modules)` : picked.map((m) => m.name).join(', ');
            const message = `Bonjour GEDA Solution, je souhaite un devis GEDA ERP pour : ${chosen}. Total indicatif : ${money(total)}.`;
            out.whatsapp.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
            out.whatsapp.classList.toggle('is-disabled', !picked.length);
            out.whatsapp.setAttribute('aria-disabled', String(!picked.length));
        };

        list.addEventListener('change', update);
        document.getElementById('cfgAll').addEventListener('click', () => { boxes.forEach((b) => { b.checked = true; }); update(); });
        document.getElementById('cfgNone').addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); update(); });
        update();
    }

    // ------------------------------------------------------------------------
    // 3. Hero Video Player Interaction
    // ------------------------------------------------------------------------
    const video = document.getElementById('heroVideo');
    if (video) {
        video.addEventListener('play', () => {
            video.classList.add('is-playing');
        });
    }

    // ------------------------------------------------------------------------
    // 4. Mobile Navigation Drawer Toggle
    // ------------------------------------------------------------------------
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileDrawer = document.getElementById('mobileDrawer');

    if (mobileToggle && mobileDrawer) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mobileDrawer.classList.toggle('is-open');
            mobileToggle.classList.toggle('is-active', isOpen);
            mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            mobileDrawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        });

        // Close drawer when clicking any link inside it
        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                mobileDrawer.classList.remove('is-open');
                mobileToggle.classList.remove('is-active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileDrawer.setAttribute('aria-hidden', 'true');
            });
        });

        // Close drawer when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileDrawer.contains(e.target) && !mobileToggle.contains(e.target)) {
                if (mobileDrawer.classList.contains('is-open')) {
                    mobileDrawer.classList.remove('is-open');
                    mobileToggle.classList.remove('is-active');
                    mobileToggle.setAttribute('aria-expanded', 'false');
                    mobileDrawer.setAttribute('aria-hidden', 'true');
                }
            }
        });
    }
});
