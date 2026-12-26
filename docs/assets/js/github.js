(() => {
    const section = document.querySelector('#github');
    if (!section || !('IntersectionObserver' in window)) return;

    // The source links work without network access to the API or local storage.
    const key = 'meajay-public-repos-v1';
    const lifetime = 3600000;
    function render(repos) {
        const label = section.querySelector('.gh-head span');
        label.textContent = repos.length < 100 ? 'All ' + repos.length + ' repositories' : 'All repositories';
        section.querySelectorAll('[data-repo]').forEach(link => {
            const branch = repos.find(repo => repo.name === link.dataset.repo)?.branch;
            if (branch && /^[a-zA-Z0-9_-]+$/.test(branch)) {
                link.href = link.href.replace('/blob/master/', '/blob/' + branch + '/');
            }
        });
    }

    async function refresh() {
        try {
            const cached = JSON.parse(localStorage.getItem(key));
            if (cached && Date.now() - cached.time < lifetime) {
                render(cached.repos);
                return;
            }
        } catch { /* Storage may be blocked. */ }
        try {
            const response = await fetch('https://api.github.com/users/meajay/repos?per_page=100', {
                credentials: 'omit', referrerPolicy: 'no-referrer'
            });
            if (!response.ok) return;
            const repos = (await response.json()).map(repo => ({ name: repo.name, branch: repo.default_branch }));
            render(repos);
            localStorage.setItem(key, JSON.stringify({ time: Date.now(), repos }));
        } catch { /* Keep the static links when offline or rate-limited. */ }
    }

    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        refresh();
    }, { rootMargin: '400px' });
    observer.observe(section);
})();
