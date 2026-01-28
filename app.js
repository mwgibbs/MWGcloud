/**
 * FIFA Watch Party RSVP Application
 * Casamigos x Thrive Atlanta
 */

// Storage key for RSVPs
const STORAGE_KEY = 'fifa_watch_party_rsvps';

/**
 * Generate a unique confirmation number
 */
function generateConfirmationNumber() {
    const prefix = 'FIFA';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
}

/**
 * Format phone number for display
 */
function formatPhoneNumber(phone) {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
}

/**
 * Validate phone number
 */
function isValidPhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10;
}

/**
 * Validate email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Get all RSVPs from storage
 */
function getRSVPs() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Error reading RSVPs from storage:', e);
        return [];
    }
}

/**
 * Save RSVP to storage
 */
function saveRSVP(rsvp) {
    try {
        const rsvps = getRSVPs();
        rsvps.push(rsvp);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps));
        return true;
    } catch (e) {
        console.error('Error saving RSVP:', e);
        return false;
    }
}

/**
 * Update RSVP in storage
 */
function updateRSVP(confirmationNumber, updates) {
    try {
        const rsvps = getRSVPs();
        const index = rsvps.findIndex(r => r.confirmationNumber === confirmationNumber);
        if (index !== -1) {
            rsvps[index] = { ...rsvps[index], ...updates };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps));
            return true;
        }
        return false;
    } catch (e) {
        console.error('Error updating RSVP:', e);
        return false;
    }
}

/**
 * Initialize RSVP form handling
 */
function initRSVPForm() {
    const form = document.getElementById('rsvp-form');
    const rsvpSection = document.getElementById('rsvp-section');
    const confirmationSection = document.getElementById('confirmation-section');
    const newRsvpBtn = document.getElementById('new-rsvp-btn');

    if (!form) return;

    // Phone number formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 10) value = value.slice(0, 10);

            if (value.length >= 6) {
                value = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6)}`;
            } else if (value.length >= 3) {
                value = `(${value.slice(0, 3)}) ${value.slice(3)}`;
            }

            e.target.value = value;
        });
    }

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get form values
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const guests = document.getElementById('guests').value;

        // Clear previous errors
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

        // Validate
        let hasErrors = false;

        if (!name) {
            document.getElementById('name').classList.add('error');
            hasErrors = true;
        }

        if (!isValidEmail(email)) {
            document.getElementById('email').classList.add('error');
            hasErrors = true;
        }

        if (!isValidPhone(phone)) {
            document.getElementById('phone').classList.add('error');
            hasErrors = true;
        }

        if (!guests) {
            document.getElementById('guests').classList.add('error');
            hasErrors = true;
        }

        if (hasErrors) return;

        // Create RSVP object
        const rsvp = {
            confirmationNumber: generateConfirmationNumber(),
            name,
            email,
            phone: formatPhoneNumber(phone),
            guests: parseInt(guests),
            rsvpDate: new Date().toISOString(),
            checkedIn: false,
            checkInTime: null
        };

        // Save RSVP
        if (saveRSVP(rsvp)) {
            // Show confirmation
            showConfirmation(rsvp);
        } else {
            alert('There was an error saving your RSVP. Please try again.');
        }
    });

    // New RSVP button
    if (newRsvpBtn) {
        newRsvpBtn.addEventListener('click', () => {
            form.reset();
            rsvpSection.classList.remove('hidden');
            confirmationSection.classList.add('hidden');
        });
    }
}

/**
 * Show confirmation screen
 */
function showConfirmation(rsvp) {
    const rsvpSection = document.getElementById('rsvp-section');
    const confirmationSection = document.getElementById('confirmation-section');

    // Update confirmation details
    document.getElementById('confirm-name').textContent = rsvp.name;
    document.getElementById('confirm-email').textContent = rsvp.email;
    document.getElementById('confirm-phone').textContent = rsvp.phone;
    document.getElementById('confirm-guests').textContent = rsvp.guests === 1 ? '1 Guest' : `${rsvp.guests} Guests`;
    document.getElementById('confirm-number').textContent = rsvp.confirmationNumber;

    // Show confirmation section
    rsvpSection.classList.add('hidden');
    confirmationSection.classList.remove('hidden');

    // Scroll to top
    window.scrollTo(0, 0);
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', initRSVPForm);
