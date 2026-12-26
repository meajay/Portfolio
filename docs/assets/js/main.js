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
    document.querySelectorAll('.metrics, .section > h2, .app-card, .career-bio, #skills').forEach(el => reveal.observe(el));
}

const emailButton = document.querySelector('#copy-email');
if (navigator.clipboard) {
    emailButton.hidden = false;
    emailButton.addEventListener('click', async () => {
        const status = document.querySelector('#copy-result');
        const address = document.querySelector('.email');
        try {
            await navigator.clipboard.writeText(address.textContent.trim());
            status.textContent = 'Email address copied.';
        } catch {
            const range = document.createRange();
            range.selectNodeContents(address);
            getSelection().removeAllRanges();
            getSelection().addRange(range);
            status.textContent = 'Copy the selected address using your browser’s copy command.';
        }
    });
}

const sections = Array.from(document.querySelectorAll('#links a'), link => ({
    link, section: document.querySelector(link.hash)
}));
function highlightSection() {
    const current = sections.find(({section}) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= 140 && rect.bottom > 140;
    });
    for (const entry of sections) {
        if (entry === current) entry.link.setAttribute('aria-current', 'location');
        else entry.link.removeAttribute('aria-current');
    }
}
document.addEventListener('scroll', highlightSection, { passive: true });
highlightSection();
const portrait = document.querySelector('.portrait');
if (portrait.complete && !portrait.naturalWidth) portrait.hidden = true;
portrait.addEventListener('error', () => { portrait.hidden = true; });
