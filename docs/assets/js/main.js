const menu = document.querySelector('.toggle');
const nav = document.querySelector('nav');

function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
    }
});
nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) setMenu(false);
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            reveal.unobserve(entry.target);
            if (reducedMotion.matches) continue;
            entry.target.classList.add('arrived');
            entry.target.querySelectorAll('dd span').forEach(counter => {
                const total = Number(counter.textContent);
                const start = performance.now();
                function count(now) {
                    const progress = Math.min(1, Math.max(0, (now - start) / 900));
                    counter.textContent = Math.round(total * (1 - (1-progress) ** 3));
                    if (progress < 1) requestAnimationFrame(count);
                }
                requestAnimationFrame(count);
            });
        }
    });
    document.querySelectorAll('.metrics, .section > h2, .work-item, .career-bio, #skills').forEach(el => reveal.observe(el));
}

const model = document.querySelector('#model');
if ('WebGL2RenderingContext' in window) {
    model.hidden = false;
    model.onclick = () => {
        model.textContent = 'Loading…';
        model.onclick = null;
        const script = document.createElement('script');
        script.src = 'assets/js/mascot.min.js';
        script.onerror = () => {
            model.textContent = '3D unavailable';
            model.disabled = true;
        };
        document.head.append(script);
    };
}

// Tint the page only while projects cross the middle of the viewport.
if ('IntersectionObserver' in window) {
    const active = new Set();
    const ambient = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) active.add(entry.target);
            else active.delete(entry.target);
        }
        const colors = Array.from(active, el => getComputedStyle(el).getPropertyValue('--tint'));
        const tint = colors.length > 1 ? `color-mix(in srgb, ${colors[0]}, ${colors[1]})` : colors[0];
        document.body.style.setProperty('--ambient', tint || 'var(--paper)');
    }, { rootMargin: '-120px 0px -120px 0px' });
    document.querySelectorAll('.work-item').forEach(item => ambient.observe(item));
}
