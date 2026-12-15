// Gün 28: Merkez Verileri (Array of Objects)
const CENTERS = [
  {
    id: "merkez-1",
    name: "Merkez Kampüs Etüt & Çalışma Salonu",
    district: "Çankaya",
    capacity: 45,
    description: "Sessiz bireysel çalışma masaları, Wi-Fi ve danışman desteği."
  },
  {
    id: "merkez-2",
    name: "Teknoloji & Yazılım Laboratuvarı",
    district: "Etimesgut",
    capacity: 30,
    description: "Masaüstü bilgisayarlar, proje sunum ekranı ve grup çalışma alanı."
  },
  {
    id: "merkez-3",
    name: "Seminer ve Atölye Merkezi",
    district: "Yenimahalle",
    capacity: 60,
    description: "Haftalık seminerler, sunum provaları ve ortak çalışma salonu."
  }
];

const STORAGE_KEYS = {
  USER: "emr_active_user",
  RESERVATIONS: "emr_reservations"
};

// DOM Elemanları
const screens = document.querySelectorAll(".screen, #loginScreen");
const navMenu = document.getElementById("navMenu");
const navButtons = document.querySelectorAll(".nav-btn");
const userArea = document.getElementById("userArea");
const activeUserLabel = document.getElementById("activeUserLabel");
const welcomeUser = document.getElementById("welcomeUser");
const logoutBtn = document.getElementById("logoutBtn");

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const loginError = document.getElementById("loginError");

const centersList = document.getElementById("centersList");
const centerSelect = document.getElementById("centerSelect");
const reservationForm = document.getElementById("reservationForm");
const dateInput = document.getElementById("dateInput");
const sessionSelect = document.getElementById("sessionSelect");
const noteInput = document.getElementById("noteInput");
const reservationFeedback = document.getElementById("reservationFeedback");
const reservationsList = document.getElementById("reservationsList");

const resCountEl = document.getElementById("resCount");
const statCentersEl = document.getElementById("statCenters");
const statReservationsEl = document.getElementById("statReservations");

// Yardımcı Fonksiyonlar: localStorage
function getReservations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReservations(list) {
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
}

function getActiveUser() {
  return localStorage.getItem(STORAGE_KEYS.USER);
}

// Ekran Geçişi
function showScreen(screenId) {
  screens.forEach((sec) => {
    sec.classList.toggle("hidden", sec.id !== screenId);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.screen === screenId);
  });
}

function syncAuthUI() {
  const user = getActiveUser();
  if (user) {
    navMenu.classList.remove("hidden");
    userArea.classList.remove("hidden");
    activeUserLabel.textContent = `Kullanıcı: ${user}`;
    welcomeUser.textContent = user;
    showScreen("homeScreen");
  } else {
    navMenu.classList.add("hidden");
    userArea.classList.add("hidden");
    showScreen("loginScreen");
  }
}

function updateStats() {
  const reservations = getReservations();
  statCentersEl.textContent = CENTERS.length;
  statReservationsEl.textContent = reservations.length;
  resCountEl.textContent = reservations.length;
}

// Gün 28: Merkez Kartlarını ve Seçim Kutusunu Üretme
function renderCenters() {
  centersList.innerHTML = "";
  centerSelect.innerHTML = '<option value="">Merkez seçiniz...</option>';

  CENTERS.forEach((center) => {
    const card = document.createElement("article");
    card.className = "card center-card";
    card.innerHTML = `
      <div>
        <span class="badge">${center.district} • Kapasite: ${center.capacity} kişi</span>
        <h3>${center.name}</h3>
        <p class="muted">${center.description}</p>
      </div>
      <button type="button" class="btn btn-primary select-center-btn" data-center-id="${center.id}">
        Bu Merkezde Rezervasyon Yap
      </button>
    `;
    centersList.appendChild(card);

    const opt = document.createElement("option");
    opt.value = center.id;
    opt.textContent = `${center.name} (${center.capacity} kişi)`;
    centerSelect.appendChild(opt);
  });
}

// Gün 29: Rezervasyonları Listeleme
function renderReservations() {
  const reservations = getReservations();
  reservationsList.innerHTML = "";

  if (reservations.length === 0) {
    reservationsList.innerHTML = '<div class="card"><p class="muted">Henüz kayıtlı rezervasyonun bulunmuyor.</p></div>';
    return;
  }

  reservations.forEach((item) => {
    const row = document.createElement("div");
    row.className = "card reservation-item";
    row.innerHTML = `
      <div>
        <strong>${item.centerName}</strong>
        <p class="muted">Tarih: ${item.date} | Oturum: ${item.session} | Kullanıcı: ${item.user}</p>
        ${item.note ? `<p class="muted">Not: ${item.note}</p>` : ""}
      </div>
      <button type="button" class="btn btn-danger delete-res-btn" data-id="${item.id}">İptal Et</button>
    `;
    reservationsList.appendChild(row);
  });
}

// Olay Dinleyicileri (Events)
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    loginError.textContent = "Lütfen kullanıcı adı ve şifre gir.";
    return;
  }

  loginError.textContent = "";
  localStorage.setItem(STORAGE_KEYS.USER, username);
  loginForm.reset();
  syncAuthUI();
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
  syncAuthUI();
});

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!getActiveUser()) return;
    showScreen(btn.dataset.screen);
  });
});

document.querySelectorAll("[data-jump]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!getActiveUser()) return;
    showScreen(btn.dataset.jump);
  });
});

centersList.addEventListener("click", (e) => {
  const btn = e.target.closest(".select-center-btn");
  if (!btn) return;
  centerSelect.value = btn.dataset.centerId;
  reservationFeedback.textContent = "";
  showScreen("reservationScreen");
});

reservationForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const centerId = centerSelect.value;
  const date = dateInput.value;
  const session = sessionSelect.value;
  const note = noteInput.value.trim();

  if (!centerId || !date || !session) {
    reservationFeedback.textContent = "Lütfen merkez, tarih ve oturum alanlarını doldur.";
    reservationFeedback.className = "feedback-text error";
    return;
  }

  const selectedCenter = CENTERS.find((c) => c.id === centerId);
  const newReservation = {
    id: Date.now().toString(),
    user: getActiveUser() || "misafir",
    centerId,
    centerName: selectedCenter ? selectedCenter.name : centerId,
    date,
    session,
    note
  };

  const updated = [...getReservations(), newReservation];
  saveReservations(updated);
  updateStats();
  renderReservations();

  reservationForm.reset();
  reservationFeedback.textContent = "Rezervasyon başarıyla kaydedildi!";
  reservationFeedback.className = "feedback-text success";
});

reservationsList.addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-res-btn");
  if (!btn) return;
  const id = btn.dataset.id;
  const filtered = getReservations().filter((r) => r.id !== id);
  saveReservations(filtered);
  updateStats();
  renderReservations();
});

// Başlangıç
renderCenters();
renderReservations();
updateStats();
syncAuthUI();