/**
 * FIFA Watch Party - Admin Guest List Management
 */

// Current filter state
let currentFilter = 'all';
let searchQuery = '';

/**
 * Format date for display
 */
function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    });
}

/**
 * Update statistics display
 */
function updateStats() {
    const rsvps = getRSVPs();
    const totalRsvps = rsvps.length;
    const totalGuests = rsvps.reduce((sum, r) => sum + r.guests, 0);
    const checkedIn = rsvps.filter(r => r.checkedIn).reduce((sum, r) => sum + r.guests, 0);

    document.getElementById('total-rsvps').textContent = totalRsvps;
    document.getElementById('total-guests').textContent = totalGuests;
    document.getElementById('checked-in').textContent = checkedIn;
}

/**
 * Filter and search RSVPs
 */
function getFilteredRSVPs() {
    let rsvps = getRSVPs();

    // Apply filter
    if (currentFilter === 'checked-in') {
        rsvps = rsvps.filter(r => r.checkedIn);
    } else if (currentFilter === 'not-checked-in') {
        rsvps = rsvps.filter(r => !r.checkedIn);
    }

    // Apply search
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        rsvps = rsvps.filter(r =>
            r.name.toLowerCase().includes(query) ||
            r.email.toLowerCase().includes(query) ||
            r.phone.includes(query) ||
            r.confirmationNumber.toLowerCase().includes(query)
        );
    }

    // Sort by RSVP date (newest first)
    rsvps.sort((a, b) => new Date(b.rsvpDate) - new Date(a.rsvpDate));

    return rsvps;
}

/**
 * Render guest list table
 */
function renderGuestList() {
    const tbody = document.getElementById('guest-list');
    const emptyState = document.getElementById('empty-state');
    const rsvps = getFilteredRSVPs();

    if (rsvps.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    tbody.innerHTML = rsvps.map(rsvp => `
        <tr data-confirmation="${rsvp.confirmationNumber}">
            <td>
                <button class="check-btn ${rsvp.checkedIn ? 'checked' : ''}"
                        onclick="toggleCheckIn('${rsvp.confirmationNumber}')"
                        title="${rsvp.checkedIn ? 'Uncheck' : 'Check in'}">
                    ${rsvp.checkedIn ? '✓' : ''}
                </button>
            </td>
            <td><strong>${rsvp.confirmationNumber}</strong></td>
            <td>${escapeHtml(rsvp.name)}</td>
            <td>${escapeHtml(rsvp.email)}</td>
            <td>${escapeHtml(rsvp.phone)}</td>
            <td><span class="guest-count">${rsvp.guests}</span></td>
            <td>${formatDate(rsvp.rsvpDate)}</td>
            <td>
                <span class="status-badge ${rsvp.checkedIn ? 'checked-in' : 'pending'}">
                    ${rsvp.checkedIn ? 'Checked In' : 'Pending'}
                </span>
            </td>
        </tr>
    `).join('');
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Toggle check-in status
 */
function toggleCheckIn(confirmationNumber) {
    const rsvps = getRSVPs();
    const rsvp = rsvps.find(r => r.confirmationNumber === confirmationNumber);

    if (rsvp) {
        const newStatus = !rsvp.checkedIn;
        updateRSVP(confirmationNumber, {
            checkedIn: newStatus,
            checkInTime: newStatus ? new Date().toISOString() : null
        });

        updateStats();
        renderGuestList();
    }
}

/**
 * Export guest list to CSV
 */
function exportToCSV() {
    const rsvps = getRSVPs();

    if (rsvps.length === 0) {
        alert('No RSVPs to export.');
        return;
    }

    const headers = ['Confirmation #', 'Name', 'Email', 'Phone', 'Guests', 'RSVP Date', 'Checked In', 'Check-In Time'];
    const rows = rsvps.map(r => [
        r.confirmationNumber,
        r.name,
        r.email,
        r.phone,
        r.guests,
        formatDate(r.rsvpDate),
        r.checkedIn ? 'Yes' : 'No',
        r.checkInTime ? formatDate(r.checkInTime) : ''
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `fifa-watch-party-guests-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Initialize admin page
 */
function initAdmin() {
    // Initial render
    updateStats();
    renderGuestList();

    // Search functionality
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderGuestList();
        });
    }

    // Filter buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderGuestList();
        });
    });

    // Export button
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToCSV);
    }

    // Refresh button
    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            updateStats();
            renderGuestList();
        });
    }

    // Auto-refresh every 30 seconds
    setInterval(() => {
        updateStats();
        renderGuestList();
    }, 30000);
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', initAdmin);
