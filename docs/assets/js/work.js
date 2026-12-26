(() => {
    const showcase = document.querySelector('.showcase');
    const cards = [...showcase.querySelectorAll('.app-card')];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        }
        const active = [...visible].at(-1);
        showcase.style.backgroundColor = active?.dataset.bodyBg || '';
        showcase.style.setProperty('--glow', active?.dataset.bg || 'rgba(139,92,246,.12)');
    }, { rootMargin: '-20% 0px' });

    for (const card of cards) {
        observer.observe(card);
        const strip = card.querySelector('.app-screens-wrapper');
        strip.setAttribute('aria-label', card.querySelector('.app-name').textContent + ' screenshots');
        strip.setAttribute('role', 'group');
        let start, initial, dragged, direction = 1, frame, last;
        card.addEventListener('pointerdown', () => { dragged = false; });
        strip.addEventListener('pointerdown', event => {
            if (event.pointerType !== 'mouse' || event.button !== 0) return;
            start = event.clientX;
            initial = strip.scrollLeft;
            strip.setPointerCapture(event.pointerId);
            strip.classList.add('active');
        });
        strip.addEventListener('pointermove', event => {
            if (start === undefined) return;
            const delta = event.clientX - start;
            if (Math.abs(delta) > 5) dragged = true;
            strip.scrollLeft = initial - delta * 1.5;
        });
        strip.addEventListener('lostpointercapture', () => {
            start = undefined;
            strip.classList.remove('active');
        });
        card.addEventListener('click', event => {
            if (dragged || event.target.closest('a')) return;
            window.open(card.dataset.url, '_blank', 'noopener,noreferrer');
        });

        // Match the original back-and-forth motion independently of refresh rate.
        function tick(now) {
            const distance = Math.min(now - last, 50) * .054;
            if (distance >= 1) {
                const end = strip.scrollWidth - strip.clientWidth;
                if (strip.scrollLeft >= end - 1) direction = -1;
                if (strip.scrollLeft <= 0) direction = 1;
                strip.scrollLeft += Math.round(distance) * direction;
                last = now;
            }
            frame = requestAnimationFrame(tick);
        }
        let onscreen = false;
        function resume() {
            cancelAnimationFrame(frame);
            if (!onscreen || reduced.matches || strip.matches(':hover, :focus-visible, :active')) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        }
        new IntersectionObserver(([entry]) => {
            onscreen = entry.isIntersecting;
            resume();
        }).observe(strip);
        reduced.addEventListener('change', resume);
        for (const event of ['pointerenter','focus','pointerdown']) {
            strip.addEventListener(event, () => cancelAnimationFrame(frame));
        }
        for (const event of ['pointerleave','blur','pointerup','pointercancel']) {
            strip.addEventListener(event, resume);
        }
    }
})();
