/**
 * NeoLinks Analytics Engine (Mock implementation for static site)
 * In a real application, this would send data to a backend (Node, PHP, etc.)
 */

// --- 1. SESSION TRACKING ---
const SESSION_KEY = 'neolink_sessions';

function trackVisit() {
    const startTime = Date.now();
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const deviceType = isMobile ? 'Telefon' : 'Kompyuter';

    // Store current visit info to update duration on exit
    const currentVisit = {
        id: 'visit_' + startTime + Math.random().toString(36).substr(2, 5),
        start: startTime,
        time: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString('uz-UZ'),
        device: deviceType,
        duration: 0 // Will be updated on leave
    };

    // Save initial visit
    let sessions = JSON.parse(localStorage.getItem(SESSION_KEY) || '[]');
    sessions.unshift(currentVisit); // Add new visit to top
    // Limit to last 50 visits for localStorage efficiency
    if (sessions.length > 50) sessions.pop();
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));

    // Update duration periodically (or on visibilitychange/pagehide)
    const updateDuration = () => {
        const now = Date.now();
        const durationSec = Math.floor((now - startTime) / 1000);

        let allSessions = JSON.parse(localStorage.getItem(SESSION_KEY) || '[]');
        const idx = allSessions.findIndex(s => s.id === currentVisit.id);
        if (idx !== -1) {
            allSessions[idx].duration = durationSec;
            localStorage.setItem(SESSION_KEY, JSON.stringify(allSessions));
        }
    };

    setInterval(updateDuration, 5000); // Update every 5 seconds
    window.addEventListener('visibilitychange', updateDuration);
    window.addEventListener('pagehide', updateDuration);
    window.addEventListener('beforeunload', updateDuration);
}

// --- 2. AUTHENTICATION & UI LOGIC ---
const PIN_CODE = 'lankaa';

// Open PIN modal
document.querySelectorAll('a[href="#analytics"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('analyticsPinModal').style.display = 'flex';
        document.body.style.overflow = 'hidden';
    });
});

// Close modals
function closeAnalyticsModals() {
    document.getElementById('analyticsPinModal').style.display = 'none';
    document.getElementById('analyticsDashboardModal').style.display = 'none';
    document.body.style.overflow = 'auto';
    document.getElementById('pinInputText').value = ''; // clear pin
}

// Check PIN
function checkAnalyticsPin() {
    const input = document.getElementById('pinInputText').value;
    const errorMsg = document.getElementById('pinErrorMsg');

    if (input === PIN_CODE) {
        errorMsg.style.display = 'none';
        document.getElementById('analyticsPinModal').style.display = 'none';
        showAnalyticsDashboard();
    } else {
        errorMsg.style.display = 'block';
        document.getElementById('pinInputText').value = '';
        errorMsg.classList.add('shake');
        setTimeout(() => errorMsg.classList.remove('shake'), 400);
    }
}

// Show Dashboard
function showAnalyticsDashboard() {
    const dashboard = document.getElementById('analyticsDashboardModal');
    dashboard.style.display = 'flex';
    populateDashboard();
}

// Populate Table
function populateDashboard() {
    const sessions = JSON.parse(localStorage.getItem(SESSION_KEY) || '[]');
    const totalVisitsEl = document.getElementById('totalVisitsCount');
    const phoneVisitsEl = document.getElementById('phoneVisitsCount');
    const tableBody = document.getElementById('analyticsTableBody');

    totalVisitsEl.textContent = sessions.length;

    const phoneCount = sessions.filter(s => s.device === 'Telefon').length;
    phoneVisitsEl.textContent = phoneCount;

    tableBody.innerHTML = '';

    if (sessions.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 20px;">Ma\'lumotlar hali mavjud emas.</td></tr>';
        return;
    }

    sessions.forEach(session => {
        const row = document.createElement('tr');

        // Format duration
        let durationText = '';
        if (session.duration < 60) {
            durationText = session.duration + ' soniya';
        } else {
            durationText = Math.floor(session.duration / 60) + ' daqiqa ' + (session.duration % 60) + 's';
        }

        row.innerHTML = `
            <td>${session.date}<br><small>${session.time}</small></td>
            <td><i class="fas ${session.device === 'Telefon' ? 'fa-mobile-alt' : 'fa-laptop'}"></i> ${session.device}</td>
            <td>${durationText}</td>
            <td><span class="status-indicator"></span> Onlayn</td>
        `;
        tableBody.appendChild(row);
    });
}

// Auto track on load
trackVisit();
