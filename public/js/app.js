// === State ===
let activeAlerts = [];
let selectedRestaurant = null;

// === DOM References ===
const grid = document.getElementById('restaurant-grid');
const modalOverlay = document.getElementById('modal-overlay');
const modalName = document.getElementById('modal-restaurant-name');
const modalMeta = document.getElementById('modal-restaurant-meta');
const modalSlots = document.getElementById('modal-slots');
const alertBanner = document.getElementById('alert-banner');
const alertsSection = document.getElementById('my-alerts-section');
const alertsList = document.getElementById('alerts-list');
const datePicker = document.getElementById('date-picker');
const partySize = document.getElementById('party-size');
const timePref = document.getElementById('time-pref');
const cuisineFilter = document.getElementById('cuisine-filter');
const searchBtn = document.getElementById('search-btn');

// === Init ===
function init() {
  setDefaultDate();
  renderRestaurants(RESTAURANTS);
  bindEvents();
  loadAlerts();
}

function setDefaultDate() {
  const today = new Date();
  const next = new Date(today);
  next.setDate(today.getDate() + 1);
  datePicker.value = formatDate(next);
  datePicker.min = formatDate(today);

  // Populate alert date dropdown
  const alertDate = document.getElementById('alert-date');
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const opt = document.createElement('option');
    opt.value = formatDate(d);
    opt.textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    alertDate.appendChild(opt);
  }
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// === Render ===
function renderRestaurants(restaurants) {
  grid.innerHTML = '';

  if (restaurants.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:3rem;">No restaurants match your filters. Try broadening your search.</p>';
    return;
  }

  restaurants.forEach(r => {
    const availability = generateAvailability(r);
    const card = document.createElement('div');
    card.className = 'restaurant-card';
    card.onclick = () => openModal(r);

    card.innerHTML = `
      <div class="card-image">${r.emoji}</div>
      <div class="card-body">
        <span class="difficulty-badge ${r.difficulty}">${getDifficultyLabel(r.difficulty)}</span>
        <h3>${r.name}</h3>
        <div class="card-meta">
          ${r.tags.map(t => `<span class="card-tag">${t}</span>`).join('')}
        </div>
        <p class="card-description">${r.description}</p>
        <div class="card-availability">
          <span class="avail-dot ${availability.status}"></span>
          <span class="avail-text ${availability.status}">${availability.label}</span>
        </div>
        ${availability.slots.length > 0 ? `
          <div class="card-slots">
            ${availability.slots.slice(0, 4).map(s => `<span class="slot-chip">${s}</span>`).join('')}
            ${availability.slots.length > 4 ? `<span class="slot-chip">+${availability.slots.length - 4} more</span>` : ''}
          </div>
        ` : ''}
        <p class="booking-source">via ${r.bookingPlatform} &middot; ${r.priceRange} &middot; ${r.neighborhood}</p>
      </div>
    `;
    grid.appendChild(card);
  });
}

function getDifficultyLabel(difficulty) {
  const labels = {
    extreme: '🔴 Nearly Impossible',
    hard: '🟠 Hard to Get',
    moderate: '🟡 Moderate'
  };
  return labels[difficulty] || difficulty;
}

function generateAvailability(restaurant) {
  // Simulate availability based on difficulty
  const rand = Math.random();
  const date = datePicker.value;
  const seedNum = hashString(restaurant.id + date);

  if (restaurant.difficulty === 'extreme') {
    if (seedNum % 5 === 0) {
      return {
        status: 'limited',
        label: '1-2 slots found (cancellation)',
        slots: generateTimeSlots(1 + (seedNum % 2))
      };
    }
    return {
      status: 'unavailable',
      label: `Fully booked — avg wait: ${restaurant.avgWaitWeeks} weeks`,
      slots: []
    };
  }

  if (restaurant.difficulty === 'hard') {
    if (seedNum % 3 !== 0) {
      return {
        status: 'limited',
        label: 'Limited availability',
        slots: generateTimeSlots(2 + (seedNum % 3))
      };
    }
    return {
      status: 'unavailable',
      label: 'No tables tonight',
      slots: []
    };
  }

  // moderate
  return {
    status: 'available',
    label: 'Available',
    slots: generateTimeSlots(4 + (seedNum % 4))
  };
}

function generateTimeSlots(count) {
  const allSlots = [
    '5:00 PM', '5:15 PM', '5:30 PM', '5:45 PM',
    '6:00 PM', '6:15 PM', '6:30 PM', '6:45 PM',
    '7:00 PM', '7:15 PM', '7:30 PM', '7:45 PM',
    '8:00 PM', '8:15 PM', '8:30 PM', '8:45 PM',
    '9:00 PM', '9:15 PM', '9:30 PM', '9:45 PM'
  ];

  const timePrefVal = timePref ? timePref.value : 'any';
  let filteredSlots = allSlots;

  if (timePrefVal === 'lunch') filteredSlots = ['11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM'];
  else if (timePrefVal === 'early') filteredSlots = allSlots.slice(0, 6);
  else if (timePrefVal === 'prime') filteredSlots = allSlots.slice(6, 14);
  else if (timePrefVal === 'late') filteredSlots = allSlots.slice(14);

  const shuffled = [...filteredSlots].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length)).sort((a, b) => {
    return parseTime(a) - parseTime(b);
  });
}

function parseTime(timeStr) {
  const [time, period] = timeStr.split(' ');
  let [h, m] = time.split(':').map(Number);
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

// === Modal ===
function openModal(restaurant) {
  selectedRestaurant = restaurant;
  modalName.textContent = restaurant.name;
  modalMeta.textContent = `${restaurant.cuisine.charAt(0).toUpperCase() + restaurant.cuisine.slice(1)} · ${restaurant.neighborhood} · ${restaurant.priceRange} · via ${restaurant.bookingPlatform}`;

  const availability = generateAvailability(restaurant);

  if (availability.slots.length > 0) {
    modalSlots.innerHTML = `
      <h3 style="width:100%;margin-bottom:0.5rem;font-size:0.95rem;color:var(--text-muted);">Available times for ${new Date(datePicker.value + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}:</h3>
      ${availability.slots.map(s => `
        <button class="time-slot-btn" onclick="selectSlot(this, '${s}')">${s}</button>
      `).join('')}
      <div style="width:100%;margin-top:1rem;">
        <button class="btn-primary btn-full" id="book-btn" style="display:none;" onclick="bookReservation()">
          Book Reservation
        </button>
      </div>
    `;
  } else {
    modalSlots.innerHTML = `
      <div style="text-align:center;padding:1.5rem;color:var(--text-muted);">
        <p style="font-size:1.1rem;margin-bottom:0.25rem;">No availability on this date</p>
        <p style="font-size:0.85rem;">Set up an alert below to catch cancellations</p>
      </div>
    `;
  }

  modalOverlay.classList.add('active');
}

function selectSlot(btn, time) {
  document.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('book-btn').style.display = 'block';
  document.getElementById('book-btn').dataset.time = time;
}

function bookReservation() {
  const time = document.getElementById('book-btn').dataset.time;
  const date = datePicker.value;
  const party = partySize.value;

  modalOverlay.classList.remove('active');

  if (selectedRestaurant.bookingUrl) {
    showToast(`Redirecting to ${selectedRestaurant.bookingPlatform} to complete your ${time} reservation at ${selectedRestaurant.name}...`);
    setTimeout(() => {
      window.open(selectedRestaurant.bookingUrl, '_blank');
    }, 1500);
  } else {
    showToast(`${selectedRestaurant.name} is walk-in only. We recommend arriving by ${time} for the best chance at a table!`);
  }
}

function closeModal() {
  modalOverlay.classList.remove('active');
  selectedRestaurant = null;
}

// === Alerts ===
function setAlert() {
  const email = document.getElementById('alert-email').value;
  const phone = document.getElementById('alert-phone').value;
  const date = document.getElementById('alert-date').value;
  const timePrefVal = document.getElementById('alert-time-pref').value;

  if (!email && !phone) {
    showToast('Please enter an email or phone number for notifications.');
    return;
  }

  if (!selectedRestaurant) return;

  const alert = {
    id: Date.now(),
    restaurantId: selectedRestaurant.id,
    restaurantName: selectedRestaurant.name,
    date,
    timePref: timePrefVal,
    email,
    phone,
    createdAt: new Date().toISOString()
  };

  activeAlerts.push(alert);
  saveAlerts();
  renderAlerts();

  closeModal();

  alertBanner.style.display = 'block';
  showToast(`Cancellation alert set for ${selectedRestaurant.name}! We'll monitor for openings.`);

  // Simulate finding a cancellation after a delay (demo)
  simulateCancellationFind(alert);
}

function simulateCancellationFind(alert) {
  const delay = 15000 + Math.random() * 45000; // 15-60 seconds for demo
  setTimeout(() => {
    if (activeAlerts.find(a => a.id === alert.id)) {
      showToast(`🎉 Table found! A cancellation opened at ${alert.restaurantName}! Check your email for the booking link.`);
    }
  }, delay);
}

function cancelAlert(alertId) {
  activeAlerts = activeAlerts.filter(a => a.id !== alertId);
  saveAlerts();
  renderAlerts();
  showToast('Alert cancelled.');
}

function renderAlerts() {
  if (activeAlerts.length === 0) {
    alertsSection.style.display = 'none';
    return;
  }

  alertsSection.style.display = 'block';
  alertsList.innerHTML = activeAlerts.map(a => `
    <div class="alert-item">
      <div class="alert-item-info">
        <h4>${a.restaurantName}</h4>
        <p>${new Date(a.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${getTimePrefLabel(a.timePref)} · Notifying: ${a.email || a.phone}</p>
      </div>
      <div class="alert-status">
        <span class="status-pulse"></span>
        <span style="font-size:0.82rem;color:var(--accent-green);">Monitoring</span>
        <button class="alert-cancel-btn" onclick="cancelAlert(${a.id})">Cancel</button>
      </div>
    </div>
  `).join('');
}

function getTimePrefLabel(pref) {
  const labels = { any: 'Any time', lunch: 'Lunch', early: 'Early dinner', prime: 'Prime time', late: 'Late' };
  return labels[pref] || pref;
}

function saveAlerts() {
  localStorage.setItem('philly-alerts', JSON.stringify(activeAlerts));
}

function loadAlerts() {
  try {
    const saved = localStorage.getItem('philly-alerts');
    if (saved) {
      activeAlerts = JSON.parse(saved);
      renderAlerts();
    }
  } catch (e) {
    activeAlerts = [];
  }
}

// === Filter / Search ===
function searchAvailability() {
  let filtered = RESTAURANTS;
  const cuisine = cuisineFilter.value;

  if (cuisine !== 'all') {
    const cuisineMap = {
      american: ['american'],
      italian: ['italian'],
      japanese: ['japanese'],
      french: ['french'],
      seafood: ['seafood'],
      steakhouse: ['steakhouse'],
      byob: [],
      tasting: []
    };

    if (cuisine === 'byob') {
      filtered = filtered.filter(r => r.tags.some(t => t.toLowerCase().includes('byo')));
    } else if (cuisine === 'tasting') {
      filtered = filtered.filter(r => r.tags.some(t => t.toLowerCase().includes('tasting') || t.toLowerCase().includes('prix fixe')));
    } else if (cuisineMap[cuisine]) {
      filtered = filtered.filter(r => cuisineMap[cuisine].includes(r.cuisine));
    }
  }

  // Sort: available first, then limited, then unavailable
  filtered.sort((a, b) => {
    const order = { available: 0, limited: 1, unavailable: 2 };
    const aAvail = generateAvailability(a).status;
    const bAvail = generateAvailability(b).status;
    return (order[aAvail] || 0) - (order[bAvail] || 0);
  });

  renderRestaurants(filtered);
}

// === Toast ===
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// === Events ===
function bindEvents() {
  searchBtn.addEventListener('click', searchAvailability);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.getElementById('set-alert-btn').addEventListener('click', setAlert);
  document.getElementById('alert-dismiss').addEventListener('click', () => {
    alertBanner.style.display = 'none';
  });

  // ESC to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Refresh availability when date changes
  datePicker.addEventListener('change', searchAvailability);
}

// === Go ===
init();
