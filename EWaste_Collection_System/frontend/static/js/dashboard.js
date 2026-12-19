// Dashboard & Rewards Animations

document.addEventListener('DOMContentLoaded', () => {
    // 1. Rewards Counter Animation
    const pointsElement = document.querySelector('.reward-points');
    if (pointsElement) {
        const targetValue = parseInt(pointsElement.textContent, 10) || 0;
        let currentValue = 0;
        const duration = 1200; // Animation duration in milliseconds
        const intervalTime = 30; // Frequency
        const step = targetValue / (duration / intervalTime);

        if (targetValue > 0) {
            const timer = setInterval(() => {
                currentValue += step;
                if (currentValue >= targetValue) {
                    pointsElement.textContent = targetValue;
                    clearInterval(timer);
                } else {
                    pointsElement.textContent = Math.floor(currentValue);
                }
            }, intervalTime);
        } else {
            pointsElement.textContent = '0';
        }
    }

    // 2. Dynamic Time-based Greeting
    const greetingText = document.querySelector('.welcome-greeting');
    if (greetingText) {
        const hour = new Date().getHours();
        let greeting = 'Welcome';
        if (hour < 12) {
            greeting = 'Good Morning';
        } else if (hour < 17) {
            greeting = 'Good Afternoon';
        } else {
            greeting = 'Good Evening';
        }
        greetingText.textContent = `${greeting}, `;
    }

    // 3. Admin Dashboard Charts (Request Status pie + E-Waste Category histogram)
    initStatusChart();
    initWasteChart();
});

// Consistent green-themed palette matching GreenByte's brand colors
const CHART_COLORS = {
    'Pending': '#ff9800',
    'Approved': '#29b6f6',
    'In Progress': '#7e57c2',
    'Scheduled': '#26a69a',
    'Completed': '#4caf50',
    'Rejected': '#ef5350',
    'Cancelled': '#9e9e9e'
};

const FALLBACK_PALETTE = [
    '#2e7d32', '#66bb6a', '#ff9800', '#29b6f6', '#7e57c2',
    '#ef5350', '#26a69a', '#ffa726', '#8d6e63', '#78909c'
];

function colorFor(label, index) {
    return CHART_COLORS[label] || FALLBACK_PALETTE[index % FALLBACK_PALETTE.length];
}

// --- Chart 1: Request Status Breakdown (Pie) ---
function initStatusChart() {
    const canvas = document.getElementById('statusChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const data = window.statusChartData || {};
    const labels = Object.keys(data);
    const values = Object.values(data);

    if (labels.length === 0) {
        renderEmptyState(canvas, 'No pickup requests yet');
        return;
    }

    const backgroundColors = labels.map((label, i) => colorFor(label, i));

    new Chart(canvas.getContext('2d'), {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: backgroundColors,
                borderColor: '#ffffff',
                borderWidth: 3,
                hoverOffset: 14,
                hoverBorderWidth: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 900,
                easing: 'easeOutQuart'
            },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 16,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { size: 12, weight: '600' },
                        color: '#333333'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(27, 94, 32, 0.95)',
                    padding: 12,
                    cornerRadius: 10,
                    titleFont: { weight: '700' },
                    callbacks: {
                        label: function (ctx) {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = total ? Math.round((ctx.parsed / total) * 100) : 0;
                            return ` ${ctx.label}: ${ctx.parsed} (${pct}%)`;
                        }
                    }
                }
            }
        }
    });
}

// --- Chart 2: E-Waste Categories (Histogram / Bar) ---
function initWasteChart() {
    const canvas = document.getElementById('wasteChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const data = window.wasteChartData || {};
    // Sort descending so the histogram reads like a ranked breakdown
    const sorted = Object.entries(data).sort((a, b) => b[1] - a[1]);
    const labels = sorted.map(entry => entry[0]);
    const values = sorted.map(entry => entry[1]);

    if (labels.length === 0) {
        renderEmptyState(canvas, 'No category data yet');
        return;
    }

    const ctx = canvas.getContext('2d');
    const barColors = labels.map((label, i) => {
        const gradient = ctx.createLinearGradient(0, 0, 0, 260);
        const base = colorFor(label, i);
        gradient.addColorStop(0, base);
        gradient.addColorStop(1, shade(base, 35));
        return gradient;
    });

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Pickup Requests',
                data: values,
                backgroundColor: barColors,
                borderRadius: 8,
                borderSkipped: false,
                maxBarThickness: 46
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 900, easing: 'easeOutQuart' },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: '#666666', font: { size: 11, weight: '600' } }
                },
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0, color: '#666666' },
                    grid: { color: 'rgba(0,0,0,0.06)' }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(27, 94, 32, 0.95)',
                    padding: 12,
                    cornerRadius: 10,
                    callbacks: {
                        label: function (ctx) { return ` ${ctx.parsed.y} request${ctx.parsed.y === 1 ? '' : 's'}`; }
                    }
                }
            }
        }
    });
}

// Lightens a hex color by `percent` (0-100) — used for bar gradients
function shade(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const r = Math.min(255, (num >> 16) + amt);
    const g = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const b = Math.min(255, (num & 0x0000FF) + amt);
    return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
}

// Friendly placeholder when a chart has no data to show
function renderEmptyState(canvas, message) {
    const wrapper = canvas.closest('div');
    if (!wrapper) return;
    wrapper.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:center; height:100%; flex-direction:column; color:#9e9e9e;">
            <div style="font-size:2.2rem; margin-bottom:8px;">📭</div>
            <p style="margin:0; font-weight:600;">${message}</p>
        </div>`;
}
