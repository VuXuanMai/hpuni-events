const STORAGE_KEY = "hpu_events_role_dashboards_v1";

const DEFAULT_USERS = [
  {
    name: "Vũ Xuân Mai",
    account: "233148201036",
    pass: "123456",
    role: "student",
    department: "Công nghệ thông tin",
    studentClass: "CN2301"
  },
  {
    name: "Ban Tổ Chức HPU",
    account: "btc.doanthanhnien@hpu.edu.vn",
    pass: "123456",
    role: "organizer",
    department: "Đoàn Thanh niên / Hội Sinh viên",
    studentClass: "-"
  },
  {
    name: "Quản Trị Hệ Thống",
    account: "admin@hpu.edu.vn",
    pass: "Admin@123",
    role: "admin",
    department: "Phòng Công tác Sinh viên / CNTT",
    studentClass: "-"
  }
];

const ROLE_LABELS = {
  student: "Sinh viên",
  organizer: "Ban tổ chức",
  admin: "Quản trị"
};

const ROLE_DEFAULT_ACCOUNTS = {
  student: "233148201036",
  organizer: "btc.doanthanhnien@hpu.edu.vn",
  admin: "admin@hpu.edu.vn"
};

function buildTicketCode(ev) {
  return `HPU-EV${String(ev.id).padStart(3, "0")}-${ev.dateShort.replace("/", "")}`;
}

function seedInitialRegistrations(events) {
  const sampleStudents = [
    { code: "233148201036", name: "Vũ Xuân Mai" },
    { code: "233148201037", name: "Ngô Phương Nam" },
    { code: "233148201038", name: "Vũ Thị Ngọc Diện" },
    { code: "233148201039", name: "Phạm Văn Lộc" },
    { code: "233148201040", name: "Vũ Văn Thực" },
    { code: "233148201041", name: "Nguyễn Minh Anh" }
  ];

  const list = [];
  events
    .filter((e) => e.status === "Đã duyệt")
    .forEach((ev, eIdx) => {
      for (let i = 0; i < 3; i++) {
        const st = sampleStudents[(eIdx + i) % sampleStudents.length];
        list.push({
          eventId: ev.id,
          studentCode: st.code,
          studentName: st.name,
          ticketCode: `${buildTicketCode(ev)}-${st.code.slice(-4)}`,
          checkedIn: i === 0
        });
      }
    });
  return list;
}

const DEFAULT_EVENTS = [
  {
    id: 1,
    title: "Hội thảo Chuyển đổi số trong giáo dục",
    category: "Hội thảo",
    day: "05",
    month: "Th12",
    dateShort: "05/12",
    isoDate: "2026-12-05",
    location: "Hội trường A1",
    registered: 164,
    capacity: 200,
    status: "Đã duyệt",
    registrationOpen: true,
    rejectReason: ""
  },
  {
    id: 2,
    title: "Ngày hội việc làm Hải Phòng 2026",
    category: "Việc làm",
    day: "12",
    month: "Th12",
    dateShort: "12/12",
    isoDate: "2026-12-12",
    location: "Sân trường cơ sở chính",
    registered: 312,
    capacity: 500,
    status: "Đã duyệt",
    registrationOpen: true,
    rejectReason: ""
  },
  {
    id: 3,
    title: "Đêm nhạc Giai điệu tuổi trẻ",
    category: "Văn nghệ",
    day: "18",
    month: "Th12",
    dateShort: "18/12",
    isoDate: "2026-12-18",
    location: "Nhà đa năng",
    registered: 300,
    capacity: 300,
    status: "Đã duyệt",
    registrationOpen: true,
    rejectReason: ""
  },
  {
    id: 4,
    title: "Giải bóng đá sinh viên các khoa",
    category: "Thể thao",
    day: "20",
    month: "Th12",
    dateShort: "20/12",
    isoDate: "2026-12-20",
    location: "Sân vận động trường",
    registered: 96,
    capacity: 160,
    status: "Đã duyệt",
    registrationOpen: true,
    rejectReason: ""
  },
  {
    id: 5,
    title: "Workshop Làm CV và phỏng vấn",
    category: "Việc làm",
    day: "25",
    month: "Th12",
    dateShort: "25/12",
    isoDate: "2026-12-25",
    location: "Phòng B2.01",
    registered: 21,
    capacity: 60,
    status: "Đã duyệt",
    registrationOpen: true,
    rejectReason: ""
  },
  {
    id: 6,
    title: "Cuộc thi Lập trình ĐHHP Code Cup",
    category: "Hội thảo",
    day: "08",
    month: "Th01",
    dateShort: "08/01",
    isoDate: "2027-01-08",
    location: "Phòng máy C3",
    registered: 0,
    capacity: 80,
    status: "Chờ duyệt",
    registrationOpen: true,
    rejectReason: ""
  }
];

function createInitialState() {
  const events = structuredClone(DEFAULT_EVENTS);
  return {
    session: {
      loggedIn: false,
      role: "student",
      account: "233148201036"
    },
    users: structuredClone(DEFAULT_USERS),
    categories: ["Hội thảo", "Việc làm", "Văn nghệ", "Thể thao"],
    locations: [
      "Hội trường A1",
      "Sân trường cơ sở chính",
      "Nhà đa năng",
      "Sân vận động trường",
      "Phòng B2.01",
      "Phòng máy C3"
    ],
    events,
    registrations: seedInitialRegistrations(events),
    waitlists: {},
    logs: [
      { time: "08:30", text: "Khởi tạo hệ thống Sự kiện ĐH Hải Phòng với 6 sự kiện mẫu." }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const events = Array.isArray(parsed.events) ? parsed.events : structuredClone(DEFAULT_EVENTS);
    const registrations =
      Array.isArray(parsed.registrations) && parsed.registrations.length > 0
        ? parsed.registrations
        : seedInitialRegistrations(events);

    return {
      ...createInitialState(),
      ...parsed,
      users:
        Array.isArray(parsed.users) && parsed.users.length > 0
          ? parsed.users
          : structuredClone(DEFAULT_USERS),
      session: {
        loggedIn: Boolean(parsed.session?.loggedIn),
        role: ["student", "organizer", "admin"].includes(parsed.session?.role)
          ? parsed.session.role
          : "student",
        account: parsed.session?.account || "233148201036"
      },
      events,
      registrations,
      waitlists: parsed.waitlists && typeof parsed.waitlists === "object" ? parsed.waitlists : {},
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length
          ? parsed.categories
          : ["Hội thảo", "Việc làm", "Văn nghệ", "Thể thao"],
      locations:
        Array.isArray(parsed.locations) && parsed.locations.length
          ? parsed.locations
          : [
              "Hội trường A1",
              "Sân trường cơ sở chính",
              "Nhà đa năng",
              "Sân vận động trường",
              "Phòng B2.01",
              "Phòng máy C3"
            ],
      logs: Array.isArray(parsed.logs)
        ? parsed.logs
        : [{ time: "08:30", text: "Khởi tạo hệ thống Sự kiện ĐH Hải Phòng." }]
    };
  } catch {
    return createInitialState();
  }
}

let appState = loadState();
let selectedLoginRole = appState.session.role || "student";
let activeCategory = "Tất cả";
let searchQuery = "";
let statusFilter = "ALL";
let selectedOrganizerEventId = null;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function addLog(message) {
  const now = new Date();
  const time = now.toTimeString().slice(0, 5);
  appState.logs.unshift({ time, text: message });
  if (appState.logs.length > 25) appState.logs.length = 25;
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function getCurrentStudentCode() {
  if (appState.session.role === "student" && appState.session.account) {
    return appState.session.account.trim();
  }
  return "233148201036";
}

// ==================== ĐĂNG NHẬP, ĐĂNG KÝ & CHUYỂN MÀN HÌNH VAI TRÒ ====================
function setAuthMode(mode) {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const brandSub = document.querySelector(".login-brand p");
  if (!loginForm || !registerForm) return;

  if (mode === "register") {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    if (brandSub) brandSub.textContent = "Đăng ký tài khoản tham gia Sự kiện ĐH Hải Phòng";
  } else {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
    if (brandSub) brandSub.textContent = "Hệ thống Quản lý Sự kiện Sinh viên (HPU Events)";
  }
}

document.getElementById("switch-to-register-btn")?.addEventListener("click", () => {
  setAuthMode("register");
});

document.getElementById("switch-to-login-btn")?.addEventListener("click", () => {
  setAuthMode("login");
});

function applyRolePickUI(role) {
  selectedLoginRole = role;
  const roleSelect = document.getElementById("login-role-select");
  if (roleSelect && roleSelect.value !== role) {
    roleSelect.value = role;
  }

  const labelEl = document.getElementById("login-account-label");
  const accountInput = document.getElementById("login-account");
  if (role === "student") {
    if (labelEl) labelEl.textContent = "EMAIL ĐỊNH DANH / MÃ SINH VIÊN";
    if (accountInput) accountInput.placeholder = "Nhập email hoặc mã sinh viên...";
  } else if (role === "organizer") {
    if (labelEl) labelEl.textContent = "EMAIL ĐỊNH DANH BAN TỔ CHỨC";
    if (accountInput) accountInput.placeholder = "Nhập email Ban tổ chức...";
  } else {
    if (labelEl) labelEl.textContent = "EMAIL ĐỊNH DANH QUẢN TRỊ";
    if (accountInput) accountInput.placeholder = "Nhập email Quản trị...";
  }
}

document.getElementById("login-role-select")?.addEventListener("change", (e) => {
  applyRolePickUI(e.target.value);
});

document.getElementById("forgot-password-btn")?.addEventListener("click", () => {
  const sampleInfo = DEFAULT_USERS.map(
    (u) => `${ROLE_LABELS[u.role]}: ${u.account} / ${u.pass}`
  ).join(" | ");
  showToast(`Tài khoản mẫu — ${sampleInfo}`);
});

document.getElementById("register-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("reg-role-select").value;
  const fullName = document.getElementById("reg-fullname").value.trim();
  const account = document.getElementById("reg-account").value.trim();
  const department = document.getElementById("reg-department").value.trim();
  const studentClass = document.getElementById("reg-class")?.value.trim() || "-";
  const password = document.getElementById("reg-password").value;

  if (!fullName || !account || !department || !password) return;

  if (!Array.isArray(appState.users)) appState.users = [];
  appState.users.push({
    role,
    name: fullName,
    account,
    department,
    studentClass,
    pass: password
  });

  appState.session = {
    loggedIn: true,
    role,
    account,
    fullName,
    department,
    studentClass
  };

  addLog(
    `Đăng ký tài khoản mới cho ${fullName} (${account}) - Lớp ${studentClass}, ${department} - vai trò ${ROLE_LABELS[role]}.`
  );
  saveState();
  e.target.reset();
  setAuthMode("login");
  syncScreenBySession();
  renderAll();
  showToast(`Đăng ký thành công! Chào ${fullName} (${studentClass}).`);
});

document.getElementById("login-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("login-role-select")?.value || selectedLoginRole;
  const rawAccount = document.getElementById("login-account")?.value.trim() || "";
  const rawPassword = document.getElementById("login-password")?.value || "";

  const matchedUser = (appState.users || []).find(
    (u) => u.account.toLowerCase() === rawAccount.toLowerCase()
  );

  if (matchedUser && matchedUser.pass !== rawPassword) {
    showToast("Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.");
    return;
  }

  const finalRole = matchedUser ? matchedUser.role : role;
  const finalAccount = rawAccount || ROLE_DEFAULT_ACCOUNTS[finalRole];

  appState.session = {
    loggedIn: true,
    role: finalRole,
    account: finalAccount,
    fullName: matchedUser?.name || "",
    department: matchedUser?.department || "",
    studentClass: matchedUser?.studentClass || ""
  };
  addLog(`Đăng nhập với vai trò ${ROLE_LABELS[finalRole]} (${finalAccount}).`);
  saveState();
  syncScreenBySession();
  renderAll();
  showToast(`Chào mừng bạn vào Dashboard ${ROLE_LABELS[finalRole]}!`);
});

document.getElementById("logout-btn")?.addEventListener("click", () => {
  appState.session.loggedIn = false;
  saveState();
  setAuthMode("login");
  syncScreenBySession();
});

document.getElementById("reset-demo-btn")?.addEventListener("click", () => {
  if (!confirm("Khôi phục lại dữ liệu mẫu ban đầu?")) return;
  const keepSession = { ...appState.session };
  appState = createInitialState();
  appState.session = keepSession;
  selectedOrganizerEventId = null;
  document.getElementById("attendees-panel")?.classList.add("hidden");
  resetOrganizerForm();
  saveState();
  renderAll();
  showToast("Đã khôi phục dữ liệu mẫu.");
});

function syncScreenBySession() {
  const loginScreen = document.getElementById("login-screen");
  const appScreen = document.getElementById("app-screen");
  if (!loginScreen || !appScreen) return;

  if (!appState.session.loggedIn) {
    loginScreen.classList.remove("hidden");
    appScreen.classList.add("hidden");
    applyRolePickUI(selectedLoginRole);
    return;
  }

  loginScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");

  const currentRole = appState.session.role || "student";
  const badgeEl = document.getElementById("active-role-badge");
  const userEl = document.getElementById("current-user-display");
  if (badgeEl) badgeEl.textContent = ROLE_LABELS[currentRole] || "Sinh viên";
  if (userEl) userEl.textContent = appState.session.account;

  document.querySelectorAll(".role-dashboard").forEach((sec) => sec.classList.add("hidden"));
  const targetDash = document.getElementById(`dashboard-${currentRole}`);
  if (targetDash) targetDash.classList.remove("hidden");
}

// ==================== TÌM KIẾM & LỌC ====================
document.getElementById("search-input")?.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderStudentEvents();
});

document.getElementById("student-status-filter")?.addEventListener("change", (e) => {
  statusFilter = e.target.value;
  renderStudentEvents();
});

function renderCategoryPills() {
  const container = document.getElementById("category-pills");
  if (!container) return;
  const allCats = ["Tất cả", ...appState.categories];
  if (!allCats.includes(activeCategory)) activeCategory = "Tất cả";

  container.innerHTML = allCats
    .map(
      (cat) =>
        `<button type="button" class="pill ${cat === activeCategory ? "active" : ""}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
    )
    .join("");

  container.querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCategory = pill.dataset.category;
      renderCategoryPills();
      renderStudentEvents();
    });
  });
}

function syncOrganizerSelects() {
  const catSelect = document.getElementById("ev-category");
  const locSelect = document.getElementById("ev-location");
  if (!catSelect || !locSelect) return;
  const prevCat = catSelect.value;
  const prevLoc = locSelect.value;

  catSelect.innerHTML = appState.categories
    .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
    .join("");
  locSelect.innerHTML = appState.locations
    .map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`)
    .join("");

  if (appState.categories.includes(prevCat)) catSelect.value = prevCat;
  if (appState.locations.includes(prevLoc)) locSelect.value = prevLoc;
}

// ==================== 1. DASHBOARD SINH VIÊN ====================
function renderStudentEvents() {
  const grid = document.getElementById("student-events-grid");
  if (!grid) return;
  const studentCode = getCurrentStudentCode();
  const approvedEvents = appState.events.filter((ev) => ev.status === "Đã duyệt");

  const myTicketCount = appState.registrations.filter((r) => r.studentCode === studentCode).length;
  const myWaitCount = Object.values(appState.waitlists).filter(
    (list) => Array.isArray(list) && list.includes(studentCode)
  ).length;

  const kpiEvents = document.getElementById("stu-kpi-events");
  const kpiTickets = document.getElementById("stu-kpi-tickets");
  const kpiWait = document.getElementById("stu-kpi-waitlist");
  if (kpiEvents) kpiEvents.textContent = approvedEvents.length;
  if (kpiTickets) kpiTickets.textContent = myTicketCount;
  if (kpiWait) kpiWait.textContent = myWaitCount;

  const filtered = approvedEvents.filter((ev) => {
    const matchCat = activeCategory === "Tất cả" || ev.category === activeCategory;
    const matchText =
      !searchQuery ||
      ev.title.toLowerCase().includes(searchQuery) ||
      ev.location.toLowerCase().includes(searchQuery) ||
      ev.category.toLowerCase().includes(searchQuery);

    const isJoined = appState.registrations.some(
      (r) => r.eventId === ev.id && r.studentCode === studentCode
    );
    const waitList = appState.waitlists[ev.id] || [];
    const inWaitlist = waitList.includes(studentCode);
    const isFull = ev.registered >= ev.capacity || !ev.registrationOpen;

    let matchStatus = true;
    if (statusFilter === "JOINED") matchStatus = isJoined;
    if (statusFilter === "WAITLIST") matchStatus = inWaitlist;
    if (statusFilter === "AVAILABLE") matchStatus = !isJoined && !isFull;

    return matchCat && matchText && matchStatus;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card empty-note">Không tìm thấy sự kiện phù hợp.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((ev) => {
      const percent = ev.capacity > 0 ? Math.min(100, Math.round((ev.registered / ev.capacity) * 100)) : 0;
      const isJoined = appState.registrations.some(
        (r) => r.eventId === ev.id && r.studentCode === studentCode
      );
      const waitList = appState.waitlists[ev.id] || [];
      const inWaitlist = waitList.includes(studentCode);
      const isFull = ev.registered >= ev.capacity;

      let leftLabel = `${ev.registered}/${ev.capacity} đã đăng ký`;
      let actionHtml = `<button type="button" class="btn-navy" onclick="handleStudentAction(${ev.id})">Đăng<br />ký</button>`;

      if (isJoined) {
        actionHtml = `
          <div class="card-btn-group">
            <button type="button" class="btn-navy registered" onclick="openQrModalByEvent(${ev.id}, false)">Vé QR</button>
            <button type="button" class="btn-soft-danger" onclick="cancelRegistration(${ev.id})">Hủy</button>
          </div>
        `;
      } else if (!ev.registrationOpen) {
        leftLabel = `Đã đóng<br />đăng ký`;
        actionHtml = `<button type="button" class="btn-outline btn-sm" disabled>Đã đóng</button>`;
      } else if (inWaitlist) {
        const pos = waitList.indexOf(studentCode) + 1;
        leftLabel = `Hàng chờ #${pos} (${waitList.length})`;
        actionHtml = `<button type="button" class="btn-soft-danger" onclick="leaveWaitlist(${ev.id})">Rời chờ</button>`;
      } else if (isFull) {
        leftLabel = `Đã đủ<br />chỗ (${waitList.length} chờ)`;
        actionHtml = `<button type="button" class="btn-navy" onclick="handleStudentAction(${ev.id})">Vào danh sách<br />chờ</button>`;
      }

      return `
        <article class="event-card">
          <div class="date-box">
            <span class="date-day">${escapeHtml(ev.day)}</span>
            <span class="date-month">${escapeHtml(ev.month)}</span>
          </div>
          <div class="event-body">
            <h3 class="event-title">${escapeHtml(ev.title)}</h3>
            <p class="event-sub">${escapeHtml(ev.category)} · ${escapeHtml(ev.location)}</p>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${percent}%;"></div>
            </div>
            <div class="event-footer">
              <span class="reg-count">${leftLabel}</span>
              ${actionHtml}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function handleStudentAction(eventId) {
  const ev = appState.events.find((item) => item.id === eventId);
  if (!ev || ev.status !== "Đã duyệt") return;
  if (!ev.registrationOpen) {
    showToast("Sự kiện này đã đóng đăng ký.");
    return;
  }

  const studentCode = getCurrentStudentCode();
  const existing = appState.registrations.find(
    (r) => r.eventId === eventId && r.studentCode === studentCode
  );
  if (existing) {
    openQrModal(ev, existing, false);
    return;
  }

  if (ev.registered < ev.capacity) {
    ev.registered += 1;
    const ticket = {
      eventId: ev.id,
      studentCode,
      studentName: studentCode === "233148201036" ? "Vũ Xuân Mai" : appState.session.fullName || "Sinh viên HPU",
      ticketCode: `${buildTicketCode(ev)}-${studentCode.slice(-4)}`,
      checkedIn: false
    };
    appState.registrations.push(ticket);
    addLog(`SV ${studentCode} đăng ký sự kiện "${ev.title}".`);
    saveState();
    renderAll();
    openQrModal(ev, ticket, true);
  } else {
    if (!appState.waitlists[eventId]) appState.waitlists[eventId] = [];
    if (!appState.waitlists[eventId].includes(studentCode)) {
      appState.waitlists[eventId].push(studentCode);
      addLog(`SV ${studentCode} vào danh sách chờ sự kiện "${ev.title}".`);
      saveState();
      renderAll();
      showToast(`Đã vào danh sách chờ (#${appState.waitlists[eventId].length}).`);
    }
  }
}

function cancelRegistration(eventId) {
  const ev = appState.events.find((item) => item.id === eventId);
  const studentCode = getCurrentStudentCode();
  if (!ev) return;

  const idx = appState.registrations.findIndex(
    (r) => r.eventId === eventId && r.studentCode === studentCode
  );
  if (idx === -1) return;

  appState.registrations.splice(idx, 1);
  ev.registered = Math.max(0, ev.registered - 1);

  const waitQueue = appState.waitlists[eventId] || [];
  if (waitQueue.length > 0 && ev.registered < ev.capacity) {
    const promotedCode = waitQueue.shift();
    ev.registered += 1;
    appState.registrations.push({
      eventId: ev.id,
      studentCode: promotedCode,
      studentName: "Sinh viên HPU",
      ticketCode: `${buildTicketCode(ev)}-${promotedCode.slice(-4)}`,
      checkedIn: false
    });
    addLog(`SV ${promotedCode} được đôn từ danh sách chờ lên có vé "${ev.title}".`);
  }

  addLog(`SV ${studentCode} hủy đăng ký sự kiện "${ev.title}".`);
  saveState();
  renderAll();
  showToast("Đã hủy đăng ký sự kiện.");
}

function leaveWaitlist(eventId) {
  const studentCode = getCurrentStudentCode();
  const waitQueue = appState.waitlists[eventId] || [];
  appState.waitlists[eventId] = waitQueue.filter((code) => code !== studentCode);
  saveState();
  renderAll();
  showToast("Đã rời khỏi danh sách chờ.");
}

function renderMyTickets() {
  const container = document.getElementById("my-tickets-list");
  if (!container) return;
  const studentCode = getCurrentStudentCode();

  const myRegs = appState.registrations.filter((r) => r.studentCode === studentCode);
  const myWaitEventIds = Object.entries(appState.waitlists)
    .filter(([, list]) => Array.isArray(list) && list.includes(studentCode))
    .map(([id]) => Number(id));

  if (myRegs.length === 0 && myWaitEventIds.length === 0) {
    container.innerHTML = `<p class="empty-note">Sinh viên ${escapeHtml(studentCode)} chưa có vé hoặc lượt chờ nào.</p>`;
    return;
  }

  const regHtml = myRegs.map((reg) => {
    const ev = appState.events.find((e) => e.id === reg.eventId);
    if (!ev) return "";
    const statusText = reg.checkedIn ? "Đã check-in" : "Chưa check-in";
    const badgeClass = reg.checkedIn ? "status-approved" : "status-pending";
    return `
      <div class="ticket-row">
        <div>
          <div class="ticket-title">${escapeHtml(ev.title)}</div>
          <div class="ticket-sub">Mã vé: <strong>${escapeHtml(reg.ticketCode)}</strong> · ${escapeHtml(ev.dateShort)} · ${escapeHtml(ev.location)}</div>
        </div>
        <div class="row-actions">
          <span class="status-badge ${badgeClass}">${statusText}</span>
          <button type="button" class="btn-navy btn-sm" onclick="openQrModalByEvent(${ev.id}, false)">Xem QR</button>
          <button type="button" class="btn-soft-danger" onclick="cancelRegistration(${ev.id})">Hủy vé</button>
        </div>
      </div>
    `;
  });

  const waitHtml = myWaitEventIds.map((evId) => {
    const ev = appState.events.find((e) => e.id === evId);
    if (!ev) return "";
    const pos = (appState.waitlists[evId] || []).indexOf(studentCode) + 1;
    return `
      <div class="ticket-row">
        <div>
          <div class="ticket-title">${escapeHtml(ev.title)}</div>
          <div class="ticket-sub">Vị trí danh sách chờ: <strong>#${pos}</strong> · ${escapeHtml(ev.dateShort)}</div>
        </div>
        <div class="row-actions">
          <span class="status-badge status-pending">Danh sách chờ</span>
          <button type="button" class="btn-soft-danger" onclick="leaveWaitlist(${ev.id})">Rời chờ</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = [...regHtml, ...waitHtml].join("");
}

// ==================== MODAL VÉ QR & QUÉT CHECK-IN ====================
function openQrModalByEvent(eventId, isNew) {
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev) return;
  const studentCode = getCurrentStudentCode();
  const reg = appState.registrations.find(
    (r) => r.eventId === eventId && r.studentCode === studentCode
  ) || {
    eventId: ev.id,
    studentCode,
    studentName: "Sinh viên HPU",
    ticketCode: `${buildTicketCode(ev)}-${studentCode.slice(-4)}`,
    checkedIn: false
  };
  openQrModal(ev, reg, isNew);
}

function openQrModal(ev, reg, isNew) {
  document.getElementById("qr-status-badge").textContent = isNew
    ? "Đã xác nhận đăng ký"
    : "Vé tham gia sự kiện";
  document.getElementById("qr-event-title").textContent = ev.title;
  document.getElementById("qr-event-meta").textContent = `${ev.category} · ${ev.dateShort} · ${ev.location}`;
  document.getElementById("qr-ticket-code").textContent = reg.ticketCode;
  document.getElementById("qr-checkin-state").textContent = reg.checkedIn
    ? "Trạng thái: Đã check-in"
    : "Trạng thái: Chưa check-in";

  drawPseudoQr(`${reg.ticketCode}|${reg.studentCode}|${ev.id}`);
  document.getElementById("qr-modal").classList.remove("hidden");
}

function closeQrModal() {
  document.getElementById("qr-modal").classList.add("hidden");
}

document.getElementById("close-qr-modal")?.addEventListener("click", closeQrModal);
document.getElementById("confirm-qr-btn")?.addEventListener("click", closeQrModal);
document.getElementById("qr-modal")?.addEventListener("click", (e) => {
  if (e.target.id === "qr-modal") closeQrModal();
});

function drawPseudoQr(seedText) {
  const canvas = document.getElementById("qr-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const size = 21;
  const cell = Math.floor(canvas.width / size);
  const offset = Math.floor((canvas.width - size * cell) / 2);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  ctx.fillStyle = "#072c44";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        const lr = r < 7 ? r : r - (size - 7);
        const lc = c < 7 ? c : c - (size - 7);
        dark =
          lr === 0 ||
          lr === 6 ||
          lc === 0 ||
          lc === 6 ||
          (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        const bit = ((hash >>> ((r * size + c) % 31)) ^ (r * 13 + c * 7)) & 1;
        dark = bit === 1;
      }
      if (dark) {
        ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }
}

document.getElementById("open-scanner-btn")?.addEventListener("click", () => {
  const studentCode = getCurrentStudentCode();
  const myRegs = appState.registrations.filter((r) => r.studentCode === studentCode);
  const quickBox = document.getElementById("scanner-quick-tickets");
  const input = document.getElementById("scanner-code-input");

  if (myRegs.length > 0) {
    input.value = myRegs[0].ticketCode;
    quickBox.innerHTML = myRegs
      .map(
        (r) =>
          `<button type="button" class="quick-chip" data-code="${escapeHtml(r.ticketCode)}">${escapeHtml(r.ticketCode)}</button>`
      )
      .join("");
    quickBox.querySelectorAll(".quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        input.value = chip.dataset.code;
      });
    });
  } else {
    input.value = "";
    quickBox.innerHTML = `<span class="ticket-sub">Chưa có vé nào cho MSV ${escapeHtml(studentCode)}.</span>`;
  }

  document.getElementById("scanner-modal").classList.remove("hidden");
});

document.getElementById("close-scanner-modal")?.addEventListener("click", () => {
  document.getElementById("scanner-modal").classList.add("hidden");
});

document.getElementById("scanner-modal")?.addEventListener("click", (e) => {
  if (e.target.id === "scanner-modal") {
    document.getElementById("scanner-modal").classList.add("hidden");
  }
});

document.getElementById("submit-checkin-btn")?.addEventListener("click", () => {
  const code = document.getElementById("scanner-code-input").value.trim();
  if (!code) {
    showToast("Vui lòng nhập hoặc chọn mã vé QR.");
    return;
  }
  const reg = appState.registrations.find((r) => r.ticketCode.toLowerCase() === code.toLowerCase());
  if (!reg) {
    showToast("Không tìm thấy mã vé hợp lệ.");
    return;
  }
  reg.checkedIn = true;
  const ev = appState.events.find((e) => e.id === reg.eventId);
  addLog(`Check-in thành công vé ${reg.ticketCode} (${ev ? ev.title : "Sự kiện"}).`);
  saveState();
  document.getElementById("scanner-modal").classList.add("hidden");
  renderAll();
  showToast(`Đã check-in vé ${reg.ticketCode}!`);
});

// ==================== 2. DASHBOARD BAN TỔ CHỨC ====================
function resetOrganizerForm() {
  const form = document.getElementById("create-event-form");
  if (!form) return;
  form.reset();
  document.getElementById("ev-edit-id").value = "";
  document.getElementById("ev-capacity").value = "100";
  document.getElementById("org-form-title").textContent = "Tạo sự kiện mới";
  document.getElementById("org-submit-btn").textContent = "Gửi duyệt";
  document.getElementById("org-cancel-edit-btn").classList.add("hidden");
}

document.getElementById("org-cancel-edit-btn")?.addEventListener("click", resetOrganizerForm);

document.getElementById("create-event-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = Number(document.getElementById("ev-edit-id").value || 0);
  const title = document.getElementById("ev-name").value.trim();
  const category = document.getElementById("ev-category").value;
  const dateVal = document.getElementById("ev-date").value;
  const location = document.getElementById("ev-location").value;
  const capacity = Math.max(1, Number(document.getElementById("ev-capacity").value) || 100);

  if (!title) return;
  const parsed = parseDateParts(dateVal);

  if (editId) {
    const ev = appState.events.find((item) => item.id === editId);
    if (ev) {
      ev.title = title;
      ev.category = category;
      ev.isoDate = dateVal || ev.isoDate;
      ev.day = parsed.day;
      ev.month = parsed.month;
      ev.dateShort = parsed.dateShort;
      ev.location = location;
      ev.capacity = Math.max(capacity, ev.registered);
      ev.status = "Chờ duyệt";
      ev.rejectReason = "";
      addLog(`Ban tổ chức cập nhật & gửi duyệt lại "${title}".`);
      showToast("Đã cập nhật và gửi duyệt lại sự kiện.");
    }
  } else {
    const newEvent = {
      id: appState.events.length ? Math.max(...appState.events.map((item) => item.id)) + 1 : 1,
      title,
      category,
      day: parsed.day,
      month: parsed.month,
      dateShort: parsed.dateShort,
      isoDate: dateVal || "",
      location,
      registered: 0,
      capacity,
      status: "Chờ duyệt",
      registrationOpen: true,
      rejectReason: ""
    };
    appState.events.push(newEvent);
    addLog(`Ban tổ chức tạo sự kiện mới "${title}" (Chờ duyệt).`);
    showToast("Đã gửi sự kiện chờ duyệt.");
  }

  resetOrganizerForm();
  saveState();
  renderAll();
});

function startEditEvent(eventId) {
  const ev = appState.events.find((item) => item.id === eventId);
  if (!ev) return;
  syncOrganizerSelects();
  document.getElementById("ev-edit-id").value = ev.id;
  document.getElementById("ev-name").value = ev.title;
  document.getElementById("ev-category").value = ev.category;
  document.getElementById("ev-date").value = ev.isoDate || "";
  document.getElementById("ev-location").value = ev.location;
  document.getElementById("ev-capacity").value = ev.capacity;
  document.getElementById("org-form-title").textContent = "Chỉnh sửa sự kiện";
  document.getElementById("org-submit-btn").textContent = "Lưu & gửi duyệt";
  document.getElementById("org-cancel-edit-btn").classList.remove("hidden");
  document.getElementById("ev-name").focus();
}

function toggleRegistrationState(eventId) {
  const ev = appState.events.find((item) => item.id === eventId);
  if (!ev) return;
  ev.registrationOpen = !ev.registrationOpen;
  addLog(`Ban tổ chức ${ev.registrationOpen ? "mở" : "đóng"} đăng ký "${ev.title}".`);
  saveState();
  renderAll();
  showToast(ev.registrationOpen ? "Đã mở đăng ký." : "Đã đóng đăng ký.");
}

function syncAttendeeEventSelect() {
  const select = document.getElementById("attendee-event-select");
  if (!select) return;
  select.innerHTML = appState.events
    .map(
      (ev) =>
        `<option value="${ev.id}">${escapeHtml(ev.title)} (${escapeHtml(ev.dateShort)})</option>`
    )
    .join("");
  if (selectedOrganizerEventId) {
    select.value = String(selectedOrganizerEventId);
  }
}

function openAttendeesPanel(eventId) {
  const targetId = Number(eventId || selectedOrganizerEventId || appState.events[0]?.id || 0);
  if (!targetId) return;
  selectedOrganizerEventId = targetId;

  const ev = appState.events.find((item) => item.id === targetId);
  if (!ev) return;

  const panel = document.getElementById("attendees-panel");
  if (!panel) return;

  syncAttendeeEventSelect();

  const eventRegs = appState.registrations.filter((r) => r.eventId === targetId);
  const checkedInTotal = eventRegs.filter((r) => r.checkedIn).length;

  document.getElementById("attendees-panel-title").textContent =
    `Danh sách sinh viên đăng ký: ${ev.title}`;
  document.getElementById("attendees-panel-meta").textContent =
    `${ev.dateShort} · ${ev.location} · Đã đăng ký: ${ev.registered}/${ev.capacity} · Đã check-in: ${checkedInTotal}/${eventRegs.length}`;

  const q = (document.getElementById("attendee-search-input")?.value || "").trim().toLowerCase();
  const statusMode = document.getElementById("attendee-filter-select")?.value || "ALL";

  const rows = eventRegs.filter((r) => {
    const matchStatus =
      statusMode === "ALL" ||
      (statusMode === "CHECKED_IN" && r.checkedIn) ||
      (statusMode === "NOT_CHECKED_IN" && !r.checkedIn);
    const matchText =
      !q ||
      r.studentCode.toLowerCase().includes(q) ||
      (r.studentName || "").toLowerCase().includes(q) ||
      (r.studentClass || "").toLowerCase().includes(q) ||
      r.ticketCode.toLowerCase().includes(q);
    return matchStatus && matchText;
  });

  const tbody = document.getElementById("attendees-tbody");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-note">Sự kiện này chưa có sinh viên đăng ký hoặc không khớp bộ lọc.</td></tr>`;
  } else {
    tbody.innerHTML = rows
      .map(
        (r, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(r.studentCode)}</td>
          <td>${escapeHtml(r.studentName || "Sinh viên HPU")}</td>
          <td>${escapeHtml(r.studentClass || "CN2301")}</td>
          <td>${escapeHtml(r.ticketCode)}</td>
          <td>
            <span class="status-badge ${r.checkedIn ? "status-approved" : "status-pending"}">
              ${r.checkedIn ? "Đã check-in" : "Chưa check-in"}
            </span>
          </td>
          <td>
            <button type="button" class="btn-outline btn-sm" onclick="toggleAttendeeCheckin('${escapeHtml(r.ticketCode)}')">
              ${r.checkedIn ? "Bỏ check-in" : "Check-in"}
            </button>
          </td>
        </tr>
      `
      )
      .join("");
  }

  panel.classList.remove("hidden");
}

document.getElementById("attendee-event-select")?.addEventListener("change", (e) => {
  openAttendeesPanel(Number(e.target.value));
});

document.getElementById("attendee-search-input")?.addEventListener("input", () => {
  if (selectedOrganizerEventId) openAttendeesPanel(selectedOrganizerEventId);
});

document.getElementById("attendee-filter-select")?.addEventListener("change", () => {
  if (selectedOrganizerEventId) openAttendeesPanel(selectedOrganizerEventId);
});

document.getElementById("quick-add-attendee-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!selectedOrganizerEventId) return;
  const ev = appState.events.find((item) => item.id === selectedOrganizerEventId);
  if (!ev) return;

  const code = document.getElementById("quick-msv-input").value.trim();
  const name = document.getElementById("quick-name-input").value.trim();
  const studentClass = document.getElementById("quick-class-input")?.value.trim() || "CN2301";
  if (!code || !name) return;

  const existed = appState.registrations.some(
    (r) => r.eventId === ev.id && r.studentCode === code
  );
  if (existed) {
    showToast(`MSV ${code} đã có trong danh sách sự kiện này.`);
    return;
  }

  appState.registrations.push({
    eventId: ev.id,
    studentCode: code,
    studentName: name,
    studentClass,
    ticketCode: `${buildTicketCode(ev)}-${code.slice(-4)}`,
    checkedIn: false
  });
  if (ev.registered < ev.capacity) ev.registered += 1;

  addLog(`Thêm sinh viên ${name} (${code}, lớp ${studentClass}) vào sự kiện "${ev.title}".`);
  saveState();
  e.target.reset();
  renderAll();
  openAttendeesPanel(ev.id);
  showToast(`Đã thêm ${name} vào danh sách sự kiện "${ev.title}".`);
});

function toggleAttendeeCheckin(ticketCode) {
  const reg = appState.registrations.find((r) => r.ticketCode === ticketCode);
  if (!reg) return;
  reg.checkedIn = !reg.checkedIn;
  saveState();
  renderAll();
  if (selectedOrganizerEventId) openAttendeesPanel(selectedOrganizerEventId);
}

document.getElementById("close-attendees-btn")?.addEventListener("click", () => {
  selectedOrganizerEventId = null;
  document.getElementById("attendees-panel").classList.add("hidden");
});

function parseDateParts(isoDate) {
  if (!isoDate) {
    return { day: "30", month: "Th12", dateShort: "30/12" };
  }
  const [, m, d] = isoDate.split("-");
  return {
    day: d || "01",
    month: `Th${m || "12"}`,
    dateShort: `${d || "01"}/${m || "12"}`
  };
}

function renderOrganizerTable() {
  const tbody = document.getElementById("organizer-events-tbody");
  if (!tbody) return;

  const kpiTotal = document.getElementById("org-kpi-total");
  const kpiPending = document.getElementById("org-kpi-pending");
  const kpiReg = document.getElementById("org-kpi-reg");
  if (kpiTotal) kpiTotal.textContent = appState.events.length;
  if (kpiPending) kpiPending.textContent = appState.events.filter((e) => e.status === "Chờ duyệt").length;
  if (kpiReg) kpiReg.textContent = appState.events.reduce((sum, e) => sum + e.registered, 0);

  tbody.innerHTML = appState.events
    .map((ev) => {
      let badgeClass = "status-approved";
      if (ev.status === "Chờ duyệt") badgeClass = "status-pending";
      if (ev.status === "Từ chối") badgeClass = "status-rejected";

      const checkedCount = appState.registrations.filter(
        (r) => r.eventId === ev.id && r.checkedIn
      ).length;

      const reasonHtml = ev.rejectReason
        ? `<span class="reason-hint">Lý do: ${escapeHtml(ev.rejectReason)}</span>`
        : "";

      return `
        <tr>
          <td>
            <strong>${escapeHtml(ev.title)}</strong>
            ${reasonHtml}
          </td>
          <td>${escapeHtml(ev.dateShort)}</td>
          <td>${escapeHtml(ev.location)}</td>
          <td>${ev.registered}/${ev.capacity}</td>
          <td>${checkedCount}</td>
          <td><span class="status-badge ${badgeClass}">${escapeHtml(ev.status)}</span></td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn-outline btn-sm" onclick="startEditEvent(${ev.id})">Sửa</button>
              <button type="button" class="btn-outline btn-sm" onclick="toggleRegistrationState(${ev.id})">
                ${ev.registrationOpen ? "Đóng ĐK" : "Mở ĐK"}
              </button>
              <button type="button" class="btn-navy btn-sm" onclick="openAttendeesPanel(${ev.id})">DS</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

// ==================== 3. DASHBOARD QUẢN TRỊ ====================
function renderAdminDashboard() {
  const approvedEl = document.getElementById("kpi-approved");
  if (!approvedEl) return;

  const approvedCount = appState.events.filter((e) => e.status === "Đã duyệt").length;
  const pendingEvents = appState.events.filter((e) => e.status === "Chờ duyệt");
  const totalRegistered = appState.events.reduce((sum, e) => sum + e.registered, 0);

  const totalRegs = appState.registrations.length;
  const checkedInRegs = appState.registrations.filter((r) => r.checkedIn).length;
  const rateText = totalRegs > 0 ? `${Math.round((checkedInRegs / totalRegs) * 100)}%` : "0%";

  approvedEl.textContent = approvedCount;
  document.getElementById("kpi-pending").textContent = pendingEvents.length;
  document.getElementById("kpi-registered").textContent = totalRegistered;
  document.getElementById("kpi-checkin-rate").textContent = rateText;

  const pendingContainer = document.getElementById("pending-events-list");
  if (pendingEvents.length === 0) {
    pendingContainer.innerHTML = `<p class="empty-note">Hiện không có sự kiện nào đang chờ duyệt.</p>`;
  } else {
    pendingContainer.innerHTML = pendingEvents
      .map(
        (ev) => `
        <div class="pending-item">
          <div>
            <div class="pending-title">${escapeHtml(ev.title)}</div>
            <div class="pending-meta">${escapeHtml(ev.category)} · ${escapeHtml(ev.dateShort)} · ${escapeHtml(ev.location)} · ${ev.capacity} chỗ</div>
          </div>
          <div class="pending-actions">
            <button type="button" class="btn-navy" onclick="reviewEvent(${ev.id}, 'Đã duyệt')">Duyệt</button>
            <button type="button" class="btn-reject" onclick="reviewEvent(${ev.id}, 'Từ chối')">Từ chối</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  const totalsByCategory = {};
  appState.categories.forEach((cat) => (totalsByCategory[cat] = 0));
  appState.events.forEach((ev) => {
    if (totalsByCategory[ev.category] !== undefined) {
      totalsByCategory[ev.category] += ev.registered;
    }
  });

  const maxVal = Math.max(1, ...Object.values(totalsByCategory));
  document.getElementById("category-stats-list").innerHTML = appState.categories
    .map((cat) => {
      const val = totalsByCategory[cat] || 0;
      const widthPct = Math.round((val / maxVal) * 100);
      return `
        <div class="stat-row">
          <span class="stat-name">${escapeHtml(cat)}</span>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" style="width: ${widthPct}%;"></div>
          </div>
          <span class="stat-value">${val}</span>
        </div>
      `;
    })
    .join("");

  document.getElementById("category-tags-list").innerHTML = appState.categories
    .map((c) => `<span class="meta-tag">${escapeHtml(c)}</span>`)
    .join("");

  document.getElementById("location-tags-list").innerHTML = appState.locations
    .map((l) => `<span class="meta-tag">${escapeHtml(l)}</span>`)
    .join("");

  document.getElementById("audit-log-list").innerHTML = appState.logs
    .map(
      (item) =>
        `<div class="audit-item"><span class="audit-time">[${escapeHtml(item.time)}]</span>${escapeHtml(item.text)}</div>`
    )
    .join("");
}

function reviewEvent(eventId, newStatus) {
  const ev = appState.events.find((item) => item.id === eventId);
  if (!ev) return;

  if (newStatus === "Từ chối") {
    const reason = prompt(
      `Nhập lý do từ chối sự kiện "${ev.title}":`,
      "Cần bổ sung kế hoạch đảm bảo an ninh và nhân sự."
    );
    if (reason === null) return;
    ev.rejectReason = reason.trim() || "Chưa đạt yêu cầu phê duyệt.";
  } else {
    ev.rejectReason = "";
  }

  ev.status = newStatus;
  addLog(`Quản trị ${newStatus.toLowerCase()} sự kiện "${ev.title}".`);
  saveState();
  renderAll();
  showToast(`Đã ${newStatus.toLowerCase()} sự kiện.`);
}

document.getElementById("add-category-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("new-category-input");
  const val = input.value.trim();
  if (!val) return;
  if (!appState.categories.includes(val)) {
    appState.categories.push(val);
    addLog(`Quản trị thêm loại sự kiện "${val}".`);
    saveState();
    renderAll();
    showToast(`Đã thêm loại "${val}".`);
  }
  input.value = "";
});

document.getElementById("add-location-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("new-location-input");
  const val = input.value.trim();
  if (!val) return;
  if (!appState.locations.includes(val)) {
    appState.locations.push(val);
    addLog(`Quản trị thêm địa điểm "${val}".`);
    saveState();
    renderAll();
    showToast(`Đã thêm địa điểm "${val}".`);
  }
  input.value = "";
});

// ==================== XUẤT CSV ====================
function exportEventsCsv(filename) {
  let csv = "\uFEFFID,Sự kiện,Loại,Ngày,Địa điểm,Đăng ký,Sức chứa,Trạng thái\n";
  appState.events.forEach((ev) => {
    csv += `${ev.id},"${ev.title.replaceAll('"', '""')}","${ev.category}","${ev.dateShort}","${ev.location.replaceAll('"', '""')}",${ev.registered},${ev.capacity},"${ev.status}"\n`;
  });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  showToast("Đã xuất file CSV.");
}

document.getElementById("export-org-csv-btn")?.addEventListener("click", () => {
  exportEventsCsv("HPU_Su_kien_don_vi.csv");
});

document.getElementById("export-admin-csv-btn")?.addEventListener("click", () => {
  exportEventsCsv("HPU_Bao_cao_quan_tri.csv");
});

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderAll() {
  renderCategoryPills();
  syncOrganizerSelects();
  renderStudentEvents();
  renderMyTickets();
  renderOrganizerTable();
  renderAdminDashboard();
}

syncScreenBySession();
renderAll();