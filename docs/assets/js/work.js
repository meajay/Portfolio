(() => {
    const dialog = document.querySelector('.work-dialog');
    if (!dialog?.showModal) return;

    const image = dialog.querySelector('.work-gallery img');
    const counter = dialog.querySelector('.work-gallery span');
    const [previous, next] = dialog.querySelectorAll('.work-gallery button');
    let screenshots;
    let index;

    function showScreenshot(position) {
        index = (position + screenshots.length) % screenshots.length;
        image.src = screenshots[index].src;
        image.alt = screenshots[index].alt;
        counter.textContent = `${index + 1} / ${screenshots.length}`;
    }

    previous.addEventListener('click', () => showScreenshot(index - 1));
    next.addEventListener('click', () => showScreenshot(index + 1));
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') previous.click();
        if (event.key === 'ArrowRight') next.click();
    });

    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });

    document.querySelectorAll('.work-item').forEach(item => {
        const link = item.querySelector('a');
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            event.preventDefault();

            const packageId = new URL(link.href).searchParams.get('id');
            screenshots = Array.from(item.querySelectorAll('li'), (caption, i) => ({
                src: `assets/images/apps/${packageId}_screen_${i}.png`,
                alt: caption.textContent
            }));
            dialog.style.setProperty('--tint', getComputedStyle(item).getPropertyValue('--tint'));
            dialog.querySelector('h3').textContent = link.textContent;
            dialog.querySelector('p').textContent = item.querySelector('p[hidden]').textContent;
            dialog.querySelector('a').href = link.href;
            showScreenshot(0);
            dialog.showModal();
            dialog.scrollTop = 0;
        });
    });
})();
