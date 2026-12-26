(() => {
    const dialog = document.querySelector('.work-dialog');
    if (!dialog?.showModal) return;

    const image = dialog.querySelector('.work-gallery img');
    const counter = dialog.querySelector('.work-gallery span');
    const [previous, next] = dialog.querySelectorAll('.work-gallery button');
    const detail = dialog.querySelector('.work-detail');
    const summary = detail.querySelector('p');
    const study = document.createElement('dl');
    study.className = 'work-study';
    summary.after(study);
    const storeLink = detail.querySelector('a');
    const actions = document.createElement('div');
    actions.className = 'work-actions';
    const read = document.createElement('a');
    read.textContent = 'Read case study →';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.setAttribute('aria-live', 'polite');
    const fallback = document.createElement('input');
    fallback.readOnly = true;
    fallback.setAttribute('aria-label', 'Case study URL');
    actions.append(read, copy, fallback);
    storeLink.before(actions);

    let resetTimer;
    function resetCopy() {
        clearTimeout(resetTimer);
        fallback.hidden = true;
        copy.textContent = 'Copy link';
    }
    copy.addEventListener('click', async () => {
        const url = read.href;
        try {
            await navigator.clipboard.writeText(url);
            if (read.href !== url || !dialog.open) return;
            resetCopy();
            copy.textContent = 'Copied ✓';
            resetTimer = setTimeout(resetCopy, 2400);
        } catch {
            if (read.href !== url || !dialog.open) return;
            fallback.value = url;
            fallback.hidden = false;
            fallback.focus();
            fallback.select();
        }
    });

    // The existing project description supplies the implementation details.
    // For povo only product-level information is documented.
    const studies = {
        'com.kddi.kdla.jp': {
            challenge: 'How can occasional users buy mobile data without committing to a fixed monthly allowance?',
            approach: 'Plan design',
            outcome: 'The app has passed one million downloads on Google Play.',
            metric: 'Reach'
        },
        'com.getepic.Epic': {
            challenge: 'Subscription offers needed to vary by market across the US, UK and India.',
            implementation: 'I used feature flags to control pricing from the server and coordinated localized checkout flows for each market.',
            outcome: 'Annual subscription revenue increased by 12%.'
        },
        'in.medibuddy': {
            challenge: 'Patients needed fast access to consultations as daily interactions rose from 3,500 to 8,000.',
            implementation: 'I rebuilt on-device search using Apache Lucene so patients could find consultations faster.',
            outcome: 'Search latency fell and the app maintained a 99.9% crash-free rate during the surge.'
        },
        'com.nspira.nconnect': {
            challenge: 'Parents, teachers and administrators needed a direct way to communicate in real time.',
            outcome: 'The NConnect apps reached 50,000 downloads in four months.'
        },
        'com.circles.selfcare': {
            challenge: 'Customers needed to buy add-ons for multiple subscriptions. UI stutters also made the app feel slow.',
            implementation: 'I built checkout with 3D Secure payments and used CPU profiling to track down the causes of dropped frames.',
            outcome: 'After the performance fixes, the app dropped 30% fewer frames.'
        }
    };

    function showStudy(packageId, description) {
        const project = studies[packageId];
        summary.hidden = Boolean(project);
        summary.textContent = description;
        study.replaceChildren();
        if (!project) return;

        const sections = [
            ['Challenge', project.challenge],
            [project.approach || 'My approach', project.implementation || description],
            [project.metric || 'Result', project.outcome]
        ];
        for (const [label, text] of sections) {
            const term = document.createElement('dt');
            const definition = document.createElement('dd');
            term.textContent = label;
            definition.textContent = text;
            study.append(term, definition);
        }
    }

    let screenshots;
    let index;

    function showScreenshot(position) {
        index = (position + screenshots.length) % screenshots.length;
        image.src = screenshots[index].src;
        image.alt = screenshots[index].alt;
        counter.textContent = `${index + 1} / ${screenshots.length}`;
        counter.setAttribute('aria-label', `Screenshot ${index + 1} of ${screenshots.length}. ${image.alt}`);
    }

    previous.addEventListener('click', () => showScreenshot(index - 1));
    next.addEventListener('click', () => showScreenshot(index + 1));
    dialog.addEventListener('keydown', event => {
        if (event.target === fallback || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft') previous.click();
        if (event.key === 'ArrowRight') next.click();
    });

    // Leave vertical scrolling and pinch zoom to the browser.
    let start;
    image.draggable = false;
    image.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        image.setPointerCapture(event.pointerId);
        start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    image.addEventListener('lostpointercapture', () => { start = null; });
    image.addEventListener('pointerup', event => {
        if (event.pointerId !== start?.id) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) >= 36 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
            showScreenshot(index + (dx < 0 ? 1 : -1));
        }
    });

    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });

    document.querySelectorAll('.work-item').forEach(item => {
        const link = item.querySelector('a');
        const packageId = link.dataset.package;
        if (!studies[packageId]) return;
        const storeUrl = new URL("https://play.google.com/store/apps/details");
        storeUrl.searchParams.set("id", packageId);
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            event.preventDefault();

            screenshots = Array.from(item.querySelectorAll('li'), (caption, i) => ({
                src: `assets/images/apps/${packageId}_screen_${i}.png`,
                alt: caption.textContent
            }));
            dialog.style.setProperty('--tint', getComputedStyle(item).getPropertyValue('--tint'));
            dialog.querySelector('h3').textContent = link.textContent;
            showStudy(packageId, item.querySelector('p[hidden]').textContent);
            read.href = link.href;
            storeLink.href = storeUrl.href;
            resetCopy();
            showScreenshot(0);
            dialog.showModal();
            dialog.scrollTop = 0;
        });
    });
})();
