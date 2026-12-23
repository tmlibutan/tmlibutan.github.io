const sidebar = document.querySelector('.sidebar');
const sidebarContent = document.querySelector('.sidebar-content');
const toggleButton = document.createElement('button');
toggleButton.className = 'nav-toggle';
toggleButton.type = 'button';
toggleButton.setAttribute('aria-label', 'Toggle navigation menu');
toggleButton.setAttribute('aria-expanded', 'false');
toggleButton.setAttribute('aria-controls', 'sidebar');
toggleButton.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
sidebarContent.prepend(toggleButton);

function setMenuOpen(open) {
    sidebar.classList.toggle('active', open);
    toggleButton.setAttribute('aria-expanded', open.toString());
    const icon = toggleButton.querySelector('i');
    icon.className = open ? 'fas fa-times' : 'fas fa-bars';
    icon.setAttribute('aria-hidden', 'true');
}

toggleButton.addEventListener('click', () => {
    setMenuOpen(!sidebar.classList.contains('active'));
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target)) {
        setMenuOpen(false);
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        setMenuOpen(false);
    }
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        setMenuOpen(false);
    }
});

function scrollOffset() {
    if (window.innerWidth <= 768) {
        return sidebar.offsetHeight + 12;
    }
    return 20;
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
            top: target.offsetTop - scrollOffset(),
            behavior: reduceMotion ? 'auto' : 'smooth'
        });
    });
});

const tabButtons = document.querySelectorAll('.tab-button');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        tabButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
        });
        tabPanels.forEach(panel => panel.classList.remove('active'));

        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');

        const targetPanel = document.getElementById(button.getAttribute('data-tab'));
        if (targetPanel) {
            targetPanel.classList.add('active');
        }
    });
});

function throttle(func, limit) {
    let inThrottle;
    return function () {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

function updateActiveNav() {
    const sections = [...document.querySelectorAll('section[id]')];
    const navLinks = document.querySelectorAll('.nav-link');
    if (!sections.length) return;

    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 50;
    const marker = window.scrollY + scrollOffset() + 24;
    let current = sections[0].id;

    if (atBottom) {
        current = sections[sections.length - 1].id;
    } else {
        sections.forEach(section => {
            if (section.offsetTop <= marker) current = section.id;
        });
    }

    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
}

window.addEventListener('scroll', throttle(updateActiveNav, 100));
updateActiveNav();

// Dates are parsed as local calendar dates. "2025-01-01" would otherwise
// be UTC midnight and land on the previous day in US timezones.
function parseLocalDate(isoDate) {
    const [year, month, day] = isoDate.split('-').map(Number);
    return new Date(year, month - 1, day);
}

function formatDuration(totalMonths) {
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const yearLabel = years === 1 ? 'yr' : 'yrs';
    const monthLabel = months === 1 ? 'mo' : 'mos';

    if (years > 0 && months > 0) {
        return `${years} ${yearLabel} ${months} ${monthLabel}`;
    }
    if (years > 0) {
        return `${years} ${yearLabel}`;
    }
    return `${months} ${monthLabel}`;
}

// Inclusive of the start month and the current month, matching the
// durations written on the earlier roles.
function calculateDuration(startDate, endDate = null) {
    const start = parseLocalDate(startDate);
    const end = endDate ? parseLocalDate(endDate) : new Date();

    let totalMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    totalMonths += 1;
    if (end.getDate() < start.getDate()) {
        totalMonths--;
    }

    return formatDuration(Math.max(totalMonths, 0));
}

function updateCurrentRoleDuration() {
    const currentRoleDuration = document.querySelector('#tab1 .duration');
    if (!currentRoleDuration) return;
    const startDate = '2027-01-01';
    if (new Date() < parseLocalDate(startDate)) {
        currentRoleDuration.textContent = 'Starting Jan 2027';
        return;
    }
    currentRoleDuration.textContent = `Jan 2027 — Present · ${calculateDuration(startDate)}`;
}

updateCurrentRoleDuration();
