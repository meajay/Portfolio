const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let selectedTheme;
try { selectedTheme = localStorage.getItem('portfolio-theme'); } catch {}

function applyTheme() {
    const theme = selectedTheme || (systemTheme.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    document.querySelector('#theme')?.setAttribute('aria-pressed', theme === 'dark');
}

applyTheme();
systemTheme.addEventListener('change', applyTheme);
document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('#theme');
    if (!toggle) return;
    toggle.hidden = false;
    applyTheme();
    toggle.addEventListener('click', () => {
        selectedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('portfolio-theme', selectedTheme); } catch {}
        applyTheme();
    });
});
