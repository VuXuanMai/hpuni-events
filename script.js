const STORAGE_KEY = "hpu_events_role_dashboards_v1";
const HPU_EXTRA_USERS_KEY = "hpu_registered_users_v1";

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
function loadExtraUsers() {
  try {
    const raw = localStorage.getItem(HPU_EXTRA_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveExtraUsers(list) {
  try {
    localStorage.setItem(HPU_EXTRA_USERS_KEY, JSON.stringify(list));
  } catch {}
}

function getAllKnownUsers() {
  const stateUsers = typeof appState !== "undefined" && Array.isArray(appState?.users) ? appState.users : [];
  const extraUsers = loadExtraUsers();
  const merged = [...stateUsers];

  extraUsers.forEach((eu) => {
    const idx = merged.findIndex(
      (u) => (u.account || "").toLowerCase() === (eu.account || "").toLowerCase()
    );
    if (idx >= 0) merged[idx] = { ...merged[idx], ...eu };
    else merged.push(eu);
  });

  return merged;
}

function applyCenteredAuthScreen() {
  const loginScreen = document.getElementById("login-screen");
  const appScreen = document.getElementById("app-screen");

  if (appScreen) appScreen.classList.add("hidden");
  if (loginScreen) {
    loginScreen.classList.remove("hidden");
    loginScreen.style.setProperty("display", "flex", "important");
    loginScreen.style.setProperty("align-items", "center", "important");
    loginScreen.style.setProperty("justify-content", "center", "important");
  }
}

function setAuthMode(mode, prefillAccount) {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const brandSub = document.querySelector(".login-brand p");

  applyCenteredAuthScreen();
  if (!loginForm || !registerForm) return;

  if (mode === "register") {
    loginForm.classList.add("hidden");
    loginForm.style.setProperty("display", "none", "important");

    registerForm.classList.remove("hidden");
    registerForm.style.setProperty("display", "block", "important");
    registerForm.querySelectorAll(".hidden").forEach((el) => {
      el.classList.remove("hidden");
      el.style.setProperty("display", "", "important");
    });

    if (brandSub) {
      brandSub.textContent = "Đăng ký tài khoản tham gia Sự kiện ĐH Hải Phòng";
    }
  } else {
    registerForm.classList.add("hidden");
    registerForm.style.setProperty("display", "none", "important");

    loginForm.classList.remove("hidden");
    loginForm.style.setProperty("display", "block", "important");

    if (brandSub) {
      brandSub.textContent = "Hệ thống Quản lý Sự kiện Sinh viên (HPU Events)";
    }

    if (prefillAccount) {
      const loginAccountInput = document.getElementById("login-account");
      const loginPasswordInput = document.getElementById("login-password");
      if (loginAccountInput) {
        loginAccountInput.value = prefillAccount;
        loginAccountInput.dispatchEvent(new Event("input", { bubbles: true }));
        loginAccountInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
      if (loginPasswordInput) {
        loginPasswordInput.value = "";
        setTimeout(() => loginPasswordInput.focus(), 60);
      }
    }
  }
}

function applyRolePickUI(role) {
  const activeRole = role || (typeof selectedLoginRole !== "undefined" ? selectedLoginRole : "student");
  if (typeof selectedLoginRole !== "undefined") {
    selectedLoginRole = activeRole;
  }

  const roleSelect = document.getElementById("login-role-select");
  if (roleSelect && roleSelect.value !== activeRole) {
    roleSelect.value = activeRole;
  }

  const labelEl = document.getElementById("login-account-label");
  const accountInput = document.getElementById("login-account");
  if (activeRole === "student") {
    if (labelEl) labelEl.textContent = "EMAIL ĐỊNH DANH / MÃ SINH VIÊN";
    if (accountInput) accountInput.placeholder = "Nhập email hoặc mã sinh viên...";
  } else if (activeRole === "organizer") {
    if (labelEl) labelEl.textContent = "EMAIL ĐỊNH DANH BAN TỔ CHỨC";
    if (accountInput) accountInput.placeholder = "Nhập email Ban tổ chức...";
  } else {
    if (labelEl) labelEl.textContent = "EMAIL ĐỊNH DANH QUẢN TRỊ";
    if (accountInput) accountInput.placeholder = "Nhập email Quản trị...";
  }
}

function handleRegisterSubmit(e) {
  if (e) e.preventDefault();
  const form = document.getElementById("register-form");
  if (!form) return;

  const pickField = (id, fallbackSelectors) => {
    const byId = document.getElementById(id);
    if (byId) return byId;
    for (const sel of fallbackSelectors) {
      const found = form.querySelector(sel);
      if (found) return found;
    }
    return null;
  };

  const roleEl = pickField("reg-role-select", ["select[name*='role']", "select"]);
  const fullNameEl = pickField("reg-fullname", ["input[name*='name']", "input[placeholder*='họ' i]"]);
  const accountEl = pickField("reg-account", [
    "input[name*='account']",
    "input[name*='ma']",
    "input[placeholder*='mã' i]",
    "input[placeholder*='email' i]"
  ]);
  const deptEl = pickField("reg-department", [
    "input[name*='dept']",
    "input[name*='department']",
    "input[placeholder*='khoa' i]",
    "input[placeholder*='đơn vị' i]"
  ]);
  const classEl = pickField("reg-class", ["input[name*='class']", "input[placeholder*='lớp' i]"]);
  const passEl = pickField("reg-password", ["input[type='password']"]);

  const role = roleEl?.value || "student";
  const fullName = fullNameEl?.value.trim() || "";
  const account = accountEl?.value.trim() || "";
  const department = deptEl?.value.trim() || "";
  const studentClass = classEl?.value.trim() || "-";
  const password = passEl?.value || "";

  const missing = [];
  if (!fullName) missing.push("Họ và tên");
  if (!account) missing.push("Mã sinh viên / Email");
  if (!department) missing.push("Khoa / Đơn vị");
  if (!password) missing.push("Mật khẩu");

  if (missing.length > 0) {
    if (typeof showToast === "function") {
      showToast(`Vui lòng nhập đầy đủ: ${missing.join(", ")}.`);
    } else {
      alert(`Vui lòng nhập đầy đủ: ${missing.join(", ")}.`);
    }
    return;
  }

  const newUserRecord = {
    role,
    name: fullName,
    account,
    department,
    studentClass,
    pass: password
  };

  const extraUsers = loadExtraUsers();
  const extraIdx = extraUsers.findIndex(
    (u) => (u.account || "").toLowerCase() === account.toLowerCase()
  );
  if (extraIdx >= 0) extraUsers[extraIdx] = newUserRecord;
  else extraUsers.push(newUserRecord);
  saveExtraUsers(extraUsers);

  if (typeof appState !== "undefined" && appState) {
    if (!Array.isArray(appState.users)) appState.users = [];
    const idx = appState.users.findIndex(
      (u) => (u.account || "").toLowerCase() === account.toLowerCase()
    );
    if (idx >= 0) appState.users[idx] = newUserRecord;
    else appState.users.push(newUserRecord);
  }

  const roleLabel = typeof ROLE_LABELS !== "undefined" ? (ROLE_LABELS[role] || role) : role;
  if (typeof addLog === "function") {
    try {
      addLog(
        `Đăng ký tài khoản mới cho ${fullName} (${account}) - Lớp ${studentClass}, ${department} - vai trò ${roleLabel}.`
      );
    } catch {}
  }
  if (typeof saveState === "function") {
    try {
      saveState();
    } catch {}
  }

  form.reset();
  applyRolePickUI(role);
  setAuthMode("login", account);

  if (typeof showToast === "function") {
    showToast(`Đăng ký thành công! Vui lòng đăng nhập bằng tài khoản ${account}.`);
  }
}

function handleLoginSubmit(e) {
  if (e) e.preventDefault();

  const fallbackRole = typeof selectedLoginRole !== "undefined" ? selectedLoginRole : "student";
  const role = document.getElementById("login-role-select")?.value || fallbackRole;
  const rawAccount = document.getElementById("login-account")?.value.trim() || "";
  const rawPassword = document.getElementById("login-password")?.value || "";

  const allUsers = getAllKnownUsers();
  const matchedUser = allUsers.find(
    (u) => (u.account || "").toLowerCase() === rawAccount.toLowerCase()
  );

  if (matchedUser && matchedUser.pass !== rawPassword) {
    if (typeof showToast === "function") showToast("Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.");
    return;
  }

  const finalRole = matchedUser ? matchedUser.role : role;
  const finalAccount =
    rawAccount || (typeof ROLE_DEFAULT_ACCOUNTS !== "undefined" ? ROLE_DEFAULT_ACCOUNTS[finalRole] : "");

  if (typeof appState !== "undefined" && appState) {
    appState.session = {
      loggedIn: true,
      role: finalRole,
      account: finalAccount,
      fullName: matchedUser?.name || "",
      department: matchedUser?.department || "",
      studentClass: matchedUser?.studentClass || ""
    };
  }

  const roleLabel = typeof ROLE_LABELS !== "undefined" ? (ROLE_LABELS[finalRole] || finalRole) : finalRole;
  if (typeof addLog === "function") {
    try {
      addLog(`Đăng nhập với vai trò ${roleLabel} (${finalAccount}).`);
    } catch {}
  }
  if (typeof saveState === "function") {
    try {
      saveState();
    } catch {}
  }
  syncScreenBySession();
  if (typeof renderAll === "function") {
    try {
      renderAll();
    } catch {}
  }
  if (typeof showToast === "function") {
    showToast(`Chào mừng bạn vào Dashboard ${roleLabel}!`);
  }
}

function syncScreenBySession() {
  const loginScreen = document.getElementById("login-screen");
  const appScreen = document.getElementById("app-screen");
  if (!loginScreen || !appScreen) return;

  const isLoggedIn = Boolean(typeof appState !== "undefined" && appState?.session?.loggedIn);
  if (!isLoggedIn) {
    appScreen.classList.add("hidden");
    appScreen.style.removeProperty("display");
    applyCenteredAuthScreen();
    applyRolePickUI();
    if (typeof window.hpuSyncOrganizerSidebar === "function") {
      window.hpuSyncOrganizerSidebar();
    }
    return;
  }

  loginScreen.classList.add("hidden");
  loginScreen.style.setProperty("display", "none", "important");
  appScreen.classList.remove("hidden");
  appScreen.style.setProperty("display", "", "important");

  const currentRole = appState.session.role || "student";
  const badgeEl = document.getElementById("active-role-badge");
  const userEl = document.getElementById("current-user-display");
  if (badgeEl && typeof ROLE_LABELS !== "undefined") {
    badgeEl.textContent = ROLE_LABELS[currentRole] || "Sinh viên";
  }
  if (userEl) userEl.textContent = appState.session.account || "";

  document.querySelectorAll(".role-dashboard").forEach((sec) => sec.classList.add("hidden"));
  const targetDash = document.getElementById(`dashboard-${currentRole}`);
  if (targetDash) {
    targetDash.classList.remove("hidden");
    targetDash.style.setProperty("display", "", "important");
  }

  if (typeof window.hpuSyncOrganizerSidebar === "function") {
    setTimeout(() => window.hpuSyncOrganizerSidebar(), 40);
  }
}

document.addEventListener(
  "click",
  (e) => {
    const el = e.target?.closest?.("a, button, span, label, div");
    if (!el) return;

    const text = (el.textContent || "").trim().toLowerCase();

    if (
      (el.id === "switch-to-register-btn" ||
        el.closest?.("#switch-to-register-btn") ||
        text === "đăng ký tài khoản" ||
        text.includes("đăng ký tài khoản")) &&
      !el.closest("#register-form")
    ) {
      e.preventDefault();
      e.stopPropagation();
      setAuthMode("register");
      return;
    }

    if (
      (el.id === "switch-to-login-btn" ||
        el.closest?.("#switch-to-login-btn") ||
        text === "đăng nhập" ||
        text === "quay lại đăng nhập") &&
      el.closest("#register-form")
    ) {
      e.preventDefault();
      e.stopPropagation();
      setAuthMode("login");
      return;
    }

    if (el.id === "forgot-password-btn" || el.closest?.("#forgot-password-btn")) {
      e.preventDefault();
      if (typeof DEFAULT_USERS !== "undefined" && typeof ROLE_LABELS !== "undefined" && typeof showToast === "function") {
        const sampleInfo = DEFAULT_USERS.map(
          (u) => `${ROLE_LABELS[u.role]}: ${u.account} / ${u.pass}`
        ).join(" | ");
        showToast(`Tài khoản mẫu — ${sampleInfo}`);
      }
      return;
    }

    if (el.id === "logout-btn" || el.closest?.("#logout-btn")) {
      if (typeof appState !== "undefined" && appState?.session) {
        appState.session.loggedIn = false;
      }
      if (typeof saveState === "function") {
        try {
          saveState();
        } catch {}
      }
      setAuthMode("login");
      syncScreenBySession();
      return;
    }

    if (el.id === "reset-demo-btn" || el.closest?.("#reset-demo-btn")) {
      if (!confirm("Khôi phục lại dữ liệu mẫu ban đầu?")) return;
      try {
        localStorage.removeItem(HPU_EXTRA_USERS_KEY);
      } catch {}
      if (typeof createInitialState === "function") {
        const keepSession = { ...(appState?.session || {}) };
        appState = createInitialState();
        appState.session = keepSession;
      }
      if (typeof selectedOrganizerEventId !== "undefined") {
        selectedOrganizerEventId = null;
      }
      document.getElementById("attendees-panel")?.classList.add("hidden");
      if (typeof resetOrganizerForm === "function") resetOrganizerForm();
      if (typeof saveState === "function") saveState();
      if (typeof renderAll === "function") renderAll();
      if (typeof showToast === "function") showToast("Đã khôi phục dữ liệu mẫu.");
    }
  },
  true
);

document.addEventListener(
  "submit",
  (e) => {
    if (e.target?.id === "register-form") {
      e.stopImmediatePropagation();
      handleRegisterSubmit(e);
    } else if (e.target?.id === "login-form") {
      e.stopImmediatePropagation();
      handleLoginSubmit(e);
    }
  },
  true
);

document.addEventListener("change", (e) => {
  if (e.target?.id === "login-role-select") {
    applyRolePickUI(e.target.value);
  }
});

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
          <button type="button" class="btn-navy registered" onclick="openQrModalByEvent(${ev.id}, false)">Vé QR</button>
          <button type="button" class="btn-soft-danger" onclick="cancelRegistration(${ev.id})">Hủy</button>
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

      const detailBtn = `<button type="button" class="btn-outline btn-sm" onclick="openEventDetailModal(${ev.id})">Chi tiết</button>`;
      actionHtml = `<div class="card-btn-group">${detailBtn}${actionHtml}</div>`;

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

let qrCodeInstance = null;

function drawPseudoQr(seedText) {
  const container = document.getElementById("qr-code-container");
  if (!container) return;

  container.innerHTML = "";
  if (typeof QRCode !== "undefined") {
    qrCodeInstance = new QRCode(container, {
      text: String(seedText),
      width: 164,
      height: 164,
      colorDark: "#072c44",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  } else {
    container.innerHTML = `<div style="padding:12px;font-weight:700;color:#072c44;">${escapeHtml(seedText)}</div>`;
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
  if (typeof window.hpuSyncOrganizerSidebar === "function") {
    setTimeout(() => window.hpuSyncOrganizerSidebar(), 30);
  }
}

/* ==================== ĐỒNG BỘ ĐIỂM DANH 2 BƯỚC, ĐRL & CTXH, THÔNG BÁO & CSV ==================== */
(function () {
  function nowTimeStr() {
    const d = new Date();
    return d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  }

  function getEventPointConfig(ev) {
    const cat = String(ev?.category || "").toLowerCase();
    const title = String(ev?.title || "").toLowerCase();
    if (cat.includes("tình nguyện") || cat.includes("ctxh") || title.includes("phong trào") || title.includes("mùa hè xanh")) {
      return { drl: 5, ctxh: 4 };
    }
    if (cat.includes("hội thảo") || cat.includes("học thuật") || cat.includes("workshop") || title.includes("code")) {
      return { drl: 5, ctxh: 0 };
    }
    return { drl: 3, ctxh: 2 };
  }

  function isRegistrationCompleted(reg) {
    return Boolean(reg && (reg.checkOutAt || reg.checkedIn));
  }

  window.stepAttendeeAttendance = function stepAttendeeAttendance(ticketCode, action) {
    const reg = appState.registrations.find((r) => r.ticketCode === ticketCode);
    if (!reg) return;

    const timeNow = nowTimeStr();

    if (action === "IN") {
      reg.checkInAt = reg.checkInAt || timeNow;
      reg.checkedIn = false;
      if (typeof showToast === "function") {
        showToast(`Đã ghi nhận VÀO (${reg.checkInAt}) cho ${reg.studentName || reg.studentCode}.`, "info");
      }
    } else if (action === "OUT") {
      reg.checkInAt = reg.checkInAt || timeNow;
      reg.checkOutAt = timeNow;
      reg.checkedIn = true;
      if (typeof showToast === "function") {
        showToast(`Đã ghi nhận HOÀN THÀNH (${reg.checkOutAt}) cho ${reg.studentName || reg.studentCode}.`, "success");
      }
    } else if (action === "RESET") {
      reg.checkInAt = "";
      reg.checkOutAt = "";
      reg.checkedIn = false;
      if (typeof showToast === "function") {
        showToast(`Đã đặt lại trạng thái điểm danh của ${reg.studentName || reg.studentCode}.`, "info");
      }
    }

    if (typeof saveState === "function") saveState();
    if (typeof renderAll === "function") renderAll();
    if (typeof selectedOrganizerEventId !== "undefined" && selectedOrganizerEventId) {
      openAttendeesPanel(selectedOrganizerEventId);
    }
  };

  window.toggleAttendeeCheckin = function toggleAttendeeCheckin(ticketCode) {
    const reg = appState.registrations.find((r) => r.ticketCode === ticketCode);
    if (!reg) return;
    if (!reg.checkInAt && !reg.checkedIn) {
      window.stepAttendeeAttendance(ticketCode, "IN");
    } else if (!reg.checkOutAt) {
      window.stepAttendeeAttendance(ticketCode, "OUT");
    } else {
      window.stepAttendeeAttendance(ticketCode, "RESET");
    }
  };

  window.openAttendeesPanel = function openAttendeesPanel(eventId) {
    const targetId = Number(
      eventId ||
        (typeof selectedOrganizerEventId !== "undefined" ? selectedOrganizerEventId : 0) ||
        appState.events?.[0]?.id ||
        0
    );
    if (!targetId) return;
    selectedOrganizerEventId = targetId;

    const ev = appState.events.find((item) => item.id === targetId);
    if (!ev) return;

    const panel = document.getElementById("attendees-panel");
    if (!panel) return;

    if (typeof syncAttendeeEventSelect === "function") syncAttendeeEventSelect();

    const eventRegs = appState.registrations.filter((r) => r.eventId === targetId);
    const completedTotal = eventRegs.filter((r) => isRegistrationCompleted(r)).length;

    const titleEl = document.getElementById("attendees-panel-title");
    const metaEl = document.getElementById("attendees-panel-meta");
    if (titleEl) titleEl.textContent = `Danh sách sinh viên đăng ký: ${ev.title}`;
    if (metaEl) {
      metaEl.textContent = `${ev.dateShort} · ${ev.location} · Đã đăng ký: ${ev.registered}/${ev.capacity} · Hoàn thành: ${completedTotal}/${eventRegs.length}`;
    }

    const q = (document.getElementById("attendee-search-input")?.value || "").trim().toLowerCase();
    const statusMode = document.getElementById("attendee-filter-select")?.value || "ALL";

    const rows = eventRegs.filter((r) => {
      const done = isRegistrationCompleted(r);
      const matchStatus =
        statusMode === "ALL" ||
        (statusMode === "CHECKED_IN" && done) ||
        (statusMode === "NOT_CHECKED_IN" && !done);
      const matchText =
        !q ||
        String(r.studentCode || "").toLowerCase().includes(q) ||
        String(r.studentName || "").toLowerCase().includes(q) ||
        String(r.studentClass || "").toLowerCase().includes(q) ||
        String(r.ticketCode || "").toLowerCase().includes(q);
      return matchStatus && matchText;
    });

    const tbody = document.getElementById("attendees-tbody");
    if (!tbody) return;

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-note">Sự kiện này chưa có sinh viên đăng ký hoặc không khớp bộ lọc.</td></tr>`;
    } else {
      tbody.innerHTML = rows
        .map((r, idx) => {
          const done = isRegistrationCompleted(r);
          const inOnly = Boolean(r.checkInAt && !r.checkOutAt && !r.checkedIn);
          const safeCode = typeof escapeHtml === "function" ? escapeHtml(r.ticketCode) : r.ticketCode;
          const safeMsv = typeof escapeHtml === "function" ? escapeHtml(r.studentCode) : r.studentCode;
          const safeName = typeof escapeHtml === "function" ? escapeHtml(r.studentName || "Sinh viên HPU") : (r.studentName || "Sinh viên HPU");
          const safeClass = typeof escapeHtml === "function" ? escapeHtml(r.studentClass || "CN2301") : (r.studentClass || "CN2301");

          const timeLabel = `Vào: ${r.checkInAt || "--:--"} · Hoàn thành: ${r.checkOutAt || (r.checkedIn ? "Đã ghi" : "--:--")}`;
          const badgeClass = done ? "status-approved" : inOnly ? "status-info" : "status-pending";
          const badgeText = done ? "Hoàn thành" : inOnly ? "Đã vào" : "Chưa vào";

          let actionButtons = "";
          if (!r.checkInAt && !r.checkedIn) {
            actionButtons = `<button type="button" class="btn-navy btn-sm" onclick="stepAttendeeAttendance('${safeCode}', 'IN')">Vào</button>`;
          } else if (inOnly) {
            actionButtons = `
              <button type="button" class="btn-yellow btn-sm" onclick="stepAttendeeAttendance('${safeCode}', 'OUT')">Hoàn thành</button>
              <button type="button" class="btn-outline btn-sm" onclick="stepAttendeeAttendance('${safeCode}', 'RESET')">Đặt lại</button>
            `;
          } else {
            actionButtons = `<button type="button" class="btn-outline btn-sm" onclick="stepAttendeeAttendance('${safeCode}', 'RESET')">Đặt lại</button>`;
          }

          return `
            <tr>
              <td>${idx + 1}</td>
              <td>${safeMsv}</td>
              <td>${safeName}</td>
              <td>${safeClass}</td>
              <td>${safeCode}</td>
              <td>${timeLabel}</td>
              <td><span class="status-badge ${badgeClass}">${badgeText}</span></td>
              <td class="row-actions">${actionButtons}</td>
            </tr>
          `;
        })
        .join("");
    }

    panel.classList.remove("hidden");
  };

  function buildRewardSummaryList() {
    const map = new Map();
    const eventsById = new Map((appState.events || []).map((ev) => [ev.id, ev]));

    (appState.registrations || []).forEach((reg) => {
      if (!isRegistrationCompleted(reg)) return;
      const ev = eventsById.get(reg.eventId);
      const pts = getEventPointConfig(ev);
      const key = String(reg.studentCode || "").trim();
      if (!key) return;

      if (!map.has(key)) {
        map.set(key, {
          studentCode: key,
          studentName: reg.studentName || "Sinh viên HPU",
          studentClass: reg.studentClass || "CN2301",
          eventCount: 0,
          totalDrl: 0,
          totalCtxh: 0
        });
      }

      const item = map.get(key);
      item.eventCount += 1;
      item.totalDrl += pts.drl;
      item.totalCtxh += pts.ctxh;
    });

    return Array.from(map.values()).sort((a, b) => a.studentCode.localeCompare(b.studentCode));
  }

  window.renderRewardSummaryTable = function renderRewardSummaryTable() {
    const tbody = document.getElementById("drl-ctxh-tbody");
    const classSelect = document.getElementById("filter-class-export");
    if (!tbody) return;

    const allRows = buildRewardSummaryList();

    if (classSelect) {
      const prevVal = classSelect.value || "ALL";
      const classes = Array.from(new Set(allRows.map((r) => r.studentClass).filter(Boolean))).sort();
      classSelect.innerHTML =
        `<option value="ALL">Tất cả các lớp / khoa</option>` +
        classes.map((cls) => `<option value="${cls}">${cls}</option>`).join("");
      classSelect.value = classes.includes(prevVal) ? prevVal : "ALL";
    }

    const selectedClass = classSelect ? classSelect.value : "ALL";
    const filtered = selectedClass === "ALL" ? allRows : allRows.filter((r) => r.studentClass === selectedClass);

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-note">Chưa có sinh viên hoàn tất điểm danh để tổng hợp.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (r, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${r.studentCode}</td>
          <td>${r.studentName}</td>
          <td>${r.studentClass}</td>
          <td>${r.eventCount}</td>
          <td><strong>${r.totalDrl}</strong></td>
          <td><strong>${r.totalCtxh}</strong></td>
        </tr>
      `
      )
      .join("");
  };

  function downloadCsvFile(filename, headers, rows) {
    const csvLines = [
      headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportRewardCsv(targetLabel) {
    const classSelect = document.getElementById("filter-class-export");
    const selectedClass = classSelect ? classSelect.value : "ALL";
    const allRows = buildRewardSummaryList();
    const rows = selectedClass === "ALL" ? allRows : allRows.filter((r) => r.studentClass === selectedClass);

    if (rows.length === 0) {
      if (typeof showToast === "function") {
        showToast("Chưa có dữ liệu sinh viên đã điểm danh để xuất file!", "error");
      }
      return;
    }

    const csvRows = rows.map((r, i) => [
      i + 1,
      r.studentCode,
      r.studentName,
      r.studentClass,
      r.eventCount,
      r.totalDrl,
      r.totalCtxh
    ]);

    downloadCsvFile(
      `tong-hop-drl-ctxh-${targetLabel}.csv`,
      ["STT", "Mã SV", "Họ và tên", "Lớp", "Số sự kiện tham gia", "Tổng điểm rèn luyện", "Tổng giờ CTXH"],
      csvRows
    );

    if (typeof showToast === "function") {
      showToast(`Đã xuất file CSV cho ${targetLabel.toUpperCase()}.`, "success");
    }
  }

  function syncNotifyEventSelect() {
    const scopeSelect = document.getElementById("notify-scope-select");
    const eventWrap = document.getElementById("notify-event-wrap");
    const eventSelect = document.getElementById("notify-event-select");
    if (!scopeSelect || !eventSelect) return;

    eventSelect.innerHTML = (appState.events || [])
      .map((ev) => `<option value="${ev.id}">${ev.title} (${ev.dateShort})</option>`)
      .join("");

    if (eventWrap) {
      eventWrap.classList.toggle("hidden", scopeSelect.value !== "EVENT");
    }
  }

  function bindExtraFeatures() {
    const classSelect = document.getElementById("filter-class-export");
    if (classSelect && !classSelect.dataset.bound) {
      classSelect.dataset.bound = "1";
      classSelect.addEventListener("change", () => renderRewardSummaryTable());
    }

    const ctsvBtn = document.getElementById("export-ctsv-csv-btn");
    if (ctsvBtn && !ctsvBtn.dataset.bound) {
      ctsvBtn.dataset.bound = "1";
      ctsvBtn.addEventListener("click", () => exportRewardCsv("phong-ctsv"));
    }

    const advisorBtn = document.getElementById("export-advisor-csv-btn");
    if (advisorBtn && !advisorBtn.dataset.bound) {
      advisorBtn.dataset.bound = "1";
      advisorBtn.addEventListener("click", () => exportRewardCsv("co-van-hoc-tap"));
    }

    const scopeSelect = document.getElementById("notify-scope-select");
    if (scopeSelect && !scopeSelect.dataset.bound) {
      scopeSelect.dataset.bound = "1";
      scopeSelect.addEventListener("change", () => syncNotifyEventSelect());
    }

    const notifyForm = document.getElementById("notify-students-form");
    if (notifyForm && !notifyForm.dataset.bound) {
      notifyForm.dataset.bound = "1";
      notifyForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const scope = document.getElementById("notify-scope-select")?.value || "ALL";
        const eventId = Number(document.getElementById("notify-event-select")?.value || 0);
        const title = (document.getElementById("notify-title-input")?.value || "").trim();
        const content = (document.getElementById("notify-content-input")?.value || "").trim();
        if (!title || !content) return;

        const ev = appState.events.find((item) => item.id === eventId);
        const targetText = scope === "EVENT" && ev ? `sự kiện "${ev.title}"` : "tất cả sinh viên";

        if (Array.isArray(appState.logs)) {
          appState.logs.unshift({
            time: nowTimeStr(),
            actor: appState.session?.account || "Ban tổ chức",
            action: `Gửi thông báo [${title}] tới ${targetText}: ${content}`
          });
        }

        if (typeof saveState === "function") saveState();
        if (typeof renderAll === "function") renderAll();

        notifyForm.reset();
        syncNotifyEventSelect();

        if (typeof showToast === "function") {
          showToast(`Đã gửi thông báo "${title}" tới ${targetText}.`, "success");
        }
      });
    }
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithReward) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAll() {
      origRenderAll();
      bindExtraFeatures();
      syncNotifyEventSelect();
      renderRewardSummaryTable();
    };
    window.renderAll.__wrappedWithReward = true;
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindExtraFeatures();
    syncNotifyEventSelect();
    renderRewardSummaryTable();
  });

  bindExtraFeatures();
  syncNotifyEventSelect();
  renderRewardSummaryTable();
})();

/* ==================== CHI TIẾT TỪNG SỰ KIỆN Ở DASHBOARD SINH VIÊN ==================== */
(function () {
  function getCurrentStudentAccount() {
    return (
      appState?.session?.account ||
      document.getElementById("current-user-display")?.textContent?.trim() ||
      "233148201036"
    );
  }

  function findStudentRegistration(eventId) {
    const acc = String(getCurrentStudentAccount()).trim().toLowerCase();
    return (appState?.registrations || []).find(
      (r) => Number(r.eventId) === Number(eventId) && String(r.studentCode || "").trim().toLowerCase() === acc
    );
  }

  function isStudentInWaitlist(eventId) {
    const acc = String(getCurrentStudentAccount()).trim().toLowerCase();
    const list = appState?.waitlists?.[eventId] || appState?.waitlists?.[String(eventId)] || [];
    if (!Array.isArray(list)) return false;
    return list.some((item) => {
      if (typeof item === "string") return item.trim().toLowerCase() === acc;
      return String(item?.studentCode || item?.account || "").trim().toLowerCase() === acc;
    });
  }

  function getRewardPreviewText(ev) {
    const cat = String(ev?.category || "").toLowerCase();
    const title = String(ev?.title || "").toLowerCase();
    if (cat.includes("tình nguyện") || cat.includes("ctxh") || title.includes("phong trào")) {
      return "Quyền lợi dự kiến: +5 điểm rèn luyện · +4 giờ CTXH (khi hoàn thành điểm danh)";
    }
    if (cat.includes("hội thảo") || cat.includes("học thuật") || cat.includes("workshop") || title.includes("code")) {
      return "Quyền lợi dự kiến: +5 điểm rèn luyện (khi hoàn thành điểm danh)";
    }
    return "Quyền lợi dự kiến: +3 điểm rèn luyện · +2 giờ CTXH (khi hoàn thành điểm danh)";
  }

  window.closeEventDetailModal = function closeEventDetailModal() {
    const modal = document.getElementById("event-detail-modal");
    if (modal) modal.classList.add("hidden");
  };

  window.openEventDetailModal = function openEventDetailModal(eventId) {
    const ev = (appState?.events || []).find((item) => Number(item.id) === Number(eventId));
    const modal = document.getElementById("event-detail-modal");
    if (!ev || !modal) return;

    const reg = findStudentRegistration(ev.id);
    const onWaitlist = isStudentInWaitlist(ev.id);
    const isFull = Number(ev.registered || 0) >= Number(ev.capacity || 0);
    const isClosed = ev.registrationOpen === false;

    const catEl = document.getElementById("detail-event-category");
    const titleEl = document.getElementById("detail-event-title");
    const metaEl = document.getElementById("detail-event-meta");
    const capEl = document.getElementById("detail-event-capacity");
    const rewEl = document.getElementById("detail-event-rewards");
    const descEl = document.getElementById("detail-event-desc");
    const actionsEl = document.getElementById("detail-event-actions");

    if (catEl) catEl.textContent = ev.category || "Sự kiện";
    if (titleEl) titleEl.textContent = ev.title || "Chi tiết sự kiện";
    if (metaEl) {
      const dateStr = ev.dateShort || `${ev.day || ""} ${ev.month || ""}`.trim() || "Đang cập nhật";
      metaEl.textContent = `Thời gian: ${dateStr} · Địa điểm: ${ev.location || "Đang cập nhật"}`;
    }
    if (capEl) {
      capEl.textContent = `Đã đăng ký: ${ev.registered ?? 0}/${ev.capacity ?? 0} chỗ · Trạng thái ĐK: ${isClosed ? "Đã đóng" : "Đang mở"}`;
    }
    if (rewEl) {
      rewEl.textContent = getRewardPreviewText(ev);
    }

    function getEventProgramDetails(evItem) {
      if (evItem.description && evItem.agenda && Array.isArray(evItem.agenda)) {
        return { desc: evItem.description, agenda: evItem.agenda };
      }

      const title = String(evItem?.title || "").toLowerCase();
      const cat = String(evItem?.category || "").toLowerCase();

      if (title.includes("chuyển đổi số")) {
        return {
          desc:
            evItem.description ||
            "Hội thảo chia sẻ xu hướng ứng dụng trí tuệ nhân tạo, dữ liệu số và các công cụ học tập thông minh trong môi trường đại học.",
          agenda: [
            "08:00 – 08:30: Đón tiếp đại biểu, check-in vé QR và ổn định hội trường",
            "08:30 – 09:45: Chuyên đề Ứng dụng AI & Chuyển đổi số trong giảng dạy – nghiên cứu",
            "09:45 – 10:30: Trải nghiệm demo giải pháp số & Giao lưu hỏi đáp cùng diễn giả",
            "10:30 – 11:00: Minigame nhận quà và điểm danh Hoàn thành (Check-out)"
          ]
        };
      }

      if (title.includes("việc làm") || cat.includes("việc làm")) {
        return {
          desc:
            evItem.description ||
            "Cầu nối trực tiếp giữa sinh viên Đại học Hải Phòng với hơn 30 doanh nghiệp công nghệ, kinh tế và dịch vụ trên địa bàn thành phố.",
          agenda: [
            "Tham quan gian hàng tuyển dụng và nộp CV trực tiếp tại sân trường",
            "Phỏng vấn thử 1-1 cùng chuyên viên nhân sự (HR) doanh nghiệp",
            "Tư vấn định hướng nghề nghiệp, kỹ năng viết CV và cơ hội thực tập có lương"
          ]
        };
      }

      if (title.includes("giai điệu") || cat.includes("văn nghệ")) {
        return {
          desc:
            evItem.description ||
            "Đêm nhạc giao lưu nghệ thuật của các câu lạc bộ sinh viên với nhiều tiết mục hát, nhảy hiện đại, acoustic và DJ sôi động.",
          agenda: [
            "19:00 – 19:30: Check-in nhận vòng tay phát sáng tại sảnh Nhà đa năng",
            "19:30 – 21:00: Các tiết mục biểu diễn của CLB Guitar, CLB Nhảy và khách mời",
            "21:00 – 21:30: Giao lưu khán giả, bốc thăm may mắn & Check-out nhận điểm rèn luyện"
          ]
        };
      }

      if (title.includes("bóng đá") || title.includes("chạy") || cat.includes("thể thao")) {
        return {
          desc:
            evItem.description ||
            "Giải đấu thể thao phong trào thường niên nhằm rèn luyện sức khỏe, tăng cường tinh thần đoàn kết giữa các liên chi đoàn.",
          agenda: [
            "Tập trung đội hình, điểm danh vận động viên và cổ động viên qua mã QR",
            "Thi đấu chính thức theo thể thức loại trực tiếp / tính thành tích",
            "Trao giải thưởng, chụp ảnh lưu niệm và xác nhận hoàn thành sự kiện"
          ]
        };
      }

      if (title.includes("cv") || title.includes("phỏng vấn")) {
        return {
          desc:
            evItem.description ||
            "Workshop thực hành xây dựng CV chuẩn nhà tuyển dụng và xử lý các tình huống phỏng vấn thực tế dành cho sinh viên năm 3, năm 4.",
          agenda: [
            "Phân tích lỗi thường gặp khiến CV sinh viên bị loại từ vòng hồ sơ",
            "Thực hành sửa CV trực tiếp trên laptop cùng mentor doanh nghiệp",
            "Mô phỏng phỏng vấn nhóm và giải đáp thắc mắc về lộ trình tuyển dụng"
          ]
        };
      }

      if (title.includes("code cup") || title.includes("lập trình")) {
        return {
          desc:
            evItem.description ||
            "Cuộc thi thuật toán và lập trình đối kháng dành cho sinh viên yêu thích công nghệ thông tin, rèn luyện tư duy giải quyết bài toán.",
          agenda: [
            "Phổ biến thể lệ thi đấu, kiểm tra tài khoản hệ thống chấm bài tự động",
            "120 phút tranh tài giải các bài toán cấu trúc dữ liệu & giải thuật",
            "Công bố bảng xếp hạng trực tiếp, trao giải và cộng điểm rèn luyện học thuật"
          ]
        };
      }

      return {
        desc:
          evItem.description ||
          `Chương trình "${evItem.title}" do đơn vị tổ chức thực hiện dành cho sinh viên Trường Đại học Hải Phòng.`,
        agenda: [
          "Đón tiếp sinh viên tham dự và quét mã QR điểm danh Vào (Check-in)",
          "Tham gia nội dung chính, giao lưu và trao đổi theo chủ đề sự kiện",
          "Tổng kết chương trình và quét mã QR Hoàn thành (Check-out) để ghi nhận ĐRL/CTXH"
        ]
      };
    }

    const programInfo = getEventProgramDetails(ev);
    if (descEl) descEl.textContent = programInfo.desc;
    const agendaEl = document.getElementById("detail-event-agenda");
    if (agendaEl) {
      agendaEl.innerHTML = programInfo.agenda
        .map((item) => `<li style="margin-bottom: 4px;">${item}</li>`)
        .join("");
    }

    if (actionsEl) {
      const buttons = [];
      if (reg) {
        if (typeof openQrModalByEvent === "function") {
          buttons.push(`<button type="button" class="btn-navy btn-sm" id="detail-open-qr-btn">Mở Vé QR</button>`);
        }
        if (typeof cancelRegistration === "function") {
          buttons.push(`<button type="button" class="btn-outline btn-sm" id="detail-cancel-reg-btn">Hủy đăng ký</button>`);
        }
      } else if (onWaitlist) {
        buttons.push(`<span class="status-badge status-pending">Đang ở danh sách chờ</span>`);
        if (typeof leaveWaitlist === "function") {
          buttons.push(`<button type="button" class="btn-outline btn-sm" id="detail-leave-waitlist-btn">Rời danh sách chờ</button>`);
        }
      } else if (!isClosed) {
        if (!isFull && typeof handleStudentAction === "function") {
          buttons.push(`<button type="button" class="btn-navy btn-sm" id="detail-register-btn">Đăng ký ngay</button>`);
        } else if (isFull && typeof handleStudentAction === "function") {
          buttons.push(`<button type="button" class="btn-navy btn-sm" id="detail-waitlist-btn">Vào danh sách chờ</button>`);
        }
      }
      buttons.push(`<button type="button" class="btn-outline btn-sm" id="detail-close-btn">Đóng</button>`);
      actionsEl.innerHTML = buttons.join("");

      document.getElementById("detail-close-btn")?.addEventListener("click", closeEventDetailModal);

      document.getElementById("detail-open-qr-btn")?.addEventListener("click", () => {
        closeEventDetailModal();
        openQrModalByEvent(ev.id, false);
      });

      document.getElementById("detail-cancel-reg-btn")?.addEventListener("click", () => {
        cancelRegistration(ev.id);
        closeEventDetailModal();
      });

      document.getElementById("detail-leave-waitlist-btn")?.addEventListener("click", () => {
        leaveWaitlist(ev.id);
        closeEventDetailModal();
      });

      document.getElementById("detail-register-btn")?.addEventListener("click", () => {
        handleStudentAction(ev.id);
        closeEventDetailModal();
      });

      document.getElementById("detail-waitlist-btn")?.addEventListener("click", () => {
        handleStudentAction(ev.id);
        closeEventDetailModal();
      });
    }

    modal.classList.remove("hidden");
  };

  function bindStudentCardDetails() {
    const grid = document.getElementById("student-events-grid");
    if (!grid) return;

    const closeBtn = document.getElementById("close-event-detail-modal");
    const backdrop = document.getElementById("event-detail-modal");
    if (closeBtn && !closeBtn.dataset.bound) {
      closeBtn.dataset.bound = "1";
      closeBtn.addEventListener("click", closeEventDetailModal);
    }
    if (backdrop && !backdrop.dataset.bound) {
      backdrop.dataset.bound = "1";
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeEventDetailModal();
      });
    }

    const cards = Array.from(grid.children);
    const visibleEvents = (appState?.events || []).filter((ev) => ev.status === "APPROVED" || !ev.status);

    cards.forEach((card, index) => {
      if (card.dataset.detailBound) return;
      card.dataset.detailBound = "1";
      card.style.cursor = "pointer";

      card.addEventListener("click", (e) => {
        if (e.target.closest("button, a, input, select")) return;
        const evId =
          card.dataset.eventId ||
          card.querySelector("[data-event-id]")?.dataset?.eventId ||
          visibleEvents[index]?.id;
        if (evId) openEventDetailModal(Number(evId));
      });
    });
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithEventDetail) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithDetail() {
      origRenderAll();
      bindStudentCardDetails();
    };
    window.renderAll.__wrappedWithEventDetail = true;
  }

  document.addEventListener("DOMContentLoaded", bindStudentCardDetails);
  bindStudentCardDetails();
})();

/* ==================== THÔNG BÁO SINH VIÊN: ĐÃ ĐỌC, LỌC SỰ KIỆN ĐÃ ĐĂNG KÝ, XÓA TẤT CẢ & ĐỊNH DẠNG ==================== */
(function () {
  const NOTIF_KEY = "hpu_event_notifications_v1";
  const READ_KEY = "hpu_event_read_notifs_v1";
  let draftNotif = null;
  let confirmClearAll = false;
  let clearConfirmTimer = null;

  let filterState = {
    type: "ALL",
    readMode: "ALL",
    eventId: "ALL",
    dateRange: "ALL",
    specificDate: "",
    keyword: ""
  };

  function loadNotifs() {
    try {
      const raw = localStorage.getItem(NOTIF_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveNotifs(items) {
    try {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  function loadReadIds() {
    try {
      const raw = localStorage.getItem(READ_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveReadIds(idSet) {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify([...idSet]));
    } catch (_) {}
  }

  function formatNow() {
    const d = new Date();
    const time = d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
    const date = d.toLocaleDateString("vi-VN");
    return `${time} · ${date}`;
  }

  function formatDisplayText(str) {
    return String(str || "").replace(/,([^\s])/g, ", $1");
  }

  function escapeNotifHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toDateKey(dateObj) {
    if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return "";
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseNotifDate(item) {
    if (item && typeof item.id === "number" && item.id > 1000000000000) {
      const byId = new Date(item.id);
      if (!Number.isNaN(byId.getTime())) return byId;
    }

    const rawStr = String(item?.createdAt || "");
    const match = rawStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]) - 1;
      const year = Number(match[3]);
      const dt = new Date(year, month, day);
      if (!Number.isNaN(dt.getTime())) return dt;
    }
    return null;
  }

  function getRegisteredEventsMap() {
    const map = new Map();
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    if (!stateObj) return { ids: null, map };

    const studentCode =
      typeof getCurrentStudentCode === "function"
        ? getCurrentStudentCode()
        : stateObj.session?.account || "233148201036";

    const eventsById = new Map();
    if (Array.isArray(stateObj.events)) {
      stateObj.events.forEach((ev) => {
        if (ev && ev.id != null) {
          eventsById.set(String(ev.id), ev.title || `Sự kiện #${ev.id}`);
        }
      });
    }

    const regs = Array.isArray(stateObj.registrations) ? stateObj.registrations : [];
    const matchedIds = new Set();

    regs.forEach((r) => {
      if (!r) return;
      const codeMatch = !r.studentCode || String(r.studentCode) === String(studentCode);
      if (!codeMatch) return;
      const eid = Number(r.eventId);
      if (!Number.isNaN(eid) && eid > 0) {
        matchedIds.add(eid);
        map.set(String(eid), r.eventTitle || eventsById.get(String(eid)) || `Sự kiện #${eid}`);
      }
    });

    return { ids: matchedIds, map };
  }

  function getEventOptionsFromSources(allNotifs) {
    const map = new Map();
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;

    if (Array.isArray(stateObj?.events)) {
      stateObj.events.forEach((ev) => {
        if (ev && ev.id != null) {
          map.set(String(ev.id), ev.title || `Sự kiện #${ev.id}`);
        }
      });
    }

    const selectEl = document.getElementById("notify-event-select");
    if (selectEl) {
      [...selectEl.options].forEach((opt) => {
        if (opt.value) {
          map.set(String(opt.value), opt.textContent.trim() || `Sự kiện #${opt.value}`);
        }
      });
    }

    (allNotifs || []).forEach((n) => {
      if (n.scope === "EVENT" && n.eventId) {
        map.set(String(n.eventId), n.eventTitle || `Sự kiện #${n.eventId}`);
      }
    });

    return [...map.entries()];
  }

  function ensureFilterBar(listEl, allNotifs, readSet) {
    let bar = document.getElementById("student-notif-filter-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "student-notif-filter-bar";
      bar.style.cssText =
        "display:flex; flex-direction:column; gap:8px; margin:0 0 12px 0; padding:10px 12px; border:1px solid #e2e8f0; border-radius:10px; background:#f8fafc;";

      bar.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; width:100%;">
          <select id="stu-notif-type-filter" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#0f172a; font-size:13px;">
            <option value="ALL">Tất cả thông báo</option>
            <option value="GENERAL">Thông báo chung</option>
            <option value="EVENT">Theo sự kiện</option>
            <option value="REGISTERED">Sự kiện đã đăng ký</option>
          </select>

          <select id="stu-notif-read-filter" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#0f172a; font-size:13px;">
            <option value="ALL">Mọi trạng thái đọc</option>
            <option value="UNREAD">Chưa đọc</option>
            <option value="READ">Đã đọc</option>
          </select>

          <select id="stu-notif-event-filter" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#0f172a; font-size:13px; max-width:230px;">
            <option value="ALL">Mọi sự kiện</option>
          </select>

          <select id="stu-notif-date-range" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#0f172a; font-size:13px;">
            <option value="ALL">Mọi ngày</option>
            <option value="TODAY">Hôm nay</option>
            <option value="7D">7 ngày qua</option>
            <option value="SPECIFIC">Chọn ngày cụ thể</option>
          </select>

          <input id="stu-notif-date-input" type="date" style="display:none; padding:5px 8px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#0f172a; font-size:13px;" />
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; width:100%;">
          <input id="stu-notif-search" type="text" placeholder="Tìm tiêu đề, nội dung, người gửi..." style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#0f172a; font-size:13px; flex:1 1 200px;" />

          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
            <button id="stu-notif-mark-all-read" type="button" style="padding:6px 10px; border:1px solid #bfdbfe; border-radius:8px; background:#eff6ff; color:#1d4ed8; font-size:12px; font-weight:500; cursor:pointer; white-space:nowrap;">
              Đánh dấu tất cả đã đọc
            </button>

            <button id="stu-notif-reset-filter" type="button" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#334155; font-size:12px; cursor:pointer; white-space:nowrap;">
              Đặt lại lọc
            </button>

            <button id="stu-notif-clear-all" type="button" style="padding:6px 10px; border:1px solid #fecaca; border-radius:8px; background:#fef2f2; color:#dc2626; font-size:12px; font-weight:500; cursor:pointer; white-space:nowrap;">
              Xóa tất cả
            </button>
          </div>
        </div>
      `;

      listEl.parentNode.insertBefore(bar, listEl);

      const dateRangeEl = bar.querySelector("#stu-notif-date-range");
      const dateInputEl = bar.querySelector("#stu-notif-date-input");

      bar.querySelector("#stu-notif-type-filter").addEventListener("change", (e) => {
        filterState.type = e.target.value;
        renderStudentNotifications();
      });

      bar.querySelector("#stu-notif-read-filter").addEventListener("change", (e) => {
        filterState.readMode = e.target.value;
        renderStudentNotifications();
      });

      bar.querySelector("#stu-notif-event-filter").addEventListener("change", (e) => {
        filterState.eventId = e.target.value;
        renderStudentNotifications();
      });

      dateRangeEl.addEventListener("change", (e) => {
        filterState.dateRange = e.target.value;
        const showPicker = filterState.dateRange === "SPECIFIC";
        dateInputEl.style.display = showPicker ? "inline-block" : "none";
        if (showPicker && !filterState.specificDate) {
          filterState.specificDate = toDateKey(new Date());
          dateInputEl.value = filterState.specificDate;
        }
        renderStudentNotifications();
      });

      dateInputEl.addEventListener("change", (e) => {
        filterState.specificDate = e.target.value;
        renderStudentNotifications();
      });

      bar.querySelector("#stu-notif-search").addEventListener("input", (e) => {
        filterState.keyword = e.target.value.trim().toLowerCase();
        renderStudentNotifications();
      });

      bar.querySelector("#stu-notif-mark-all-read").addEventListener("click", () => {
        const current = loadNotifs();
        const nextRead = loadReadIds();
        current.forEach((n) => {
          if (n && n.id != null) nextRead.add(String(n.id));
        });
        saveReadIds(nextRead);
        renderStudentNotifications();
      });

      bar.querySelector("#stu-notif-reset-filter").addEventListener("click", () => {
        filterState = {
          type: "ALL",
          readMode: "ALL",
          eventId: "ALL",
          dateRange: "ALL",
          specificDate: "",
          keyword: ""
        };
        bar.querySelector("#stu-notif-type-filter").value = "ALL";
        bar.querySelector("#stu-notif-read-filter").value = "ALL";
        bar.querySelector("#stu-notif-event-filter").value = "ALL";
        dateRangeEl.value = "ALL";
        dateInputEl.value = "";
        dateInputEl.style.display = "none";
        bar.querySelector("#stu-notif-search").value = "";
        confirmClearAll = false;
        updateClearAllButton(bar);
        renderStudentNotifications();
      });

      bar.querySelector("#stu-notif-clear-all").addEventListener("click", () => {
        const btn = bar.querySelector("#stu-notif-clear-all");
        if (!confirmClearAll) {
          confirmClearAll = true;
          updateClearAllButton(bar);
          clearTimeout(clearConfirmTimer);
          clearConfirmTimer = setTimeout(() => {
            confirmClearAll = false;
            updateClearAllButton(bar);
          }, 3500);
          return;
        }

        confirmClearAll = false;
        clearTimeout(clearConfirmTimer);
        saveNotifs([]);
        saveReadIds(new Set());
        const stateObj = typeof appState !== "undefined" ? appState : window.appState;
        if (stateObj && Array.isArray(stateObj.notifications)) {
          stateObj.notifications = [];
        }
        updateClearAllButton(bar);
        renderStudentNotifications();
        if (btn) btn.blur();
      });
    }

    updateClearAllButton(bar);

    const eventFilterEl = bar.querySelector("#stu-notif-event-filter");
    if (eventFilterEl) {
      const { map: regMap } = getRegisteredEventsMap();
      const options = getEventOptionsFromSources(allNotifs);
      const currentVal = filterState.eventId;

      const regOptionsHtml =
        regMap.size > 0
          ? `<optgroup label="Sự kiện đã đăng ký">` +
            [...regMap.entries()]
              .map(([id, title]) => `<option value="REG:${escapeNotifHtml(id)}">★ ${escapeNotifHtml(title)}</option>`)
              .join("") +
            `</optgroup>`
          : "";

      const allOptionsHtml =
        `<optgroup label="Tất cả sự kiện">` +
        options
          .map(([id, title]) => `<option value="${escapeNotifHtml(id)}">${escapeNotifHtml(title)}</option>`)
          .join("") +
        `</optgroup>`;

      eventFilterEl.innerHTML = `<option value="ALL">Mọi sự kiện</option>` + regOptionsHtml + allOptionsHtml;

      eventFilterEl.value = [...eventFilterEl.options].some((o) => o.value === String(currentVal))
        ? String(currentVal)
        : "ALL";
      filterState.eventId = eventFilterEl.value;
    }

    const unreadCount = (allNotifs || []).filter((n) => !readSet.has(String(n.id))).length;
    const markAllBtn = bar.querySelector("#stu-notif-mark-all-read");
    if (markAllBtn) {
      markAllBtn.disabled = unreadCount === 0;
      markAllBtn.style.opacity = unreadCount === 0 ? "0.55" : "1";
      markAllBtn.textContent =
        unreadCount > 0 ? `Đánh dấu tất cả đã đọc (${unreadCount})` : "Đã đọc tất cả";
    }
  }

  function updateClearAllButton(bar) {
    const clearBtn = bar?.querySelector("#stu-notif-clear-all");
    if (!clearBtn) return;
    if (confirmClearAll) {
      clearBtn.textContent = "Bấm lần nữa để xóa hết";
      clearBtn.style.background = "#dc2626";
      clearBtn.style.color = "#ffffff";
      clearBtn.style.borderColor = "#dc2626";
    } else {
      clearBtn.textContent = "Xóa tất cả";
      clearBtn.style.background = "#fef2f2";
      clearBtn.style.color = "#dc2626";
      clearBtn.style.borderColor = "#fecaca";
    }
  }

  function applyFilters(items, readSet) {
    const { ids: regIds } = getRegisteredEventsMap();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = toDateKey(today);
    const sevenDaysAgoMs = today.getTime() - 7 * 24 * 60 * 60 * 1000;

    return items.filter((n) => {
      const isEvent = n.scope === "EVENT";
      const isRead = readSet.has(String(n.id));

      if (filterState.type === "GENERAL" && isEvent) return false;
      if (filterState.type === "EVENT" && !isEvent) return false;
      if (filterState.type === "REGISTERED") {
        if (!isEvent) return false;
        if (regIds && regIds.size > 0 && !regIds.has(Number(n.eventId))) return false;
      }

      if (filterState.readMode === "UNREAD" && isRead) return false;
      if (filterState.readMode === "READ" && !isRead) return false;

      if (filterState.eventId !== "ALL") {
        const rawEvFilter = String(filterState.eventId).startsWith("REG:")
          ? String(filterState.eventId).slice(4)
          : String(filterState.eventId);
        if (!isEvent || String(n.eventId) !== rawEvFilter) return false;
      }

      if (filterState.dateRange !== "ALL") {
        const dt = parseNotifDate(n);
        if (!dt) return false;
        const itemDay = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
        const itemKey = toDateKey(itemDay);

        if (filterState.dateRange === "TODAY" && itemKey !== todayKey) return false;
        if (filterState.dateRange === "7D" && itemDay.getTime() < sevenDaysAgoMs) return false;
        if (filterState.dateRange === "SPECIFIC") {
          if (!filterState.specificDate || itemKey !== filterState.specificDate) return false;
        }
      }

      if (filterState.keyword) {
        const hay = `${n.title || ""} ${n.content || ""} ${n.eventTitle || ""} ${n.sender || ""}`.toLowerCase();
        if (!hay.includes(filterState.keyword)) return false;
      }

      return true;
    });
  }

  function toggleReadById(id) {
    const key = String(id);
    const readSet = loadReadIds();
    if (readSet.has(key)) {
      readSet.delete(key);
    } else {
      readSet.add(key);
    }
    saveReadIds(readSet);
    renderStudentNotifications();
  }

  function deleteNotificationById(id) {
    const key = String(id);
    const items = loadNotifs();
    const next = items.filter((item) => String(item.id) !== key);
    saveNotifs(next);

    const readSet = loadReadIds();
    if (readSet.delete(key)) {
      saveReadIds(readSet);
    }

    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    if (stateObj && Array.isArray(stateObj.notifications)) {
      stateObj.notifications = stateObj.notifications.filter((item) => String(item.id) !== key);
    }

    renderStudentNotifications();
  }

  function readFormValues(form) {
    const root = form || document.getElementById("notify-students-form") || document;
    const scopeEl = document.getElementById("notify-scope-select") || root.querySelector("select");
    const eventEl = document.getElementById("notify-event-select");
    const titleEl =
      document.getElementById("notify-title-input") || root.querySelectorAll('input[type="text"]')[0];
    const contentEl =
      document.getElementById("notify-content-input") ||
      root.querySelector("textarea") ||
      root.querySelectorAll('input[type="text"]')[1];

    const title = formatDisplayText((titleEl?.value || "").trim());
    const content = formatDisplayText((contentEl?.value || "").trim());
    const scope = scopeEl?.value === "EVENT" ? "EVENT" : "ALL";
    const eventId = Number(eventEl?.value || 0);
    const eventTitle =
      scope === "EVENT" && eventEl?.selectedOptions?.[0]
        ? eventEl.selectedOptions[0].textContent.trim()
        : "Toàn trường";

    return { scope, eventId, eventTitle, title, content };
  }

  function captureDraft(form) {
    const vals = readFormValues(form);
    if (vals.title || vals.content) {
      draftNotif = vals;
    }
  }

  function persistDraft() {
    const source = draftNotif || readFormValues();
    if (!source || !source.title || !source.content) return false;

    const list = loadNotifs();
    const isDup = list.some(
      (item) =>
        item.title === source.title &&
        item.content === source.content &&
        Date.now() - Number(item.id || 0) < 1200
    );

    if (!isDup) {
      list.unshift({
        id: Date.now(),
        scope: source.scope,
        eventId: source.eventId,
        eventTitle: source.eventTitle,
        title: source.title,
        content: source.content,
        sender: "Ban tổ chức",
        createdAt: formatNow()
      });
      saveNotifs(list);
    }

    draftNotif = null;
    renderStudentNotifications();
    return true;
  }

  function syncEventSelect() {
    const scopeSelect = document.getElementById("notify-scope-select");
    const eventWrap = document.getElementById("notify-event-wrap");
    const eventSelect = document.getElementById("notify-event-select");
    if (!scopeSelect || !eventSelect) return;

    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    const eventsList = Array.isArray(stateObj?.events) ? stateObj.events : [];
    if (eventsList.length && eventSelect.options.length === 0) {
      eventSelect.innerHTML = eventsList
        .map((ev) => `<option value="${escapeNotifHtml(ev.id)}">${escapeNotifHtml(ev.title)}</option>`)
        .join("");
    }

    if (eventWrap) {
      eventWrap.classList.toggle("hidden", scopeSelect.value !== "EVENT");
    }
  }

  function renderStudentNotifications() {
    const listEl = document.getElementById("student-notifications-list");
    const countEl = document.getElementById("stu-notif-count");
    if (!listEl) return;

    const allItems = loadNotifs();
    const readSet = loadReadIds();
    ensureFilterBar(listEl, allItems, readSet);
    const filtered = applyFilters(allItems, readSet);
    const unreadTotal = allItems.filter((n) => !readSet.has(String(n.id))).length;

    if (countEl) {
      const baseCount =
        filtered.length === allItems.length
          ? `${allItems.length} thông báo`
          : `${filtered.length}/${allItems.length} thông báo`;
      countEl.textContent = unreadTotal > 0 ? `${baseCount} · ${unreadTotal} chưa đọc` : baseCount;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-note">Không có thông báo nào khớp với bộ lọc hiện tại.</div>`;
      return;
    }

    listEl.style.display = "flex";
    listEl.style.flexDirection = "column";
    listEl.style.gap = "10px";

    listEl.innerHTML = filtered
      .map((n) => {
        const isEvent = n.scope === "EVENT" && n.eventTitle;
        const isRead = readSet.has(String(n.id));
        const badge = isEvent ? `Sự kiện: ${escapeNotifHtml(n.eventTitle)}` : "Thông báo chung";
        const badgeBg = isEvent ? "#eff6ff" : "#f1f5f9";
        const badgeColor = isEvent ? "#1d4ed8" : "#334155";
        const itemId = escapeNotifHtml(n.id);

        const cardBg = isRead ? "#ffffff" : "#f8faff";
        const cardBorder = isRead ? "#e2e8f0" : "#93c5fd";
        const readDot = isRead
          ? ""
          : `<span title="Chưa đọc" style="display:inline-block; width:8px; height:8px; border-radius:999px; background:#2563eb; margin-right:7px; vertical-align:middle;"></span>`;
        const readBtnLabel = isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc";
        const readBtnStyle = isRead
          ? "padding:3px 8px; border:1px solid #cbd5e1; border-radius:7px; background:#f8fafc; color:#475569; font-size:12px; cursor:pointer; line-height:1.3;"
          : "padding:3px 8px; border:1px solid #bfdbfe; border-radius:7px; background:#eff6ff; color:#1d4ed8; font-size:12px; font-weight:500; cursor:pointer; line-height:1.3;";

        const cleanTitle = formatDisplayText(n.title);
        const cleanContent = formatDisplayText(n.content);

        return `
          <div class="audit-item" data-notif-id="${itemId}" style="display:flex; flex-direction:column; align-items:stretch; text-align:left; gap:6px; padding:14px 16px; border:1px solid ${cardBorder}; border-radius:12px; background:${cardBg}; box-shadow:0 1px 2px rgba(15,23,42,0.04);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; width:100%;">
              <strong style="color:#0f172a; font-size:15px; line-height:1.4; flex:1 1 auto; text-align:left;">${readDot}${escapeNotifHtml(cleanTitle)}</strong>
              <div style="display:flex; align-items:center; gap:6px; flex:0 0 auto; flex-wrap:wrap; justify-content:flex-end;">
                <span class="status-badge status-info" style="white-space:nowrap; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600; background:${badgeBg}; color:${badgeColor};">${badge}</span>
                <button type="button" data-toggle-read-id="${itemId}" style="${readBtnStyle}">${readBtnLabel}</button>
                <button type="button" class="stu-notif-delete-btn" data-delete-notif-id="${itemId}" title="Xóa thông báo" style="padding:3px 8px; border:1px solid #fecaca; border-radius:7px; background:#fef2f2; color:#dc2626; font-size:12px; cursor:pointer; line-height:1.3;">
                  Xóa
                </button>
              </div>
            </div>
            <div style="color:#334155; font-size:14px; line-height:1.55; text-align:left; white-space:pre-line;">${escapeNotifHtml(cleanContent)}</div>
            <div style="color:#64748b; font-size:12px; text-align:left; padding-top:2px;">Gửi bởi: ${escapeNotifHtml(n.sender || "Ban tổ chức")} · ${escapeNotifHtml(n.createdAt || "")}${isRead ? " · Đã đọc" : " · Chưa đọc"}</div>
          </div>
        `;
      })
      .join("");
  }

  document.addEventListener(
    "input",
    (e) => {
      const form = e.target?.closest?.("#notify-students-form");
      if (form) captureDraft(form);
    },
    true
  );

  document.addEventListener(
    "change",
    (e) => {
      if (e.target?.id === "notify-scope-select") syncEventSelect();
      const form = e.target?.closest?.("#notify-students-form");
      if (form) captureDraft(form);
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      const readBtn = e.target?.closest?.("[data-toggle-read-id]");
      if (readBtn) {
        e.preventDefault();
        e.stopPropagation();
        toggleReadById(readBtn.getAttribute("data-toggle-read-id"));
        return;
      }

      const delBtn = e.target?.closest?.("[data-delete-notif-id]");
      if (delBtn) {
        e.preventDefault();
        e.stopPropagation();
        deleteNotificationById(delBtn.getAttribute("data-delete-notif-id"));
        return;
      }

      const form = e.target?.closest?.("#notify-students-form");
      if (form && e.target.closest('button[type="submit"], button')) {
        captureDraft(form);
        setTimeout(persistDraft, 0);
      }
      if (!e.target?.closest?.("#student-notif-filter-bar")) {
        setTimeout(renderStudentNotifications, 60);
      }
    },
    true
  );

  document.addEventListener(
    "submit",
    (e) => {
      const form = e.target;
      if (!form || form.id !== "notify-students-form") return;
      e.preventDefault();
      captureDraft(form);
      persistDraft();
      try {
        form.reset();
        syncEventSelect();
      } catch (_) {}
    },
    true
  );

  window.renderStudentNotifications = renderStudentNotifications;

  document.addEventListener("DOMContentLoaded", () => {
    syncEventSelect();
    renderStudentNotifications();
  });

  syncEventSelect();
  renderStudentNotifications();
})();

/* ==================== LỌC THEO LỚP ĐÚNG BẢNG TỔNG HỢP ĐIỂM RÈN LUYỆN & GIỜ CTXH ==================== */
(function () {
  function getStateRef() {
    if (typeof appState !== "undefined" && appState) return appState;
    if (window.appState) return window.appState;
    try {
      const raw =
        localStorage.getItem("hpu_events_role_dashboards_v1") ||
        localStorage.getItem("hpu_events_role_dashboards") ||
        localStorage.getItem("hpu_events_extended_v1");
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function findPointsSummaryCardAndTable() {
    const tables = [...document.querySelectorAll("table")];
    const targetTable = tables.find((tbl) => {
      const headerTxt = (tbl.querySelector("thead")?.textContent || "").toLowerCase();
      return /điểm rèn luyện|giờ ctxh|ctxh/i.test(headerTxt);
    });
    if (!targetTable) return null;

    const card =
      targetTable.closest("section, .card, .panel, .box") ||
      targetTable.parentElement?.closest("section, div") ||
      targetTable.parentElement;
    if (!card) return null;

    const selects = [...card.querySelectorAll("select")];
    const classSelect =
      selects.find((sel) =>
        /lớp|khoa|tất cả các lớp/i.test(sel.textContent || "")
      ) || null;

    return { card, table: targetTable, select: classSelect };
  }

  function getStudentClassMap(stateObj) {
    const map = new Map();
    if (!stateObj) return map;

    const addEntry = (code, cls) => {
      const k = String(code || "").trim();
      const c = String(cls || "").trim();
      if (k && c && !map.has(k)) {
        map.set(k, c);
      }
    };

    if (Array.isArray(stateObj.users)) {
      stateObj.users.forEach((u) => {
        addEntry(u.account || u.studentCode || u.code, u.className || u.studentClass || u.class);
      });
    }

    if (Array.isArray(stateObj.events)) {
      stateObj.events.forEach((ev) => {
        if (Array.isArray(ev.attendees)) {
          ev.attendees.forEach((att) => {
            addEntry(att.studentCode || att.account, att.className || att.studentClass || att.class);
          });
        }
      });
    }

    if (Array.isArray(stateObj.registrations)) {
      stateObj.registrations.forEach((r) => {
        addEntry(r.studentCode || r.account, r.className || r.studentClass || r.class);
      });
    }

    return map;
  }

  function collectClasses(table, stateObj, classMap) {
    const classes = new Set();
    classMap.forEach((cls) => {
      if (cls) classes.add(cls);
    });

    const headers = [...table.querySelectorAll("thead th")].map((th) =>
      (th.textContent || "").trim().toLowerCase()
    );
    const codeColIdx = headers.findIndex((h) => /mã|sv|account/i.test(h));
    const classColIdx = headers.findIndex((h) => /^lớp$|class/i.test(h));

    table.querySelectorAll("tbody tr").forEach((tr) => {
      if (tr.dataset.pointsClassEmptyRow === "1") return;
      const cells = [...tr.children];
      const codeText = codeColIdx >= 0 ? (cells[codeColIdx]?.textContent || "").trim() : "";
      const cellClass = classColIdx >= 0 ? (cells[classColIdx]?.textContent || "").trim() : "";
      const finalClass = classMap.get(codeText) || cellClass;
      if (finalClass) classes.add(finalClass);
    });

    return [...classes].sort((a, b) => a.localeCompare(b, "vi"));
  }

  function syncOptions(selectEl, classes) {
    if (!selectEl) return;
    const prevVal = selectEl.value || "ALL";
    const existing = new Set([...selectEl.options].map((o) => o.value));

    if (!existing.has("ALL")) {
      const optAll = document.createElement("option");
      optAll.value = "ALL";
      optAll.textContent = "Tất cả các lớp / khoa";
      selectEl.prepend(optAll);
    }

    classes.forEach((cls) => {
      if (!existing.has(cls)) {
        const opt = document.createElement("option");
        opt.value = cls;
        opt.textContent = cls;
        selectEl.appendChild(opt);
      }
    });

    selectEl.value = [...selectEl.options].some((o) => o.value === prevVal) ? prevVal : "ALL";
  }

  function runClassFilter() {
    const found = findPointsSummaryCardAndTable();
    if (!found || !found.select || !found.table) return;

    const { table, select } = found;
    const stateObj = getStateRef();
    const classMap = getStudentClassMap(stateObj);
    const allClasses = collectClasses(table, stateObj, classMap);
    syncOptions(select, allClasses);

    const selectedClass = select.value || "ALL";
    const headers = [...table.querySelectorAll("thead th")].map((th) =>
      (th.textContent || "").trim().toLowerCase()
    );
    const codeColIdx = headers.findIndex((h) => /mã|sv|account/i.test(h));
    const classColIdx = headers.findIndex((h) => /^lớp$|class/i.test(h));

    let visibleCount = 0;
    const rows = [...table.querySelectorAll("tbody tr")];

    rows.forEach((tr) => {
      if (tr.dataset.pointsClassEmptyRow === "1") return;
      const cells = [...tr.children];
      const codeText = codeColIdx >= 0 ? (cells[codeColIdx]?.textContent || "").trim() : "";
      const mappedClass = classMap.get(codeText);

      if (mappedClass && classColIdx >= 0 && cells[classColIdx]) {
        cells[classColIdx].textContent = mappedClass;
      }

      const rowClass = (mappedClass || (classColIdx >= 0 ? cells[classColIdx]?.textContent : "") || "").trim();
      const matched = selectedClass === "ALL" || rowClass === selectedClass;

      tr.style.display = matched ? "" : "none";
      if (matched) {
        visibleCount += 1;
        if (cells[0] && /^\d+$/.test((cells[0].textContent || "").trim())) {
          cells[0].textContent = String(visibleCount);
        }
      }
    });

    let emptyRow = table.querySelector('tbody tr[data-points-class-empty-row="1"]');
    const colSpan = Math.max(table.querySelectorAll("thead th").length, 1);

    if (visibleCount === 0) {
      if (!emptyRow) {
        emptyRow = document.createElement("tr");
        emptyRow.setAttribute("data-points-class-empty-row", "1");
        table.querySelector("tbody")?.appendChild(emptyRow);
      }
      emptyRow.innerHTML = `<td colspan="${colSpan}" style="text-align:center; padding:14px; color:#64748b;">Không có sinh viên nào thuộc lớp "${selectedClass}" trong bảng tổng hợp.</td>`;
      emptyRow.style.display = "";
    } else if (emptyRow) {
      emptyRow.style.display = "none";
    }
  }

  document.addEventListener(
    "change",
    (e) => {
      const found = findPointsSummaryCardAndTable();
      if (found && found.select && e.target === found.select) {
        setTimeout(runClassFilter, 10);
      }
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      if (e.target?.closest?.("button, a, [role='tab']")) {
        setTimeout(runClassFilter, 80);
      }
    },
    true
  );

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(runClassFilter, 120);
  });

  setTimeout(runClassFilter, 120);
})();

/* ==================== BẤM "DS" TỰ CUỘN MƯỢT XUỐNG DANH SÁCH THAM DỰ / ĐIỂM DANH ==================== */
(function () {
  function findAttendeeTargetSection() {
    const headings = [...document.querySelectorAll("h1, h2, h3, h4, h5, strong, .card-title, .section-title")];
    const matchedHeading = headings.find((el) => {
      const txt = (el.textContent || "").trim().toLowerCase();
      if (!txt) return false;
      if (/^sự kiện đã tạo$|^tạo sự kiện mới$|^tổng hợp điểm rèn luyện/i.test(txt)) return false;
      return /danh sách.*(tham dự|điểm danh|đăng ký)|chi tiết.*(sự kiện|điểm danh)|điểm danh.*sự kiện/i.test(txt);
    });

    if (matchedHeading) {
      return (
        matchedHeading.closest("section, .card, .panel, .box, [id*='attendee'], [id*='detail'], [id*='list']") ||
        matchedHeading.parentElement
      );
    }

    return (
      document.getElementById("event-attendees-card") ||
      document.getElementById("attendees-section") ||
      document.getElementById("event-detail-card") ||
      document.querySelector("[id*='attendee'], [class*='attendee-panel'], [class*='roster']")
    );
  }

  function revealAndScrollToTarget(targetEl) {
    if (!targetEl) return;

    let curr = targetEl;
    while (curr && curr !== document.body) {
      if (curr.classList && curr.classList.contains("hidden")) {
        curr.classList.remove("hidden");
      }
      if (curr.style && curr.style.display === "none") {
        curr.style.display = "";
      }
      curr = curr.parentElement;
    }

    const rect = targetEl.getBoundingClientRect();
    const headerOffset = 76;
    const topPos = Math.max(0, window.scrollY + rect.top - headerOffset);

    window.scrollTo({
      top: topPos,
      behavior: "smooth"
    });

    targetEl.style.transition = "box-shadow 0.25s ease";
    const prevShadow = targetEl.style.boxShadow;
    targetEl.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.28)";
    setTimeout(() => {
      targetEl.style.boxShadow = prevShadow;
    }, 900);
  }

  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target?.closest?.("button, a");
      if (!btn) return;

      const label = (btn.textContent || "").trim().toLowerCase();
      const isDsBtn =
        label === "ds" ||
        /^danh sách$/i.test(label) ||
        /ds/i.test(btn.getAttribute("title") || "") ||
        /ds|attendee|list/i.test(btn.className || "");

      if (!isDsBtn) return;

      const orgDash = document.getElementById("dashboard-organizer");
      const inOrgTable = !!btn.closest("table");
      if (orgDash && !orgDash.contains(btn) && !inOrgTable) return;

      setTimeout(() => {
        const targetEl = findAttendeeTargetSection();
        revealAndScrollToTarget(targetEl);
      }, 90);
    },
    true
  );
})();

/* ==================== KHUNG QUÉT QR ĐIỂM DANH LUÔN HIỆN GIAO DIỆN ==================== */
(function () {
  const STATE_KEYS = [
    "hpu_events_role_dashboards_v1",
    "hpu_events_role_dashboards",
    "hpu_events_extended_v1"
  ];
  const JSQR_CDN = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js";

  let selectedEventId = null;
  let cameraStream = null;
  let scanAnimId = null;
  let jsqrLoadingPromise = null;
  let lastScannedText = "";
  let lastScannedAt = 0;

  function loadJsQR() {
    if (typeof window.jsQR === "function") return Promise.resolve(window.jsQR);
    if (jsqrLoadingPromise) return jsqrLoadingPromise;

    jsqrLoadingPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[data-hpu-jsqr="1"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(window.jsQR || null), { once: true });
        existing.addEventListener("error", () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = JSQR_CDN;
      script.async = true;
      script.setAttribute("data-hpu-jsqr", "1");
      script.onload = () => resolve(window.jsQR || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });

    return jsqrLoadingPromise;
  }

  function getAppData() {
    if (typeof appState !== "undefined" && appState) return appState;
    if (window.appState) return window.appState;
    for (const key of STATE_KEYS) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") return parsed;
        }
      } catch (_) {}
    }
    return null;
  }

  function persistAppData(data) {
    if (!data || typeof data !== "object") return;
    STATE_KEYS.forEach((key) => {
      try {
        if (localStorage.getItem(key) !== null || key === "hpu_events_role_dashboards_v1") {
          localStorage.setItem(key, JSON.stringify(data));
        }
      } catch (_) {}
    });
    if (typeof window.saveState === "function") {
      try {
        window.saveState();
      } catch (_) {}
    }
  }

  function formatTimeHHMM() {
    const d = new Date();
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
  }

  function escapeQrHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureScannerModal() {
    let modal = document.getElementById("hpu-qr-scanner-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "hpu-qr-scanner-modal";
      modal.style.cssText =
        "position:fixed; inset:0; z-index:9999; background:rgba(15,23,42,0.55); display:none; align-items:center; justify-content:center; padding:12px; overflow-y:auto;";

      modal.innerHTML = `
        <div style="width:100%; max-width:540px; background:#ffffff; border-radius:16px; padding:16px; box-shadow:0 20px 45px rgba(15,23,42,0.28); border:1px solid #e2e8f0;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px;">
            <div>
              <div style="font-size:16px; font-weight:700; color:#0f172a;">Quét QR điểm danh theo sự kiện</div>
              <div style="font-size:12px; color:#64748b;">Quét camera trực tiếp, chọn/dán ảnh QR (Ctrl+V) hoặc nhập mã vé.</div>
            </div>
            <button type="button" id="hpu-qr-close-modal" style="border:1px solid #cbd5e1; background:#f8fafc; color:#0f172a; border-radius:8px; padding:5px 10px; font-size:13px; font-weight:600; cursor:pointer;">Đóng</button>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <select id="hpu-qr-event-select" style="flex:1 1 200px; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#f8fafc; color:#0f172a; font-size:13px;"></select>
            <button type="button" id="hpu-qr-start-btn" style="padding:8px 12px; border:none; border-radius:8px; background:#0f172a; color:#fff; font-size:13px; font-weight:600; cursor:pointer;">Bật camera</button>
            <button type="button" id="hpu-qr-stop-btn" style="padding:8px 12px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; color:#334155; font-size:13px; cursor:pointer; display:none;">Tắt camera</button>
            <label for="hpu-qr-image-input" style="padding:8px 11px; border:1px solid #cbd5e1; border-radius:8px; background:#eff6ff; color:#1d4ed8; font-size:13px; font-weight:600; cursor:pointer;">Ảnh QR</label>
            <input type="file" id="hpu-qr-image-input" accept="image/*" style="display:none;" />
          </div>

          <div style="position:relative; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; background:#0f172a; min-height:220px; display:flex; align-items:center; justify-content:center; margin-bottom:12px;">
            <video id="hpu-qr-video" playsinline webkit-playsinline muted autoplay style="width:100%; max-height:280px; object-fit:cover; display:none;"></video>
            <canvas id="hpu-qr-canvas" style="display:none;"></canvas>
            <div id="hpu-qr-placeholder" style="padding:18px; text-align:center; color:#cbd5e1; font-size:13px;">
              Bấm <strong>Bật camera</strong> để quét mã QR vé sinh viên.
            </div>
          </div>

          <div id="hpu-qr-status-box" style="padding:10px 12px; border-radius:10px; background:#f8fafc; border:1px solid #e2e8f0; font-size:13px; color:#334155; margin-bottom:10px;">
            <strong>Trạng thái:</strong> Chờ quét mã QR...
          </div>

          <div style="display:flex; gap:8px;">
            <input type="text" id="hpu-qr-manual-input" placeholder="Nhập hoặc dán mã vé QR..." style="flex:1; min-width:0; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; color:#0f172a;" />
            <button type="button" id="hpu-qr-manual-submit" style="padding:8px 12px; border:1px solid #cbd5e1; border-radius:8px; background:#eff6ff; color:#1d4ed8; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap;">Xác nhận</button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeScannerModal();
      });
      modal.querySelector("#hpu-qr-close-modal").addEventListener("click", closeScannerModal);

      modal.querySelector("#hpu-qr-event-select").addEventListener("change", (e) => {
        selectedEventId = Number(e.target.value) || null;
        setStatus("Đã chọn sự kiện để quét QR điểm danh.", "info");
      });

      modal.querySelector("#hpu-qr-start-btn").addEventListener("click", startCameraScan);
      modal.querySelector("#hpu-qr-stop-btn").addEventListener("click", stopCameraScan);

      modal.querySelector("#hpu-qr-image-input").addEventListener("change", async (e) => {
        const file = e.target?.files?.[0];
        if (file) {
          await decodeQrFromFile(file);
          e.target.value = "";
        }
      });

      modal.querySelector("#hpu-qr-manual-submit").addEventListener("click", () => {
        const inp = modal.querySelector("#hpu-qr-manual-input");
        const val = (inp?.value || "").trim();
        if (val) {
          handleScannedQrPayload(val);
          inp.value = "";
        }
      });

      modal.querySelector("#hpu-qr-manual-input").addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          modal.querySelector("#hpu-qr-manual-submit").click();
        }
      });
    }

    syncEventDropdown(modal);
    return modal;
  }

  function openScannerModal(autoStartCamera) {
    const modal = ensureScannerModal();
    modal.style.display = "flex";
    syncEventDropdown(modal);
    if (autoStartCamera) {
      startCameraScan();
    }
  }

  function closeScannerModal() {
    stopCameraScan();
    const modal = document.getElementById("hpu-qr-scanner-modal");
    if (modal) modal.style.display = "none";
  }

  function syncEventDropdown(modal) {
    const targetModal = modal || document.getElementById("hpu-qr-scanner-modal");
    const selectEl = targetModal?.querySelector("#hpu-qr-event-select");
    if (!selectEl) return;

    const data = getAppData();
    const events = Array.isArray(data?.events) ? data.events : [];
    if (!events.length) return;

    if (!selectedEventId || !events.some((ev) => Number(ev.id) === Number(selectedEventId))) {
      selectedEventId = Number(events[0].id);
    }

    selectEl.innerHTML = events
      .map(
        (ev) =>
          `<option value="${escapeQrHtml(ev.id)}">${escapeQrHtml(ev.title)}${ev.dateShort ? ` (${escapeQrHtml(ev.dateShort)})` : ""}</option>`
      )
      .join("");
    selectEl.value = String(selectedEventId);
  }

  function setStatus(message, kind) {
    const box = document.getElementById("hpu-qr-status-box");
    if (!box) return;
    const palette = {
      success: { bg: "#f0fdf4", border: "#86efac", color: "#166534" },
      error: { bg: "#fef2f2", border: "#fca5a5", color: "#991b1b" },
      warn: { bg: "#fffbeb", border: "#fcd34d", color: "#92400e" },
      info: { bg: "#f8fafc", border: "#e2e8f0", color: "#334155" }
    };
    const p = palette[kind] || palette.info;
    box.style.background = p.bg;
    box.style.borderColor = p.border;
    box.style.color = p.color;
    box.innerHTML = `<strong>Trạng thái:</strong> ${escapeQrHtml(message)}`;
  }

  function parseQrPayload(rawText) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) return { ticketCode: "", studentCode: "", eventId: null };

    try {
      const obj = JSON.parse(trimmed);
      if (obj && typeof obj === "object") {
        return {
          ticketCode: String(obj.ticketCode || obj.ticket || obj.code || "").trim(),
          studentCode: String(obj.studentCode || obj.account || obj.mssv || "").trim(),
          eventId: obj.eventId != null ? Number(obj.eventId) : null
        };
      }
    } catch (_) {}

    if (trimmed.includes("|")) {
      const parts = trimmed.split("|").map((p) => p.trim());
      const ticketCode = parts[0] || trimmed;
      const pipeStudent = parts.find((p) => /^\d{6,}$/.test(p)) || "";
      const lastPartNum = parts.length > 1 && /^\d+$/.test(parts[parts.length - 1])
        ? Number(parts[parts.length - 1])
        : null;
      const evPrefix = trimmed.match(/EV0*(\d+)/i);

      return {
        ticketCode,
        studentCode: pipeStudent,
        eventId: evPrefix ? Number(evPrefix[1]) : lastPartNum
      };
    }

    const kvEvent = trimmed.match(/eventId\s*[:=]\s*(\d+)/i);
    const kvStudent = trimmed.match(/(?:studentCode|mssv|account)\s*[:=]\s*([A-Za-z0-9_-]+)/i);
    const evPrefix = trimmed.match(/EV0*(\d+)/i);
    const tailCode = trimmed.match(/[-_](\d{6,})$/);

    return {
      ticketCode: trimmed,
      studentCode: kvStudent ? kvStudent[1] : tailCode ? tailCode[1] : /^\d{6,}$/.test(trimmed) ? trimmed : "",
      eventId: kvEvent ? Number(kvEvent[1]) : evPrefix ? Number(evPrefix[1]) : null
    };
  }

  function handleScannedQrPayload(rawText) {
    const now = Date.now();
    if (rawText === lastScannedText && now - lastScannedAt < 1800) return;
    lastScannedText = rawText;
    lastScannedAt = now;

    const data = getAppData();
    if (!data || !Array.isArray(data.events)) {
      setStatus("Không tìm thấy dữ liệu sự kiện.", "error");
      return;
    }

    const parsed = parseQrPayload(rawText);
    const activeEventId = Number(selectedEventId || parsed.eventId || 0);
    const eventObj = data.events.find((ev) => Number(ev.id) === activeEventId);

    if (!eventObj) {
      setStatus("Vui lòng chọn sự kiện hợp lệ trước khi quét.", "error");
      return;
    }

    if (parsed.eventId && Number(parsed.eventId) !== Number(eventObj.id)) {
      setStatus(
        `Mã QR thuộc sự kiện #${parsed.eventId}, không khớp với "${eventObj.title}".`,
        "warn"
      );
      return;
    }

    if (!Array.isArray(eventObj.attendees)) eventObj.attendees = [];
    if (!Array.isArray(data.registrations)) data.registrations = [];

    let regRecord = data.registrations.find(
      (r) =>
        Number(r.eventId) === Number(eventObj.id) &&
        ((parsed.ticketCode && String(r.ticketCode || "").toLowerCase() === parsed.ticketCode.toLowerCase()) ||
          (parsed.studentCode && String(r.studentCode || "") === parsed.studentCode))
    );

    const studentCode = String(regRecord?.studentCode || parsed.studentCode || "").trim();
    if (!studentCode) {
      setStatus(`Không nhận diện được mã SV/vé từ QR: "${rawText}".`, "error");
      return;
    }

    const userObj = Array.isArray(data.users)
      ? data.users.find((u) => String(u.account || u.studentCode || "") === studentCode)
      : null;

    const studentName = String(
      regRecord?.studentName || userObj?.name || userObj?.fullName || `Sinh viên ${studentCode}`
    );
    const className = String(regRecord?.className || userObj?.className || userObj?.studentClass || "");
    const ticketCode = String(
      regRecord?.ticketCode || parsed.ticketCode || `HPU-EV${eventObj.id}-${studentCode}`
    );
    const timeNow = formatTimeHHMM();

    if (!regRecord) {
      regRecord = {
        eventId: Number(eventObj.id),
        studentCode,
        studentName,
        className,
        ticketCode,
        checkedIn: true,
        checkInAt: timeNow,
        checkOutAt: ""
      };
      data.registrations.push(regRecord);
    } else {
      if (regRecord.checkedIn) {
        setStatus(
          `${studentName} (${studentCode}) đã điểm danh "${eventObj.title}" lúc ${regRecord.checkInAt || timeNow}.`,
          "warn"
        );
        return;
      }
      regRecord.checkedIn = true;
      regRecord.checkInAt = timeNow;
    }

    let attRecord = eventObj.attendees.find(
      (a) =>
        String(a.studentCode || a.account || "") === studentCode ||
        (ticketCode && String(a.ticketCode || "").toLowerCase() === ticketCode.toLowerCase())
    );
    if (!attRecord) {
      attRecord = {
        studentCode,
        name: studentName,
        className,
        ticketCode,
        checkedIn: true,
        checkInAt: timeNow,
        checkOutAt: ""
      };
      eventObj.attendees.push(attRecord);
    } else {
      attRecord.checkedIn = true;
      if (!attRecord.checkInAt) attRecord.checkInAt = timeNow;
    }

    eventObj.checkedIn = eventObj.attendees.filter((a) => a && a.checkedIn).length;

    if (Array.isArray(data.logs)) {
      data.logs.unshift({
        time: timeNow,
        text: `Quét QR điểm danh SV ${studentCode} (${studentName}) — "${eventObj.title}".`
      });
    }

    persistAppData(data);

    if (typeof window.renderAll === "function") {
      try {
        window.renderAll();
      } catch (_) {}
    }

    setStatus(
      `Đã điểm danh ${studentName} (${studentCode}) cho "${eventObj.title}" lúc ${timeNow}.`,
      "success"
    );
  }

  async function decodeQrFromImageSource(srcUrl) {
    setStatus("Đang giải mã QR từ ảnh...", "info");
    const qrReader = await loadJsQR();
    if (typeof qrReader !== "function") {
      setStatus("Không tải được jsQR.", "error");
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.getElementById("hpu-qr-canvas") || document.createElement("canvas");
      const maxSide = 1200;
      const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = qrReader(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth"
      });
      if (code && code.data) {
        handleScannedQrPayload(code.data);
      } else {
        setStatus("Không đọc được mã QR trong ảnh.", "warn");
      }
    };
    img.onerror = () => setStatus("Không tải được ảnh QR.", "error");
    img.src = srcUrl;
  }

  async function decodeQrFromFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") decodeQrFromImageSource(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function scanLoop() {
    const video = document.getElementById("hpu-qr-video");
    const canvas = document.getElementById("hpu-qr-canvas");
    if (!video || !canvas || !cameraStream) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qrReader = window.jsQR;
        if (typeof qrReader === "function") {
          const code = qrReader(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "attemptBoth"
          });
          if (code && code.data) {
            handleScannedQrPayload(code.data);
          }
        }
      }
    }

    scanAnimId = requestAnimationFrame(scanLoop);
  }

  async function startCameraScan() {
    ensureScannerModal();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("Trình duyệt không hỗ trợ camera. Hãy dùng nút Ảnh QR hoặc nhập mã.", "error");
      return;
    }

    setStatus("Đang mở camera...", "info");
    await loadJsQR();

    try {
      stopCameraScan();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      cameraStream = stream;

      const modal = ensureScannerModal();
      const video = modal.querySelector("#hpu-qr-video");
      const placeholder = modal.querySelector("#hpu-qr-placeholder");
      const startBtn = modal.querySelector("#hpu-qr-start-btn");
      const stopBtn = modal.querySelector("#hpu-qr-stop-btn");

      if (video) {
        video.srcObject = stream;
        video.style.display = "block";
        await video.play();
      }
      if (placeholder) placeholder.style.display = "none";
      if (startBtn) startBtn.style.display = "none";
      if (stopBtn) stopBtn.style.display = "inline-block";

      setStatus("Camera đang chạy — đưa mã QR vào khung hình.", "success");
      scanAnimId = requestAnimationFrame(scanLoop);
    } catch (err) {
      const reason =
        err && err.name === "NotAllowedError"
          ? "Chưa cấp quyền camera."
          : "Không mở được camera (mở qua IP HTTP thường bị chặn camera trên điện thoại).";
      setStatus(`${reason} Dùng nút Ảnh QR hoặc nhập mã vé bên dưới nhé.`, "error");
    }
  }

  function stopCameraScan() {
    if (scanAnimId) {
      cancelAnimationFrame(scanAnimId);
      scanAnimId = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    const video = document.getElementById("hpu-qr-video");
    const placeholder = document.getElementById("hpu-qr-placeholder");
    const startBtn = document.getElementById("hpu-qr-start-btn");
    const stopBtn = document.getElementById("hpu-qr-stop-btn");

    if (video) {
      video.pause();
      video.srcObject = null;
      video.style.display = "none";
    }
    if (placeholder) placeholder.style.display = "block";
    if (startBtn) startBtn.style.display = "inline-block";
    if (stopBtn) stopBtn.style.display = "none";
  }

  function inferEventId(el) {
    const data = getAppData();
    const events = Array.isArray(data?.events) ? data.events : [];
    const attr = el?.getAttribute?.("data-event-id") || el?.closest?.("[data-event-id]")?.getAttribute?.("data-event-id") || el?.getAttribute?.("onclick") || "";
    const m = String(attr).match(/(\d+)/);
    if (m && events.some((ev) => Number(ev.id) === Number(m[1]))) return Number(m[1]);

    const row = el?.closest?.("tr");
    if (row) {
      const t = (row.textContent || "").toLowerCase();
      const found = events.find((ev) => ev.title && t.includes(String(ev.title).toLowerCase()));
      if (found) return Number(found.id);
    }
    return null;
  }

  document.addEventListener("paste", (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          openScannerModal(false);
          decodeQrFromFile(file);
          break;
        }
      }
    }
  });

  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target?.closest?.("button, a");
      if (!btn) return;
      const txt = (btn.textContent || "").trim().toLowerCase();
      if (/quét qr/i.test(txt)) {
        const inferred = inferEventId(btn);
        if (inferred) selectedEventId = inferred;
        setTimeout(() => openScannerModal(true), 80);
      }
    },
    true
  );
})();

/* ==================== QUẢN LÝ TÀI NGUYÊN SỰ KIỆN HPUni (HỘI TRƯỜNG, PHÒNG, THIẾT BỊ + CẢNH BÁO TRÙNG) ==================== */
(function () {
  const STATE_KEYS = [
    "hpu_events_role_dashboards_v1",
    "hpu_events_role_dashboards",
    "hpu_events_extended_v1"
  ];

  const DEFAULT_RESOURCES = [
    { id: "RES-HT-01", name: "Hội trường lớn HPUni", category: "Hội trường", location: "Cơ sở chính HPUni", totalQty: 1 },
    { id: "RES-HT-02", name: "Hội trường C3 - HPUni", category: "Hội trường", location: "Khu giảng đường C - HPUni", totalQty: 1 },
    { id: "RES-PH-301", name: "Phòng Lab Tin học C3.01", category: "Phòng", location: "Tầng 3 - Nhà C3 (HPUni)", totalQty: 1 },
    { id: "RES-PH-201", name: "Phòng Seminar B2.01", category: "Phòng", location: "Tầng 2 - Nhà B2 (HPUni)", totalQty: 1 },
    { id: "RES-TB-PROJ", name: "Máy chiếu & Màn chiếu di động", category: "Thiết bị", location: "Kho thiết bị BTC HPUni", totalQty: 6 },
    { id: "RES-TB-SND", name: "Hệ thống âm thanh & Loa sự kiện", category: "Thiết bị", location: "Kho thiết bị BTC HPUni", totalQty: 4 },
    { id: "RES-TB-MIC", name: "Bộ Micro không dây (2 cây)", category: "Thiết bị", location: "Kho thiết bị BTC HPUni", totalQty: 10 }
  ];

  function getStore() {
    let data = null;
    if (typeof appState !== "undefined" && appState && typeof appState === "object") {
      data = appState;
    } else if (window.appState && typeof window.appState === "object") {
      data = window.appState;
    } else {
      for (const key of STATE_KEYS) {
        try {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
              data = parsed;
              break;
            }
          }
        } catch (_) {}
      }
    }

    if (!data || typeof data !== "object") data = {};
    if (!Array.isArray(data.events)) data.events = [];
    if (!Array.isArray(data.resourceBookings)) data.resourceBookings = [];

    const existingList = Array.isArray(data.resources) ? data.resources : [];
    const byId = new Map();
    DEFAULT_RESOURCES.forEach((r) => byId.set(String(r.id), { ...r }));
    existingList.forEach((r) => {
      if (r && r.id) {
        const base = byId.get(String(r.id)) || {};
        byId.set(String(r.id), { ...base, ...r });
      }
    });
    data.resources = [...byId.values()];

    return data;
  }

  function saveStore(data) {
    if (!data || typeof data !== "object") return;
    if (typeof appState !== "undefined" && appState && typeof appState === "object") {
      Object.assign(appState, data);
    }
    window.appState = data;

    STATE_KEYS.forEach((key) => {
      try {
        if (localStorage.getItem(key) !== null || key === "hpu_events_role_dashboards_v1") {
          localStorage.setItem(key, JSON.stringify(data));
        }
      } catch (_) {}
    });

    if (typeof window.saveState === "function") {
      try {
        window.saveState();
      } catch (_) {}
    }
  }

  function escapeResHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function timeToMinutes(hhmm) {
    const m = String(hhmm || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  }

  function isTimeOverlap(startA, endA, startB, endB) {
    return startA < endB && endA > startB;
  }

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function findResourceAnchor() {
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return null;

    const headings = [...orgDash.querySelectorAll("h1, h2, h3, h4, h5, strong, .card-title, .section-title")];
    const targetHeading = headings.find((el) => {
      const t = (el.textContent || "").trim().toLowerCase();
      return /tổng hợp điểm rèn luyện|lịch sử hoạt động|nhật ký/i.test(t);
    });
    if (targetHeading) {
      const sec = targetHeading.closest("section, .card, .panel, .box") || targetHeading.parentElement;
      if (sec && sec.parentNode === orgDash) return { mode: "before", el: sec };
    }
    return { mode: "append", el: orgDash };
  }

  function setAlertBox(message, type) {
    const box = document.getElementById("hpu-res-alert-box");
    if (!box) return;
    if (!message) {
      box.style.display = "none";
      box.innerHTML = "";
      return;
    }
    const styles = {
      error: { bg: "#fef2f2", border: "#fca5a5", color: "#991b1b" },
      warn: { bg: "#fffbeb", border: "#fcd34d", color: "#92400e" },
      success: { bg: "#f0fdf4", border: "#86efac", color: "#166534" },
      info: { bg: "#eff6ff", border: "#93c5fd", color: "#1e40af" }
    };
    const st = styles[type] || styles.info;
    box.style.display = "block";
    box.style.background = st.bg;
    box.style.borderColor = st.border;
    box.style.color = st.color;
    box.innerHTML = message;
  }

  function checkConflicts(store, payload, ignoreBookingId) {
    const startMin = timeToMinutes(payload.startTime);
    const endMin = timeToMinutes(payload.endTime);
    if (startMin === null || endMin === null) {
      return { ok: false, message: "Vui lòng nhập giờ bắt đầu và giờ kết thúc hợp lệ (HH:MM)." };
    }
    if (endMin <= startMin) {
      return { ok: false, message: "Giờ kết thúc phải muộn hơn giờ bắt đầu." };
    }

    const resObj = store.resources.find((r) => String(r.id) === String(payload.resourceId));
    if (!resObj) {
      return { ok: false, message: "Tài nguyên được chọn không tồn tại." };
    }

    const qtyRequested = Math.max(1, Number(payload.quantity) || 1);
    const totalCapacity = Math.max(1, Number(resObj.totalQty) || 1);

    if (qtyRequested > totalCapacity) {
      return {
        ok: false,
        message: `Số lượng đặt (${qtyRequested}) vượt quá tổng số lượng hiện có của <strong>${escapeResHtml(resObj.name)}</strong> (${totalCapacity}).`
      };
    }

    const overlapping = store.resourceBookings.filter((b) => {
      if (!b || b.status === "cancelled" || b.status === "returned") return false;
      if (ignoreBookingId && String(b.id) === String(ignoreBookingId)) return false;
      if (String(b.resourceId) !== String(resObj.id)) return false;
      if (String(b.date) !== String(payload.date)) return false;

      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      if (bStart === null || bEnd === null) return false;
      return isTimeOverlap(startMin, endMin, bStart, bEnd);
    });

    const usedQty = overlapping.reduce((sum, b) => sum + (Number(b.quantity) || 1), 0);

    if (overlapping.length > 0 && usedQty + qtyRequested > totalCapacity) {
      const conflictDetails = overlapping
        .map(
          (b) =>
            `<li><strong>${escapeResHtml(b.eventTitle || "Sự kiện khác")}</strong> (${escapeResHtml(b.startTime)} - ${escapeResHtml(b.endTime)}, SL: ${Number(b.quantity) || 1})</li>`
        )
        .join("");

      return {
        ok: false,
        message: `
          <div style="font-weight:700; margin-bottom:4px;">Cảnh báo trùng lịch tài nguyên "${escapeResHtml(resObj.name)}" ngày ${escapeResHtml(payload.date)}!</div>
          <div style="font-size:12.5px; margin-bottom:4px;">Đang sử dụng ${usedQty}/${totalCapacity} trong khung giờ giao nhau, đặt thêm ${qtyRequested} sẽ vượt sức chứa:</div>
          <ul style="margin:4px 0 0 18px; padding:0; font-size:12.5px;">${conflictDetails}</ul>
        `
      };
    }

    if (overlapping.length > 0) {
      const sameEventOverlap = overlapping.some(
        (b) => String(b.eventId) === String(payload.eventId)
      );
      if (sameEventOverlap) {
        return {
          ok: false,
          message: `Sự kiện này đã đặt <strong>${escapeResHtml(resObj.name)}</strong> trong khoảng giờ giao nhau ngày ${escapeResHtml(payload.date)}.`
        };
      }
      return {
        ok: true,
        warning: `Lưu ý: Có ${overlapping.length} lượt đặt khác cùng khung giờ trên <strong>${escapeResHtml(resObj.name)}</strong>, nhưng vẫn còn trống số lượng (${totalCapacity - usedQty - qtyRequested}/${totalCapacity} còn lại sau lượt này).`
      };
    }

    return { ok: true, warning: "" };
  }

  function ensureResourceModule() {
    const anchorInfo = findResourceAnchor();
    if (!anchorInfo || !anchorInfo.el) return null;

    let wrapper = document.getElementById("hpu-resource-manager-module");
    if (!wrapper) {
      wrapper = document.createElement("section");
      wrapper.id = "hpu-resource-manager-module";
      wrapper.style.cssText =
        "margin:18px 0; padding:18px; border:1px solid #cbd5e1; border-radius:14px; background:#ffffff; box-shadow:0 2px 10px rgba(15,23,42,0.05);";

      wrapper.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
          <div>
            <h3 style="margin:0 0 4px 0; font-size:17px; font-weight:700; color:#0f172a;">Quản lý tài nguyên sự kiện HPUni</h3>
            <div style="font-size:13px; color:#64748b;">Đặt hội trường, phòng, thiết bị (máy chiếu, âm thanh) tại HPUni, kiểm tra cảnh báo trùng lịch và theo dõi lịch sử sử dụng.</div>
          </div>
          <button type="button" id="hpu-res-toggle-new-form" style="padding:7px 12px; border:1px solid #cbd5e1; border-radius:8px; background:#f8fafc; color:#0f172a; font-size:13px; font-weight:600; cursor:pointer;">+ Thêm tài nguyên mới</button>
        </div>

        <div id="hpu-res-add-catalog-box" style="display:none; padding:12px; margin-bottom:14px; border:1px dashed #94a3b8; border-radius:10px; background:#f8fafc;">
          <div style="font-size:13px; font-weight:700; color:#0f172a; margin-bottom:8px;">Thêm hội trường / phòng / thiết bị vào danh mục HPUni</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:8px; align-items:end;">
            <div>
              <label style="display:block; font-size:12px; color:#475569; margin-bottom:3px;">Tên tài nguyên</label>
              <input type="text" id="hpu-new-res-name" placeholder="VD: Phòng họp B1.02 / Loa kéo" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;" />
            </div>
            <div>
              <label style="display:block; font-size:12px; color:#475569; margin-bottom:3px;">Loại tài nguyên</label>
              <select id="hpu-new-res-cat" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff; box-sizing:border-box;">
                <option value="Hội trường">Hội trường</option>
                <option value="Phòng">Phòng</option>
                <option value="Thiết bị">Thiết bị</option>
              </select>
            </div>
            <div>
              <label style="display:block; font-size:12px; color:#475569; margin-bottom:3px;">Khu vực / Vị trí</label>
              <input type="text" id="hpu-new-res-loc" placeholder="VD: Nhà C3 - HPUni" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;" />
            </div>
            <div>
              <label style="display:block; font-size:12px; color:#475569; margin-bottom:3px;">Tổng số lượng</label>
              <input type="number" id="hpu-new-res-qty" min="1" value="1" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;" />
            </div>
            <div>
              <button type="button" id="hpu-save-new-res-btn" style="width:100%; padding:8px 12px; border:none; border-radius:8px; background:#1d4ed8; color:#fff; font-size:13px; font-weight:600; cursor:pointer;">Lưu tài nguyên</button>
            </div>
          </div>
        </div>

        <form id="hpu-res-booking-form" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px; align-items:end; padding:14px; border:1px solid #e2e8f0; border-radius:12px; background:#f8fafc; margin-bottom:12px;">
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Sự kiện</label>
            <select id="hpu-res-event" style="width:100%; padding:8px 9px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;"></select>
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Tài nguyên</label>
            <select id="hpu-res-item" style="width:100%; padding:8px 9px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;"></select>
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Ngày sử dụng</label>
            <input type="date" id="hpu-res-date" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;" />
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Từ giờ</label>
            <input type="time" id="hpu-res-start" value="08:00" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;" />
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Đến giờ</label>
            <input type="time" id="hpu-res-end" value="11:00" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;" />
          </div>
          <div>
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Số lượng</label>
            <input type="number" id="hpu-res-qty" min="1" value="1" style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;" />
          </div>
          <div style="grid-column:span 2; min-width:180px;">
            <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Ghi chú cấu hình / yêu cầu</label>
            <input type="text" id="hpu-res-note" placeholder="VD: Bố trí 2 micro bục phát biểu, test máy chiếu trước 7h30..." style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#fff; font-size:13px; box-sizing:border-box;" />
          </div>
          <div>
            <button type="submit" id="hpu-res-submit-btn" style="width:100%; padding:8px 14px; border:none; border-radius:8px; background:#0f172a; color:#fff; font-size:13px; font-weight:600; cursor:pointer;">Đặt tài nguyên</button>
          </div>
        </form>

        <div id="hpu-res-alert-box" style="display:none; padding:10px 12px; border-radius:10px; border:1px solid transparent; font-size:13px; margin-bottom:14px;"></div>

        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px;">
          <div style="font-size:14px; font-weight:700; color:#0f172a;">Lịch sử sử dụng tài nguyên</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <select id="hpu-res-filter-cat" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#f8fafc; font-size:12.5px; color:#0f172a;">
              <option value="ALL">Tất cả loại</option>
              <option value="Hội trường">Hội trường</option>
              <option value="Phòng">Phòng</option>
              <option value="Thiết bị">Thiết bị</option>
            </select>
            <select id="hpu-res-filter-status" style="padding:6px 10px; border:1px solid #cbd5e1; border-radius:8px; background:#f8fafc; font-size:12.5px; color:#0f172a;">
              <option value="ALL">Mọi trạng thái</option>
              <option value="booked">Đang giữ lịch</option>
              <option value="returned">Đã trả / Hoàn tất</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>
        </div>

        <div style="overflow-x:auto; border:1px solid #e2e8f0; border-radius:10px;">
          <table style="width:100%; border-collapse:collapse; font-size:13px; text-align:left;">
            <thead>
              <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0; color:#334155;">
                <th style="padding:10px 12px;">Tài nguyên</th>
                <th style="padding:10px 12px;">Loại</th>
                <th style="padding:10px 12px;">Sự kiện</th>
                <th style="padding:10px 12px;">Ngày &amp; Khung giờ</th>
                <th style="padding:10px 12px;">SL</th>
                <th style="padding:10px 12px;">Trạng thái</th>
                <th style="padding:10px 12px; text-align:right;">Thao tác</th>
              </tr>
            </thead>
            <tbody id="hpu-res-history-tbody"></tbody>
          </table>
        </div>
      `;

      if (anchorInfo.mode === "before" && anchorInfo.el.parentNode) {
        anchorInfo.el.parentNode.insertBefore(wrapper, anchorInfo.el);
      } else {
        anchorInfo.el.appendChild(wrapper);
      }

      const dateInp = wrapper.querySelector("#hpu-res-date");
      if (dateInp && !dateInp.value) dateInp.value = getTodayISO();

      wrapper.querySelector("#hpu-res-toggle-new-form").addEventListener("click", () => {
        const box = wrapper.querySelector("#hpu-res-add-catalog-box");
        if (box) box.style.display = box.style.display === "none" ? "block" : "none";
      });

      wrapper.querySelector("#hpu-save-new-res-btn").addEventListener("click", () => {
        const nameEl = wrapper.querySelector("#hpu-new-res-name");
        const catEl = wrapper.querySelector("#hpu-new-res-cat");
        const locEl = wrapper.querySelector("#hpu-new-res-loc");
        const qtyEl = wrapper.querySelector("#hpu-new-res-qty");

        const name = (nameEl?.value || "").trim();
        const category = catEl?.value || "Thiết bị";
        const location = (locEl?.value || "").trim() || "Khu vực HPUni";
        const totalQty = Math.max(1, Number(qtyEl?.value) || 1);

        if (!name) {
          setAlertBox("Vui lòng nhập tên tài nguyên mới.", "error");
          return;
        }

        const store = getStore();
        const newId = "RES-" + Date.now().toString(36).toUpperCase();
        store.resources.push({ id: newId, name, category, location, totalQty });
        saveStore(store);

        nameEl.value = "";
        if (locEl) locEl.value = "";
        if (qtyEl) qtyEl.value = "1";
        wrapper.querySelector("#hpu-res-add-catalog-box").style.display = "none";

        renderResourceSelectorsAndHistory(newId);
        setAlertBox(`Đã thêm tài nguyên <strong>${escapeResHtml(name)}</strong> (${escapeResHtml(category)}, SL: ${totalQty}).`, "success");
      });

      wrapper.querySelector("#hpu-res-booking-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const store = getStore();

        const eventSelect = wrapper.querySelector("#hpu-res-event");
        const resSelect = wrapper.querySelector("#hpu-res-item");
        const dateVal = wrapper.querySelector("#hpu-res-date")?.value || "";
        const startTime = wrapper.querySelector("#hpu-res-start")?.value || "";
        const endTime = wrapper.querySelector("#hpu-res-end")?.value || "";
        const quantity = Math.max(1, Number(wrapper.querySelector("#hpu-res-qty")?.value) || 1);
        const note = (wrapper.querySelector("#hpu-res-note")?.value || "").trim();

        const eventObj = store.events.find((ev) => String(ev.id) === String(eventSelect?.value));
        const resObj = store.resources.find((r) => String(r.id) === String(resSelect?.value));

        if (!eventObj) {
          setAlertBox("Vui lòng chọn sự kiện trước khi đặt tài nguyên.", "error");
          return;
        }
        if (!resObj) {
          setAlertBox("Vui lòng chọn tài nguyên cần đặt.", "error");
          return;
        }
        if (!dateVal) {
          setAlertBox("Vui lòng chọn ngày sử dụng tài nguyên.", "error");
          return;
        }

        const payload = {
          eventId: eventObj.id,
          eventTitle: eventObj.title || `Sự kiện #${eventObj.id}`,
          resourceId: resObj.id,
          resourceName: resObj.name,
          category: resObj.category,
          location: resObj.location || "",
          date: dateVal,
          startTime,
          endTime,
          quantity,
          note
        };

        const check = checkConflicts(store, payload, null);
        if (!check.ok) {
          setAlertBox(check.message, "error");
          return;
        }

        const nowLabel = new Date().toLocaleString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit"
        });

        store.resourceBookings.unshift({
          id: "BK-" + Date.now().toString(36).toUpperCase(),
          ...payload,
          status: "booked",
          createdAt: nowLabel
        });

        if (Array.isArray(store.logs)) {
          store.logs.unshift({
            time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false }),
            text: `Đặt tài nguyên "${resObj.name}" (SL: ${quantity}) cho "${payload.eventTitle}" ngày ${dateVal} (${startTime}-${endTime}).`
          });
        }

        saveStore(store);
        renderResourceSelectorsAndHistory(resObj.id);

        const noteInp = wrapper.querySelector("#hpu-res-note");
        if (noteInp) noteInp.value = "";

        if (check.warning) {
          setAlertBox(`Đã đặt <strong>${escapeResHtml(resObj.name)}</strong> cho "${escapeResHtml(payload.eventTitle)}".<br><span style="font-size:12.5px;">${check.warning}</span>`, "warn");
        } else {
          setAlertBox(`Đã đặt thành công <strong>${escapeResHtml(resObj.name)}</strong> (${quantity}) cho "${escapeResHtml(payload.eventTitle)}" ngày ${escapeResHtml(dateVal)} (${escapeResHtml(startTime)} - ${escapeResHtml(endTime)}).`, "success");
        }
      });

      wrapper.querySelector("#hpu-res-filter-cat").addEventListener("change", () => renderResourceSelectorsAndHistory());
      wrapper.querySelector("#hpu-res-filter-status").addEventListener("change", () => renderResourceSelectorsAndHistory());

      wrapper.querySelector("#hpu-res-history-tbody").addEventListener("click", (e) => {
        const btn = e.target?.closest?.("button[data-action][data-id]");
        if (!btn) return;
        const action = btn.getAttribute("data-action");
        const id = btn.getAttribute("data-id");
        const store = getStore();
        const booking = store.resourceBookings.find((b) => String(b.id) === String(id));
        if (!booking) return;

        if (action === "return") {
          booking.status = "returned";
          booking.returnedAt = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
          saveStore(store);
          renderResourceSelectorsAndHistory();
          setAlertBox(`Đã ghi nhận trả tài nguyên <strong>${escapeResHtml(booking.resourceName)}</strong> cho "${escapeResHtml(booking.eventTitle)}".`, "info");
        } else if (action === "cancel") {
          booking.status = "cancelled";
          saveStore(store);
          renderResourceSelectorsAndHistory();
          setAlertBox(`Đã hủy lượt đặt <strong>${escapeResHtml(booking.resourceName)}</strong> (${escapeResHtml(booking.date)} ${escapeResHtml(booking.startTime)}-${escapeResHtml(booking.endTime)}).`, "info");
        }
      });
    }

    renderResourceSelectorsAndHistory();
    return wrapper;
  }

  function renderResourceSelectorsAndHistory(preferredResId) {
    const wrapper = document.getElementById("hpu-resource-manager-module");
    if (!wrapper) return;
    const store = getStore();

    const evSelect = wrapper.querySelector("#hpu-res-event");
    if (evSelect) {
      const prevEv = evSelect.value;
      evSelect.innerHTML = store.events.length
        ? store.events
            .map((ev) => `<option value="${escapeResHtml(ev.id)}">${escapeResHtml(ev.title)}</option>`)
            .join("")
        : `<option value="">Chưa có sự kiện</option>`;
      if (prevEv && store.events.some((ev) => String(ev.id) === String(prevEv))) {
        evSelect.value = prevEv;
      }
    }

    const resSelect = wrapper.querySelector("#hpu-res-item");
    if (resSelect) {
      const targetId = preferredResId || resSelect.value;
      resSelect.innerHTML = store.resources
        .map(
          (r) =>
            `<option value="${escapeResHtml(r.id)}">[${escapeResHtml(r.category)}] ${escapeResHtml(r.name)} (Tổng: ${Number(r.totalQty) || 1})</option>`
        )
        .join("");
      if (targetId && store.resources.some((r) => String(r.id) === String(targetId))) {
        resSelect.value = String(targetId);
      }
    }

    const filterCat = wrapper.querySelector("#hpu-res-filter-cat")?.value || "ALL";
    const filterStatus = wrapper.querySelector("#hpu-res-filter-status")?.value || "ALL";
    const tbody = wrapper.querySelector("#hpu-res-history-tbody");
    if (!tbody) return;

    const rows = store.resourceBookings.filter((b) => {
      if (!b) return false;
      if (filterCat !== "ALL" && String(b.category) !== filterCat) return false;
      if (filterStatus !== "ALL" && String(b.status || "booked") !== filterStatus) return false;
      return true;
    });

    if (!rows.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="padding:16px; text-align:center; color:#64748b;">Chưa có lịch sử đặt tài nguyên phù hợp bộ lọc.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows
      .map((b) => {
        const st = String(b.status || "booked");
        let badge = `<span style="padding:3px 8px; border-radius:999px; font-size:11.5px; font-weight:600; background:#dcfce7; color:#166534;">Đang giữ lịch</span>`;
        if (st === "returned") {
          badge = `<span style="padding:3px 8px; border-radius:999px; font-size:11.5px; font-weight:600; background:#e0f2fe; color:#075985;">Đã trả${b.returnedAt ? ` (${escapeResHtml(b.returnedAt)})` : ""}</span>`;
        } else if (st === "cancelled") {
          badge = `<span style="padding:3px 8px; border-radius:999px; font-size:11.5px; font-weight:600; background:#fee2e2; color:#991b1b;">Đã hủy</span>`;
        }

        const actions =
          st === "booked"
            ? `<button type="button" data-action="return" data-id="${escapeResHtml(b.id)}" style="padding:4px 8px; border:1px solid #cbd5e1; border-radius:6px; background:#f0fdf4; color:#166534; font-size:12px; font-weight:600; cursor:pointer; margin-right:4px;">Trả đồ</button><button type="button" data-action="cancel" data-id="${escapeResHtml(b.id)}" style="padding:4px 8px; border:1px solid #fca5a5; border-radius:6px; background:#fef2f2; color:#991b1b; font-size:12px; font-weight:600; cursor:pointer;">Hủy</button>`
            : `<span style="color:#94a3b8; font-size:12px;">—</span>`;

        return `
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:9px 12px;">
              <div style="font-weight:600; color:#0f172a;">${escapeResHtml(b.resourceName)}</div>
              ${b.location ? `<div style="font-size:11.5px; color:#64748b;">${escapeResHtml(b.location)}${b.note ? ` · ${escapeResHtml(b.note)}` : ""}</div>` : b.note ? `<div style="font-size:11.5px; color:#64748b;">${escapeResHtml(b.note)}</div>` : ""}
            </td>
            <td style="padding:9px 12px; color:#334155;">${escapeResHtml(b.category || "Tài nguyên")}</td>
            <td style="padding:9px 12px; color:#0f172a;">${escapeResHtml(b.eventTitle || "")}</td>
            <td style="padding:9px 12px; color:#334155; white-space:nowrap;">${escapeResHtml(b.date)} · ${escapeResHtml(b.startTime)}–${escapeResHtml(b.endTime)}</td>
            <td style="padding:9px 12px; font-weight:600; color:#0f172a;">${Number(b.quantity) || 1}</td>
            <td style="padding:9px 12px; white-space:nowrap;">${badge}</td>
            <td style="padding:9px 12px; text-align:right; white-space:nowrap;">${actions}</td>
          </tr>
        `;
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(ensureResourceModule, 200));
  setTimeout(ensureResourceModule, 200);
  setInterval(() => {
    if (!document.getElementById("hpu-resource-manager-module")) {
      ensureResourceModule();
    } else {
      renderResourceSelectorsAndHistory();
    }
  }, 1500);
})();

/* ==================== PHÂN TÍCH DỮ LIỆU: DỰ ĐOÁN THAM DỰ, SỰ KIỆN THU HÚT & ĐỀ XUẤT THỜI ĐIỂM ==================== */
(function () {
  const ANALYTICS_SECTION_ID = "hpu-organizer-analytics-section";

  const WEEKDAY_NAMES_VI = [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy"
  ];

  function escapeAnHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getAnState() {
    return typeof appState !== "undefined" ? appState : window.appState || {};
  }

  function parseEventDateObj(ev) {
    const rawIso = String(ev?.isoDate || ev?.date || "").trim();
    const rawShort = String(ev?.dateShort || "").trim();

    if (/^\d{4}-\d{2}-\d{2}/.test(rawIso)) {
      const [y, m, d] = rawIso.slice(0, 10).split("-").map(Number);
      const dt = new Date(y, (m || 1) - 1, d || 1);
      if (!Number.isNaN(dt.getTime())) return dt;
    }

    const matchSlash = (rawShort || rawIso).match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if (matchSlash) {
      const d = Number(matchSlash[1]);
      const m = Number(matchSlash[2]);
      let y = matchSlash[3] ? Number(matchSlash[3]) : new Date().getFullYear();
      if (y < 100) y += 2000;
      const dt = new Date(y, m - 1, d);
      if (!Number.isNaN(dt.getTime())) return dt;
    }

    return null;
  }

  function getEventCapacity(ev) {
    const cap = Number(
      ev?.capacity ?? ev?.maxSlots ?? ev?.maxParticipants ?? ev?.quota ?? ev?.limit ?? 0
    );
    return Number.isFinite(cap) && cap > 0 ? cap : 100;
  }

  function getEventRegAndAttendedCounts(ev, regs) {
    const evId = String(ev?.id ?? "").trim();
    const evTitle = String(ev?.title ?? "").trim().toLowerCase();

    const matched = regs.filter((r) => {
      if (!r || typeof r !== "object") return false;
      const rEvId = String(r.eventId ?? r.event_id ?? "").trim();
      if (evId && rEvId && rEvId === evId) return true;
      const rEvTitle = String(r.eventTitle ?? r.eventName ?? "").trim().toLowerCase();
      return Boolean(evTitle && rEvTitle && rEvTitle === evTitle);
    });

    const regCount = matched.length;
    const attendedCount = matched.filter((r) => {
      const st = String(r.status || r.attendanceStatus || "").toLowerCase();
      return (
        r.checkedIn === true ||
        r.attended === true ||
        r.completed === true ||
        Boolean(r.checkInTime) ||
        /đã điểm danh|đã tham gia|hoàn thành|check-in|checked_in/i.test(st)
      );
    }).length;

    return { regCount, attendedCount };
  }

  function computeEventAnalytics(events, regs) {
    let totalAttended = 0;
    let totalRegWithAttendance = 0;

    const baseRows = events.map((ev, idx) => {
      const { regCount, attendedCount } = getEventRegAndAttendedCounts(ev, regs);
      if (attendedCount > 0) {
        totalAttended += attendedCount;
        totalRegWithAttendance += regCount;
      }
      const capacity = getEventCapacity(ev);
      const dt = parseEventDateObj(ev);
      const timeSlot = String(ev?.timeSlot || ev?.time || ev?.session || "").trim();

      return {
        ev,
        idx,
        regCount,
        attendedCount,
        capacity,
        dt,
        weekdayIdx: dt ? dt.getDay() : null,
        weekdayLabel: dt ? WEEKDAY_NAMES_VI[dt.getDay()] : "Chưa rõ thứ",
        dateLabel: dt
          ? `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(
              2,
              "0"
            )}/${dt.getFullYear()}`
          : String(ev?.dateShort || ev?.date || "Chưa rõ ngày"),
        timeLabel: timeSlot || (idx % 2 === 0 ? "08:00 - 11:00" : "14:00 - 17:00")
      };
    });

    // Tỷ lệ tham dự thực tế: ưu tiên dữ liệu check-in thật, mặc định 78% nếu chưa có check-in
    const historicalAttendanceRate =
      totalRegWithAttendance > 0
        ? Math.min(0.96, Math.max(0.45, totalAttended / totalRegWithAttendance))
        : 0.78;

    return baseRows.map((row) => {
      const effectiveRate =
        row.attendedCount > 0 && row.regCount > 0
          ? Math.min(0.98, Math.max(0.4, row.attendedCount / row.regCount))
          : historicalAttendanceRate;

      const predictedAttendance =
        row.regCount === 0 ? 0 : Math.max(1, Math.round(row.regCount * effectiveRate));
      const recommendedSeats =
        predictedAttendance === 0 ? 0 : Math.ceil(predictedAttendance * 1.1);
      const fillRate = row.capacity > 0 ? Math.round((row.regCount / row.capacity) * 100) : 0;

      // Điểm thu hút: kết hợp số đăng ký, tỷ lệ lấp đầy và mức tham dự
      const attractionScore =
        row.regCount * 2 + fillRate * 0.6 + predictedAttendance * 0.8;

      return {
        ...row,
        attendanceRatePct: Math.round(effectiveRate * 100),
        predictedAttendance,
        recommendedSeats,
        fillRate,
        attractionScore
      };
    });
  }

  function suggestOptimalSchedule(analyzedRows) {
    if (!analyzedRows.length) {
      return {
        bestSlotText: "Thứ tư · 08:00 - 11:00",
        reason: "Chưa có dữ liệu sự kiện, khung sáng giữa tuần thường ít trùng lịch học chính khóa."
      };
    }

    const slotMap = new Map();
    const defaultSlots = [
      { key: "Thứ ba|08:00 - 11:00", day: "Thứ ba", time: "08:00 - 11:00" },
      { key: "Thứ tư|08:00 - 11:00", day: "Thứ tư", time: "08:00 - 11:00" },
      { key: "Thứ tư|14:00 - 17:00", day: "Thứ tư", time: "14:00 - 17:00" },
      { key: "Thứ năm|08:00 - 11:00", day: "Thứ năm", time: "08:00 - 11:00" },
      { key: "Thứ sáu|14:00 - 17:00", day: "Thứ sáu", time: "14:00 - 17:00" },
      { key: "Thứ bảy|08:00 - 11:00", day: "Thứ bảy", time: "08:00 - 11:00" }
    ];

    defaultSlots.forEach((s) => {
      slotMap.set(s.key, { ...s, eventCount: 0, totalAttraction: 0 });
    });

    analyzedRows.forEach((r) => {
      const day = r.weekdayIdx !== null ? WEEKDAY_NAMES_VI[r.weekdayIdx] : "Thứ tư";
      const time = r.timeLabel;
      const key = `${day}|${time}`;
      const cur = slotMap.get(key) || { key, day, time, eventCount: 0, totalAttraction: 0 };
      cur.eventCount += 1;
      cur.totalAttraction += r.attractionScore;
      slotMap.set(key, cur);
    });

    // Ưu tiên khung giờ ít bị trùng lịch (eventCount thấp) nhưng có sức hút tốt
    const scoredSlots = [...slotMap.values()].sort((a, b) => {
      const scoreA = a.totalAttraction - a.eventCount * 25;
      const scoreB = b.totalAttraction - b.eventCount * 25;
      return scoreB - scoreA;
    });

    const topSlot = scoredSlots[0];
    const topEvent = [...analyzedRows].sort((a, b) => b.attractionScore - a.attractionScore)[0];

    return {
      bestSlotText: `${topSlot.day} · ${topSlot.time}`,
      reason: `Đang có ${topSlot.eventCount} sự kiện trùng khung này; sự kiện thu hút nhất hiện tại là "${
        topEvent?.ev?.title || "—"
      }" (${topEvent?.regCount || 0} đăng ký).`
    };
  }

  function ensureOrganizerAnalyticsSection() {
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return null;

    let sec = document.getElementById(ANALYTICS_SECTION_ID);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = ANALYTICS_SECTION_ID;
      sec.className = "card hpu-ui-card";
      sec.style.cssText = "margin-top:18px;";

      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Phân tích dữ liệu</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Dự đoán tham dự, mức độ thu hút &amp; thời điểm tổ chức</h3>
            <div id="hpu-an-subtitle" style="font-size:12.5px;color:#64748b;">Hỗ trợ ước lượng chỗ ngồi, ngân sách, nhận diện sự kiện nổi bật và chọn khung giờ hợp lý.</div>
          </div>
          <button type="button" id="hpu-an-refresh-btn" class="btn-outline btn-sm">Cập nhật phân tích</button>
        </div>

        <div id="hpu-an-kpi-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:16px;"></div>

        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>Sự kiện</th>
                <th>Thời gian</th>
                <th>Đăng ký</th>
                <th>Dự đoán tham dự</th>
                <th>Chỗ ngồi đề xuất (+10%)</th>
                <th>Mức thu hút</th>
              </tr>
            </thead>
            <tbody id="hpu-an-tbody"></tbody>
          </table>
        </div>
      `;

      orgDash.appendChild(sec);
      sec.querySelector("#hpu-an-refresh-btn").addEventListener("click", renderOrganizerAnalytics);
    }

    return sec;
  }

  function renderOrganizerAnalytics() {
    const sec = ensureOrganizerAnalyticsSection();
    if (!sec) return;

    const st = getAnState();
    const events = Array.isArray(st?.events) ? st.events : [];
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];

    const rows = computeEventAnalytics(events, regs);
    const totalRegs = rows.reduce((s, r) => s + r.regCount, 0);
    const totalPred = rows.reduce((s, r) => s + r.predictedAttendance, 0);
    const totalSeats = rows.reduce((s, r) => s + r.recommendedSeats, 0);

    const topEventRow = [...rows].sort((a, b) => b.attractionScore - a.attractionScore)[0] || null;
    const scheduleTip = suggestOptimalSchedule(rows);

    const subEl = sec.querySelector("#hpu-an-subtitle");
    if (subEl) {
      subEl.textContent = `Tổng ${rows.length} sự kiện · ${totalRegs} lượt đăng ký · Dự đoán tham dự ~${totalPred} người (chuẩn bị ~${totalSeats} chỗ/suất)`;
    }

    const kpiGrid = sec.querySelector("#hpu-an-kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;">Dự đoán tham dự tổng</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${totalPred} / ${totalRegs}</div>
          <div style="font-size:12px;color:#64748b;">Chỗ ngồi &amp; phần ngân sách dự trù (+10%): <strong>${totalSeats}</strong></div>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#1e3a8a;text-transform:uppercase;">Sự kiện thu hút nhất</div>
          <div style="font-size:15px;font-weight:800;color:#0f172a;margin:4px 0;">${escapeAnHtml(
            topEventRow?.ev?.title || "Chưa có dữ liệu"
          )}</div>
          <div style="font-size:12px;color:#475569;">${
            topEventRow
              ? `${topEventRow.regCount} đăng ký · Lấp đầy ${topEventRow.fillRate}% · Dự kiến ~${topEventRow.predictedAttendance} người`
              : "Tạo hoặc đăng ký sự kiện để xếp hạng"
          }</div>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#166534;text-transform:uppercase;">Đề xuất thời điểm hợp lý</div>
          <div style="font-size:15px;font-weight:800;color:#0f172a;margin:4px 0;">${escapeAnHtml(
            scheduleTip.bestSlotText
          )}</div>
          <div style="font-size:12px;color:#475569;">${escapeAnHtml(scheduleTip.reason)}</div>
        </div>
      `;
    }

    const tbody = sec.querySelector("#hpu-an-tbody");
    if (!tbody) return;

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-note">Chưa có sự kiện nào để phân tích dữ liệu.</td></tr>`;
      return;
    }

    const sortedByAttraction = [...rows].sort((a, b) => b.attractionScore - a.attractionScore);
    const leaderId = sortedByAttraction[0]?.ev?.id;

    tbody.innerHTML = sortedByAttraction
      .map((r) => {
        const isLeader = r.ev?.id === leaderId && r.regCount > 0;
        return `
          <tr>
            <td>
              <div style="font-weight:700;color:#0f172a;">${escapeAnHtml(r.ev?.title || "Sự kiện HPUni")}</div>
              <div style="font-size:11.5px;color:#64748b;">Sĩ số: ${r.capacity} (${r.fillRate}%)${
          isLeader ? ` · <strong style="color:#1e3a8a;">Thu hút nhất</strong>` : ""
        }</div>
            </td>
            <td>
              <div>${escapeAnHtml(r.dateLabel)}</div>
              <div style="font-size:11.5px;color:#64748b;">${escapeAnHtml(
                `${r.weekdayLabel} · ${r.timeLabel}`
              )}</div>
            </td>
            <td><strong>${r.regCount}</strong></td>
            <td>
              <strong>~${r.predictedAttendance}</strong>
              <span style="font-size:11.5px;color:#64748b;">(${r.attendanceRatePct}%)</span>
            </td>
            <td><strong>~${r.recommendedSeats}</strong> chỗ</td>
            <td>
              <span class="status-badge ${
                isLeader ? "status-approved" : ""
              }" style="${
          isLeader ? "" : "background:#eff6ff;color:#1e3a8a;"
        }">Điểm ${Math.round(r.attractionScore)}</span>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithAnalytics) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithAnalytics() {
      origRenderAll();
      renderOrganizerAnalytics();
    };
    window.renderAll.__wrappedWithAnalytics = true;
  }

  window.hpuEnsureAnalyticsMounted = renderOrganizerAnalytics;
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderOrganizerAnalytics, 160));
  setTimeout(renderOrganizerAnalytics, 160);
})();
/* ==================== THANH TRẠNG THÁI BÊN TRÁI (SIDEBAR) & DẠT LỀ TRÁI HPUni ==================== */
(function () {
  const SIDEBAR_TABS = [
    {
      id: "create-event",
      label: "Tạo sự kiện mới",
      match: /tạo sự kiện mới|thêm sự kiện mới/i
    },
    {
      id: "events-list",
      label: "Sự kiện đã tạo",
      match: /sự kiện đã tạo|danh sách sự kiện|quản lý sự kiện/i
    },
    {
      id: "registrations",
      label: "DS sinh viên đăng ký",
      match: /sinh viên đăng ký|ds sinh viên|đăng ký tham gia/i
    },
    {
      id: "qr-scanner",
      label: "Quét QR điểm danh",
      match: /quét qr|quét mã qr|điểm danh qr/i,
      alwaysShow: true
    },
    {
      id: "notifications",
      label: "Gửi thông báo SV",
      match: /gửi thông báo|thông báo tới sinh viên|thông báo sinh viên/i
    },
    {
      id: "volunteers",
      label: "Tình nguyện viên & BTC",
      match: /quản lý tình nguyện viên|phân công nhiệm vụ mới|tình nguyện viên & ban tổ chức/i
    },
    {
      id: "social-calendar",
      label: "Truyền thông & Lịch",
      match: /fanpage|zalo|google calendar|truyền thông/i,
      alwaysShow: true
    },
    {
      id: "analytics",
      label: "Phân tích dữ liệu",
      match: /phân tích dữ liệu|dự đoán tham dự|sự kiện thu hút|đề xuất thời điểm/i,
      alwaysShow: true
    },
    {
      id: "feedback-analysis",
      label: "Phân tích phản hồi",
      match: /phân tích phản hồi|tổng hợp đánh giá|điểm cần cải thiện/i,
      alwaysShow: true
    },
    {
      id: "external-audience",
      label: "Mở rộng đối tượng",
      match: /mở rộng đối tượng|doanh nghiệp đối tác|cựu sinh viên|trường khác trong thành phố/i,
      alwaysShow: true
    },
    {
      id: "school-integration",
      label: "Liên thông hệ thống trường",
      match: /liên thông hệ thống trường|cổng thông tin sinh viên|quản lý đào tạo|đồng bộ thống nhất/i,
      alwaysShow: true
    },
    {
      id: "resources-booking",
      label: "Quản lý tài nguyên HPUni",
      match: /quản lý tài nguyên/i
    },
    {
      id: "resources-history",
      label: "Lịch sử tài nguyên",
      match: /lịch sử sử dụng tài nguyên|lịch sử tài nguyên/i
    },
    {
      id: "points-summary",
      label: "Tổng hợp ĐRL & CTXH",
      match: /tổng hợp điểm rèn luyện|điểm rèn luyện|giờ ctxh|đrl/i
    },
    {
      id: "activity-logs",
      label: "Nhật ký hệ thống",
      match: /nhật ký hoạt động|nhật ký hệ thống|nhật ký/i
    }
  ];

  let activeTabId = "create-event";
  let isApplyingTab = false;

  function getOrganizerRoot() {
    return document.getElementById("dashboard-organizer");
  }

  function isTopbarElement(el) {
    if (!el) return false;
    if (el.tagName === "HEADER" || el.tagName === "NAV") return true;
    const txt = (el.innerText || "").trim();
    return /sự kiện đh hải phòng/i.test(txt) && (/đăng xuất/i.test(txt) || /đặt lại mẫu/i.test(txt));
  }

  function isRoleOrganizerActive(root) {
    if (!root || !root.isConnected) return false;
    if (root.hasAttribute("hidden") || root.getAttribute("aria-hidden") === "true") return false;

    let cur = root;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.hasAttribute("hidden") || cur.getAttribute("aria-hidden") === "true") return false;
      const cls = String(cur.className || "").toLowerCase();
      if (/\b(hidden|d-none|sr-only|invisible)\b/.test(cls)) return false;
      if (cur !== root) {
        const cs = window.getComputedStyle(cur);
        if (cs.display === "none" || cs.visibility === "hidden") return false;
      }
      cur = cur.parentElement;
    }

    const activeRoleEls = [...document.querySelectorAll("[aria-selected='true'], [aria-pressed='true'], .active, .is-active")].filter(
      (el) => !el.closest("#hpu-org-sidebar-shell")
    );
    const hasStudentActiveTab = activeRoleEls.some((el) => {
      const t = (el.textContent || "").trim();
      return /^(sinh viên|giao diện sinh viên|sv)$/i.test(t);
    });
    const hasOrganizerActiveTab = activeRoleEls.some((el) => {
      const t = (el.textContent || "").trim();
      return /^(ban tổ chức|btc|quản lý sự kiện)$/i.test(t);
    });
    if (hasStudentActiveTab && !hasOrganizerActiveTab) return false;

    return true;
  }

  function teardownWhenNotOrganizer(root) {
    const sidebar = document.getElementById("hpu-org-sidebar-shell");
    if (sidebar) sidebar.remove();

    if (root) {
      root.classList.remove("hpu-sidebar-active");
      root.style.removeProperty("display");
      root.style.removeProperty("grid-template-columns");
      root.style.removeProperty("gap");
      root.style.removeProperty("align-items");
      root.style.removeProperty("width");
      root.style.removeProperty("max-width");
      root.style.removeProperty("margin-left");
      root.style.removeProperty("margin-right");
      root.style.removeProperty("padding-left");
      root.style.removeProperty("padding-right");
      root.style.removeProperty("padding-top");

      [...root.children].forEach((ch) => {
        if (ch.id === "hpu-org-sidebar-shell" || isTopbarElement(ch)) return;
        ch.style.removeProperty("display");
        ch.style.removeProperty("grid-column");
        ch.style.removeProperty("width");
        ch.style.removeProperty("max-width");
      });
    }
  }

  function widenParentContainers(root) {
    let cur = root?.parentElement;
    let depth = 0;
    while (cur && cur !== document.body && cur !== document.documentElement && depth < 4) {
      if (!isTopbarElement(cur) && !cur.querySelector("header, nav, .topbar, .navbar")) {
        cur.style.setProperty("max-width", "100%", "important");
        cur.style.setProperty("width", "100%", "important");
        cur.style.setProperty("padding-left", "12px", "important");
        cur.style.setProperty("padding-right", "16px", "important");
        cur.style.setProperty("margin-left", "0", "important");
        cur.style.setProperty("margin-right", "0", "important");
        cur.style.setProperty("box-sizing", "border-box", "important");
      }
      cur = cur.parentElement;
      depth++;
    }
  }

  function isEmptyOrJunkBlock(el) {
    if (!el || el.id === "hpu-org-sidebar-shell") return false;
    if (
      el.id === "hpu-resource-manager-module" ||
      el.id === "hpu-res-history-standalone" ||
      el.id === "hpu-organizer-volunteer-section" ||
      el.id === "hpu-organizer-social-calendar-section" ||
      el.id === "hpu-organizer-analytics-section" ||
      el.id === "hpu-organizer-feedback-section" ||
      el.id === "hpu-external-audience-section" ||
      el.id === "hpu-school-integration-section"
    ) {
      return false;
    }
    const text = (el.innerText || el.textContent || "").trim();
    const hasHeadingOrData =
      el.querySelector("h1, h2, h3, h4, h5, form, table, input, select, textarea") !== null;
    if (!hasHeadingOrData && text.length < 4) return true;
    return false;
  }

  function splitResourceBlocks(root) {
    const resMod = document.getElementById("hpu-resource-manager-module");
    if (!resMod || !root || !root.contains(resMod)) return;

    let histBlock = document.getElementById("hpu-res-history-standalone");
    if (!histBlock) {
      const tbody = resMod.querySelector("#hpu-res-history-tbody");
      const tableWrap = tbody ? tbody.closest("div[style*='overflow-x:auto']") : null;
      const headerRow = tableWrap ? tableWrap.previousElementSibling : null;
      const alertBox = resMod.querySelector("#hpu-res-alert-box");
      const footerEl = resMod.querySelector("#hpu-res-history-footer");

      if (tableWrap && headerRow) {
        histBlock = document.createElement("section");
        histBlock.id = "hpu-res-history-standalone";
        histBlock.className = "hpu-ui-card";

        const titleWrap = document.createElement("div");
        titleWrap.style.cssText = "margin-bottom:14px;";
        titleWrap.innerHTML = `
          <span class="hpu-ui-badge">HPUni · Tài nguyên</span>
          <h3 class="hpu-ui-card-title">Lịch sử sử dụng tài nguyên</h3>
        `;

        histBlock.appendChild(titleWrap);
        histBlock.appendChild(headerRow);
        if (alertBox) histBlock.appendChild(alertBox);
        histBlock.appendChild(tableWrap);
        if (footerEl) histBlock.appendChild(footerEl);

        resMod.parentNode.insertBefore(histBlock, resMod.nextSibling);
      }
    }
  }

  function isHeaderStatsOnly(el) {
    if (!el) return false;
    const text = (el.innerText || el.textContent || "").trim();
    const hasFormOrTable = el.querySelector("form, table, textarea") !== null;
    if (hasFormOrTable) return false;
    return (
      (/dashboard ban tổ chức/i.test(text) &&
        !/tạo sự kiện mới|sự kiện đã tạo|gửi thông báo|tổng hợp điểm rèn luyện|phân công nhiệm vụ/i.test(text)) ||
      (/sự kiện của đơn vị/i.test(text) && /chờ phê duyệt/i.test(text) && /tổng lượt đăng ký/i.test(text))
    );
  }

  function collectTopBlocks(root) {
    splitResourceBlocks(root);

    const directBlocks = [...root.children].filter(
      (ch) => ch.id !== "hpu-org-sidebar-shell" && !isTopbarElement(ch) && !isEmptyOrJunkBlock(ch)
    );
    const result = [];

    directBlocks.forEach((block) => {
      if (
        block.id === "hpu-resource-manager-module" ||
        block.id === "hpu-res-history-standalone" ||
        block.id === "hpu-organizer-volunteer-section" ||
        block.id === "hpu-organizer-social-calendar-section" ||
        block.id === "hpu-organizer-analytics-section" ||
        block.id === "hpu-organizer-feedback-section" ||
        block.id === "hpu-external-audience-section" ||
        block.id === "hpu-school-integration-section"
      ) {
        result.push(block);
        return;
      }

      const subBlocks = [...block.children].filter(
        (sub) =>
          !isTopbarElement(sub) &&
          !isEmptyOrJunkBlock(sub) &&
          sub.querySelector("h1, h2, h3, h4, h5, .card-title, .section-title, form, table")
      );

      if (subBlocks.length >= 2 && !isHeaderStatsOnly(block)) {
        subBlocks.forEach((sb) => result.push(sb));
      } else {
        result.push(block);
      }
    });

    return [...new Set(result)];
  }

  function getBlockTitle(el) {
    if (!el) return "";
    if (el.id === "hpu-resource-manager-module") return "Quản lý tài nguyên sự kiện HPUni";
    if (el.id === "hpu-res-history-standalone") return "Lịch sử sử dụng tài nguyên";
    if (el.id === "hpu-organizer-volunteer-section") return "Quản lý tình nguyện viên & Ban tổ chức";
    if (el.id === "hpu-organizer-social-calendar-section") return "Đăng Fanpage / Zalo trường & Google Calendar";
    if (el.id === "hpu-organizer-analytics-section") return "Dự đoán tham dự, mức độ thu hút & thời điểm tổ chức";
    if (el.id === "hpu-organizer-feedback-section") return "Tổng hợp đánh giá sau sự kiện & điểm cần cải thiện";
    if (el.id === "hpu-external-audience-section") return "Doanh nghiệp đối tác, Cựu sinh viên & Các trường trong thành phố";
    if (el.id === "hpu-school-integration-section") return "Kết nối Cổng thông tin sinh viên & Quản lý đào tạo";
    if (isHeaderStatsOnly(el)) return "Dashboard Ban tổ chức";

    const h = el.querySelector("h1, h2, h3, h4, h5, h6, .card-title, .section-title");
    if (h) return (h.textContent || "").trim();
    return (el.innerText || el.textContent || "").trim().slice(0, 140);
  }

  function isVolunteerBlock(blk) {
    if (!blk) return false;
    if (
      blk.id === "hpu-organizer-volunteer-section" ||
      blk.querySelector?.("#hpu-vol-assign-form, #hpu-vol-tasks-tbody, #hpu-vol-event")
    ) {
      return true;
    }
    const rawText = (blk.innerText || blk.textContent || "").trim();
    return /quản lý tình nguyện viên|phân công nhiệm vụ mới|tình nguyện viên \(ctv\)/i.test(
      rawText.slice(0, 260)
    );
  }

  function isSocialCalendarBlock(blk) {
    if (!blk) return false;
    if (
      blk.id === "hpu-organizer-social-calendar-section" ||
      blk.querySelector?.("#hpu-sc-post-content, #hpu-sc-sync-gcal-btn, #hpu-sc-logs-tbody")
    ) {
      return true;
    }
    const rawText = (blk.innerText || blk.textContent || "").trim();
    return /đăng fanpage \/ zalo trường|google calendar|soạn & đăng bài fanpage/i.test(
      rawText.slice(0, 260)
    );
  }

  function isAnalyticsBlock(blk) {
    if (!blk) return false;
    if (
      blk.id === "hpu-organizer-analytics-section" ||
      blk.querySelector?.("#hpu-an-kpi-grid, #hpu-an-tbody")
    ) {
      return true;
    }
    const rawText = (blk.innerText || blk.textContent || "").trim();
    return /dự đoán tham dự, mức độ thu hút|dự đoán tham dự tổng|đề xuất thời điểm hợp lý/i.test(
      rawText.slice(0, 260)
    );
  }

  function isFeedbackBlock(blk) {
    if (!blk) return false;
    if (
      blk.id === "hpu-organizer-feedback-section" ||
      blk.querySelector?.("#hpu-fb-kpi-grid, #hpu-fb-tbody, #hpu-fb-add-form")
    ) {
      return true;
    }
    const rawText = (blk.innerText || blk.textContent || "").trim();
    return /tổng hợp đánh giá sau sự kiện|điểm cần cải thiện theo nhóm góp ý|điểm hài lòng trung bình/i.test(
      rawText.slice(0, 260)
    );
  }

  function isExternalAudienceBlock(blk) {
    if (!blk) return false;
    if (
      blk.id === "hpu-external-audience-section" ||
      blk.querySelector?.("#hpu-aud-form, #hpu-aud-tbody, #hpu-aud-kpi-grid")
    ) {
      return true;
    }
    const rawText = (blk.innerText || blk.textContent || "").trim();
    return /doanh nghiệp đối tác, cựu sinh viên|mở rộng đối tượng|trường khác trong thành phố/i.test(
      rawText.slice(0, 260)
    );
  }

  function isSchoolIntegrationBlock(blk) {
    if (!blk) return false;
    if (
      blk.id === "hpu-school-integration-section" ||
      blk.querySelector?.("#hpu-sync-now-btn, #hpu-sync-tbody, #hpu-sync-kpi-grid")
    ) {
      return true;
    }
    const rawText = (blk.innerText || blk.textContent || "").trim();
    return /kết nối cổng thông tin sinh viên|quản lý đào tạo|đồng bộ thống nhất ngay/i.test(
      rawText.slice(0, 260)
    );
  }

  function matchBlockToTab(blk) {
    if (isVolunteerBlock(blk)) return "volunteers";
    if (isSocialCalendarBlock(blk)) return "social-calendar";
    if (isAnalyticsBlock(blk)) return "analytics";
    if (isFeedbackBlock(blk)) return "feedback-analysis";
    if (isExternalAudienceBlock(blk)) return "external-audience";
    if (isSchoolIntegrationBlock(blk)) return "school-integration";
    if (isHeaderStatsOnly(blk)) return "create-event";
    if (blk.id === "hpu-resource-manager-module") return "resources-booking";
    if (blk.id === "hpu-res-history-standalone") return "resources-history";

    const title = getBlockTitle(blk);
    const rawText = (blk.innerText || blk.textContent || "").trim();

    if (
      /tổng hợp điểm rèn luyện|điểm rèn luyện|giờ ctxh|đrl/i.test(title) ||
      /tổng hợp điểm rèn luyện|điểm rèn luyện|giờ ctxh/i.test(rawText.slice(0, 140))
    ) {
      return "points-summary";
    }

    if (/\bstt\b/i.test(rawText) && /mã sv/i.test(rawText)) {
      return "registrations";
    }

    for (const tab of SIDEBAR_TABS) {
      if (
        tab.id === "resources-booking" ||
        tab.id === "resources-history" ||
        tab.id === "volunteers" ||
        tab.id === "social-calendar" ||
        tab.id === "analytics" ||
        tab.id === "feedback-analysis" ||
        tab.id === "external-audience" ||
        tab.id === "school-integration"
      ) {
        continue;
      }
      if (tab.match.test(title)) return tab.id;
    }

    const snippet = rawText.slice(0, 260);
    for (const tab of SIDEBAR_TABS) {
      if (
        tab.id === "resources-booking" ||
        tab.id === "resources-history" ||
        tab.id === "volunteers" ||
        tab.id === "social-calendar" ||
        tab.id === "analytics" ||
        tab.id === "feedback-analysis" ||
        tab.id === "external-audience" ||
        tab.id === "school-integration"
      ) {
        continue;
      }
      if (tab.match.test(snippet)) return tab.id;
    }

    return null;
  }

  function buildTabMap(root) {
    const blocks = collectTopBlocks(root);
    const map = new Map();
    SIDEBAR_TABS.forEach((t) => map.set(t.id, []));

    blocks.forEach((blk) => {
      const matched = matchBlockToTab(blk);
      if (matched && map.has(matched)) {
        map.get(matched).push(blk);
      }
    });

    const visibleTabs = SIDEBAR_TABS.filter((t) => t.alwaysShow || map.get(t.id).length > 0);
    if (!visibleTabs.some((t) => t.id === activeTabId)) {
      activeTabId = visibleTabs[0]?.id || "create-event";
    }

    return { blocks, map, visibleTabs };
  }

  function triggerQrScan() {
    setTimeout(() => {
      const btn = [...document.querySelectorAll("button, a")].find((el) => {
        if (el.hasAttribute("data-hpu-sidebar-btn")) return false;
        return /quét qr điểm danh|mở quét qr|quét mã qr/i.test((el.textContent || "").trim());
      });
      if (btn) btn.click();
    }, 60);
  }

  function renderSidebar(root, visibleTabs) {
    let sidebar = document.getElementById("hpu-org-sidebar-shell");
    if (!sidebar) {
      sidebar = document.createElement("aside");
      sidebar.id = "hpu-org-sidebar-shell";
      sidebar.setAttribute("aria-label", "Thanh điều hướng Ban tổ chức HPUni");
      sidebar.innerHTML = `
        <div class="hpu-sidebar-brand">
          <div class="hpu-sidebar-kicker">HPUni · Ban tổ chức</div>
          <div class="hpu-sidebar-sub">Bảng điều khiển &amp; nghiệp vụ</div>
        </div>
        <div id="hpu-org-sidebar-menu"></div>
      `;

      sidebar.addEventListener("click", (e) => {
        const btn = e.target?.closest?.("button[data-hpu-tab]");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const tabId = btn.getAttribute("data-hpu-tab");
        if (!tabId) return;
        btn.blur();
        selectSidebarTab(tabId);
        if (tabId === "qr-scanner") triggerQrScan();
      });

      root.insertBefore(sidebar, root.firstChild);
    }

    const menu = sidebar.querySelector("#hpu-org-sidebar-menu");
    if (menu) {
      menu.innerHTML = visibleTabs
        .map((tab) => {
          const selected = tab.id === activeTabId;
          return `
            <button
              type="button"
              class="hpu-sidebar-item ${selected ? "is-active" : ""}"
              data-hpu-tab="${tab.id}"
              data-hpu-sidebar-btn="1"
              aria-selected="${selected ? "true" : "false"}"
            >
              <span class="hpu-sidebar-dot"></span>
              <span>${tab.label}</span>
            </button>
          `;
        })
        .join("");
    }
  }

  function ensureSidebarCss() {
    let style = document.getElementById("hpu-sidebar-layout-css");
    if (!style) {
      style = document.createElement("style");
      style.id = "hpu-sidebar-layout-css";
    }
    style.textContent = `
      #dashboard-organizer.hpu-sidebar-active {
        display: grid !important;
        grid-template-columns: 244px minmax(0, 1fr) !important;
        gap: 20px !important;
        align-items: start !important;
        width: 100% !important;
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: 8px !important;
        padding-right: 14px !important;
        padding-top: 10px !important;
        box-sizing: border-box !important;
      }
      #hpu-org-sidebar-shell {
        grid-column: 1 !important;
        grid-row: 1 / 999 !important;
        position: sticky !important;
        top: 14px !important;
        width: 100% !important;
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        padding: 12px;
        box-shadow: 0 8px 24px -12px rgba(15, 23, 42, 0.12);
        z-index: 10;
        box-sizing: border-box !important;
      }
      .hpu-sidebar-brand {
        padding: 4px 8px 10px 8px;
        border-bottom: 1px solid #e2e8f0;
        margin-bottom: 8px;
      }
      .hpu-sidebar-kicker {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #1e3a8a;
      }
      .hpu-sidebar-sub {
        font-size: 12px;
        color: #64748b;
        margin-top: 2px;
      }
      #dashboard-organizer.hpu-sidebar-active > :not(#hpu-org-sidebar-shell) {
        grid-column: 2 !important;
        min-width: 0 !important;
        width: 100% !important;
        max-width: none !important;
        box-sizing: border-box !important;
      }
      #hpu-org-sidebar-menu {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .hpu-sidebar-item {
        width: 100% !important;
        display: flex !important;
        align-items: center !important;
        gap: 9px !important;
        text-align: left !important;
        padding: 10px 12px !important;
        border-radius: 10px !important;
        border: 1px solid transparent !important;
        background: transparent !important;
        color: #334155 !important;
        font-size: 13px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        outline: none !important;
        box-shadow: none !important;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .hpu-sidebar-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #cbd5e1;
        flex-shrink: 0;
        transition: all 0.15s ease;
      }
      .hpu-sidebar-item:not(.is-active):hover {
        background: #eef2ff !important;
        color: #1e3a8a !important;
        border-color: #dbeafe !important;
      }
      .hpu-sidebar-item:not(.is-active):hover .hpu-sidebar-dot {
        background: #2563eb;
      }
      .hpu-sidebar-item.is-active,
      .hpu-sidebar-item.is-active:hover,
      .hpu-sidebar-item.is-active:focus,
      .hpu-sidebar-item.is-active:focus-visible {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%) !important;
        color: #ffffff !important;
        font-weight: 700 !important;
        border-color: #0f172a !important;
        box-shadow: 0 6px 16px -6px rgba(30, 58, 138, 0.45) !important;
      }
      .hpu-sidebar-item.is-active .hpu-sidebar-dot {
        background: #facc15;
        transform: scale(1.25);
      }

      #dashboard-organizer.hpu-sidebar-active .hpu-ui-card,
      #dashboard-organizer.hpu-sidebar-active > :not(#hpu-org-sidebar-shell) {
        border-radius: 18px;
      }
      #dashboard-organizer.hpu-sidebar-active input:not([type="checkbox"]):not([type="radio"]),
      #dashboard-organizer.hpu-sidebar-active select,
      #dashboard-organizer.hpu-sidebar-active textarea {
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        padding: 9px 12px;
        background: #ffffff;
        color: #0f172a;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      #dashboard-organizer.hpu-sidebar-active input:focus,
      #dashboard-organizer.hpu-sidebar-active select:focus,
      #dashboard-organizer.hpu-sidebar-active textarea:focus {
        outline: none;
        border-color: #1e3a8a;
        box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.12);
      }
      #dashboard-organizer.hpu-sidebar-active button:not(.hpu-sidebar-item) {
        border-radius: 10px;
        font-weight: 600;
        transition: transform 0.12s ease, box-shadow 0.15s ease, opacity 0.15s ease;
      }
      #dashboard-organizer.hpu-sidebar-active button:not(.hpu-sidebar-item):active {
        transform: scale(0.98);
      }
      #dashboard-organizer.hpu-sidebar-active table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
      }
      #dashboard-organizer.hpu-sidebar-active th {
        color: #475569;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.02em;
        border-bottom: 1px solid #e2e8f0;
        padding: 11px 14px;
      }
      #dashboard-organizer.hpu-sidebar-active td {
        padding: 13px 14px;
        border-bottom: 1px solid #f1f5f9;
        vertical-align: middle;
      }
      #dashboard-organizer.hpu-sidebar-active tbody tr:hover td {
        background: #f8fafc;
      }
      .hpu-ui-badge {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: #1e3a8a;
        background: #eff6ff;
        display: inline-block;
        padding: 3px 9px;
        border-radius: 999px;
        margin-bottom: 6px;
      }
      .hpu-ui-card-title {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #0f172a;
      }

      @media (max-width: 900px) {
        #dashboard-organizer.hpu-sidebar-active {
          grid-template-columns: minmax(0, 1fr) !important;
          gap: 14px !important;
          padding-left: 12px !important;
          padding-right: 12px !important;
        }
        #hpu-org-sidebar-shell {
          grid-column: 1 !important;
          grid-row: auto !important;
          position: static !important;
          border-radius: 14px;
          padding: 10px;
        }
        #hpu-org-sidebar-menu {
          flex-direction: row;
          overflow-x: auto;
          padding-bottom: 4px;
        }
        .hpu-sidebar-item {
          width: auto !important;
          white-space: nowrap;
          flex-shrink: 0;
        }
        #dashboard-organizer.hpu-sidebar-active > :not(#hpu-org-sidebar-shell) {
          grid-column: 1 !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function selectSidebarTab(tabId) {
    const root = getOrganizerRoot();
    if (!root) return;

    if (!isRoleOrganizerActive(root)) {
      teardownWhenNotOrganizer(root);
      return;
    }

    if (typeof window.hpuEnsureSocialCalendarMounted === "function") {
      window.hpuEnsureSocialCalendarMounted();
    }
    if (typeof window.hpuEnsureAnalyticsMounted === "function") {
      window.hpuEnsureAnalyticsMounted();
    }
    if (typeof window.hpuEnsureFeedbackMounted === "function") {
      window.hpuEnsureFeedbackMounted();
    }
    if (typeof window.hpuEnsureExternalAudienceMounted === "function") {
      window.hpuEnsureExternalAudienceMounted();
    }
    if (typeof window.hpuEnsureSchoolSyncMounted === "function") {
      window.hpuEnsureSchoolSyncMounted();
    }

    widenParentContainers(root);
    ensureSidebarCss();
    root.classList.add("hpu-sidebar-active");
    activeTabId = tabId || activeTabId;

    const { blocks, map, visibleTabs } = buildTabMap(root);
    renderSidebar(root, visibleTabs);

    const activeSet = new Set(map.get(activeTabId) || []);
    const hasAnyBlockForTab = activeSet.size > 0;

    isApplyingTab = true;
    try {
      blocks.forEach((blk) => {
        if (isTopbarElement(blk)) return;
        if (isEmptyOrJunkBlock(blk)) {
          blk.style.setProperty("display", "none", "important");
          return;
        }
        const show = hasAnyBlockForTab ? activeSet.has(blk) : blk.style.display !== "none";
        if (show) {
          blk.style.removeProperty("display");
          blk.style.gridColumn = "1 / -1";
          blk.style.width = "100%";
          blk.style.maxWidth = "none";
          blk.querySelectorAll("table, [class*='table'], [id*='table'], [id*='list']").forEach((sub) => {
            if (sub.style.display === "none") sub.style.removeProperty("display");
          });
        } else {
          blk.style.setProperty("display", "none", "important");
          blk.style.gridColumn = "";
          blk.style.maxWidth = "";
        }
      });
    } finally {
      isApplyingTab = false;
    }

    if (!root.getAttribute("data-hpu-sidebar-obs")) {
      root.setAttribute("data-hpu-sidebar-obs", "1");
      const obs = new MutationObserver(() => {
        if (isApplyingTab) return;
        clearTimeout(window.__hpuSidebarTimer);
        window.__hpuSidebarTimer = setTimeout(() => {
          const r = getOrganizerRoot();
          if (r && !isRoleOrganizerActive(r)) teardownWhenNotOrganizer(r);
        }, 150);
      });
      obs.observe(root, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
    }
  }

  window.hpuSyncOrganizerSidebar = function () {
    selectSidebarTab(activeTabId);
  };

  function isEventDsButton(el) {
    if (!el || el.hasAttribute("data-hpu-sidebar-btn")) return false;
    const btn = el.closest("button, a");
    if (!btn || btn.hasAttribute("data-hpu-sidebar-btn")) return false;
    if (!btn.closest("#dashboard-organizer")) return false;

    const label = (btn.textContent || "").trim();
    if (/^(ds|danh sách)$/i.test(label)) return true;

    const titleAttr = (btn.getAttribute("title") || btn.getAttribute("aria-label") || "").trim();
    if (/danh sách.*đăng ký|ds sinh viên/i.test(titleAttr)) return true;

    return false;
  }

  if (!window.__hpuDsTabHookAttached) {
    window.__hpuDsTabHookAttached = true;
    document.addEventListener(
      "click",
      (e) => {
        if (!isEventDsButton(e.target)) return;
        const root = getOrganizerRoot();
        if (!root || !isRoleOrganizerActive(root)) return;

        activeTabId = "registrations";
        selectSidebarTab("registrations");

        setTimeout(() => selectSidebarTab("registrations"), 80);
        setTimeout(() => selectSidebarTab("registrations"), 240);
      },
      true
    );
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(() => selectSidebarTab(activeTabId), 250));
  setTimeout(() => selectSidebarTab(activeTabId), 250);
})();
/* ==================== CẤP GIẤY CHỨNG NHẬN ĐIỆN TỬ TỰ ĐỘNG & TRA CỨU MÃ XÁC THỰC ==================== */
(function () {
  const CERT_STORAGE_KEY = "hpu_event_certificates_v1";

  // Dùng file logo.jpg nằm cùng thư mục dự án (nếu nằm thư mục con thì sửa thành "./images/logo.jpg"...)
  const CERT_LOGO_URL = "./logo.jpg";
  const CERT_STAMP_URL = "";

  function getCertStore() {
    try {
      const raw = localStorage.getItem(CERT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCertStore(list) {
    try {
      localStorage.setItem(CERT_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function escapeCertHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashVerificationCode(seed) {
    let h = 2166136261;
    const text = String(seed || "");
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  }

  function buildCertificateCode(ev, reg) {
    const evPart = `EV${String(ev?.id || 0).padStart(3, "0")}`;
    const svPart = String(reg?.studentCode || "SV").replace(/[^A-Za-z0-9]/g, "").slice(-6);
    const suffix = hashVerificationCode(`${ev?.id || 0}|${reg?.studentCode || ""}|${reg?.ticketCode || ""}`);
    return `HPU-GCN-${evPart}-${svPart}-${suffix}`;
  }

  function getCertificatePoints(ev) {
    const cat = String(ev?.category || "").toLowerCase();
    const title = String(ev?.title || "").toLowerCase();
    if (cat.includes("tình nguyện") || cat.includes("ctxh") || title.includes("phong trào")) {
      return { drl: 5, ctxh: 4, label: "+5 ĐRL · +4 giờ CTXH" };
    }
    if (cat.includes("hội thảo") || cat.includes("học thuật") || cat.includes("workshop") || title.includes("code")) {
      return { drl: 5, ctxh: 0, label: "+5 ĐRL" };
    }
    return { drl: 3, ctxh: 2, label: "+3 ĐRL · +2 giờ CTXH" };
  }

  function isCompletedRegistration(reg) {
    return Boolean(reg && (reg.checkOutAt || reg.checkedIn));
  }

  function syncAutoCertificates() {
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    if (!stateObj || !Array.isArray(stateObj.registrations) || !Array.isArray(stateObj.events)) {
      return getCertStore();
    }

    const eventsById = new Map(stateObj.events.map((ev) => [Number(ev.id), ev]));
    const existing = getCertStore();
    const byKey = new Map();

    existing.forEach((c) => {
      const k = `${Number(c.eventId)}|${String(c.studentCode || "").trim()}`;
      byKey.set(k, c);
    });

    const todayStr = new Date().toLocaleDateString("vi-VN");
    let changed = false;

    stateObj.registrations.forEach((reg) => {
      if (!isCompletedRegistration(reg)) return;
      const ev = eventsById.get(Number(reg.eventId));
      if (!ev) return;

      const studentCode = String(reg.studentCode || "").trim();
      if (!studentCode) return;

      const key = `${Number(ev.id)}|${studentCode}`;
      const pts = getCertificatePoints(ev);
      const certCode = buildCertificateCode(ev, reg);

      const prev = byKey.get(key);
      const updated = {
        certCode: prev?.certCode || certCode,
        eventId: Number(ev.id),
        eventTitle: ev.title || `Sự kiện #${ev.id}`,
        eventCategory: ev.category || "Sự kiện HPUni",
        eventDate: ev.dateShort || ev.isoDate || todayStr,
        eventLocation: ev.location || "HPUni",
        studentCode,
        studentName:
          reg.studentName ||
          (studentCode === "233148201036" ? "Vũ Xuân Mai" : `Sinh viên ${studentCode}`),
        studentClass: reg.studentClass || reg.className || "CN2301",
        ticketCode: reg.ticketCode || "",
        issuedDate: prev?.issuedDate || todayStr,
        drl: pts.drl,
        ctxh: pts.ctxh,
        pointsLabel: pts.label,
        issuer: "HPUni",
        signerName: "ThS. Nguyễn Hà An",
        status: "Hợp lệ"
      };

      if (
        !prev ||
        prev.eventTitle !== updated.eventTitle ||
        prev.studentName !== updated.studentName ||
        prev.issuer !== updated.issuer ||
        prev.eventLocation !== updated.eventLocation
      ) {
        changed = true;
      }
      byKey.set(key, updated);
    });

    const allCerts = [...byKey.values()].sort((a, b) =>
      String(b.certCode).localeCompare(String(a.certCode))
    );

    if (changed || allCerts.length !== existing.length) {
      saveCertStore(allCerts);
    }
    return allCerts;
  }

  function ensureCertPrintStyles() {
    if (document.getElementById("hpu-cert-formal-styles")) return;
    const style = document.createElement("style");
    style.id = "hpu-cert-formal-styles";
    style.textContent = `
      .hpu-cert-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(15, 23, 42, 0.58);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        overflow-y: auto;
      }
      .hpu-cert-sheet {
        width: 100%;
        max-width: 720px;
        background: #ffffff;
        border-radius: 16px;
        padding: 18px 20px 20px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.35);
        color: #0f172a;
        position: relative;
      }
      .hpu-cert-topbar {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .hpu-cert-verified-pill {
        background: #dcfce7;
        color: #166534;
        font-size: 12px;
        font-weight: 700;
        padding: 5px 12px;
        border-radius: 999px;
      }
      .hpu-cert-x-btn {
        border: none;
        background: transparent;
        font-size: 20px;
        line-height: 1;
        color: #475569;
        cursor: pointer;
        padding: 2px 6px;
      }
      .hpu-cert-outer-frame {
        border: 3px solid #0b4f6c;
        padding: 5px;
        background: linear-gradient(180deg, #fffdf7 0%, #ffffff 45%, #f8fafc 100%);
      }
      .hpu-cert-inner-frame {
        border: 1.5px solid #d4af37;
        padding: 18px 24px 22px;
        text-align: center;
      }
      .hpu-cert-emblem {
        width: 68px;
        height: 68px;
        margin: 0 auto 8px;
        border-radius: 50%;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #ffffff;
        border: 2px solid #0284c7;
        box-shadow: 0 2px 8px rgba(2, 132, 199, 0.15);
      }
      .hpu-cert-emblem img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transform: scale(1.16);
      }
      .hpu-cert-school {
        font-size: 13.5px;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: #0f172a;
        text-transform: uppercase;
      }
      .hpu-cert-faculty {
        font-size: 12.5px;
        font-weight: 700;
        color: #1e3a8a;
        text-transform: uppercase;
        margin-top: 2px;
      }
      .hpu-cert-main-title {
        font-size: 32px;
        font-weight: 900;
        color: #c8961e;
        letter-spacing: 0.03em;
        margin: 12px 0 4px;
        line-height: 1.15;
      }
      .hpu-cert-subtitle {
        font-size: 14px;
        color: #334155;
        margin-bottom: 6px;
      }
      .hpu-cert-student-name {
        font-size: 30px;
        font-weight: 800;
        color: #0b2545;
        margin: 2px 0 4px;
        line-height: 1.2;
      }
      .hpu-cert-student-meta {
        font-size: 13px;
        color: #334155;
        margin-bottom: 12px;
      }
      .hpu-cert-lead {
        font-size: 12.5px;
        font-weight: 700;
        color: #1e293b;
        letter-spacing: 0.02em;
        text-transform: uppercase;
      }
      .hpu-cert-event-name {
        font-size: 20px;
        font-weight: 800;
        color: #0f172a;
        margin: 4px 0 6px;
        text-transform: uppercase;
      }
      .hpu-cert-event-meta {
        font-size: 12.5px;
        color: #334155;
        margin-bottom: 18px;
      }
      .hpu-cert-footer-grid {
        display: grid;
        grid-template-columns: 1fr auto;
        align-items: end;
        gap: 18px;
        margin-top: 8px;
        text-align: center;
      }
      .hpu-cert-sign-box {
        position: relative;
        min-height: 105px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
      }
      .hpu-cert-sign-role {
        font-size: 12.5px;
        font-weight: 800;
        color: #0f172a;
        text-transform: uppercase;
      }
      .hpu-cert-sign-sub {
        font-size: 12px;
        color: #475569;
      }
      .hpu-cert-stamp-img {
        width: 82px;
        height: 82px;
        object-fit: contain;
        margin: 2px auto;
      }
      .hpu-cert-signer-name {
        font-size: 13.5px;
        font-weight: 800;
        color: #0f172a;
      }
      .hpu-cert-qr-side {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 170px;
      }
      .hpu-cert-qr-box {
        background: #ffffff;
        padding: 4px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
      }
      .hpu-cert-code-label {
        font-size: 10.5px;
        font-weight: 800;
        color: #334155;
        letter-spacing: 0.03em;
        margin-top: 6px;
        text-transform: uppercase;
      }
      .hpu-cert-code-val {
        font-size: 11.5px;
        font-weight: 800;
        color: #0f172a;
        font-family: monospace;
        margin-top: 2px;
      }
      .hpu-cert-issue-note {
        font-size: 11px;
        color: #475569;
        margin-top: 2px;
      }
      .hpu-cert-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 14px;
      }
      .hpu-cert-btn-print {
        padding: 9px 18px;
        border: none;
        border-radius: 8px;
        background: #1d4ed8;
        color: #ffffff;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .hpu-cert-btn-close {
        padding: 9px 18px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        background: #ffffff;
        color: #1e293b;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      @media (max-width: 600px) {
        .hpu-cert-inner-frame { padding: 14px 12px 16px; }
        .hpu-cert-main-title { font-size: 24px; }
        .hpu-cert-student-name { font-size: 23px; }
        .hpu-cert-footer-grid { grid-template-columns: 1fr; justify-items: center; }
      }
      @media print {
        body * { visibility: hidden !important; }
        #hpu-cert-detail-modal,
        #hpu-cert-detail-modal * { visibility: visible !important; }
        #hpu-cert-detail-modal {
          position: static !important;
          background: #fff !important;
          padding: 0 !important;
          display: block !important;
        }
        .hpu-cert-topbar,
        .hpu-cert-actions { display: none !important; }
        .hpu-cert-sheet {
          box-shadow: none !important;
          max-width: 100% !important;
          padding: 0 !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function renderCertEmblemFallbackSvg() {
    return `
      <svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="23" fill="none" stroke="#eab308" stroke-width="1.5"/>
        <path d="M16 28 L32 20 L48 28 L32 36 Z" fill="#1e3a8a"/>
        <path d="M22 33 V41 C22 44 42 44 42 41 V33" fill="none" stroke="#0f172a" stroke-width="2.2"/>
        <text x="32" y="53" text-anchor="middle" font-size="7.5" font-weight="800" fill="#1e3a8a">HPU</text>
      </svg>
    `;
  }

  function renderCertEmblemHtml() {
    if (!CERT_LOGO_URL) {
      return renderCertEmblemFallbackSvg();
    }
    const safeUrl = escapeCertHtml(CERT_LOGO_URL);
    return `
      <img
        src="${safeUrl}"
        alt="Logo Trường Đại học Hải Phòng"
        onerror="this.outerHTML='<svg viewBox=\\'0 0 64 64\\' width=\\'54\\' height=\\'54\\'><circle cx=\\'32\\' cy=\\'32\\' r=\\'29\\' fill=\\'#eff6ff\\' stroke=\\'#1d4ed8\\' stroke-width=\\'2.5\\'/><text x=\\'32\\' y=\\'36\\' text-anchor=\\'middle\\' font-size=\\'12\\' font-weight=\\'800\\' fill=\\'#1e3a8a\\'>HPU</text></svg>'"
      />
    `;
  }

  function renderCertStampHtml(cert) {
    if (CERT_STAMP_URL) {
      return `<img class="hpu-cert-stamp-img" src="${escapeCertHtml(CERT_STAMP_URL)}" alt="Dấu xác nhận" />`;
    }
    return `
      <svg class="hpu-cert-stamp-img" viewBox="0 0 110 110" aria-hidden="true">
        <circle cx="55" cy="55" r="46" fill="none" stroke="#dc2626" stroke-width="2.4" opacity="0.82"/>
        <circle cx="55" cy="55" r="39" fill="none" stroke="#dc2626" stroke-width="1.1" opacity="0.82"/>
        <text x="55" y="47" text-anchor="middle" font-size="8.5" font-weight="800" fill="#dc2626" opacity="0.85">ĐẠI HỌC HẢI PHÒNG</text>
        <text x="55" y="60" text-anchor="middle" font-size="9.5" font-weight="900" fill="#dc2626" opacity="0.85">HPUNI EVENTS</text>
        <text x="55" y="72" text-anchor="middle" font-size="7.5" font-weight="700" fill="#dc2626" opacity="0.85">XÁC NHẬN ĐIỆN TỬ</text>
      </svg>
    `;
  }

  function renderCertQrBox(containerId, cert) {
    const box = document.getElementById(containerId);
    if (!box || !cert) return;
    const payload = `HPU-CERT|${cert.certCode}|SV:${cert.studentCode}|EV:${cert.eventId}`;
    box.innerHTML = "";
    if (typeof QRCode !== "undefined") {
      new QRCode(box, {
        text: payload,
        width: 96,
        height: 96,
        colorDark: "#0f172a",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
    } else {
      box.innerHTML = `<div style="font-size:11px;font-weight:700;color:#0f172a;padding:8px;">${escapeCertHtml(cert.certCode)}</div>`;
    }
  }

  function openCertificateModal(certCode) {
    ensureCertPrintStyles();
    const certs = syncAutoCertificates();
    const cert = certs.find(
      (c) => String(c.certCode || "").toLowerCase() === String(certCode || "").trim().toLowerCase()
    );
    if (!cert) return;

    let modal = document.getElementById("hpu-cert-detail-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "hpu-cert-detail-modal";
      modal.className = "hpu-cert-modal-overlay";

      modal.innerHTML = `
        <div class="hpu-cert-sheet" role="dialog" aria-modal="true">
          <div class="hpu-cert-topbar">
            <span class="hpu-cert-verified-pill">Đã xác thực</span>
            <button type="button" id="hpu-cert-top-x" class="hpu-cert-x-btn" aria-label="Đóng">&times;</button>
          </div>

          <div class="hpu-cert-outer-frame">
            <div class="hpu-cert-inner-frame">
              <div class="hpu-cert-emblem">${renderCertEmblemHtml()}</div>
              <div class="hpu-cert-school">TRƯỜNG ĐẠI HỌC HẢI PHÒNG</div>
              <div class="hpu-cert-faculty">KHOA CÔNG NGHỆ THÔNG TIN</div>

              <div class="hpu-cert-main-title">GIẤY CHỨNG NHẬN</div>
              <div class="hpu-cert-subtitle">Chứng nhận sinh viên</div>

              <div id="hpu-cert-modal-student" class="hpu-cert-student-name"></div>
              <div id="hpu-cert-modal-student-meta" class="hpu-cert-student-meta"></div>

              <div class="hpu-cert-lead">ĐÃ HOÀN THÀNH XUẤT SẮC SỰ KIỆN</div>
              <div id="hpu-cert-modal-event" class="hpu-cert-event-name"></div>
              <div id="hpu-cert-modal-event-meta" class="hpu-cert-event-meta"></div>

              <div class="hpu-cert-footer-grid">
                <div class="hpu-cert-sign-box">
                  <div>
                    <div class="hpu-cert-sign-role">BAN TỔ CHỨC</div>
                    <div class="hpu-cert-sign-sub">Đại diện</div>
                  </div>
                  <div id="hpu-cert-modal-stamp"></div>
                  <div id="hpu-cert-modal-signer" class="hpu-cert-signer-name"></div>
                </div>

                <div class="hpu-cert-qr-side">
                  <div id="hpu-cert-modal-qr" class="hpu-cert-qr-box"></div>
                  <div class="hpu-cert-code-label">MÃ XÁC THỰC TRA CỨU:</div>
                  <div id="hpu-cert-modal-code" class="hpu-cert-code-val"></div>
                  <div id="hpu-cert-modal-issued" class="hpu-cert-issue-note"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="hpu-cert-actions">
            <button type="button" id="hpu-cert-print-btn" class="hpu-cert-btn-print">In / Lưu PDF</button>
            <button type="button" id="hpu-cert-close-btn" class="hpu-cert-btn-close">Đóng</button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
      });
      modal.querySelector("#hpu-cert-top-x").addEventListener("click", () => {
        modal.style.display = "none";
      });
      modal.querySelector("#hpu-cert-close-btn").addEventListener("click", () => {
        modal.style.display = "none";
      });
      modal.querySelector("#hpu-cert-print-btn").addEventListener("click", () => {
        window.print();
      });
    } else {
      const emblemBox = modal.querySelector(".hpu-cert-emblem");
      if (emblemBox) emblemBox.innerHTML = renderCertEmblemHtml();
    }

    modal.querySelector("#hpu-cert-modal-student").textContent = cert.studentName;
    modal.querySelector("#hpu-cert-modal-student-meta").textContent =
      `Mã sinh viên: ${cert.studentCode} - Lớp: ${cert.studentClass}`;
    modal.querySelector("#hpu-cert-modal-event").textContent = cert.eventTitle;
    modal.querySelector("#hpu-cert-modal-event-meta").textContent =
      `Loại: ${cert.eventCategory} - Thời gian: ${cert.eventDate} - Địa điểm: ${cert.eventLocation} - Ghi nhận quy đổi: ${cert.pointsLabel}`;
    modal.querySelector("#hpu-cert-modal-stamp").innerHTML = renderCertStampHtml(cert);
    modal.querySelector("#hpu-cert-modal-signer").textContent = cert.signerName || "ThS. Nguyễn Hà An";
    modal.querySelector("#hpu-cert-modal-code").textContent = cert.certCode;
    modal.querySelector("#hpu-cert-modal-issued").textContent =
      `Ngày cấp: ${cert.issuedDate} - Đơn vị cấp: ${cert.issuer || "HPUni"}`;

    modal.style.display = "flex";
    renderCertQrBox("hpu-cert-modal-qr", cert);
  }

  function renderVerifyResult(cert, queryText) {
    const box = document.getElementById("hpu-cert-verify-result");
    if (!box) return;

    if (!queryText) {
      box.innerHTML = `<span style="color:#64748b;">Nhập mã xác thực (VD: <code>HPU-GCN-...</code>) hoặc chọn một chứng nhận bên dưới để kiểm tra tính hợp lệ.</span>`;
      return;
    }

    if (!cert) {
      box.innerHTML = `
        <div style="padding:10px 12px; border-radius:10px; background:#fef2f2; border:1px solid #fca5a5; color:#991b1b; font-size:13px;">
          <strong>Không tìm thấy giấy chứng nhận</strong> khớp với mã <code>${escapeCertHtml(queryText)}</code>. Vui lòng kiểm tra lại mã xác thực.
        </div>
      `;
      return;
    }

    box.innerHTML = `
      <div style="padding:12px 14px; border-radius:12px; background:#f0fdf4; border:1px solid #86efac; color:#14532d; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <div style="font-size:13.5px; font-weight:700;">Chứng nhận hợp lệ · Mã: <code style="background:#dcfce7;padding:2px 6px;border-radius:6px;">${escapeCertHtml(cert.certCode)}</code></div>
          <div style="font-size:12.5px; margin-top:3px;">
            Sinh viên: <strong>${escapeCertHtml(cert.studentName)}</strong> (${escapeCertHtml(cert.studentCode)} · ${escapeCertHtml(cert.studentClass)}) — Sự kiện: <strong>${escapeCertHtml(cert.eventTitle)}</strong> (${escapeCertHtml(cert.eventDate)})
          </div>
          <div style="font-size:12px; color:#166534; margin-top:2px;">
            Ngày cấp: ${escapeCertHtml(cert.issuedDate)} · Đơn vị cấp: HPUni · Quyền lợi: ${escapeCertHtml(cert.pointsLabel)}
          </div>
        </div>
        <button type="button" data-open-cert-code="${escapeCertHtml(cert.certCode)}" style="padding:7px 12px; border:none; border-radius:8px; background:#166534; color:#fff; font-size:12.5px; font-weight:600; cursor:pointer; white-space:nowrap;">Xem giấy chứng nhận</button>
      </div>
    `;
  }

  function ensureStudentCertSection() {
    const stuDash = document.getElementById("dashboard-student");
    if (!stuDash) return;

    let section = document.getElementById("hpu-student-certificates-section");
    if (!section) {
      section = document.createElement("section");
      section.id = "hpu-student-certificates-section";
      section.className = "card";
      section.style.cssText = "margin-top:18px;";
      section.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
          <div>
            <h3 style="margin:0 0 3px 0; font-size:17px; font-weight:700; color:#0f172a;">Giấy chứng nhận điện tử HPUni &amp; Tra cứu mã xác thực</h3>
            <div style="font-size:12.5px; color:#64748b;">Tự động cấp sau khi hoàn thành điểm danh sự kiện; tra cứu trực tiếp bằng mã xác thực.</div>
          </div>
          <span id="hpu-stu-cert-count" class="status-badge status-approved">0 chứng nhận</span>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <input type="text" id="hpu-cert-lookup-input" placeholder="Nhập mã xác thực giấy chứng nhận (VD: HPU-GCN-EV001-...)" style="flex:1 1 240px; padding:8px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px;" />
          <button type="button" id="hpu-cert-lookup-btn" class="btn-navy btn-sm" style="padding:8px 14px;">Tra cứu mã</button>
          <button type="button" id="hpu-cert-clear-lookup-btn" class="btn-outline btn-sm" style="padding:8px 12px;">Xóa tìm kiếm</button>
        </div>

        <div id="hpu-cert-verify-result" style="margin-bottom:12px; font-size:13px;"></div>
        <div id="hpu-student-certs-list" style="display:flex; flex-direction:column; gap:10px;"></div>
      `;
      stuDash.appendChild(section);

      const lookupInput = section.querySelector("#hpu-cert-lookup-input");
      const lookupBtn = section.querySelector("#hpu-cert-lookup-btn");
      const clearBtn = section.querySelector("#hpu-cert-clear-lookup-btn");

      const runLookup = () => {
        const q = (lookupInput?.value || "").trim();
        const certs = syncAutoCertificates();
        const found = q
          ? certs.find((c) => String(c.certCode || "").toLowerCase() === q.toLowerCase())
          : null;
        renderVerifyResult(found, q);
      };

      lookupBtn.addEventListener("click", runLookup);
      lookupInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          runLookup();
        }
      });
      clearBtn.addEventListener("click", () => {
        lookupInput.value = "";
        renderVerifyResult(null, "");
      });
    }

    const allCerts = syncAutoCertificates();
    const studentCode =
      typeof getCurrentStudentCode === "function"
        ? getCurrentStudentCode()
        : (typeof appState !== "undefined" ? appState?.session?.account : "") || "233148201036";

    const myCerts = allCerts.filter(
      (c) => String(c.studentCode || "").trim().toLowerCase() === String(studentCode).trim().toLowerCase()
    );

    const countBadge = section.querySelector("#hpu-stu-cert-count");
    if (countBadge) countBadge.textContent = `${myCerts.length} chứng nhận`;

    const listEl = section.querySelector("#hpu-student-certs-list");
    if (!listEl) return;

    if (!myCerts.length) {
      listEl.innerHTML = `<p class="empty-note">Chưa có giấy chứng nhận nào được cấp. Hoàn thành điểm danh (check-out) một sự kiện để hệ thống tự cấp chứng nhận.</p>`;
      return;
    }

    listEl.innerHTML = myCerts
      .map(
        (c) => `
        <div class="ticket-row">
          <div>
            <div class="ticket-title">${escapeCertHtml(c.eventTitle)}</div>
            <div class="ticket-sub">
              Mã xác thực: <strong>${escapeCertHtml(c.certCode)}</strong> · Cấp ngày ${escapeCertHtml(c.issuedDate)} · ${escapeCertHtml(c.pointsLabel)}
            </div>
          </div>
          <div class="row-actions">
            <span class="status-badge status-approved">${escapeCertHtml(c.status)}</span>
            <button type="button" class="btn-navy btn-sm" data-open-cert-code="${escapeCertHtml(c.certCode)}">Xem &amp; In</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function ensureOrganizerCertSection() {
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return;

    let section = document.getElementById("hpu-organizer-certificates-section");
    if (!section) {
      section = document.createElement("section");
      section.id = "hpu-organizer-certificates-section";
      section.className = "card hpu-ui-card";
      section.style.cssText = "margin-top:18px;";
      section.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Chứng nhận</span>
            <h3 class="hpu-ui-card-title">Danh sách giấy chứng nhận đã cấp &amp; Tra cứu mã</h3>
            <div style="font-size:12.5px; color:#64748b; margin-top:4px;">Tự động phát hành cho sinh viên hoàn tất điểm danh; hỗ trợ tra cứu theo mã xác thực hoặc tên/MSV.</div>
          </div>
          <span id="hpu-org-cert-count" class="status-badge status-approved">0 chứng nhận</span>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <input type="text" id="hpu-org-cert-search" placeholder="Nhập mã xác thực (HPU-GCN-...), MSV hoặc tên sinh viên..." style="flex:1 1 260px; padding:8px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px;" />
        </div>

        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã xác thực</th>
                <th>Sinh viên</th>
                <th>Lớp</th>
                <th>Sự kiện</th>
                <th>Ngày cấp</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody id="hpu-org-certs-tbody"></tbody>
          </table>
        </div>
      `;
      orgDash.appendChild(section);

      section.querySelector("#hpu-org-cert-search").addEventListener("input", () => {
        ensureOrganizerCertSection();
      });
    }

    const allCerts = syncAutoCertificates();
    const q = (section.querySelector("#hpu-org-cert-search")?.value || "").trim().toLowerCase();
    const filtered = !q
      ? allCerts
      : allCerts.filter(
          (c) =>
            String(c.certCode || "").toLowerCase().includes(q) ||
            String(c.studentCode || "").toLowerCase().includes(q) ||
            String(c.studentName || "").toLowerCase().includes(q) ||
            String(c.eventTitle || "").toLowerCase().includes(q)
        );

    const countEl = section.querySelector("#hpu-org-cert-count");
    if (countEl) countEl.textContent = `${allCerts.length} chứng nhận`;

    const tbody = section.querySelector("#hpu-org-certs-tbody");
    if (!tbody) return;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-note">Chưa có giấy chứng nhận nào phù hợp.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (c, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeCertHtml(c.certCode)}</strong></td>
          <td>${escapeCertHtml(c.studentName)} (${escapeCertHtml(c.studentCode)})</td>
          <td>${escapeCertHtml(c.studentClass)}</td>
          <td>${escapeCertHtml(c.eventTitle)}</td>
          <td>${escapeCertHtml(c.issuedDate)}</td>
          <td>
            <button type="button" class="btn-outline btn-sm" data-open-cert-code="${escapeCertHtml(c.certCode)}">Xem</button>
          </td>
        </tr>
      `
      )
      .join("");
  }

  document.addEventListener("click", (e) => {
    const btn = e.target?.closest?.("[data-open-cert-code]");
    if (!btn) return;
    e.preventDefault();
    openCertificateModal(btn.getAttribute("data-open-cert-code"));
  });

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithCertificates) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithCertificates() {
      origRenderAll();
      syncAutoCertificates();
      ensureStudentCertSection();
      ensureOrganizerCertSection();
    };
    window.renderAll.__wrappedWithCertificates = true;
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncAutoCertificates();
    ensureStudentCertSection();
    ensureOrganizerCertSection();
  });

  syncAutoCertificates();
  ensureStudentCertSection();
  ensureOrganizerCertSection();
})();

/* ==================== THANH TRẠNG THÁI & ĐIỀU HƯỚNG BÊN TRÁI CHO GIAO DIỆN SINH VIÊN ==================== */
(function () {
  const STUDENT_SIDEBAR_ID = "hpu-student-left-sidebar";
  const STUDENT_STYLE_ID = "hpu-student-left-sidebar-style";

  const STUDENT_NAV_ITEMS = [
    { id: "events", label: "Sự kiện & Đăng ký" },
    { id: "recommendations", label: "Gợi ý cho bạn" },
    { id: "tickets", label: "Vé của tôi & QR" },
    { id: "notifications", label: "Thông báo BTC" },
    { id: "certificates", label: "Giấy chứng nhận" },
    { id: "feedback", label: "Đánh giá sự kiện" }
  ];

  let activeStudentTab = "events";

  function ensureStudentSidebarStyles() {
    if (document.getElementById(STUDENT_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STUDENT_STYLE_ID;
    style.textContent = `
      body.hpu-student-sidebar-active .container,
      body.hpu-student-sidebar-active .main-wrapper,
      body.hpu-student-sidebar-active main {
        max-width: 100% !important;
      }

      #${STUDENT_SIDEBAR_ID} {
        position: sticky;
        top: 18px;
        width: 248px;
        min-width: 248px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        padding: 16px 14px;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
        display: none;
        flex-direction: column;
        gap: 12px;
        align-self: flex-start;
        z-index: 20;
      }

      #${STUDENT_SIDEBAR_ID}.is-visible {
        display: flex;
      }

      .hpu-stu-sb-head {
        padding-bottom: 10px;
        border-bottom: 1px solid #f1f5f9;
      }

      .hpu-stu-sb-brand {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #1e3a8a;
      }

      .hpu-stu-sb-sub {
        font-size: 12px;
        color: #64748b;
        margin-top: 2px;
      }

      .hpu-stu-sb-profile {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 10px 12px;
      }

      .hpu-stu-sb-name {
        font-size: 13.5px;
        font-weight: 700;
        color: #0f172a;
      }

      .hpu-stu-sb-id {
        font-size: 12px;
        color: #475569;
        margin-top: 2px;
      }

      .hpu-stu-sb-stats {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 8px;
      }

      .hpu-stu-sb-stat {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 9px;
        padding: 6px 8px;
        text-align: center;
      }

      .hpu-stu-sb-stat-num {
        font-size: 14px;
        font-weight: 800;
        color: #1e3a8a;
      }

      .hpu-stu-sb-stat-lbl {
        font-size: 11px;
        color: #64748b;
      }

      .hpu-stu-sb-nav {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .hpu-stu-sb-btn {
        width: 100%;
        text-align: left;
        border: none;
        background: transparent;
        color: #334155;
        font-size: 13px;
        font-weight: 600;
        padding: 9px 12px;
        border-radius: 10px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: background-color 0.15s ease, color 0.15s ease;
      }

      .hpu-stu-sb-btn:hover {
        background: #f1f5f9;
        color: #0f172a;
      }

      .hpu-stu-sb-btn.is-active {
        background: #1e3a8a;
        color: #ffffff;
      }

      .hpu-stu-sb-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: currentColor;
        opacity: 0.75;
        flex-shrink: 0;
      }

      @media (max-width: 900px) {
        #${STUDENT_SIDEBAR_ID} {
          position: static;
          width: 100%;
          min-width: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function isStudentSessionActive() {
    const stuDash = document.getElementById("dashboard-student");
    if (!stuDash || !stuDash.isConnected) return false;
    if (stuDash.hasAttribute("hidden") || stuDash.getAttribute("aria-hidden") === "true") {
      return false;
    }
    if (stuDash.classList.contains("hidden")) return false;
    const cs = window.getComputedStyle(stuDash);
    if (cs.display === "none" || cs.visibility === "hidden") return false;

    if (typeof appState !== "undefined" && appState?.session) {
      return Boolean(appState.session.loggedIn && appState.session.role === "student");
    }
    return true;
  }

  function classifyBlock(el) {
    if (!el || el.id === STUDENT_SIDEBAR_ID) return null;
    if (
      el.id === "hpu-student-recommended-events-section" ||
      el.querySelector("#hpu-rec-cards-grid")
    ) {
      return "recommendations";
    }
    if (el.id === "hpu-student-certificates-section" || el.querySelector("#hpu-student-certs-list")) {
      return "certificates";
    }
    if (
      el.id === "hpu-student-feedback-section" ||
      el.querySelector("#hpu-st-fb-form, #hpu-st-fb-recent")
    ) {
      return "feedback";
    }
    if (el.querySelector("#student-notifications-list")) {
      return "notifications";
    }
    if (el.querySelector("#my-tickets-list")) {
      return "tickets";
    }
    if (el.querySelector("#student-events-grid")) {
      return "events";
    }

    const headingText = String(
      el.querySelector("h1, h2, h3, h4, .card-title, .section-title")?.textContent || ""
    ).trim();

    if (/gợi ý sự kiện cá nhân hóa/i.test(headingText)) return "recommendations";
    if (/giấy chứng nhận|mã xác thực/i.test(headingText)) return "certificates";
    if (/đánh giá sau sự kiện|gửi ý kiến đánh giá|phản hồi sự kiện/i.test(headingText)) return "feedback";
    if (/thông báo/i.test(headingText)) return "notifications";
    if (/vé của tôi|vé đã đăng ký/i.test(headingText)) return "tickets";
    if (/sự kiện|đăng ký/i.test(headingText)) return "events";
    return null;
  }

  function shouldShowBlockForActiveTab(blockTab) {
    if (!blockTab) return activeStudentTab === "events";
    if (activeStudentTab === "recommendations") {
      return blockTab === "recommendations";
    }
    if (activeStudentTab === "feedback") {
      return blockTab === "feedback";
    }
    return blockTab === activeStudentTab;
  }

  function syncStudentSectionsByTab() {
    const stuDash = document.getElementById("dashboard-student");
    if (!stuDash) return;

    const topBlocks = [...stuDash.children].filter((ch) => ch.id !== STUDENT_SIDEBAR_ID);
    if (!isStudentSessionActive()) {
      topBlocks.forEach((b) => {
        b.style.removeProperty("display");
      });
      return;
    }

    topBlocks.forEach((block) => {
      const directTab = classifyBlock(block);
      if (directTab) {
        block.style.display = shouldShowBlockForActiveTab(directTab) ? "" : "none";
        return;
      }

      const subSections = [...block.querySelectorAll(":scope > section, :scope > .card, :scope > div")].filter(
        (sub) => classifyBlock(sub) !== null
      );

      if (subSections.length > 0) {
        block.style.display = "";
        subSections.forEach((sub) => {
          const subTab = classifyBlock(sub);
          sub.style.display = shouldShowBlockForActiveTab(subTab) ? "" : "none";
        });
      } else {
        block.style.display = activeStudentTab === "events" ? "" : "none";
      }
    });
  }

  function resolveStudentFullName(code, stateObj, regs) {
    const normCode = String(code || "").trim().toLowerCase();

    const sessionName = String(
      stateObj?.session?.fullName ||
        stateObj?.session?.name ||
        stateObj?.session?.displayName ||
        ""
    ).trim();
    if (sessionName && sessionName.toLowerCase() !== normCode) {
      return sessionName;
    }

    const candidateUsers = [];
    if (Array.isArray(stateObj?.users)) candidateUsers.push(...stateObj.users);
    if (Array.isArray(stateObj?.accounts)) candidateUsers.push(...stateObj.accounts);

    const knownKeys = ["hpu_registered_users_v1", "hpu_users_v1", "hpuni_users_v1", "users"];
    for (const k of knownKeys) {
      try {
        const raw = localStorage.getItem(k);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed)) candidateUsers.push(...parsed);
      } catch (_) {}
    }

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || knownKeys.includes(key)) continue;
        if (!/user|account|register|sinh|sv|hpu/i.test(key)) continue;
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed)) {
          candidateUsers.push(...parsed);
        } else if (parsed && typeof parsed === "object" && Array.isArray(parsed.users)) {
          candidateUsers.push(...parsed.users);
        }
      }
    } catch (_) {}

    const matchedUser = candidateUsers.find((u) => {
      if (!u || typeof u !== "object") return false;
      const uCode = String(
        u.studentCode || u.msv || u.code || u.account || u.username || ""
      ).trim().toLowerCase();
      return uCode === normCode;
    });

    const userFullName = String(
      matchedUser?.fullName || matchedUser?.hoTen || matchedUser?.name || ""
    ).trim();
    if (userFullName) return userFullName;

    const regName = String(regs?.[0]?.studentName || "").trim();
    if (regName) return regName;

    if (normCode === "233148201036") return "Vũ Xuân Mai";
    return `Sinh viên ${code}`;
  }

  function getStudentSummaryCounts() {
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    const code = String(
      typeof getCurrentStudentCode === "function"
        ? getCurrentStudentCode()
        : stateObj?.session?.account || "233148201036"
    ).trim();
    const normCode = code.toLowerCase();

    const regs = Array.isArray(stateObj?.registrations)
      ? stateObj.registrations.filter(
          (r) => String(r.studentCode || "").trim().toLowerCase() === normCode
        )
      : [];

    let certs = [];
    try {
      const raw = localStorage.getItem("hpu_event_certificates_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        certs = parsed.filter(
          (c) => String(c.studentCode || "").trim().toLowerCase() === normCode
        );
      }
    } catch (_) {}

    const name = resolveStudentFullName(code, stateObj, regs);

    return { code, name, regCount: regs.length, certCount: certs.length };
  }

  function ensureStudentLeftSidebar() {
    ensureStudentSidebarStyles();

    const stuDash = document.getElementById("dashboard-student");
    if (!stuDash) return;

    if (typeof window.hpuEnsureStudentFeedbackMounted === "function") {
      window.hpuEnsureStudentFeedbackMounted();
    }

    let sidebar = document.getElementById(STUDENT_SIDEBAR_ID);
    if (!sidebar) {
      sidebar = document.createElement("aside");
      sidebar.id = STUDENT_SIDEBAR_ID;
      sidebar.setAttribute("aria-label", "Thanh trạng thái sinh viên");
      sidebar.innerHTML = `
        <div class="hpu-stu-sb-head">
          <div class="hpu-stu-sb-brand">HPUni · Sinh viên</div>
          <div class="hpu-stu-sb-sub">Trạng thái &amp; điều hướng nhanh</div>
        </div>

        <div class="hpu-stu-sb-profile">
          <div id="hpu-stu-sb-name" class="hpu-stu-sb-name">Vũ Xuân Mai</div>
          <div id="hpu-stu-sb-id" class="hpu-stu-sb-id">MSV: 233148201036</div>
          <div class="hpu-stu-sb-stats">
            <div class="hpu-stu-sb-stat">
              <div id="hpu-stu-sb-reg-count" class="hpu-stu-sb-stat-num">0</div>
              <div class="hpu-stu-sb-stat-lbl">Đã đăng ký</div>
            </div>
            <div class="hpu-stu-sb-stat">
              <div id="hpu-stu-sb-cert-count" class="hpu-stu-sb-stat-num">0</div>
              <div class="hpu-stu-sb-stat-lbl">Chứng nhận</div>
            </div>
          </div>
        </div>

        <nav class="hpu-stu-sb-nav" id="hpu-stu-sb-nav"></nav>
      `;

      const parent = stuDash.parentElement || document.body;
      if (!parent.dataset.hpuFlexWrapped) {
        parent.style.display = "flex";
        parent.style.flexWrap = "wrap";
        parent.style.alignItems = "flex-start";
        parent.style.gap = "18px";
        parent.dataset.hpuFlexWrapped = "1";
      }
      stuDash.style.flex = "1 1 0";
      stuDash.style.minWidth = "0";
      parent.insertBefore(sidebar, stuDash);

      const navEl = sidebar.querySelector("#hpu-stu-sb-nav");
      navEl.innerHTML = STUDENT_NAV_ITEMS.map(
        (item) => `
          <button type="button" class="hpu-stu-sb-btn ${item.id === activeStudentTab ? "is-active" : ""}" data-stu-tab="${item.id}">
            <span class="hpu-stu-sb-dot"></span>
            <span>${item.label}</span>
          </button>
        `
      ).join("");

      navEl.addEventListener("click", (e) => {
        const btn = e.target?.closest?.("[data-stu-tab]");
        if (!btn) return;
        activeStudentTab = btn.getAttribute("data-stu-tab") || "events";
        navEl.querySelectorAll(".hpu-stu-sb-btn").forEach((b) => {
          b.classList.toggle("is-active", b.getAttribute("data-stu-tab") === activeStudentTab);
        });
        syncStudentSectionsByTab();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const active = isStudentSessionActive();
    sidebar.classList.toggle("is-visible", active);
    document.body.classList.toggle("hpu-student-sidebar-active", active);

    if (!active) {
      syncStudentSectionsByTab();
      return;
    }

    const info = getStudentSummaryCounts();
    const nameEl = sidebar.querySelector("#hpu-stu-sb-name");
    const idEl = sidebar.querySelector("#hpu-stu-sb-id");
    const regEl = sidebar.querySelector("#hpu-stu-sb-reg-count");
    const certEl = sidebar.querySelector("#hpu-stu-sb-cert-count");

    if (nameEl) nameEl.textContent = info.name;
    if (idEl) idEl.textContent = `MSV: ${info.code}`;
    if (regEl) regEl.textContent = String(info.regCount);
    if (certEl) certEl.textContent = String(info.certCount);

    syncStudentSectionsByTab();
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithStudentSidebar) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithStudentSidebar() {
      origRenderAll();
      ensureStudentLeftSidebar();
    };
    window.renderAll.__wrappedWithStudentSidebar = true;
  }

  document.addEventListener("DOMContentLoaded", ensureStudentLeftSidebar);
  window.addEventListener("hashchange", ensureStudentLeftSidebar);
  ensureStudentLeftSidebar();
})();
/* ==================== QUẢN LÝ TÌNH NGUYỆN VIÊN & BAN TỔ CHỨC: PHÂN CÔNG, THEO DÕI NHIỆM VỤ ==================== */
(function () {
  const VOLUNTEER_STORAGE_KEY = "hpu_volunteer_tasks_v1";
  const VOLUNTEER_SECTION_ID = "hpu-organizer-volunteer-section";

  function escapeVolHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getDefaultVolunteerTasks() {
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    const firstEv = Array.isArray(stateObj?.events) && stateObj.events[0] ? stateObj.events[0] : null;
    const secondEv = Array.isArray(stateObj?.events) && stateObj.events[1] ? stateObj.events[1] : firstEv;

    return [
      {
        id: "TASK-001",
        eventId: firstEv ? Number(firstEv.id) : 1,
        eventTitle: firstEv?.title || "Hội thảo Chuyển đổi số trong giáo dục",
        memberName: "Nguyễn Minh Tuấn",
        memberCode: "233148201012",
        roleType: "Ban tổ chức",
        taskTitle: "Điều phối kịch bản chương trình & âm thanh hội trường",
        shiftTime: "07:30 - 11:30",
        priority: "Cao",
        status: "Đang thực hiện",
        note: "Kiểm tra micro và slide trước 30 phút"
      },
      {
        id: "TASK-002",
        eventId: firstEv ? Number(firstEv.id) : 1,
        eventTitle: firstEv?.title || "Hội thảo Chuyển đổi số trong giáo dục",
        memberName: "Vũ Xuân Mai",
        memberCode: "233148201036",
        roleType: "Tình nguyện viên",
        taskTitle: "Trực bàn đón tiếp & quét mã QR check-in sinh viên",
        shiftTime: "07:30 - 09:00",
        priority: "Cao",
        status: "Hoàn thành",
        note: "Đã bàn giao danh sách check-in cổng A1"
      },
      {
        id: "TASK-003",
        eventId: secondEv ? Number(secondEv.id) : 6,
        eventTitle: secondEv?.title || "Cuộc thi Lập trình ĐHHP Code Cup",
        memberName: "Trần Thu Hà",
        memberCode: "233148201045",
        roleType: "Tình nguyện viên",
        taskTitle: "Hỗ trợ kỹ thuật phòng máy & phát nước uống thí sinh",
        shiftTime: "13:30 - 17:00",
        priority: "Trung bình",
        status: "Chưa thực hiện",
        note: "Chuẩn bị sẵn bộ cài dự phòng"
      }
    ];
  }

  function getVolunteerTasks() {
    try {
      const raw = localStorage.getItem(VOLUNTEER_STORAGE_KEY);
      if (!raw) {
        const defaults = getDefaultVolunteerTasks();
        saveVolunteerTasks(defaults);
        return defaults;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveVolunteerTasks(list) {
    try {
      localStorage.setItem(VOLUNTEER_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function getStatusBadgeHtml(status) {
    if (status === "Hoàn thành") {
      return `<span class="status-badge status-approved">Hoàn thành</span>`;
    }
    if (status === "Đang thực hiện") {
      return `<span class="status-badge" style="background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;">Đang thực hiện</span>`;
    }
    return `<span class="status-badge" style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;">Chưa thực hiện</span>`;
  }

  function getPriorityBadgeHtml(priority) {
    if (priority === "Cao") {
      return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:#fee2e2;color:#991b1b;">Cao</span>`;
    }
    if (priority === "Thấp") {
      return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:#f1f5f9;color:#475569;">Thấp</span>`;
    }
    return `<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:#e0f2fe;color:#075985;">Trung bình</span>`;
  }

  function populateEventDropdown(selectEl) {
    if (!selectEl) return;
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    const events = Array.isArray(stateObj?.events) ? stateObj.events : [];
    const prevVal = selectEl.value;

    if (!events.length) {
      selectEl.innerHTML = `<option value="0">Sự kiện chung HPUni</option>`;
      return;
    }

    selectEl.innerHTML = events
      .map(
        (ev) =>
          `<option value="${escapeVolHtml(ev.id)}">${escapeVolHtml(ev.title)} (${escapeVolHtml(
            ev.dateShort || ev.isoDate || "HPUni"
          )})</option>`
      )
      .join("");

    if (prevVal && [...selectEl.options].some((opt) => opt.value === prevVal)) {
      selectEl.value = prevVal;
    }
  }

  function ensureOrganizerVolunteerSection() {
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return;

    let section = document.getElementById(VOLUNTEER_SECTION_ID);
    if (!section) {
      section = document.createElement("section");
      section.id = VOLUNTEER_SECTION_ID;
      section.className = "card hpu-ui-card";
      section.style.cssText = "margin-top:18px;";

      section.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Nhân sự sự kiện</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Quản lý tình nguyện viên &amp; Ban tổ chức</h3>
            <div style="font-size:12.5px; color:#64748b;">Phân công đầu việc, ca trực và theo dõi tiến độ thực hiện nhiệm vụ theo từng sự kiện.</div>
          </div>
          <div id="hpu-vol-summary-pills" style="display:flex; flex-wrap:wrap; gap:6px;"></div>
        </div>

        <form id="hpu-vol-assign-form" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px; margin-bottom:16px;">
          <div style="font-size:13.5px; font-weight:700; color:#0f172a; margin-bottom:10px;">+ Phân công nhiệm vụ mới</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(195px, 1fr)); gap:10px;">
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Sự kiện áp dụng</label>
              <select id="hpu-vol-event" required style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff;"></select>
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Vai trò nhân sự</label>
              <select id="hpu-vol-role" style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff;">
                <option value="Tình nguyện viên">Tình nguyện viên (CTV)</option>
                <option value="Ban tổ chức">Thành viên Ban tổ chức (BTC)</option>
              </select>
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Họ tên nhân sự</label>
              <input type="text" id="hpu-vol-name" placeholder="VD: Vũ Xuân Mai" required style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px;" />
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">MSV / Mã cán bộ</label>
              <input type="text" id="hpu-vol-code" placeholder="VD: 233148201036" required style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px;" />
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Nhiệm vụ được giao</label>
              <input type="text" id="hpu-vol-task" placeholder="VD: Trực bàn check-in QR cổng A1" required style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px;" />
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Ca trực / Thời gian</label>
              <input type="text" id="hpu-vol-shift" placeholder="VD: 07:30 - 11:30" value="07:30 - 11:30" style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px;" />
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Mức ưu tiên</label>
              <select id="hpu-vol-priority" style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff;">
                <option value="Cao">Cao</option>
                <option value="Trung bình" selected>Trung bình</option>
                <option value="Thấp">Thấp</option>
              </select>
            </div>
            <div>
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Ghi chú</label>
              <input type="text" id="hpu-vol-note" placeholder="Ghi chú bàn giao (nếu có)..." style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px;" />
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; margin-top:12px;">
            <button type="submit" class="btn-navy btn-sm" style="padding:8px 16px;">Giao nhiệm vụ</button>
          </div>
        </form>

        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <input type="text" id="hpu-vol-search" placeholder="Tìm theo tên, MSV, nhiệm vụ hoặc sự kiện..." style="flex:1 1 220px; padding:8px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px;" />
          <select id="hpu-vol-filter-role" style="padding:8px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px; background:#fff;">
            <option value="all">Tất cả vai trò</option>
            <option value="Ban tổ chức">Ban tổ chức</option>
            <option value="Tình nguyện viên">Tình nguyện viên</option>
          </select>
          <select id="hpu-vol-filter-status" style="padding:8px 11px; border:1px solid #cbd5e1; border-radius:9px; font-size:13px; background:#fff;">
            <option value="all">Tất cả trạng thái</option>
            <option value="Chưa thực hiện">Chưa thực hiện</option>
            <option value="Đang thực hiện">Đang thực hiện</option>
            <option value="Hoàn thành">Hoàn thành</option>
          </select>
        </div>

        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Nhân sự</th>
                <th>Vai trò</th>
                <th>Sự kiện</th>
                <th>Nhiệm vụ &amp; Ca trực</th>
                <th>Ưu tiên</th>
                <th>Trạng thái</th>
                <th>Cập nhật</th>
              </tr>
            </thead>
            <tbody id="hpu-vol-tasks-tbody"></tbody>
          </table>
        </div>
      `;

      orgDash.appendChild(section);

      const form = section.querySelector("#hpu-vol-assign-form");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const eventSelect = section.querySelector("#hpu-vol-event");
        const eventId = Number(eventSelect.value || 0);
        const stateObj = typeof appState !== "undefined" ? appState : window.appState;
        const matchedEv = Array.isArray(stateObj?.events)
          ? stateObj.events.find((ev) => Number(ev.id) === eventId)
          : null;

        const memberName = section.querySelector("#hpu-vol-name").value.trim();
        const memberCode = section.querySelector("#hpu-vol-code").value.trim();
        const roleType = section.querySelector("#hpu-vol-role").value;
        const taskTitle = section.querySelector("#hpu-vol-task").value.trim();
        const shiftTime = section.querySelector("#hpu-vol-shift").value.trim() || "Theo lịch sự kiện";
        const priority = section.querySelector("#hpu-vol-priority").value;
        const note = section.querySelector("#hpu-vol-note").value.trim();

        if (!memberName || !memberCode || !taskTitle) return;

        const tasks = getVolunteerTasks();
        tasks.unshift({
          id: `TASK-${Date.now().toString().slice(-5)}`,
          eventId,
          eventTitle: matchedEv?.title || eventSelect.options[eventSelect.selectedIndex]?.text || "Sự kiện HPUni",
          memberName,
          memberCode,
          roleType,
          taskTitle,
          shiftTime,
          priority,
          status: "Chưa thực hiện",
          note
        });
        saveVolunteerTasks(tasks);

        section.querySelector("#hpu-vol-name").value = "";
        section.querySelector("#hpu-vol-code").value = "";
        section.querySelector("#hpu-vol-task").value = "";
        section.querySelector("#hpu-vol-note").value = "";

        renderVolunteerTasksTable();
      });

      section.querySelector("#hpu-vol-search").addEventListener("input", renderVolunteerTasksTable);
      section.querySelector("#hpu-vol-filter-role").addEventListener("change", renderVolunteerTasksTable);
      section.querySelector("#hpu-vol-filter-status").addEventListener("change", renderVolunteerTasksTable);

      section.querySelector("#hpu-vol-tasks-tbody").addEventListener("change", (e) => {
        const sel = e.target?.closest?.("[data-vol-status-id]");
        if (!sel) return;
        const id = sel.getAttribute("data-vol-status-id");
        const tasks = getVolunteerTasks();
        const item = tasks.find((t) => t.id === id);
        if (item) {
          item.status = sel.value;
          saveVolunteerTasks(tasks);
          renderVolunteerTasksTable();
        }
      });

      section.querySelector("#hpu-vol-tasks-tbody").addEventListener("click", (e) => {
        const delBtn = e.target?.closest?.("[data-vol-delete-id]");
        if (!delBtn) return;
        const id = delBtn.getAttribute("data-vol-delete-id");
        const next = getVolunteerTasks().filter((t) => t.id !== id);
        saveVolunteerTasks(next);
        renderVolunteerTasksTable();
      });
    }

    populateEventDropdown(section.querySelector("#hpu-vol-event"));
    renderVolunteerTasksTable();
  }

  function renderVolunteerTasksTable() {
    const section = document.getElementById(VOLUNTEER_SECTION_ID);
    if (!section) return;

    const allTasks = getVolunteerTasks();
    const total = allTasks.length;
    const doneCount = allTasks.filter((t) => t.status === "Hoàn thành").length;
    const doingCount = allTasks.filter((t) => t.status === "Đang thực hiện").length;
    const pendingCount = allTasks.filter((t) => t.status === "Chưa thực hiện").length;

    const pillsEl = section.querySelector("#hpu-vol-summary-pills");
    if (pillsEl) {
      pillsEl.innerHTML = `
        <span class="status-badge" style="background:#f1f5f9;color:#0f172a;">Tổng: ${total}</span>
        <span class="status-badge" style="background:#fef3c7;color:#92400e;">Chờ làm: ${pendingCount}</span>
        <span class="status-badge" style="background:#dbeafe;color:#1e40af;">Đang làm: ${doingCount}</span>
        <span class="status-badge status-approved">Xong: ${doneCount}</span>
      `;
    }

    const q = (section.querySelector("#hpu-vol-search")?.value || "").trim().toLowerCase();
    const roleFilter = section.querySelector("#hpu-vol-filter-role")?.value || "all";
    const statusFilter = section.querySelector("#hpu-vol-filter-status")?.value || "all";

    const filtered = allTasks.filter((t) => {
      if (roleFilter !== "all" && t.roleType !== roleFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(t.memberName || "").toLowerCase().includes(q) ||
        String(t.memberCode || "").toLowerCase().includes(q) ||
        String(t.taskTitle || "").toLowerCase().includes(q) ||
        String(t.eventTitle || "").toLowerCase().includes(q)
      );
    });

    const tbody = section.querySelector("#hpu-vol-tasks-tbody");
    if (!tbody) return;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-note">Chưa có nhiệm vụ phân công nào phù hợp bộ lọc.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (t, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>
            <strong>${escapeVolHtml(t.memberName)}</strong>
            <div style="font-size:12px;color:#64748b;">Mã: ${escapeVolHtml(t.memberCode)}</div>
          </td>
          <td>
            <span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:${
              t.roleType === "Ban tổ chức" ? "#ede9fe" : "#ecfdf5"
            };color:${t.roleType === "Ban tổ chức" ? "#5b21b6" : "#065f46"};">
              ${escapeVolHtml(t.roleType)}
            </span>
          </td>
          <td>${escapeVolHtml(t.eventTitle)}</td>
          <td>
            <div style="font-weight:600;color:#0f172a;">${escapeVolHtml(t.taskTitle)}</div>
            <div style="font-size:12px;color:#475569;">Ca trực: ${escapeVolHtml(t.shiftTime)}${
          t.note ? ` · ${escapeVolHtml(t.note)}` : ""
        }</div>
          </td>
          <td>${getPriorityBadgeHtml(t.priority)}</td>
          <td>${getStatusBadgeHtml(t.status)}</td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;">
              <select data-vol-status-id="${escapeVolHtml(t.id)}" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;background:#fff;">
                <option value="Chưa thực hiện" ${t.status === "Chưa thực hiện" ? "selected" : ""}>Chưa thực hiện</option>
                <option value="Đang thực hiện" ${t.status === "Đang thực hiện" ? "selected" : ""}>Đang thực hiện</option>
                <option value="Hoàn thành" ${t.status === "Hoàn thành" ? "selected" : ""}>Hoàn thành</option>
              </select>
              <button type="button" class="btn-outline btn-sm" data-vol-delete-id="${escapeVolHtml(
                t.id
              )}" style="color:#dc2626;border-color:#fca5a5;">Xóa</button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithVolunteers) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithVolunteers() {
      origRenderAll();
      ensureOrganizerVolunteerSection();
    };
    window.renderAll.__wrappedWithVolunteers = true;
  }

  document.addEventListener("DOMContentLoaded", ensureOrganizerVolunteerSection);
  ensureOrganizerVolunteerSection();
})();
/* ==================== ĐỒNG BỘ SỐ LƯỢT ĐĂNG KÝ THỰC TẾ THEO DANH SÁCH SINH VIÊN ==================== */
(function () {
  function getRealRegCountForEvent(ev) {
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    const regs = Array.isArray(stateObj?.registrations) ? stateObj.registrations : [];
    const evId = String(ev?.id ?? "").trim();
    const evTitle = String(ev?.title ?? "").trim().toLowerCase();

    return regs.filter((r) => {
      if (!r || typeof r !== "object") return false;
      const rEvId = String(r.eventId ?? r.event_id ?? "").trim();
      if (evId && rEvId && rEvId === evId) return true;
      const rEvTitle = String(r.eventTitle ?? r.eventName ?? "").trim().toLowerCase();
      return Boolean(evTitle && rEvTitle && rEvTitle === evTitle);
    }).length;
  }

  function syncRealRegistrationCountsInDom() {
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    const events = Array.isArray(stateObj?.events) ? stateObj.events : [];
    if (!events.length) return;

    const countById = new Map();
    const countByTitle = new Map();
    events.forEach((ev) => {
      const cnt = getRealRegCountForEvent(ev);
      if (ev.id !== undefined && ev.id !== null) countById.set(String(ev.id).trim(), cnt);
      if (ev.title) countByTitle.set(String(ev.title).trim().toLowerCase(), cnt);
    });

    // 1. Cập nhật trên từng object sự kiện (nếu các hàm render/thống kê đọc từ đây)
    events.forEach((ev) => {
      const realCnt = getRealRegCountForEvent(ev);
      if ("registeredCount" in ev) ev.registeredCount = realCnt;
      if ("registered" in ev) ev.registered = realCnt;
      if ("registrationsCount" in ev) ev.registrationsCount = realCnt;
    });

    // 2. Cập nhật trực tiếp trên bảng "Sự kiện đã tạo" (dạng "169/200" -> "<số thật>/200" hoặc "<số thật>")
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return;

    orgDash.querySelectorAll("table tbody tr").forEach((tr) => {
      const cells = [...tr.querySelectorAll("td")];
      if (!cells.length) return;

      const rowText = tr.innerText || "";
      let matchedReal = null;

      for (const [titleKey, cnt] of countByTitle.entries()) {
        if (titleKey && rowText.toLowerCase().includes(titleKey)) {
          matchedReal = cnt;
          break;
        }
      }
      if (matchedReal === null) {
        const trigger = tr.querySelector("[data-event-id], [data-id]");
        const idAttr = trigger?.getAttribute("data-event-id") || trigger?.getAttribute("data-id");
        if (idAttr && countById.has(String(idAttr).trim())) {
          matchedReal = countById.get(String(idAttr).trim());
        }
      }
      if (matchedReal === null) return;

      cells.forEach((td) => {
        const txt = (td.textContent || "").trim();
        const ratioMatch = txt.match(/^(\d+)\s*\/\s*(\d+)$/);
        if (ratioMatch) {
          td.textContent = `${matchedReal}/${ratioMatch[2]}`;
          return;
        }
        if (/^\d+$/.test(txt)) {
          const colIdx = cells.indexOf(td);
          const thText = (tr.closest("table")?.querySelectorAll("th")?.[colIdx]?.textContent || "").toLowerCase();
          if (/đăng ký|lượt đk|số lượng/i.test(thText)) {
            td.textContent = String(matchedReal);
          }
        }
      });
    });

    // 3. Cập nhật dòng tóm tắt đầu danh sách sinh viên (VD: "Đã đăng ký: 169/200" -> "Đã đăng ký: 8/200")
    orgDash.querySelectorAll("div, p, span").forEach((el) => {
      if (el.children.length > 0) return;
      const t = el.textContent || "";
      if (!/đã đăng ký:\s*\d+\s*\/\s*\d+/i.test(t)) return;
      const parentBoxText = (el.closest("section, .card, div[style]")?.innerText || "").toLowerCase();
      for (const [titleKey, cnt] of countByTitle.entries()) {
        if (titleKey && parentBoxText.includes(titleKey)) {
          el.textContent = t.replace(/(đã đăng ký:\s*)\d+(\s*\/\s*\d+)/i, `$1${cnt}$2`);
          break;
        }
      }
    });
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithRealRegCount) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithRealRegCount() {
      origRenderAll();
      syncRealRegistrationCountsInDom();
    };
    window.renderAll.__wrappedWithRealRegCount = true;
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(syncRealRegistrationCountsInDom, 120));
  setTimeout(syncRealRegistrationCountsInDom, 120);
})();

/* ==================== ĐĂNG SỰ KIỆN FANPAGE / ZALO TRƯỜNG & KẾT NỐI GOOGLE CALENDAR ==================== */
(function () {
  const SOCIAL_CAL_STORAGE_KEY = "hpu_social_calendar_logs_v1";
  const SOCIAL_CAL_SECTION_ID = "hpu-organizer-social-calendar-section";

  function escapeScHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSocialCalLogs() {
    try {
      const raw = localStorage.getItem(SOCIAL_CAL_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveSocialCalLogs(list) {
    try {
      localStorage.setItem(SOCIAL_CAL_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function getOrganizerEventsList() {
    const stateObj = typeof appState !== "undefined" ? appState : window.appState;
    return Array.isArray(stateObj?.events) ? stateObj.events : [];
  }

  function parseEventDateRangeForGoogleCal(ev) {
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth() + 1;
    let day = now.getDate();

    const isoRaw = String(ev?.isoDate || ev?.date || "").trim();
    const shortRaw = String(ev?.dateShort || "").trim();

    if (/^\d{4}-\d{2}-\d{2}/.test(isoRaw)) {
      const parts = isoRaw.slice(0, 10).split("-").map(Number);
      if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
        [year, month, day] = parts;
      }
    } else if (/^\d{1,2}\/\d{1,2}(?:\/\d{2,4})?$/.test(shortRaw || isoRaw)) {
      const src = shortRaw || isoRaw;
      const p = src.split("/").map(Number);
      day = p[0] || day;
      month = p[1] || month;
      if (p[2]) year = p[2] < 100 ? 2000 + p[2] : p[2];
    }

    const pad = (n) => String(n).padStart(2, "0");
    // Mặc định khung giờ 08:00 - 11:00 (giờ Việt Nam +07:00)
    const startStr = `${year}${pad(month)}${pad(day)}T080000`;
    const endStr = `${year}${pad(month)}${pad(day)}T110000`;
    return { startStr, endStr, displayDate: `${pad(day)}/${pad(month)}/${year}` };
  }

  function buildGoogleCalendarUrl(ev, customNote) {
    const { startStr, endStr, displayDate } = parseEventDateRangeForGoogleCal(ev);
    const title = ev?.title || "Sự kiện HPUni";
    const location = ev?.location || "Trường Đại học Hải Phòng";
    const details = [
      `Sự kiện: ${title}`,
      `Đơn vị tổ chức: HPUni - Trường Đại học Hải Phòng`,
      `Thời gian dự kiến: ${displayDate} (08:00 - 11:00)`,
      ev?.points ? `Quy đổi điểm: ${ev.points}` : "",
      customNote ? `Ghi chú: ${customNote}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `[HPUni] ${title}`,
      dates: `${startStr}/${endStr}`,
      details,
      location,
      ctz: "Asia/Ho_Chi_Minh"
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function buildSocialPostDraft(ev, channel) {
    const title = ev?.title || "Sự kiện sinh viên HPUni";
    const { displayDate } = parseEventDateRangeForGoogleCal(ev);
    const location = ev?.location || "Trường Đại học Hải Phòng";
    const pointsLine = ev?.points ? `\n🎯 Quy đổi: ${ev.points}` : "";

    if (channel === "Zalo Nhóm trường") {
      return [
        `📢 [THÔNG BÁO SỰ KIỆN HPUni]`,
        `• Sự kiện: ${title}`,
        `• Thời gian: ${displayDate}`,
        `• Địa điểm: ${location}${pointsLine}`,
        `Sinh viên đăng ký tham gia và nhận vé QR check-in trên hệ thống HPUni nhé!`
      ].join("\n");
    }

    return [
      `🔥 [HPUni] ĐĂNG KÝ THAM GIA: ${title.toUpperCase()}`,
      ``,
      `📅 Thời gian: ${displayDate}`,
      `📍 Địa điểm: ${location}${pointsLine}`,
      ``,
      `✨ Quét vé QR điểm danh nhanh chóng, tích lũy điểm rèn luyện/CTXH và nhận giấy chứng nhận điện tử HPU-GCN trực tiếp trên cổng sự kiện HPUni.`,
      ``,
      `#HPUni #DaiHocHaiPhong #SinhVienHPUni #SuKienSinhVien`
    ].join("\n");
  }

  function populateScEventSelect(selectEl) {
    if (!selectEl) return;
    const events = getOrganizerEventsList();
    const prev = selectEl.value;
    if (!events.length) {
      selectEl.innerHTML = `<option value="0">Sự kiện chung HPUni</option>`;
      return;
    }
    selectEl.innerHTML = events
      .map(
        (ev) =>
          `<option value="${escapeScHtml(ev.id)}">${escapeScHtml(ev.title)} (${escapeScHtml(
            ev.dateShort || ev.isoDate || "HPUni"
          )})</option>`
      )
      .join("");
    if (prev && [...selectEl.options].some((o) => o.value === prev)) {
      selectEl.value = prev;
    }
  }

  function refreshDraftFromSelectedEvent(section) {
    const evId = Number(section.querySelector("#hpu-sc-event")?.value || 0);
    const channel = section.querySelector("#hpu-sc-channel")?.value || "Fanpage Trường";
    const ev = getOrganizerEventsList().find((item) => Number(item.id) === evId) || null;
    const textarea = section.querySelector("#hpu-sc-post-content");
    if (textarea) {
      textarea.value = buildSocialPostDraft(ev, channel);
    }
  }

  function ensureOrganizerSocialCalendarSection() {
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return;

    let section = document.getElementById(SOCIAL_CAL_SECTION_ID);
    if (!section) {
      section = document.createElement("section");
      section.id = SOCIAL_CAL_SECTION_ID;
      section.className = "card hpu-ui-card";
      section.style.cssText = "margin-top:18px;";

      section.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Truyền thông &amp; Lịch</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Đăng Fanpage / Zalo trường &amp; Google Calendar</h3>
            <div style="font-size:12.5px; color:#64748b;">Soạn bài truyền thông sự kiện, mở nhanh Fanpage/Zalo và đồng bộ lịch trực tiếp lên Google Calendar.</div>
          </div>
          <div id="hpu-sc-summary-pills" style="display:flex; flex-wrap:wrap; gap:6px;"></div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:14px; margin-bottom:16px;">
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px;">
            <div style="font-size:13.5px; font-weight:700; color:#0f172a; margin-bottom:10px;">1. Soạn &amp; Đăng bài Fanpage / Nhóm Zalo</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px;">
              <div>
                <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Chọn sự kiện</label>
                <select id="hpu-sc-event" style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff;"></select>
              </div>
              <div>
                <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Kênh đăng</label>
                <select id="hpu-sc-channel" style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff;">
                  <option value="Fanpage Trường">Fanpage Trường (Facebook)</option>
                  <option value="Zalo Nhóm trường">Nhóm Zalo Trường</option>
                </select>
              </div>
            </div>
            <div style="margin-bottom:10px;">
              <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Nội dung bài đăng</label>
              <textarea id="hpu-sc-post-content" rows="6" style="width:100%; padding:9px 11px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; line-height:1.45; background:#fff;"></textarea>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" id="hpu-sc-copy-btn" class="btn-outline btn-sm">Sao chép bài</button>
              <button type="button" id="hpu-sc-open-channel-btn" class="btn-outline btn-sm">Mở kênh đăng</button>
              <button type="button" id="hpu-sc-publish-btn" class="btn-navy btn-sm">Xác nhận đã đăng</button>
            </div>
            <div id="hpu-sc-feedback" style="font-size:12px; color:#1e3a8a; margin-top:8px; min-height:16px;"></div>
          </div>

          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between;">
            <div>
              <div style="font-size:13.5px; font-weight:700; color:#0f172a; margin-bottom:10px;">2. Kết nối &amp; Đồng bộ Google Calendar</div>
              <div style="font-size:12.5px; color:#475569; margin-bottom:10px;">
                Tạo sự kiện lịch trên Google Calendar theo sự kiện đang chọn, kèm thời gian, địa điểm HPUni và ghi chú chuẩn bị.
              </div>
              <div style="margin-bottom:10px;">
                <label style="display:block; font-size:12px; font-weight:600; color:#334155; margin-bottom:4px;">Ghi chú thêm cho lịch họp / sự kiện</label>
                <input type="text" id="hpu-sc-cal-note" placeholder="VD: Bàn giao sân khấu & mã QR lúc 07:30..." style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; background:#fff;" />
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
              <button type="button" id="hpu-sc-sync-gcal-btn" class="btn-navy btn-sm">Thêm vào Google Calendar</button>
            </div>
          </div>
        </div>

        <div style="font-size:13px; font-weight:700; color:#0f172a; margin-bottom:8px;">Lịch sử đăng kênh &amp; đồng bộ lịch</div>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Kênh / Lịch</th>
                <th>Sự kiện</th>
                <th>Thời gian ghi nhận</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody id="hpu-sc-logs-tbody"></tbody>
          </table>
        </div>
      `;

      orgDash.appendChild(section);

      const evSel = section.querySelector("#hpu-sc-event");
      const chSel = section.querySelector("#hpu-sc-channel");
      const fbEl = section.querySelector("#hpu-sc-feedback");

      evSel.addEventListener("change", () => refreshDraftFromSelectedEvent(section));
      chSel.addEventListener("change", () => refreshDraftFromSelectedEvent(section));

      section.querySelector("#hpu-sc-copy-btn").addEventListener("click", async () => {
        const text = section.querySelector("#hpu-sc-post-content")?.value || "";
        if (!text.trim()) return;
        try {
          await navigator.clipboard.writeText(text);
          if (fbEl) fbEl.textContent = "Đã sao chép nội dung bài đăng vào bộ nhớ tạm.";
        } catch (_) {
          if (fbEl) fbEl.textContent = "Hãy bôi đen nội dung trong ô văn bản và nhấn Ctrl + C.";
        }
      });

      section.querySelector("#hpu-sc-open-channel-btn").addEventListener("click", () => {
        const channel = chSel.value;
        const targetUrl =
          channel === "Zalo Nhóm trường" ? "https://chat.zalo.me/" : "https://www.facebook.com/";
        window.open(targetUrl, "_blank", "noopener,noreferrer");
        if (fbEl) fbEl.textContent = `Đã mở ${channel} ở tab mới.`;
      });

      section.querySelector("#hpu-sc-publish-btn").addEventListener("click", () => {
        const evId = Number(evSel.value || 0);
        const ev = getOrganizerEventsList().find((item) => Number(item.id) === evId) || null;
        const channel = chSel.value;
        const content = (section.querySelector("#hpu-sc-post-content")?.value || "").trim();
        if (!content) return;

        const logs = getSocialCalLogs();
        logs.unshift({
          id: `SC-${Date.now().toString().slice(-6)}`,
          kind: "post",
          channel,
          eventTitle: ev?.title || evSel.options[evSel.selectedIndex]?.text || "Sự kiện HPUni",
          content,
          calendarUrl: "",
          createdAt: new Date().toLocaleString("vi-VN"),
          status: "Đã đăng"
        });
        saveSocialCalLogs(logs);
        if (fbEl) fbEl.textContent = `Đã ghi nhận bài đăng lên ${channel}.`;
        renderSocialCalLogs();
      });

      section.querySelector("#hpu-sc-sync-gcal-btn").addEventListener("click", () => {
        const evId = Number(evSel.value || 0);
        const ev = getOrganizerEventsList().find((item) => Number(item.id) === evId) || null;
        const note = (section.querySelector("#hpu-sc-cal-note")?.value || "").trim();
        const gcalUrl = buildGoogleCalendarUrl(ev, note);

        window.open(gcalUrl, "_blank", "noopener,noreferrer");

        const logs = getSocialCalLogs();
        logs.unshift({
          id: `SC-${Date.now().toString().slice(-6)}`,
          kind: "calendar",
          channel: "Google Calendar",
          eventTitle: ev?.title || evSel.options[evSel.selectedIndex]?.text || "Sự kiện HPUni",
          content: note || "Đồng bộ lịch sự kiện HPUni",
          calendarUrl: gcalUrl,
          createdAt: new Date().toLocaleString("vi-VN"),
          status: "Đã mở lịch"
        });
        saveSocialCalLogs(logs);
        if (fbEl) fbEl.textContent = "Đã mở trang tạo sự kiện trên Google Calendar và lưu lịch sử đồng bộ.";
        renderSocialCalLogs();
      });

      section.querySelector("#hpu-sc-logs-tbody").addEventListener("click", (e) => {
        const delBtn = e.target?.closest?.("[data-sc-del-id]");
        if (!delBtn) return;
        const id = delBtn.getAttribute("data-sc-del-id");
        saveSocialCalLogs(getSocialCalLogs().filter((item) => item.id !== id));
        renderSocialCalLogs();
      });
    }

    populateScEventSelect(section.querySelector("#hpu-sc-event"));
    const ta = section.querySelector("#hpu-sc-post-content");
    if (ta && !ta.value.trim()) {
      refreshDraftFromSelectedEvent(section);
    }
    renderSocialCalLogs();
  }

  function renderSocialCalLogs() {
    const section = document.getElementById(SOCIAL_CAL_SECTION_ID);
    if (!section) return;

    const logs = getSocialCalLogs();
    const postCount = logs.filter((l) => l.kind === "post").length;
    const calCount = logs.filter((l) => l.kind === "calendar").length;

    const pills = section.querySelector("#hpu-sc-summary-pills");
    if (pills) {
      pills.innerHTML = `
        <span class="status-badge" style="background:#eff6ff;color:#1e3a8a;">Bài đăng: ${postCount}</span>
        <span class="status-badge status-approved">Google Calendar: ${calCount}</span>
      `;
    }

    const tbody = section.querySelector("#hpu-sc-logs-tbody");
    if (!tbody) return;

    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-note">Chưa có lịch sử đăng bài hoặc đồng bộ Google Calendar nào.</td></tr>`;
      return;
    }

    tbody.innerHTML = logs
      .map(
        (item, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeScHtml(item.channel)}</strong></td>
          <td>
            <div style="font-weight:600;color:#0f172a;">${escapeScHtml(item.eventTitle)}</div>
            <div style="font-size:12px;color:#64748b;max-width:360px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeScHtml(
              item.content
            )}</div>
          </td>
          <td>${escapeScHtml(item.createdAt)}</td>
          <td><span class="status-badge status-approved">${escapeScHtml(item.status)}</span></td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${
                item.calendarUrl
                  ? `<a href="${escapeScHtml(
                      item.calendarUrl
                    )}" target="_blank" rel="noopener noreferrer" class="btn-outline btn-sm">Mở lịch</a>`
                  : ""
              }
              <button type="button" class="btn-outline btn-sm" data-sc-del-id="${escapeScHtml(
                item.id
              )}" style="color:#dc2626;border-color:#fca5a5;">Xóa</button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithSocialCal) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithSocialCal() {
      origRenderAll();
      ensureOrganizerSocialCalendarSection();
    };
    window.renderAll.__wrappedWithSocialCal = true;
  }

  document.addEventListener("DOMContentLoaded", ensureOrganizerSocialCalendarSection);
  ensureOrganizerSocialCalendarSection();
})();

/* ==================== GỢI Ý SỰ KIỆN CÁ NHÂN HÓA THEO KHOA, NGÀNH, SỞ THÍCH & LỊCH SỬ THAM GIA ==================== */
(function () {
  const REC_PREF_STORAGE_KEY = "hpu_student_rec_profile_v1";
  const REC_SECTION_ID = "hpu-student-recommended-events-section";

  const INTEREST_OPTIONS = [
    "Lập trình & AI",
    "IoT & Phần cứng",
    "UI/UX & Thiết kế",
    "Kinh doanh & Khởi nghiệp",
    "Tình nguyện & CTXH",
    "Kỹ năng mềm & Hướng nghiệp",
    "Văn hóa & Thể thao"
  ];

  let showAllRecommended = true;
  let lastEventsFingerprint = "";

  function escapeRecHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getRecState() {
    return typeof appState !== "undefined" ? appState : window.appState || {};
  }

  function getEventsFingerprint(events) {
    if (!Array.isArray(events)) return "";
    return events
      .map((e) => `${e?.id ?? ""}|${e?.title ?? ""}|${e?.dateShort ?? e?.isoDate ?? e?.date ?? ""}`)
      .join("||");
  }

  function getActiveStudentInfo() {
    const st = getRecState();
    const sess = st?.session || {};
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];

    const matchedReg = regs.find((r) => {
      if (!r || typeof r !== "object") return false;
      if (sess.studentId && String(r.studentId || r.msv || "").trim() === String(sess.studentId).trim()) {
        return true;
      }
      if (sess.userName && String(r.studentName || r.fullName || "").trim() === String(sess.userName).trim()) {
        return true;
      }
      return false;
    });

    const studentCode = String(
      sess.studentId || sess.msv || matchedReg?.studentId || matchedReg?.msv || "233148201036"
    ).trim();
    const studentName = String(
      sess.userName || sess.fullName || matchedReg?.studentName || matchedReg?.fullName || "Vũ Xuân Mai"
    ).trim();
    const className = String(sess.className || matchedReg?.className || "CN2301").trim();

    return { studentCode, studentName, className };
  }

  function loadStudentRecProfile() {
    const { studentCode } = getActiveStudentInfo();
    const fallback = {
      studentCode,
      faculty: "Khoa Công nghệ Thông tin",
      major: "Công nghệ Thông tin",
      interests: ["Lập trình & AI", "IoT & Phần cứng", "UI/UX & Thiết kế"]
    };

    try {
      const raw = localStorage.getItem(REC_PREF_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const byCode = parsed && typeof parsed === "object" ? parsed[studentCode] || parsed.default : null;
      if (!byCode || typeof byCode !== "object") return fallback;

      return {
        studentCode,
        faculty: String(byCode.faculty || fallback.faculty).trim() || fallback.faculty,
        major: String(byCode.major || fallback.major).trim() || fallback.major,
        interests: Array.isArray(byCode.interests) ? byCode.interests.slice(0, 8) : fallback.interests
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveStudentRecProfile(profile) {
    const { studentCode } = getActiveStudentInfo();
    try {
      const raw = localStorage.getItem(REC_PREF_STORAGE_KEY);
      const store = raw ? JSON.parse(raw) : {};
      const mapObj = store && typeof store === "object" ? store : {};
      mapObj[studentCode] = {
        faculty: profile.faculty,
        major: profile.major,
        interests: profile.interests
      };
      localStorage.setItem(REC_PREF_STORAGE_KEY, JSON.stringify(mapObj));
    } catch (_) {}
  }

  function getStudentHistoryEventIds() {
    const st = getRecState();
    const { studentCode, studentName } = getActiveStudentInfo();
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];
    const attendedIds = new Set();
    const registeredIds = new Set();

    regs.forEach((r) => {
      if (!r || typeof r !== "object") return;
      const rCode = String(r.studentId || r.msv || "").trim();
      const rName = String(r.studentName || r.fullName || "").trim();
      const matchUser =
        (studentCode && rCode && rCode.toLowerCase() === studentCode.toLowerCase()) ||
        (studentName && rName && rName.toLowerCase() === studentName.toLowerCase());
      if (!matchUser) return;

      const evId = String(r.eventId ?? r.event_id ?? "").trim();
      if (!evId) return;
      registeredIds.add(evId);

      const statusText = String(r.status || r.attendanceStatus || "").toLowerCase();
      if (
        r.checkedIn === true ||
        r.completed === true ||
        Boolean(r.checkInTime) ||
        Boolean(r.checkOutTime) ||
        /hoàn thành|đã điểm danh|đã tham gia|check-in/i.test(statusText)
      ) {
        attendedIds.add(evId);
      }
    });

    return { registeredIds, attendedIds };
  }

  function inferEventTags(ev) {
    const titleAndDesc = [ev?.title, ev?.category, ev?.description, ev?.major, ev?.faculty]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const tags = new Set();
    if (/văn nghệ|đêm nhạc|âm nhạc|ca nhạc|văn hóa|lễ hội|cắm trại|giao lưu/i.test(titleAndDesc)) {
      tags.add("Văn hóa & Thể thao");
    }
    if (/bóng đá|thể thao|cầu lông|bóng chuyền|chạy bộ|giải đấu/i.test(titleAndDesc)) {
      tags.add("Văn hóa & Thể thao");
    }
    if (/lập trình|code|trí tuệ nhân tạo|dữ liệu|chuyển đổi số|công nghệ thông tin|phần mềm|python|c#|web/i.test(titleAndDesc)) {
      tags.add("Lập trình & AI");
    }
    if (/\biot\b|esp32|arduino|cảm biến|phần cứng|vi điều khiển|robot/i.test(titleAndDesc)) {
      tags.add("IoT & Phần cứng");
    }
    if (/thiết kế|\bui\b|\bux\b|đồ họa|poster|truyền thông|đa phương tiện/i.test(titleAndDesc)) {
      tags.add("UI/UX & Thiết kế");
    }
    if (/kinh doanh|khởi nghiệp|thương mại|việc làm|tuyển dụng|cv|phỏng vấn/i.test(titleAndDesc)) {
      tags.add("Kinh doanh & Khởi nghiệp");
    }
    if (/tình nguyện|\bctxh\b|công tác xã hội|môi trường|hiến máu|cộng đồng|thiện nguyện/i.test(titleAndDesc)) {
      tags.add("Tình nguyện & CTXH");
    }
    if (/kỹ năng|hội thảo|chuyên đề|định hướng|giao tiếp|thuyết trình|ngoại ngữ/i.test(titleAndDesc)) {
      tags.add("Kỹ năng mềm & Hướng nghiệp");
    }

    if (!tags.size) tags.add("Kỹ năng mềm & Hướng nghiệp");
    return [...tags];
  }

  function scoreEventForStudent(ev, profile, historyInfo, allEvents) {
    const evId = String(ev?.id ?? "").trim();
    const blob = [
      ev?.title,
      ev?.category,
      ev?.faculty,
      ev?.department,
      ev?.major,
      ev?.description,
      ev?.points
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const evTags = inferEventTags(ev);
    let score = 35;
    const reasons = [];

    const majorLower = (profile.major || "").trim().toLowerCase();
    const facultyLower = (profile.faculty || "").trim().toLowerCase();

    if (
      majorLower &&
      (blob.includes(majorLower) ||
        (majorLower.includes("công nghệ thông tin") &&
          /\bcntt\b|công nghệ thông tin|lập trình|chuyển đổi số|phần mềm|\bcode\b/i.test(blob)))
    ) {
      score += 25;
      reasons.push(`Phù hợp ngành ${profile.major}`);
    } else if (
      facultyLower &&
      (blob.includes(facultyLower) ||
        (facultyLower.includes("công nghệ thông tin") && /\bcntt\b|công nghệ thông tin/i.test(blob)))
    ) {
      score += 18;
      reasons.push(`Thuộc/liên quan ${profile.faculty}`);
    }

    const matchedInterests = (profile.interests || []).filter((interest) => evTags.includes(interest));
    if (matchedInterests.length > 0) {
      score += Math.min(28, matchedInterests.length * 16);
      reasons.push(`Khớp sở thích: ${matchedInterests.join(", ")}`);
    }

    const historyTags = new Set();
    allEvents.forEach((other) => {
      const oid = String(other?.id ?? "").trim();
      if (!oid || oid === evId) return;
      if (historyInfo.attendedIds.has(oid) || historyInfo.registeredIds.has(oid)) {
        inferEventTags(other).forEach((t) => historyTags.add(t));
      }
    });

    const overlapHistory = evTags.filter((t) => historyTags.has(t));
    if (overlapHistory.length > 0) {
      score += 14;
      reasons.push(`Tương đồng lịch sử tham gia (${overlapHistory[0]})`);
    }

    if (/đrl|ctxh|điểm/i.test(String(ev?.points || blob))) {
      score += 6;
      reasons.push("Có cộng điểm ĐRL / CTXH");
    }

    const isRegistered = historyInfo.registeredIds.has(evId);
    const isAttended = historyInfo.attendedIds.has(evId);

    // Ưu tiên sự kiện mới chưa đăng ký lên trên
    if (!isRegistered && !isAttended) {
      score += 10;
    }

    const clampedScore = Math.min(99, Math.max(40, score));
    if (!reasons.length) {
      reasons.push("Hoạt động dành cho sinh viên HPUni");
    }

    return {
      score: clampedScore,
      reasons,
      evTags,
      isRegistered,
      isAttended
    };
  }

  function triggerRegisterForEvent(ev) {
    const evId = ev?.id;
    if (evId !== undefined && evId !== null) {
      const candidates = [
        `[data-register-event-id="${evId}"]`,
        `[data-event-id="${evId}"] button`,
        `button[onclick*="${evId}"]`
      ];
      for (const sel of candidates) {
        const target = document.querySelector(`#dashboard-student ${sel}`);
        if (target && typeof target.click === "function") {
          target.click();
          setTimeout(renderRecommendedSection, 120);
          return;
        }
      }
    }

    const title = String(ev?.title || "").trim().toLowerCase();
    if (title) {
      const studentRoot = document.getElementById("dashboard-student") || document.body;
      const cards = [...studentRoot.querySelectorAll(".card, .event-card, article, tr, li")];
      for (const card of cards) {
        if ((card.innerText || "").toLowerCase().includes(title)) {
          const regBtn = [...card.querySelectorAll("button")].find((b) =>
            /đăng ký|tham gia ngay/i.test((b.textContent || "").trim())
          );
          if (regBtn) {
            regBtn.click();
            setTimeout(renderRecommendedSection, 120);
            return;
          }
        }
      }
    }

    const fb = document.getElementById("hpu-rec-feedback");
    if (fb) fb.textContent = `Đã chọn sự kiện "${ev?.title || ""}" — hãy tìm trong danh sách sự kiện để đăng ký.`;
  }

  function ensureStudentRecSection() {
    const studentDash = document.getElementById("dashboard-student");
    if (!studentDash) return null;

    let sec = document.getElementById(REC_SECTION_ID);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = REC_SECTION_ID;
      sec.className = "card hpu-ui-card";
      sec.style.cssText = "margin-top:18px;";

      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Gợi ý thông minh</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Gợi ý sự kiện cá nhân hóa cho bạn</h3>
            <div id="hpu-rec-subtitle" style="font-size:12.5px;color:#64748b;">Xếp hạng theo Khoa, Ngành, Sở thích và lịch sử tham gia sự kiện.</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" id="hpu-rec-toggle-limit-btn" class="btn-outline btn-sm">Top 6</button>
            <button type="button" id="hpu-rec-toggle-pref-btn" class="btn-outline btn-sm">Tùy chỉnh sở thích &amp; ngành</button>
          </div>
        </div>

        <form id="hpu-rec-pref-form" style="display:none;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:16px;">
          <div style="font-size:13.5px;font-weight:700;color:#0f172a;margin-bottom:10px;">Cập nhật hồ sơ gợi ý cá nhân</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:12px;">
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">Khoa / Viện</label>
              <input type="text" id="hpu-rec-faculty" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:4px;">Ngành học</label>
              <input type="text" id="hpu-rec-major" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;" />
            </div>
          </div>
          <div style="margin-bottom:12px;">
            <label style="display:block;font-size:12px;font-weight:600;color:#334155;margin-bottom:6px;">Sở thích &amp; lĩnh vực quan tâm</label>
            <div id="hpu-rec-interest-list" style="display:flex;flex-wrap:wrap;gap:8px;">
              ${INTEREST_OPTIONS.map(
                (opt) => `
                  <label style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:999px;background:#fff;font-size:12.5px;cursor:pointer;">
                    <input type="checkbox" name="hpu-rec-interest" value="${escapeRecHtml(opt)}" />
                    <span>${escapeRecHtml(opt)}</span>
                  </label>
                `
              ).join("")}
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="submit" class="btn-navy btn-sm">Lưu &amp; cập nhật gợi ý</button>
          </div>
        </form>

        <div id="hpu-rec-feedback" style="font-size:12px;color:#1e3a8a;margin-bottom:8px;min-height:16px;"></div>
        <div id="hpu-rec-cards-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:14px;"></div>
      `;

      studentDash.appendChild(sec);

      const limitBtn = sec.querySelector("#hpu-rec-toggle-limit-btn");
      limitBtn.addEventListener("click", () => {
        showAllRecommended = !showAllRecommended;
        limitBtn.textContent = showAllRecommended ? "Top 6" : "Xem tất cả";
        renderRecommendedSection();
      });

      const prefForm = sec.querySelector("#hpu-rec-pref-form");
      sec.querySelector("#hpu-rec-toggle-pref-btn").addEventListener("click", () => {
        const isHidden = prefForm.style.display === "none";
        prefForm.style.display = isHidden ? "block" : "none";
        if (isHidden) {
          const cur = loadStudentRecProfile();
          sec.querySelector("#hpu-rec-faculty").value = cur.faculty;
          sec.querySelector("#hpu-rec-major").value = cur.major;
          prefForm.querySelectorAll('input[name="hpu-rec-interest"]').forEach((cb) => {
            cb.checked = cur.interests.includes(cb.value);
          });
        }
      });

      prefForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const faculty = (sec.querySelector("#hpu-rec-faculty")?.value || "").trim();
        const major = (sec.querySelector("#hpu-rec-major")?.value || "").trim();
        const interests = [...prefForm.querySelectorAll('input[name="hpu-rec-interest"]:checked')].map(
          (cb) => cb.value
        );
        saveStudentRecProfile({ faculty, major, interests });
        prefForm.style.display = "none";
        const fb = sec.querySelector("#hpu-rec-feedback");
        if (fb) fb.textContent = "Đã cập nhật hồ sơ gợi ý cá nhân hóa.";
        renderRecommendedSection();
      });

      sec.querySelector("#hpu-rec-cards-grid").addEventListener("click", (e) => {
        const btn = e.target?.closest?.("[data-rec-register-id]");
        if (!btn) return;
        const id = btn.getAttribute("data-rec-register-id");
        const events = Array.isArray(getRecState()?.events) ? getRecState().events : [];
        const ev = events.find((item) => String(item?.id) === String(id));
        if (ev) triggerRegisterForEvent(ev);
      });
    }

    return sec;
  }

  function renderRecommendedSection() {
    const sec = ensureStudentRecSection();
    if (!sec) return;

    const st = getRecState();
    const events = Array.isArray(st?.events) ? st.events : [];
    lastEventsFingerprint = getEventsFingerprint(events);

    const { studentName, studentCode } = getActiveStudentInfo();
    const profile = loadStudentRecProfile();
    const historyInfo = getStudentHistoryEventIds();

    const limitBtn = sec.querySelector("#hpu-rec-toggle-limit-btn");
    if (limitBtn) {
      limitBtn.style.display = events.length > 6 ? "" : "none";
      limitBtn.textContent = showAllRecommended ? "Top 6" : "Xem tất cả";
    }

    const subEl = sec.querySelector("#hpu-rec-subtitle");
    if (subEl) {
      subEl.textContent = `${studentName} (${studentCode}) · ${profile.major} (${profile.faculty}) · Đang hiển thị ${
        showAllRecommended ? events.length : Math.min(6, events.length)
      }/${events.length} sự kiện`;
    }

    const grid = sec.querySelector("#hpu-rec-cards-grid");
    if (!grid) return;

    if (!events.length) {
      grid.innerHTML = `<div class="empty-note">Chưa có sự kiện nào để gợi ý.</div>`;
      return;
    }

    const rankedAll = events
      .map((ev, idx) => ({
        ev,
        idx,
        meta: scoreEventForStudent(ev, profile, historyInfo, events)
      }))
      .sort((a, b) => {
        // Sự kiện chưa đăng ký/chưa tham gia ưu tiên lên trước
        const aUnreg = !a.meta.isRegistered && !a.meta.isAttended ? 1 : 0;
        const bUnreg = !b.meta.isRegistered && !b.meta.isAttended ? 1 : 0;
        if (bUnreg !== aUnreg) return bUnreg - aUnreg;
        if (b.meta.score !== a.meta.score) return b.meta.score - a.meta.score;
        return b.idx - a.idx;
      });

    const visibleList = showAllRecommended ? rankedAll : rankedAll.slice(0, 6);

    grid.innerHTML = visibleList
      .map(({ ev, meta }) => {
        const badgeStyle =
          meta.score >= 75
            ? "background:#dcfce7;color:#166534;"
            : meta.score >= 55
            ? "background:#dbeafe;color:#1e40af;"
            : "background:#f1f5f9;color:#334155;";

        const statusBadge = meta.isAttended
          ? `<span class="status-badge status-approved">Đã tham gia</span>`
          : meta.isRegistered
          ? `<span class="status-badge" style="background:#fef3c7;color:#92400e;">Đã đăng ký</span>`
          : `<span class="status-badge" style="${badgeStyle}">Phù hợp ${meta.score}%</span>`;

        return `
          <div style="border:1px solid #e2e8f0;border-radius:14px;padding:14px;background:#ffffff;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                <span style="font-size:11.5px;font-weight:700;color:#1e3a8a;">${escapeRecHtml(
                  meta.evTags[0] || "HPUni"
                )}</span>
                ${statusBadge}
              </div>
              <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:6px;">${escapeRecHtml(
                ev.title || "Sự kiện HPUni"
              )}</div>
              <div style="font-size:12px;color:#475569;margin-bottom:6px;">
                📅 ${escapeRecHtml(ev.dateShort || ev.isoDate || ev.date || "Sắp diễn ra")} · 📍 ${escapeRecHtml(
                  ev.location || "ĐH Hải Phòng"
                )}
              </div>
              <div style="font-size:12px;color:#0f172a;background:#f8fafc;border-radius:8px;padding:8px 10px;">
                <strong>Lý do gợi ý:</strong> ${escapeRecHtml(meta.reasons.join(" · "))}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${
                meta.isRegistered || meta.isAttended
                  ? `<span style="font-size:12px;font-weight:600;color:#166534;">Đã có trong lịch của bạn</span>`
                  : `<button type="button" class="btn-navy btn-sm" data-rec-register-id="${escapeRecHtml(
                      ev.id
                    )}">Đăng ký ngay</button>`
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithRecommendations) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithRecommendations() {
      origRenderAll();
      renderRecommendedSection();
    };
    window.renderAll.__wrappedWithRecommendations = true;
  }

  window.addEventListener("storage", () => renderRecommendedSection());
  setInterval(() => {
    const curFp = getEventsFingerprint(getRecState()?.events);
    if (curFp !== lastEventsFingerprint) {
      renderRecommendedSection();
    }
  }, 800);

  document.addEventListener("DOMContentLoaded", () => setTimeout(renderRecommendedSection, 150));
  setTimeout(renderRecommendedSection, 150);
})();
/* ==================== CHATBOT HỎI ĐÁP HPUni: SỰ KIỆN, ĐRL & HƯỚNG DẪN ĐĂNG KÝ ==================== */
(function () {
  if (window.__hpuChatbotMounted) return;
  window.__hpuChatbotMounted = true;

  const QUICK_PROMPTS = [
    "Sự kiện sắp tới",
    "Quy chế điểm rèn luyện",
    "Hướng dẫn đăng ký sự kiện",
    "Cách điểm danh QR"
  ];

  // 1. Nếu có backend/proxy AI (VD: "/api/hpuni-chat") thì điền vào đây.
  // 2. Hoặc nếu muốn gọi trực tiếp Gemini API từ trình duyệt khi test cá nhân, điền GEMINI_API_KEY (lưu ý: không để lộ key thật trên repo public).
  const AI_CHAT_ENDPOINT = "";
  const GEMINI_API_KEY = "";
  const GEMINI_MODEL = "gemini-2.5-flash";

  function escapeChatHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBotText(raw) {
    return escapeChatHtml(raw)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function normalizeVn(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9+\-*/().=\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getAppStateSafe() {
    if (typeof appState !== "undefined" && appState) return appState;
    if (window.appState) return window.appState;
    try {
      return JSON.parse(localStorage.getItem("hpu_app_state_v1") || "{}") || {};
    } catch (_) {
      return {};
    }
  }

  function getEventsList() {
    const st = getAppStateSafe();
    return Array.isArray(st?.events) ? st.events : [];
  }

  function getStudentSummary() {
    const st = getAppStateSafe();
    const acc =
      (typeof getCurrentStudentCode === "function" ? getCurrentStudentCode() : "") ||
      st?.session?.account ||
      "";
    const regs = Array.isArray(st?.registrations)
      ? st.registrations.filter((r) => String(r?.studentCode || "").trim() === String(acc).trim())
      : [];
    let certs = [];
    try {
      const raw = localStorage.getItem("hpu_event_certificates_v1");
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        certs = parsed.filter((c) => String(c?.studentCode || "").trim() === String(acc).trim());
      }
    } catch (_) {}
    return { acc, regs, certs };
  }

  function formatEventItem(ev) {
    const title = ev?.title || ev?.name || "Sự kiện HPUni";
    const dateStr = ev?.dateShort || ev?.date || ev?.isoDate || "Đang cập nhật";
    const locStr = ev?.location || ev?.venue || ev?.room || "HPUni";
    const cap = Number(ev?.capacity ?? ev?.maxSlots ?? 0);
    const capText = cap > 0 ? ` · Sĩ số: ${cap}` : "";
    return `• **${title}** (${dateStr} – ${locStr}${capText})`;
  }

  function scoreEventMatch(ev, normQ) {
    const title = ev?.title || ev?.name || "";
    const cat = ev?.category || "";
    const loc = ev?.location || ev?.venue || ev?.room || "";
    const date = `${ev?.dateShort || ""} ${ev?.date || ""} ${ev?.isoDate || ""}`;
    const desc = ev?.description || "";
    const fullText = `${title} ${cat} ${loc} ${date} ${desc}`;
    const normFull = normalizeVn(fullText);
    const normTitle = normalizeVn(title);

    const broadWords = new Set([
      "su", "kien", "lich", "khi", "nao", "o", "dau", "sap", "toi", "moi",
      "nhung", "cac", "cho", "minh", "hoi", "ve", "cua", "truong", "dai", "hoc",
      "hai", "phong", "la", "gi", "bao", "nhieu", "co", "khong", "nao", "the",
      "duoc", "thi", "vao", "ngay", "gio", "phong", "dia", "diem",
      "thong", "tin", "chi", "tiet", "dep", "xau", "vui", "hay", "xinh", "gai", "cute",
      "sao", "phai", "lam", "qua", "rat", "nhi", "a", "ha"
    ]);

    const tokens = normQ
      .split(" ")
      .filter((t) => t.length >= 2 && !broadWords.has(t));

    let score = 0;
    tokens.forEach((tok) => {
      if (normTitle.includes(tok)) score += 5;
      else if (normFull.includes(tok)) score += 2;
    });

    return score;
  }

  function tryEvaluateMath(raw) {
    const expr = String(raw || "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/,/g, ".")
      .replace(/=\s*\??$/, "")
      .trim();
    if (!/^[0-9+\-*/().\s]+$/.test(expr) || !/[+\-*/]/.test(expr) || !/\d/.test(expr)) {
      return null;
    }
    try {
      const result = Function(`"use strict"; return (${expr});`)();
      if (typeof result === "number" && Number.isFinite(result)) {
        return `Kết quả của **${expr}** là **${result}**.`;
      }
    } catch (_) {}
    return null;
  }

  function extractSubjectFromQuestion(raw) {
    const cleaned = String(raw || "")
      .replace(/[?!.]+$/g, "")
      .replace(
        /\b(có\s+)?(xinh\s*gái|cute|đáng\s*yêu|dễ\s*thương|đẹp|xấu|vui|hay|giỏi|ngầu|xịn|ngon|tốt|ổn|được)\s*(không|chưa|nhỉ|ạ|hả|ha)?\s*$/i,
        ""
      )
      .trim();
    return cleaned || raw.trim();
  }

  function buildRandomConversationalReply(raw, nq) {
    // 1. Câu hỏi tính chất/cảm nhận "[Chủ thể] ... không?"
    const adjMatch = nq.match(
      /^(.+?)\s+(?:co\s+)?(xinh gai|xinh|cute|dang yeu|de thuong|dep|vui|hay|gioi|ngau|xin|tot|on|ngon)(?:\s+khong|\s+chua|\s+nhi|\s+a|\s+ha)?$/
    );
    if (adjMatch) {
      const subject = extractSubjectFromQuestion(raw);
      const trait = adjMatch[2];
      if (/xinh|cute|dang yeu|de thuong/.test(trait)) {
        return `Nhắc tới **${subject}**, chắc hẳn có nét đáng yêu và tạo thiện cảm riêng rồi! Mỗi người một góc nhìn nhưng sự chân thành, tự nhiên luôn là điểm cộng lớn nhất.`;
      }
      if (/dep|ngau|xin/.test(trait)) {
        return `Về **${subject}**, cảm nhận đẹp hay không còn tùy gu và khoảnh khắc trải nghiệm của từng người, nhưng sự chỉn chu và năng lượng tích cực luôn dễ ghi điểm.`;
      }
      return `Với câu hỏi về **${subject}**, mỗi người sẽ có một trải nghiệm khác nhau. Bạn đang muốn nói thêm về khía cạnh nào của **${subject}** nhỉ?`;
    }

    // 2. Câu hỏi "nên ... không?"
    if (/\bnen\b/.test(nq) && /\bkhong\b/.test(nq)) {
      const topic = raw.replace(/[?!.]+$/g, "").trim();
      return `Với câu hỏi *"${topic}"*, bạn nên cân nhắc 3 yếu tố chính: **mục tiêu hiện tại**, **thời gian/nguồn lực** và **mức độ phù hợp với bản thân**. Nếu việc đó mang lại lợi ích rõ ràng và không gây quá tải thì rất đáng thử!`;
    }

    // 3. Câu hỏi "tại sao / vì sao / sao..."
    if (/^(tai sao|vi sao|sao)\b/.test(nq)) {
      const topic = raw.replace(/^(tại sao|vì sao|sao)\s+/i, "").replace(/[?!.]+$/g, "").trim();
      return `Vấn đề **${topic || "này"}** có thể bắt nguồn từ nhiều nguyên nhân khác nhau tùy vào hoàn cảnh cụ thể. Bạn nói rõ thêm ngữ cảnh bạn đang gặp để mình gợi ý góc nhìn sát hơn nhé!`;
    }

    // 4. Câu hỏi "làm sao / làm thế nào / cách..."
    if (/^(lam sao|lam the nao|cach)\b/.test(nq)) {
      const action = raw.replace(/^(làm sao|làm thế nào|cách)\s+/i, "").replace(/[?!.]+$/g, "").trim();
      return `Để **${action || "thực hiện điều này"}**, bạn nên bắt đầu từ bước nhỏ dễ làm nhất, làm tới đâu kiểm tra tới đó và điều chỉnh theo thực tế. Nếu liên quan tới thao tác trên **HPUni**, hãy nêu tên chức năng để mình hướng dẫn chi tiết.`;
    }

    // 5. Câu hỏi "khi nào / bao giờ / mấy giờ..."
    if (/\b(khi nao|bao gio|may gio|hom nay)\b/.test(nq)) {
      const nowStr = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
      return `Thời điểm hiện tại trên hệ thống là **${nowStr}**. Nếu bạn đang hỏi mốc thời gian của một **sự kiện cụ thể**, hãy gõ tên sự kiện để mình tra cứu chính xác lịch diễn ra nhé!`;
    }

    // 6. Câu hỏi "ai là..." / "là gì..." / kiến thức chung
    if (/\b(ai la|la gi|la ai|nghia la)\b/.test(nq)) {
      const term = raw.replace(/\b(là gì|ai là|là ai|nghĩa là)\b/gi, "").replace(/[?!.]+$/g, "").trim();
      return `Khái niệm/chủ đề **${term || raw}** có thể hiểu theo nhiều góc độ tùy lĩnh vực. Nếu bạn muốn tìm hiểu theo góc độ **học tập, công nghệ hoặc sự kiện sinh viên HPUni**, mình có thể giải thích tiếp theo hướng đó!`;
    }

    // 7. Đối đáp tự nhiên đa dạng cho mọi câu hỏi ngẫu nhiên khác
    const replies = [
      `Một câu hỏi khá mở đấy! Với *"${raw}"*, mỗi ngữ cảnh sẽ có một cách tiếp cận riêng — bạn đang tò mò theo hướng nào nhất để mình cùng trao đổi?`,
      `Nghe thú vị phết! Dù câu hỏi này không nằm trong danh mục cố định của hệ thống, mình vẫn sẵn sàng trò chuyện cùng bạn hoặc hỗ trợ ngay khi bạn cần tra cứu **sự kiện, vé QR, điểm rèn luyện, giấy chứng nhận** trên HPUni.`,
      `Câu hỏi này gợi mở nhiều ý hay! Bạn có thể bổ sung thêm bối cảnh hoặc đặt tiếp câu hỏi khác bất cứ lúc nào nhé.`
    ];

    let hash = 0;
    for (let i = 0; i < nq.length; i++) {
      hash = (hash * 31 + nq.charCodeAt(i)) >>> 0;
    }
    return replies[hash % replies.length];
  }

  function buildLocalSmartReply(userText) {
    const raw = String(userText || "").trim();
    const nq = normalizeVn(raw);

    if (!raw) {
      return "Bạn hãy nhập câu hỏi bất kỳ — từ **sự kiện, điểm rèn luyện, đăng ký/vé QR** cho tới **câu hỏi ngẫu nhiên** nào cũng được nhé!";
    }

    // Tính toán nhanh (hỗ trợ cả "1+1=" hoặc "1+1")
    const mathAns = tryEvaluateMath(raw);
    if (mathAns) return mathAns;

    // Chào hỏi / cảm ơn
    if (/^(hi|hello|chao|xin chao|alo|hey)\b/i.test(nq)) {
      return "Chào bạn! Mình là **Trợ lý HPUni**. Bạn có thể hỏi về sự kiện, điểm rèn luyện/CTXH, đăng ký – vé QR, giấy chứng nhận hoặc trò chuyện bất kỳ câu hỏi ngẫu nhiên nào bạn muốn.";
    }
    if (/(cam on|thank|camon)/i.test(nq)) {
      return "Rất vui được trò chuyện và hỗ trợ bạn! Cần hỏi thêm gì cứ nhắn cho mình nhé.";
    }

    // Câu hỏi đời sống thường gặp: nóng / lạnh
    if (/\bnong\b/.test(nq) && /(lam sao|sao|qua|oi|buc)/.test(nq)) {
      return "Trời nóng thì bạn nhớ **uống đủ nước mát**, bật quạt/điều hòa hoặc tìm chỗ thoáng mát, mặc đồ thoáng nhẹ và tránh đứng nắng lâu nhé!";
    }
    if (/\blanh\b/.test(nq) && /(lam sao|sao|qua|ret|run)/.test(nq)) {
      return "Trời lạnh thì bạn nhớ **giữ ấm cổ, ngực và bàn chân**, mặc thêm áo khoác/áo len và uống nước ấm để giữ nhiệt cho cơ thể nhé!";
    }

    // Câu hỏi về Trường Đại học Hải Phòng
    if (
      /(truong dai hoc hai phong|dai hoc hai phong|hpu)/.test(nq) &&
      /(dep|khuon vien|canh|co so vat chat|hoc phi|ki tuc xa|tot khong|vui khong)/.test(nq)
    ) {
      return "Khuôn viên **Trường Đại học Hải Phòng** có cây xanh, giảng đường, thư viện và không gian sinh hoạt phục vụ sinh viên; đẹp hay không tùy cảm nhận từng người, nhất là vào những ngày nắng đẹp hoặc dịp có nhiều chương trình, sự kiện sôi nổi trong trường.";
    }

    const events = getEventsList();
    const stu = getStudentSummary();

    if (/(ve cua toi|da dang ky|lich su dang ky|chung nhan cua toi|tai khoan cua toi)/.test(nq)) {
      if (!stu.acc) {
        return "Hiện chưa xác định được tài khoản đang đăng nhập. Bạn hãy đăng nhập bằng tài khoản **Sinh viên** để xem danh sách vé và chứng nhận của mình.";
      }
      const checkedCount = stu.regs.filter((r) => r.checkedIn || r.checkOutAt).length;
      return [
        `Thông tin hiện tại của tài khoản **${stu.acc}**:`,
        `• Đã đăng ký: **${stu.regs.length}** sự kiện (đã điểm danh/hoàn thành: **${checkedCount}**).`,
        `• Giấy chứng nhận đã cấp: **${stu.certs.length}** chứng nhận.`
      ].join("\n");
    }

    if (/(giay chung nhan|chung nhan|ma xac thuc|hpu gcn|in pdf|luu pdf)/.test(nq)) {
      return [
        "**Thông tin về Giấy chứng nhận điện tử HPUni:**",
        "• Hệ thống tự động cấp giấy chứng nhận sau khi sinh viên hoàn thành điểm danh sự kiện.",
        "• Mỗi giấy chứng nhận có **mã xác thực tra cứu** riêng (`HPU-GCN-...`), mã QR kiểm tra và nút **In / Lưu PDF**."
      ].join("\n");
    }

    if (/(diem ren luyen|drl|ctxh|cong tac xa hoi|quy che|cong diem|xep loai|gio ctxh)/.test(nq)) {
      return [
        "**Quy chế & lưu ý Điểm rèn luyện (ĐRL) / CTXH tại HPUni:**",
        "• Điểm rèn luyện đánh giá theo thang 100 điểm (Xuất sắc: 90–100, Tốt: 80–89, Khá: 65–79, Trung bình: 50–64).",
        "• Hoàn thành sự kiện/hoạt động hợp lệ được cộng ĐRL và/hoặc giờ CTXH theo phân loại chương trình, điều kiện là đăng ký hợp lệ và **điểm danh/check-in** thành công."
      ].join("\n");
    }

    if (/(qr|diem danh|check in|checkin|quet ma|quet qr)/.test(nq)) {
      return [
        "**Hướng dẫn điểm danh QR:**",
        "1. Mở tab **Vé của tôi & QR** trên giao diện Sinh viên để lấy mã QR riêng của sự kiện.",
        "2. Đưa mã QR cho Ban tổ chức quét hoặc xác nhận mã vé tại địa điểm tổ chức.",
        "3. Hệ thống kiểm tra đúng sự kiện và chống quét trùng, sau đó cập nhật trạng thái tham dự."
      ].join("\n");
    }

    if (/(dang ky|huong dan|huy ve|huy dang ky|danh sach cho|het cho|so cho|con cho)/.test(nq)) {
      return [
        "**Hướng dẫn đăng ký, danh sách chờ & hủy đăng ký:**",
        "1. Tìm sự kiện mong muốn trong danh sách hoặc **Gợi ý cho bạn**, sau đó bấm **Đăng ký** (nếu hết chỗ có thể vào danh sách chờ).",
        "2. Nếu bận không tham gia được, bấm **Hủy** trên thẻ sự kiện hoặc hủy vé tại **Vé của tôi & QR** để nhường chỗ."
      ].join("\n");
    }

    const hasEventIntent =
      /(su kien|lich|hoi thao|workshop|cuoc thi|chuong trinh|khi nao|o dau|sap toi|moi|dia diem|hoi truong|nha da nang|san)/.test(
        nq
      );

    if (events.length) {
      const scored = events
        .map((ev) => ({ ev, score: scoreEventMatch(ev, nq) }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0) {
        const topList = scored.slice(0, 6).map((x) => x.ev);
        return [
          `Mình tìm thấy **${scored.length}** sự kiện liên quan đến *"${raw}"* (hiển thị tối đa ${topList.length}):`,
          ...topList.map(formatEventItem)
        ].join("\n");
      }

      if (hasEventIntent) {
        const sample = events.slice(0, 6);
        return [
          `Hiện có **${events.length}** sự kiện trên hệ thống (hiển thị ${sample.length} sự kiện gần nhất):`,
          ...sample.map(formatEventItem)
        ].join("\n");
      }
    }

    return buildRandomConversationalReply(raw, nq);
  }

  async function buildBotReply(userText) {
    const clean = String(userText || "").trim();
    if (!clean) {
      return "Bạn hãy nhập câu hỏi về **sự kiện**, **điểm rèn luyện** hoặc **hướng dẫn đăng ký** nhé.";
    }

    if (AI_CHAT_ENDPOINT) {
      try {
        const res = await fetch(AI_CHAT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: clean,
            events: getEventsList().slice(0, 20)
          })
        });
        if (res.ok) {
          const data = await res.json();
          const answer = data?.reply || data?.answer || data?.message;
          if (answer && String(answer).trim()) {
            return String(answer).trim();
          }
        }
      } catch (_) {}
    }

    if (GEMINI_API_KEY) {
      try {
        const eventContext = getEventsList()
          .slice(0, 12)
          .map((e) => `${e?.title || ""} (${e?.dateShort || e?.date || ""} - ${e?.location || ""})`)
          .join("; ");
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            GEMINI_MODEL
          )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: {
                parts: [
                  {
                    text: `Bạn là Trợ lý HPUni của hệ thống sự kiện sinh viên Trường Đại học Hải Phòng. Trả lời tiếng Việt tự nhiên, thân thiện, ngắn gọn, rõ ràng cho mọi câu hỏi (cả câu hỏi về sự kiện/ĐRL/đăng ký/QR lẫn câu hỏi ngẫu nhiên, đời sống, kiến thức). Dữ liệu sự kiện hiện tại: ${eventContext}`
                  }
                ]
              },
              contents: [{ role: "user", parts: [{ text: clean }] }]
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text && String(text).trim()) {
            return String(text).trim();
          }
        }
      } catch (_) {}
    }

    return buildLocalSmartReply(clean);
  }

  function ensureChatbotCss() {
    if (document.getElementById("hpu-chatbot-style")) return;
    const style = document.createElement("style");
    style.id = "hpu-chatbot-style";
    style.textContent = `
      #hpu-chat-fab {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 9999;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 11px 16px;
        border-radius: 999px;
        border: 1px solid #1e3a8a;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        color: #ffffff;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 10px 24px -8px rgba(15, 23, 42, 0.45);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      #hpu-chat-fab:hover {
        transform: translateY(-2px);
        box-shadow: 0 14px 28px -8px rgba(30, 58, 138, 0.55);
      }
      #hpu-chat-panel {
        position: fixed;
        right: 20px;
        bottom: 76px;
        width: 360px;
        max-width: calc(100vw - 24px);
        height: 480px;
        max-height: calc(100vh - 104px);
        z-index: 9999;
        display: none;
        flex-direction: column;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 18px;
        box-shadow: 0 20px 44px -14px rgba(15, 23, 42, 0.28);
        overflow: hidden;
      }
      #hpu-chat-panel.is-open {
        display: flex;
      }
      .hpu-chat-head {
        padding: 12px 14px;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .hpu-chat-title {
        font-size: 14px;
        font-weight: 700;
        line-height: 1.25;
      }
      .hpu-chat-sub {
        font-size: 11.5px;
        color: #dbeafe;
        margin-top: 2px;
      }
      #hpu-chat-close {
        border: none;
        background: rgba(255, 255, 255, 0.16);
        color: #ffffff;
        width: 28px;
        height: 28px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 15px;
        line-height: 1;
      }
      #hpu-chat-close:hover {
        background: rgba(255, 255, 255, 0.28);
      }
      .hpu-chat-quick {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 12px;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
      }
      .hpu-chat-chip {
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #1e3a8a;
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .hpu-chat-chip:hover {
        background: #eff6ff;
        border-color: #93c5fd;
      }
      #hpu-chat-messages {
        flex: 1;
        overflow-y: auto;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: #f8fafc;
      }
      .hpu-chat-msg {
        max-width: 86%;
        padding: 9px 12px;
        border-radius: 13px;
        font-size: 13px;
        line-height: 1.45;
        word-break: break-word;
      }
      .hpu-chat-msg.bot {
        align-self: flex-start;
        background: #ffffff;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        border-bottom-left-radius: 4px;
      }
      .hpu-chat-msg.user {
        align-self: flex-end;
        background: #1e3a8a;
        color: #ffffff;
        border-bottom-right-radius: 4px;
      }
      #hpu-chat-form {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        background: #ffffff;
        border-top: 1px solid #e2e8f0;
      }
      #hpu-chat-input {
        flex: 1;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        padding: 8px 11px;
        font-size: 13px;
        color: #0f172a;
        outline: none;
      }
      #hpu-chat-input:focus {
        border-color: #1e3a8a;
      }
      #hpu-chat-send {
        border: none;
        border-radius: 10px;
        padding: 8px 13px;
        background: #1e3a8a;
        color: #ffffff;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      #hpu-chat-send:hover {
        background: #172554;
      }
    `;
    document.head.appendChild(style);
  }

  function appendMessage(container, role, text) {
    if (!container) return;
    const div = document.createElement("div");
    div.className = `hpu-chat-msg ${role === "user" ? "user" : "bot"}`;
    div.innerHTML = role === "user" ? escapeChatHtml(text) : formatBotText(text);
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  }

  function mountChatbot() {
    if (document.getElementById("hpu-chat-panel")) return;
    ensureChatbotCss();

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "hpu-chat-fab";
    fab.setAttribute("aria-label", "Mở trợ lý hỏi đáp HPUni");
    fab.innerHTML = `<span>Hỏi đáp HPUni</span>`;

    const panel = document.createElement("section");
    panel.id = "hpu-chat-panel";
    panel.setAttribute("aria-label", "Chatbot hỗ trợ sinh viên & sự kiện HPUni");
    panel.innerHTML = `
      <div class="hpu-chat-head">
        <div>
          <div class="hpu-chat-title">Trợ lý HPUni</div>
          <div class="hpu-chat-sub">Sự kiện · Điểm rèn luyện · Đăng ký</div>
        </div>
        <button type="button" id="hpu-chat-close" aria-label="Đóng khung chat">&times;</button>
      </div>
      <div class="hpu-chat-quick">
        ${QUICK_PROMPTS.map(
          (p) => `<button type="button" class="hpu-chat-chip" data-q="${escapeChatHtml(p)}">${escapeChatHtml(p)}</button>`
        ).join("")}
      </div>
      <div id="hpu-chat-messages"></div>
      <form id="hpu-chat-form">
        <input id="hpu-chat-input" type="text" placeholder="Nhập câu hỏi của bạn..." autocomplete="off" />
        <button type="submit" id="hpu-chat-send">Gửi</button>
      </form>
    `;

    document.body.appendChild(panel);
    document.body.appendChild(fab);

    const msgBox = panel.querySelector("#hpu-chat-messages");
    const form = panel.querySelector("#hpu-chat-form");
    const input = panel.querySelector("#hpu-chat-input");
    const closeBtn = panel.querySelector("#hpu-chat-close");

    appendMessage(
      msgBox,
      "bot",
      "Xin chào! Mình có thể hỗ trợ bạn tra cứu **sự kiện**, giải đáp **quy chế điểm rèn luyện** và **hướng dẫn đăng ký / điểm danh QR** — hoặc trả lời bất kỳ câu hỏi ngẫu nhiên nào bạn muốn."
    );

    const sendQuestion = async (text) => {
      const clean = String(text || "").trim();
      if (!clean) return;
      appendMessage(msgBox, "user", clean);
      const reply = await buildBotReply(clean);
      setTimeout(() => appendMessage(msgBox, "bot", reply), 120);
    };

    fab.addEventListener("click", () => {
      panel.classList.toggle("is-open");
      if (panel.classList.contains("is-open")) {
        input.focus();
      }
    });

    closeBtn.addEventListener("click", () => {
      panel.classList.remove("is-open");
    });

    panel.querySelectorAll(".hpu-chat-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        panel.classList.add("is-open");
        sendQuestion(chip.getAttribute("data-q") || "");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = "";
      sendQuestion(val);
    });
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(mountChatbot, 180));
  setTimeout(mountChatbot, 180);
})();

/* ==================== PHÂN TÍCH PHẢN HỒI: TỔNG HỢP ĐÁNH GIÁ & ĐIỂM CẦN CẢI THIỆN ==================== */
(function () {
  const FB_SECTION_ID = "hpu-organizer-feedback-section";
  const FB_STORAGE_KEY = "hpu_event_feedback_v1";

  const ISSUE_RULES = [
    {
      key: "schedule",
      label: "Thời gian & tiến độ",
      regex: /trễ|muộn|giờ|thời gian|lịch|dài|nhanh|chờ|kịp|sớm/i,
      tip: "Rà soát lại kịch bản MC/chương trình, chốt thời lượng từng phần và gửi thông báo nhắc giờ sớm hơn."
    },
    {
      key: "venue_av",
      label: "Âm thanh, ánh sáng & phòng ốc",
      regex: /mic|âm thanh|loa|ồn|nóng|lạnh|điều hòa|máy chiếu|màn hình|chật|ghế|phòng|ánh sáng/i,
      tip: "Kiểm tra tổng duyệt âm thanh, máy chiếu, điều hòa và bố trí đủ chỗ ngồi/lối đi trước giờ khai mạc 45–60 phút."
    },
    {
      key: "content",
      label: "Nội dung & tính thực tiễn",
      regex: /nội dung|nhàm|chán|khó hiểu|lý thuyết|thực tế|slide|diễn giả|chủ đề|quà|tài liệu/i,
      tip: "Tăng phần hỏi - đáp/thực hành, cô đọng slide và khảo sát trước nhu cầu sinh viên để chọn chủ đề sát hơn."
    },
    {
      key: "operations",
      label: "Check-in, hậu cần & hỗ trợ",
      regex: /qr|điểm danh|check-?in|xếp hàng|đón tiếp|nước|bảng tên|thông báo|hỗ trợ|tổ chức|đrl|chứng nhận/i,
      tip: "Bổ sung nhân sự/CTV ở bàn check-in, chuẩn bị phương án điểm danh dự phòng và cập nhật trạng thái/ĐRL rõ ràng."
    }
  ];

  function escapeFbHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getFbState() {
    return typeof appState !== "undefined" ? appState : window.appState || {};
  }

  function loadStoredFeedbacks() {
    try {
      const raw = localStorage.getItem(FB_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveStoredFeedbacks(list) {
    try {
      localStorage.setItem(FB_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {
      // Bỏ qua nếu bộ nhớ đầy hoặc bị chặn
    }
  }

  function normalizeRating(val) {
    const num = Number(val);
    if (Number.isFinite(num) && num >= 1 && num <= 5) return Math.round(num * 10) / 10;
    return 4;
  }

  function collectAllFeedbacks(events) {
    const st = getFbState();
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];
    const stateList = Array.isArray(st?.feedbacks)
      ? st.feedbacks
      : Array.isArray(st?.reviews)
      ? st.reviews
      : Array.isArray(st?.evaluations)
      ? st.evaluations
      : [];

    const customList = loadStoredFeedbacks();
    const regNotes = regs
      .map((r, i) => {
        const comment = String(r?.feedback || r?.review || r?.note || r?.comment || "").trim();
        const ratingRaw = r?.rating ?? r?.stars ?? r?.score;
        if (!comment && ratingRaw === undefined) return null;
        return {
          id: `reg-fb-${i}`,
          eventId: String(r?.eventId ?? r?.event_id ?? ""),
          eventTitle: String(r?.eventTitle ?? r?.eventName ?? ""),
          studentName: String(r?.studentName || r?.fullName || r?.name || r?.mssv || "Sinh viên"),
          rating: normalizeRating(ratingRaw ?? 4),
          comment: comment || "Đánh giá từ lượt tham gia sự kiện",
          createdAt: r?.feedbackAt || r?.checkInTime || "Từ dữ liệu đăng ký"
        };
      })
      .filter(Boolean);

    const combined = [...customList, ...stateList, ...regNotes].map((item, idx) => {
      const evId = String(item?.eventId ?? item?.event_id ?? "").trim();
      const evTitleRaw = String(item?.eventTitle ?? item?.eventName ?? "").trim();
      const matchedEv = events.find(
        (e) =>
          (evId && String(e?.id ?? "") === evId) ||
          (evTitleRaw && String(e?.title ?? "").trim().toLowerCase() === evTitleRaw.toLowerCase())
      );

      return {
        id: String(item?.id || `fb-${idx}`),
        eventId: matchedEv ? String(matchedEv.id) : evId,
        eventTitle: matchedEv?.title || evTitleRaw || (events[0]?.title || "Sự kiện HPUni"),
        studentName: String(item?.studentName || item?.author || item?.mssv || "Sinh viên HPUni").trim(),
        rating: normalizeRating(item?.rating ?? item?.stars ?? 4),
        comment: String(item?.comment || item?.content || item?.message || "").trim(),
        createdAt: String(item?.createdAt || item?.date || "Vừa cập nhật").trim()
      };
    });

    return combined.filter((x) => x.comment.length > 0 || x.rating > 0);
  }

  function detectIssuesFromComment(comment) {
    const text = String(comment || "").trim();
    if (!text) return [];
    const hits = [];
    ISSUE_RULES.forEach((rule) => {
      if (rule.regex.test(text)) hits.push(rule);
    });
    return hits;
  }

  function buildFeedbackAnalysis(events, feedbacks, selectedEventFilter) {
    const filtered =
      selectedEventFilter && selectedEventFilter !== "ALL"
        ? feedbacks.filter(
            (f) =>
              String(f.eventId) === String(selectedEventFilter) ||
              String(f.eventTitle) === String(selectedEventFilter)
          )
        : feedbacks;

    const totalCount = filtered.length;
    const avgRating =
      totalCount > 0
        ? (filtered.reduce((sum, f) => sum + f.rating, 0) / totalCount).toFixed(1)
        : "0.0";

    const issueCounts = new Map();
    ISSUE_RULES.forEach((r) => issueCounts.set(r.key, { ...r, count: 0, samples: [] }));

    filtered.forEach((fb) => {
      const matchedRules = detectIssuesFromComment(fb.comment);
      if (!matchedRules.length && fb.rating <= 3 && fb.comment) {
        const op = issueCounts.get("operations");
        if (op) {
          op.count += 1;
          if (op.samples.length < 2) op.samples.push(fb.comment);
        }
        return;
      }
      matchedRules.forEach((rule) => {
        const entry = issueCounts.get(rule.key);
        if (entry) {
          entry.count += 1;
          if (entry.samples.length < 2) entry.samples.push(fb.comment);
        }
      });
    });

    const rankedIssues = [...issueCounts.values()].sort((a, b) => b.count - a.count);

    // Tổng hợp theo từng sự kiện để biết sự kiện nào có điểm thấp / cần cải thiện nhiều nhất
    const byEventMap = new Map();
    events.forEach((ev) => {
      const key = String(ev?.id ?? ev?.title ?? "");
      byEventMap.set(key, {
        eventId: String(ev?.id ?? ""),
        eventTitle: ev?.title || "Sự kiện HPUni",
        items: []
      });
    });

    filtered.forEach((fb) => {
      const matchedKey =
        [...byEventMap.keys()].find(
          (k) =>
            (fb.eventId && k === fb.eventId) ||
            k.toLowerCase() === String(fb.eventTitle || "").toLowerCase()
        ) || fb.eventTitle;

      if (!byEventMap.has(matchedKey)) {
        byEventMap.set(matchedKey, {
          eventId: fb.eventId,
          eventTitle: fb.eventTitle,
          items: []
        });
      }
      byEventMap.get(matchedKey).items.push(fb);
    });

    const perEventSummary = [...byEventMap.values()]
      .filter((g) => selectedEventFilter === "ALL" || g.items.length > 0)
      .map((g) => {
        const count = g.items.length;
        const avg =
          count > 0
            ? (g.items.reduce((s, it) => s + it.rating, 0) / count).toFixed(1)
            : "—";

        const localIssueMap = new Map();
        g.items.forEach((it) => {
          detectIssuesFromComment(it.comment).forEach((r) => {
            localIssueMap.set(r.label, (localIssueMap.get(r.label) || 0) + 1);
          });
        });

        const topLocalIssue = [...localIssueMap.entries()].sort((a, b) => b[1] - a[1])[0];
        let improvementNote = "Chưa ghi nhận phản hồi sau sự kiện.";
        if (count > 0) {
          if (topLocalIssue) {
            improvementNote = `Ưu tiên cải thiện: ${topLocalIssue[0]} (${topLocalIssue[1]} ý kiến).`;
          } else if (Number(avg) < 4.0) {
            improvementNote = "Điểm đánh giá dưới 4.0/5 — cần rà soát lại trải nghiệm người tham gia.";
          } else {
            improvementNote = "Phản hồi tích cực; duy trì quy trình và bổ sung góp ý chi tiết hơn.";
          }
        }

        return {
          ...g,
          count,
          avg,
          improvementNote
        };
      });

    return {
      filtered,
      totalCount,
      avgRating,
      rankedIssues,
      perEventSummary
    };
  }

  function ensureFeedbackSection() {
    const orgDash = document.getElementById("dashboard-organizer");
    if (!orgDash) return null;

    let sec = document.getElementById(FB_SECTION_ID);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = FB_SECTION_ID;
      sec.className = "card hpu-ui-card";
      sec.style.cssText = "margin-top:18px;";

      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Phân tích phản hồi</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Tổng hợp đánh giá sau sự kiện &amp; điểm cần cải thiện</h3>
            <div id="hpu-fb-subtitle" style="font-size:12.5px;color:#64748b;">Tổng hợp ý kiến sinh viên, nhóm vấn đề thường gặp và đề xuất cải thiện cho các kỳ tổ chức tiếp theo.</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <select id="hpu-fb-event-filter" style="min-width:210px;">
              <option value="ALL">Tất cả sự kiện</option>
            </select>
            <button type="button" id="hpu-fb-refresh-btn" class="btn-outline btn-sm">Cập nhật</button>
          </div>
        </div>

        <div id="hpu-fb-kpi-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:16px;"></div>

        <form id="hpu-fb-add-form" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Sự kiện đánh giá</label>
            <select id="hpu-fb-input-event" style="width:100%;"></select>
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Sinh viên / MSV</label>
            <input id="hpu-fb-input-student" type="text" placeholder="VD: Nguyễn Minh Anh" style="width:100%;" />
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Điểm đánh giá (1–5)</label>
            <select id="hpu-fb-input-rating" style="width:100%;">
              <option value="5">5 sao - Rất hài lòng</option>
              <option value="4" selected>4 sao - Hài lòng</option>
              <option value="3">3 sao - Bình thường</option>
              <option value="2">2 sao - Chưa tốt</option>
              <option value="1">1 sao - Cần cải thiện nhiều</option>
            </select>
          </div>
          <div style="grid-column:span 2;">
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Ý kiến / góp ý sau sự kiện</label>
            <input id="hpu-fb-input-comment" type="text" placeholder="VD: Bắt đầu trễ 20 phút, âm thanh phòng hơi nhỏ, nội dung chia sẻ thực tế..." style="width:100%;" />
          </div>
          <div>
            <button type="submit" id="hpu-fb-submit-btn" class="btn-primary" style="width:100%;">Thêm phản hồi</button>
          </div>
        </form>

        <div style="margin-bottom:16px;">
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:8px;">Điểm cần cải thiện theo nhóm góp ý</div>
          <div id="hpu-fb-improvements-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;"></div>
        </div>

        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>Sự kiện</th>
                <th>Số phản hồi</th>
                <th>Điểm TB</th>
                <th>Điểm cần cải thiện &amp; góp ý nổi bật</th>
              </tr>
            </thead>
            <tbody id="hpu-fb-tbody"></tbody>
          </table>
        </div>
      `;

      orgDash.appendChild(sec);

      sec.querySelector("#hpu-fb-event-filter").addEventListener("change", renderOrganizerFeedback);
      sec.querySelector("#hpu-fb-refresh-btn").addEventListener("click", renderOrganizerFeedback);

      sec.querySelector("#hpu-fb-add-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const evSelect = sec.querySelector("#hpu-fb-input-event");
        const studentInput = sec.querySelector("#hpu-fb-input-student");
        const ratingSelect = sec.querySelector("#hpu-fb-input-rating");
        const commentInput = sec.querySelector("#hpu-fb-input-comment");

        const comment = String(commentInput?.value || "").trim();
        if (!comment) {
          commentInput?.focus();
          return;
        }

        const chosenOpt = evSelect?.selectedOptions?.[0];
        const evId = chosenOpt?.value || "";
        const evTitle = chosenOpt?.getAttribute("data-title") || chosenOpt?.textContent || "Sự kiện HPUni";
        const studentName = String(studentInput?.value || "").trim() || "Sinh viên HPUni";
        const rating = normalizeRating(ratingSelect?.value || 4);

        const current = loadStoredFeedbacks();
        current.unshift({
          id: `fb-${Date.now()}`,
          eventId: evId,
          eventTitle: evTitle,
          studentName,
          rating,
          comment,
          createdAt: new Date().toLocaleDateString("vi-VN")
        });
        saveStoredFeedbacks(current);

        if (studentInput) studentInput.value = "";
        if (commentInput) commentInput.value = "";
        renderOrganizerFeedback();
      });
    }

    return sec;
  }

  function syncFeedbackEventSelects(sec, events) {
    const filterSel = sec.querySelector("#hpu-fb-event-filter");
    const inputSel = sec.querySelector("#hpu-fb-input-event");

    const prevFilter = filterSel?.value || "ALL";
    const prevInput = inputSel?.value || "";

    if (filterSel) {
      filterSel.innerHTML =
        `<option value="ALL">Tất cả sự kiện</option>` +
        events
          .map((ev, idx) => {
            const val = String(ev?.id ?? ev?.title ?? idx);
            return `<option value="${escapeFbHtml(val)}">${escapeFbHtml(ev?.title || `Sự kiện ${idx + 1}`)}</option>`;
          })
          .join("");
      if ([...filterSel.options].some((o) => o.value === prevFilter)) {
        filterSel.value = prevFilter;
      }
    }

    if (inputSel) {
      if (!events.length) {
        inputSel.innerHTML = `<option value="default" data-title="Sự kiện HPUni">Sự kiện HPUni</option>`;
      } else {
        inputSel.innerHTML = events
          .map((ev, idx) => {
            const val = String(ev?.id ?? ev?.title ?? idx);
            const title = ev?.title || `Sự kiện ${idx + 1}`;
            return `<option value="${escapeFbHtml(val)}" data-title="${escapeFbHtml(title)}">${escapeFbHtml(title)}</option>`;
          })
          .join("");
        if (prevInput && [...inputSel.options].some((o) => o.value === prevInput)) {
          inputSel.value = prevInput;
        }
      }
    }
  }

  function renderOrganizerFeedback() {
    const sec = ensureFeedbackSection();
    if (!sec) return;

    const st = getFbState();
    const events = Array.isArray(st?.events) ? st.events : [];
    syncFeedbackEventSelects(sec, events);

    const filterVal = sec.querySelector("#hpu-fb-event-filter")?.value || "ALL";
    const allFeedbacks = collectAllFeedbacks(events);
    const analysis = buildFeedbackAnalysis(events, allFeedbacks, filterVal);

    const topIssue = analysis.rankedIssues.find((x) => x.count > 0) || null;
    const totalIssues = analysis.rankedIssues.reduce((s, x) => s + x.count, 0);

    const subEl = sec.querySelector("#hpu-fb-subtitle");
    if (subEl) {
      subEl.textContent = `Đang phân tích ${analysis.totalCount} phản hồi · Điểm hài lòng trung bình ${analysis.avgRating}/5.0 · ${totalIssues} lượt ghi nhận điểm góp ý`;
    }

    const kpiGrid = sec.querySelector("#hpu-fb-kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;">Điểm hài lòng trung bình</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${analysis.avgRating} / 5.0</div>
          <div style="font-size:12px;color:#64748b;">Tổng số đánh giá ghi nhận: <strong>${analysis.totalCount}</strong></div>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#b45309;text-transform:uppercase;">Vấn đề cần ưu tiên nhất</div>
          <div style="font-size:15px;font-weight:800;color:#0f172a;margin:4px 0;">${escapeFbHtml(
            topIssue ? `${topIssue.label} (${topIssue.count})` : "Chưa có điểm nổi cộm"
          )}</div>
          <div style="font-size:12px;color:#475569;">${escapeFbHtml(
            topIssue ? topIssue.tip : "Thêm phản hồi sau sự kiện để tự động tổng hợp điểm cải thiện."
          )}</div>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#1e3a8a;text-transform:uppercase;">Góp ý mới nhất</div>
          <div style="font-size:14px;font-weight:700;color:#0f172a;margin:4px 0;">${escapeFbHtml(
            analysis.filtered[0]?.eventTitle || "Chưa có phản hồi"
          )}</div>
          <div style="font-size:12px;color:#475569;">${escapeFbHtml(
            analysis.filtered[0]?.comment || "Nhập ý kiến đánh giá ở biểu mẫu bên dưới để kiểm thử."
          )}</div>
        </div>
      `;
    }

    const impBox = sec.querySelector("#hpu-fb-improvements-list");
    if (impBox) {
      impBox.innerHTML = analysis.rankedIssues
        .map((iss) => {
          const sampleText = iss.samples.length
            ? `Ví dụ: "${iss.samples[0]}"`
            : "Chưa có góp ý khớp nhóm này.";
          return `
            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                <span style="font-size:13px;font-weight:700;color:#0f172a;">${escapeFbHtml(iss.label)}</span>
                <span class="status-badge" style="background:${
                  iss.count > 0 ? "#fef3c7;color:#92400e;" : "#f1f5f9;color:#475569;"
                }">${iss.count} ý kiến</span>
              </div>
              <div style="font-size:12px;color:#334155;margin-bottom:5px;">${escapeFbHtml(iss.tip)}</div>
              <div style="font-size:11.5px;color:#64748b;">${escapeFbHtml(sampleText)}</div>
            </div>
          `;
        })
        .join("");
    }

    const tbody = sec.querySelector("#hpu-fb-tbody");
    if (!tbody) return;

    if (!analysis.perEventSummary.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="empty-note">Chưa có dữ liệu phản hồi sự kiện.</td></tr>`;
      return;
    }

    tbody.innerHTML = analysis.perEventSummary
      .map((row) => {
        const recentComments = row.items
          .slice(0, 2)
          .map((it) => `• ${escapeFbHtml(it.studentName)} (${it.rating}★): ${escapeFbHtml(it.comment)}`)
          .join("<br>");

        return `
          <tr>
            <td><strong>${escapeFbHtml(row.eventTitle)}</strong></td>
            <td><strong>${row.count}</strong></td>
            <td><strong>${row.avg === "—" ? "—" : `${row.avg} / 5`}</strong></td>
            <td>
              <div style="font-weight:600;color:#0f172a;margin-bottom:3px;">${escapeFbHtml(row.improvementNote)}</div>
              ${
                recentComments
                  ? `<div style="font-size:11.5px;color:#64748b;line-height:1.4;">${recentComments}</div>`
                  : ""
              }
            </td>
          </tr>
        `;
      })
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithFeedback) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithFeedback() {
      origRenderAll();
      renderOrganizerFeedback();
    };
    window.renderAll.__wrappedWithFeedback = true;
  }

  window.hpuEnsureFeedbackMounted = renderOrganizerFeedback;
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderOrganizerFeedback, 170));
  setTimeout(renderOrganizerFeedback, 170);
})();

/* ==================== SINH VIÊN: ĐÁNH GIÁ & GÓP Ý SAU SỰ KIỆN ==================== */
(function () {
  const ST_FB_SECTION_ID = "hpu-student-feedback-section";
  const FB_STORAGE_KEY = "hpu_event_feedback_v1";

  function escapeStFbHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getStFbState() {
    return typeof appState !== "undefined" ? appState : window.appState || {};
  }

  function loadFeedbackStorage() {
    try {
      const raw = localStorage.getItem(FB_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveFeedbackStorage(list) {
    try {
      localStorage.setItem(FB_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function getStudentRoot() {
    const candidates = [
      document.getElementById("dashboard-student"),
      document.getElementById("student-dashboard"),
      document.querySelector("[data-role='student']"),
      document.querySelector(".dashboard-student")
    ].filter(Boolean);

    for (const el of candidates) {
      if (el.hasAttribute("hidden") || el.getAttribute("aria-hidden") === "true") continue;
      const cs = window.getComputedStyle(el);
      if (cs.display !== "none" && cs.visibility !== "hidden") {
        return el;
      }
    }
    return candidates[0] || null;
  }

  function isStudentViewActive(root) {
    if (!root || !root.isConnected) return false;
    if (root.hasAttribute("hidden") || root.getAttribute("aria-hidden") === "true") return false;

    let cur = root;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.hasAttribute("hidden") || cur.getAttribute("aria-hidden") === "true") return false;
      const cls = String(cur.className || "").toLowerCase();
      if (/\b(hidden|d-none|sr-only|invisible)\b/.test(cls)) return false;
      if (cur !== root) {
        const cs = window.getComputedStyle(cur);
        if (cs.display === "none" || cs.visibility === "hidden") return false;
      }
      cur = cur.parentElement;
    }
    return true;
  }

  function guessCurrentStudentInfo() {
    const st = getStFbState();
    const u =
      st?.currentUser ||
      st?.user ||
      (typeof currentUser !== "undefined" ? currentUser : null) ||
      window.currentUser ||
      null;

    const name = String(u?.fullName || u?.name || u?.studentName || "").trim();
    const mssv = String(u?.mssv || u?.studentCode || u?.code || u?.id || "").trim();

    if (name && mssv && !name.includes(mssv)) return `${name} (${mssv})`;
    return name || mssv || "";
  }

  function ensureStudentFeedbackSection() {
    const root = getStudentRoot();
    if (!root) return null;

    let sec = document.getElementById(ST_FB_SECTION_ID);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = ST_FB_SECTION_ID;
      sec.className = "card hpu-ui-card";
      sec.style.cssText = "margin-top:18px;";

      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Đánh giá sự kiện</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Gửi ý kiến đánh giá sau sự kiện</h3>
            <div style="font-size:12.5px;color:#64748b;">Góp ý của bạn giúp Ban tổ chức cải thiện thời gian, không gian, nội dung và công tác hỗ trợ ở các sự kiện tiếp theo.</div>
          </div>
        </div>

        <form id="hpu-st-fb-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;align-items:end;margin-bottom:14px;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Chọn sự kiện</label>
            <select id="hpu-st-fb-event" style="width:100%;"></select>
          </div>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Họ tên / MSV</label>
            <input id="hpu-st-fb-student" type="text" placeholder="VD: Vũ Xuân Mai - 233148201036" style="width:100%;" />
          </div>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Mức độ hài lòng</label>
            <select id="hpu-st-fb-rating" style="width:100%;">
              <option value="5">5 sao - Rất hài lòng</option>
              <option value="4" selected>4 sao - Hài lòng</option>
              <option value="3">3 sao - Bình thường</option>
              <option value="2">2 sao - Chưa tốt</option>
              <option value="1">1 sao - Cần cải thiện nhiều</option>
            </select>
          </div>

          <div style="grid-column:span 2;">
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Nội dung góp ý / điểm cần cải thiện</label>
            <input id="hpu-st-fb-comment" type="text" placeholder="Chia sẻ cảm nhận hoặc góp ý về lịch trình, phòng ốc, nội dung, check-in..." style="width:100%;" />
          </div>

          <div>
            <button type="submit" id="hpu-st-fb-submit" class="btn-primary" style="width:100%;">Gửi đánh giá</button>
          </div>
        </form>

        <div id="hpu-st-fb-notice" style="display:none;font-size:12.5px;padding:8px 12px;border-radius:10px;margin-bottom:12px;"></div>

        <div>
          <div style="font-size:12.5px;font-weight:700;color:#334155;margin-bottom:8px;">Đánh giá đã gửi gần đây</div>
          <div id="hpu-st-fb-recent" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      `;

      root.appendChild(sec);

      const studentInput = sec.querySelector("#hpu-st-fb-student");
      const guessed = guessCurrentStudentInfo();
      if (studentInput && guessed && !studentInput.value) {
        studentInput.value = guessed;
      }

      sec.querySelector("#hpu-st-fb-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const evSelect = sec.querySelector("#hpu-st-fb-event");
        const stInput = sec.querySelector("#hpu-st-fb-student");
        const ratSelect = sec.querySelector("#hpu-st-fb-rating");
        const cmtInput = sec.querySelector("#hpu-st-fb-comment");
        const noticeEl = sec.querySelector("#hpu-st-fb-notice");

        const comment = String(cmtInput?.value || "").trim();
        if (!comment) {
          if (noticeEl) {
            noticeEl.style.display = "block";
            noticeEl.style.background = "#fef2f2";
            noticeEl.style.color = "#991b1b";
            noticeEl.textContent = "Vui lòng nhập nội dung góp ý trước khi gửi đánh giá.";
          }
          cmtInput?.focus();
          return;
        }

        const opt = evSelect?.selectedOptions?.[0];
        const eventId = opt?.value || "";
        const eventTitle = opt?.getAttribute("data-title") || opt?.textContent || "Sự kiện HPUni";
        const studentName = String(stInput?.value || "").trim() || guessCurrentStudentInfo() || "Sinh viên HPUni";
        const rating = Math.min(5, Math.max(1, Number(ratSelect?.value || 4) || 4));

        const list = loadFeedbackStorage();
        list.unshift({
          id: `st-fb-${Date.now()}`,
          eventId,
          eventTitle,
          studentName,
          rating,
          comment,
          createdAt: new Date().toLocaleDateString("vi-VN")
        });
        saveFeedbackStorage(list);

        if (cmtInput) cmtInput.value = "";
        if (noticeEl) {
          noticeEl.style.display = "block";
          noticeEl.style.background = "#ecfdf5";
          noticeEl.style.color = "#065f46";
          noticeEl.textContent = `Đã gửi đánh giá cho "${eventTitle}" (${rating} sao).`;
        }

        renderStudentFeedback();
        if (typeof window.hpuEnsureFeedbackMounted === "function") {
          window.hpuEnsureFeedbackMounted();
        }
      });
    } else if (sec.parentElement !== root) {
      root.appendChild(sec);
    }

    return sec;
  }

  function renderStudentFeedback() {
    const root = getStudentRoot();
    const sec = ensureStudentFeedbackSection();
    if (!sec) return;

    if (!isStudentViewActive(root)) {
      sec.style.display = "none";
      return;
    }
    sec.style.display = "";

    const st = getStFbState();
    const events = Array.isArray(st?.events) ? st.events : [];
    const evSelect = sec.querySelector("#hpu-st-fb-event");
    if (evSelect) {
      const prevVal = evSelect.value;
      if (!events.length) {
        evSelect.innerHTML = `<option value="default" data-title="Sự kiện HPUni">Sự kiện HPUni</option>`;
      } else {
        evSelect.innerHTML = events
          .map((ev, idx) => {
            const val = String(ev?.id ?? ev?.title ?? idx);
            const title = ev?.title || `Sự kiện ${idx + 1}`;
            return `<option value="${escapeStFbHtml(val)}" data-title="${escapeStFbHtml(title)}">${escapeStFbHtml(title)}</option>`;
          })
          .join("");
        if (prevVal && [...evSelect.options].some((o) => o.value === prevVal)) {
          evSelect.value = prevVal;
        }
      }
    }

    const recentBox = sec.querySelector("#hpu-st-fb-recent");
    if (!recentBox) return;

    const saved = loadFeedbackStorage().slice(0, 4);
    if (!saved.length) {
      recentBox.innerHTML = `<div style="font-size:12px;color:#64748b;">Chưa có đánh giá nào được gửi từ thiết bị này.</div>`;
      return;
    }

    recentBox.innerHTML = saved
      .map(
        (item) => `
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:2px;">
              <strong style="color:#0f172a;">${escapeStFbHtml(item.eventTitle)}</strong>
              <span style="font-weight:700;color:#1e3a8a;">${escapeStFbHtml(item.rating)}★ · ${escapeStFbHtml(
          item.createdAt || ""
        )}</span>
            </div>
            <div style="color:#334155;">${escapeStFbHtml(item.comment)}</div>
          </div>
        `
      )
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithStudentFeedback) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithStudentFeedback() {
      origRenderAll();
      renderStudentFeedback();
    };
    window.renderAll.__wrappedWithStudentFeedback = true;
  }

  window.hpuEnsureStudentFeedbackMounted = renderStudentFeedback;
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderStudentFeedback, 190));
  setTimeout(renderStudentFeedback, 190);
})();
/* ==================== MỞ RỘNG ĐỐI TƯỢNG: DOANH NGHIỆP, CỰU SINH VIÊN & CÁC TRƯỜNG TRONG THÀNH PHỐ ==================== */
(function () {
  const AUD_SECTION_ID = "hpu-external-audience-section";
  const AUD_STORAGE_KEY = "hpu_external_audience_v1";

  const AUDIENCE_TYPES = [
    {
      key: "enterprise",
      label: "Doanh nghiệp đối tác",
      orgPlaceholder: "VD: Công ty TNHH Công nghệ Hải Phòng",
      contactPlaceholder: "VD: Nguyễn Văn Hùng - Trưởng phòng HR (090...)"
    },
    {
      key: "alumni",
      label: "Cựu sinh viên",
      orgPlaceholder: "VD: Khóa K24 - Khoa CNTT",
      contactPlaceholder: "VD: Trần Thị Lan - alumni@hpu.edu.vn"
    },
    {
      key: "city_schools",
      label: "Trường khác trong thành phố",
      orgPlaceholder: "VD: ĐH Hàng hải Việt Nam / CĐ Nghề Hải Phòng",
      contactPlaceholder: "VD: Lê Minh Đức - Đoàn trường / CLB"
    }
  ];

  function escapeAudHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getAudState() {
    return typeof appState !== "undefined" ? appState : window.appState || {};
  }

  function loadAudienceList() {
    try {
      const raw = localStorage.getItem(AUD_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveAudienceList(list) {
    try {
      localStorage.setItem(AUD_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function getAudienceTypeMeta(key) {
    return (
      AUDIENCE_TYPES.find((t) => t.key === key) || {
        key: "enterprise",
        label: "Doanh nghiệp đối tác",
        orgPlaceholder: "Đơn vị / Khóa / Trường",
        contactPlaceholder: "Thông tin liên hệ"
      }
    );
  }

  function ensureAudienceSection() {
    const host =
      document.getElementById("dashboard-organizer") ||
      document.getElementById("dashboard-student") ||
      document.querySelector("main") ||
      document.body;
    if (!host) return null;

    let sec = document.getElementById(AUD_SECTION_ID);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = AUD_SECTION_ID;
      sec.className = "card hpu-ui-card";
      sec.style.cssText = "margin-top:18px;";

      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Mở rộng đối tượng</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Doanh nghiệp đối tác, Cựu sinh viên &amp; Các trường trong thành phố</h3>
            <div id="hpu-aud-subtitle" style="font-size:12.5px;color:#64748b;">Quản lý và đăng ký tham gia cho đối tượng ngoài sinh viên chính quy của trường.</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <select id="hpu-aud-filter-type" style="min-width:190px;">
              <option value="ALL">Tất cả nhóm đối tượng</option>
              <option value="enterprise">Doanh nghiệp đối tác</option>
              <option value="alumni">Cựu sinh viên</option>
              <option value="city_schools">Trường khác trong thành phố</option>
            </select>
            <button type="button" id="hpu-aud-refresh-btn" class="btn-outline btn-sm">Cập nhật</button>
          </div>
        </div>

        <div id="hpu-aud-kpi-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:16px;"></div>

        <form id="hpu-aud-form" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;align-items:end;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Nhóm đối tượng</label>
            <select id="hpu-aud-type" style="width:100%;">
              <option value="enterprise">Doanh nghiệp đối tác</option>
              <option value="alumni">Cựu sinh viên</option>
              <option value="city_schools">Trường khác trong thành phố</option>
            </select>
          </div>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Sự kiện tham gia</label>
            <select id="hpu-aud-event" style="width:100%;"></select>
          </div>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Họ tên / Người đại diện</label>
            <input id="hpu-aud-name" type="text" placeholder="VD: Nguyễn Minh Khôi" style="width:100%;" />
          </div>

          <div>
            <label id="hpu-aud-org-label" style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Doanh nghiệp / Khóa / Trường</label>
            <input id="hpu-aud-org" type="text" placeholder="VD: Công ty TNHH Công nghệ Hải Phòng" style="width:100%;" />
          </div>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Vai trò</label>
            <select id="hpu-aud-role" style="width:100%;">
              <option value="Khách mời / Tham dự">Khách mời / Tham dự</option>
              <option value="Đối tác / Tài trợ / Tuyển dụng">Đối tác / Tài trợ / Tuyển dụng</option>
              <option value="Diễn giả / Cố vấn">Diễn giả / Cố vấn</option>
              <option value="Đoàn giao lưu liên trường">Đoàn giao lưu liên trường</option>
            </select>
          </div>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Liên hệ (SĐT / Email)</label>
            <input id="hpu-aud-contact" type="text" placeholder="VD: 0901 234 567 hoặc email" style="width:100%;" />
          </div>

          <div>
            <button type="submit" id="hpu-aud-submit" class="btn-primary" style="width:100%;">Đăng ký / Thêm</button>
          </div>
        </form>

        <div id="hpu-aud-notice" style="display:none;font-size:12.5px;padding:8px 12px;border-radius:10px;margin-bottom:12px;"></div>

        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>Nhóm đối tượng</th>
                <th>Họ tên &amp; Đơn vị / Khóa / Trường</th>
                <th>Sự kiện</th>
                <th>Vai trò &amp; Liên hệ</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody id="hpu-aud-tbody"></tbody>
          </table>
        </div>
      `;

      host.appendChild(sec);

      const typeSelect = sec.querySelector("#hpu-aud-type");
      const orgInput = sec.querySelector("#hpu-aud-org");
      const contactInput = sec.querySelector("#hpu-aud-contact");

      const syncPlaceholders = () => {
        const meta = getAudienceTypeMeta(typeSelect?.value || "enterprise");
        if (orgInput) orgInput.placeholder = meta.orgPlaceholder;
        if (contactInput) contactInput.placeholder = meta.contactPlaceholder;
      };

      typeSelect?.addEventListener("change", syncPlaceholders);
      syncPlaceholders();

      sec.querySelector("#hpu-aud-filter-type")?.addEventListener("change", renderExternalAudience);
      sec.querySelector("#hpu-aud-refresh-btn")?.addEventListener("click", renderExternalAudience);

      sec.querySelector("#hpu-aud-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = sec.querySelector("#hpu-aud-name");
        const orgEl = sec.querySelector("#hpu-aud-org");
        const roleEl = sec.querySelector("#hpu-aud-role");
        const contactEl = sec.querySelector("#hpu-aud-contact");
        const evEl = sec.querySelector("#hpu-aud-event");
        const noticeEl = sec.querySelector("#hpu-aud-notice");

        const fullName = String(nameEl?.value || "").trim();
        const orgName = String(orgEl?.value || "").trim();
        if (!fullName && !orgName) {
          if (noticeEl) {
            noticeEl.style.display = "block";
            noticeEl.style.background = "#fef2f2";
            noticeEl.style.color = "#991b1b";
            noticeEl.textContent = "Vui lòng nhập họ tên đại diện hoặc tên doanh nghiệp/khóa/trường.";
          }
          nameEl?.focus();
          return;
        }

        const typeKey = typeSelect?.value || "enterprise";
        const typeMeta = getAudienceTypeMeta(typeKey);
        const opt = evEl?.selectedOptions?.[0];
        const eventId = opt?.value || "";
        const eventTitle = opt?.getAttribute("data-title") || opt?.textContent || "Sự kiện HPUni";

        const current = loadAudienceList();
        current.unshift({
          id: `aud-${Date.now()}`,
          typeKey,
          typeLabel: typeMeta.label,
          fullName: fullName || typeMeta.label,
          orgName: orgName || "Chưa cập nhật đơn vị",
          role: String(roleEl?.value || "Khách mời / Tham dự").trim(),
          contact: String(contactEl?.value || "").trim() || "—",
          eventId,
          eventTitle,
          createdAt: new Date().toLocaleDateString("vi-VN")
        });
        saveAudienceList(current);

        if (nameEl) nameEl.value = "";
        if (orgEl) orgEl.value = "";
        if (contactEl) contactEl.value = "";

        if (noticeEl) {
          noticeEl.style.display = "block";
          noticeEl.style.background = "#ecfdf5";
          noticeEl.style.color = "#065f46";
          noticeEl.textContent = `Đã ghi nhận "${fullName || orgName}" thuộc nhóm ${typeMeta.label} cho "${eventTitle}".`;
        }

        renderExternalAudience();
      });

      sec.querySelector("#hpu-aud-tbody")?.addEventListener("click", (e) => {
        const delBtn = e.target?.closest?.("button[data-aud-del]");
        if (!delBtn) return;
        const id = delBtn.getAttribute("data-aud-del");
        if (!id) return;
        const next = loadAudienceList().filter((item) => String(item.id) !== String(id));
        saveAudienceList(next);
        renderExternalAudience();
      });
    }

    return sec;
  }

  function syncAudienceEvents(sec, events) {
    const evSelect = sec.querySelector("#hpu-aud-event");
    if (!evSelect) return;
    const prev = evSelect.value;

    if (!events.length) {
      evSelect.innerHTML = `<option value="default" data-title="Sự kiện HPUni">Sự kiện HPUni</option>`;
      return;
    }

    evSelect.innerHTML = events
      .map((ev, idx) => {
        const val = String(ev?.id ?? ev?.title ?? idx);
        const title = ev?.title || `Sự kiện ${idx + 1}`;
        return `<option value="${escapeAudHtml(val)}" data-title="${escapeAudHtml(title)}">${escapeAudHtml(title)}</option>`;
      })
      .join("");

    if (prev && [...evSelect.options].some((o) => o.value === prev)) {
      evSelect.value = prev;
    }
  }

  function renderExternalAudience() {
    const sec = ensureAudienceSection();
    if (!sec) return;

    const st = getAudState();
    const events = Array.isArray(st?.events) ? st.events : [];
    syncAudienceEvents(sec, events);

    const all = loadAudienceList();
    const filterKey = sec.querySelector("#hpu-aud-filter-type")?.value || "ALL";

    const entCount = all.filter((x) => x.typeKey === "enterprise").length;
    const aluCount = all.filter((x) => x.typeKey === "alumni").length;
    const schCount = all.filter((x) => x.typeKey === "city_schools").length;

    const subEl = sec.querySelector("#hpu-aud-subtitle");
    if (subEl) {
      subEl.textContent = `Tổng ${all.length} hồ sơ mở rộng · ${entCount} doanh nghiệp đối tác · ${aluCount} cựu sinh viên · ${schCount} đơn vị/trường thành phố`;
    }

    const kpiGrid = sec.querySelector("#hpu-aud-kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#1e3a8a;text-transform:uppercase;">Doanh nghiệp đối tác</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${entCount}</div>
          <div style="font-size:12px;color:#64748b;">Tuyển dụng, tài trợ &amp; hợp tác</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#0f766e;text-transform:uppercase;">Cựu sinh viên</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${aluCount}</div>
          <div style="font-size:12px;color:#64748b;">Kết nối khóa cũ &amp; chia sẻ kinh nghiệm</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#b45309;text-transform:uppercase;">Trường khác trong TP</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${schCount}</div>
          <div style="font-size:12px;color:#64748b;">Giao lưu &amp; hoạt động liên trường</div>
        </div>
      `;
    }

    const filtered =
      filterKey === "ALL" ? all : all.filter((item) => item.typeKey === filterKey);

    const tbody = sec.querySelector("#hpu-aud-tbody");
    if (!tbody) return;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-note">Chưa có hồ sơ đối tượng mở rộng nào trong mục này.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (item) => `
          <tr>
            <td>
              <span class="status-badge" style="background:#eff6ff;color:#1e3a8a;">${escapeAudHtml(
                item.typeLabel || getAudienceTypeMeta(item.typeKey).label
              )}</span>
            </td>
            <td>
              <div style="font-weight:700;color:#0f172a;">${escapeAudHtml(item.fullName)}</div>
              <div style="font-size:12px;color:#475569;">${escapeAudHtml(item.orgName)}</div>
            </td>
            <td>
              <div style="font-weight:600;color:#0f172a;">${escapeAudHtml(item.eventTitle)}</div>
              <div style="font-size:11.5px;color:#64748b;">${escapeAudHtml(item.createdAt || "")}</div>
            </td>
            <td>
              <div style="font-size:12.5px;font-weight:600;color:#334155;">${escapeAudHtml(item.role)}</div>
              <div style="font-size:11.5px;color:#64748b;">${escapeAudHtml(item.contact)}</div>
            </td>
            <td>
              <button type="button" class="btn-outline btn-sm" data-aud-del="${escapeAudHtml(item.id)}">Xóa</button>
            </td>
          </tr>
        `
      )
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithExternalAudience) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithExternalAudience() {
      origRenderAll();
      renderExternalAudience();
    };
    window.renderAll.__wrappedWithExternalAudience = true;
  }

  window.hpuEnsureExternalAudienceMounted = renderExternalAudience;
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderExternalAudience, 200));
  setTimeout(renderExternalAudience, 200);
})();

/* ==================== KẾT NỐI HỆ THỐNG TRƯỜNG: CỔNG THÔNG TIN SV & QUẢN LÝ ĐÀO TẠO ==================== */
(function () {
  const SYNC_SECTION_ID = "hpu-school-integration-section";
  const SYNC_CONFIG_KEY = "hpu_school_sync_config_v1";
  const SYNC_LOGS_KEY = "hpu_school_sync_logs_v1";
  const USERS_STORAGE_KEY = "hpu_registered_users_v1";
  const CERTS_STORAGE_KEY = "hpu_event_certificates_v1";

  const DEFAULT_ROSTER = [
    { studentCode: "233148201036", fullName: "Vũ Xuân Mai", className: "CNTT-K23", faculty: "Công nghệ Thông tin", status: "Đang học" },
    { studentCode: "233148201001", fullName: "Nguyễn Minh Anh", className: "CNTT-K23", faculty: "Công nghệ Thông tin", status: "Đang học" },
    { studentCode: "233148201015", fullName: "Trần Gia Huy", className: "KTPM-K23", faculty: "Công nghệ Thông tin", status: "Đang học" },
    { studentCode: "233148201028", fullName: "Phạm Thu Hà", className: "QTKD-K23", faculty: "Kinh tế & Quản trị", status: "Đang học" }
  ];

  function escapeSyncHtml(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSyncState() {
    return typeof appState !== "undefined" ? appState : window.appState || {};
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : fallback;
      return parsed ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function loadSyncConfig() {
    const saved = readJson(SYNC_CONFIG_KEY, null);
    return {
      portalEnabled: saved?.portalEnabled !== false,
      academicEnabled: saved?.academicEnabled !== false,
      endpointUrl: String(saved?.endpointUrl || "").trim(),
      lastSyncAt: String(saved?.lastSyncAt || "Chưa đồng bộ"),
      syncCount: Number(saved?.syncCount || 0)
    };
  }

  function saveSyncConfig(cfg) {
    writeJson(SYNC_CONFIG_KEY, cfg);
  }

  function loadSyncLogs() {
    const logs = readJson(SYNC_LOGS_KEY, []);
    return Array.isArray(logs) ? logs : [];
  }

  function appendSyncLog(entry) {
    const logs = loadSyncLogs();
    logs.unshift({
      id: `sync-${Date.now()}`,
      time: new Date().toLocaleString("vi-VN"),
      ...entry
    });
    writeJson(SYNC_LOGS_KEY, logs.slice(0, 20));
  }

  function getUnifiedRoster() {
    const storedUsers = readJson(USERS_STORAGE_KEY, []);
    const map = new Map();

    DEFAULT_ROSTER.forEach((u) => {
      map.set(String(u.studentCode).trim().toLowerCase(), { ...u, source: "QLĐT/Portal" });
    });

    if (Array.isArray(storedUsers)) {
      storedUsers.forEach((u) => {
        const code = String(u?.studentCode || u?.msv || u?.code || u?.account || "").trim();
        if (!code) return;
        const k = code.toLowerCase();
        const prev = map.get(k) || {};
        map.set(k, {
          studentCode: code,
          fullName: String(u?.fullName || u?.hoTen || u?.name || prev.fullName || `Sinh viên ${code}`).trim(),
          className: String(u?.className || u?.lop || prev.className || "HPUni").trim(),
          faculty: String(u?.faculty || u?.khoa || prev.faculty || "Đại học Hải Phòng").trim(),
          status: String(u?.status || prev.status || "Đang học").trim(),
          source: "Portal SV"
        });
      });
    }

    const st = getSyncState();
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];
    regs.forEach((r) => {
      const code = String(r?.studentCode || r?.mssv || "").trim();
      if (!code) return;
      const k = code.toLowerCase();
      const prev = map.get(k) || {};
      const regName = String(r?.studentName || r?.fullName || "").trim();
      map.set(k, {
        studentCode: code,
        fullName: regName && !regName.includes(code) ? regName : prev.fullName || `Sinh viên ${code}`,
        className: String(r?.className || prev.className || "HPUni").trim(),
        faculty: String(r?.faculty || prev.faculty || "Đại học Hải Phòng").trim(),
        status: prev.status || "Đang học",
        source: prev.source || "HPUni"
      });
    });

    return [...map.values()];
  }

  function syncPortalAndAcademicData(mode) {
    const cfg = loadSyncConfig();
    const st = getSyncState();
    const roster = getUnifiedRoster();
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];
    const events = Array.isArray(st?.events) ? st.events : [];
    const certs = readJson(CERTS_STORAGE_KEY, []);

    const rosterByCode = new Map(roster.map((u) => [u.studentCode.toLowerCase(), u]));
    let normalizedRegs = 0;

    if (cfg.portalEnabled && Array.isArray(regs)) {
      regs.forEach((r) => {
        const code = String(r?.studentCode || r?.mssv || "").trim().toLowerCase();
        const profile = rosterByCode.get(code);
        if (profile) {
          if (profile.fullName && r.studentName !== profile.fullName) {
            r.studentName = profile.fullName;
            normalizedRegs++;
          }
          if (profile.className && !r.className) {
            r.className = profile.className;
          }
        }
      });
      writeJson(USERS_STORAGE_KEY, roster);
    }

    // Kiểm tra trùng thời gian sự kiện / điểm danh & chứng nhận với QLĐT
    const certList = Array.isArray(certs) ? certs : [];
    let syncedCerts = 0;
    if (cfg.academicEnabled) {
      regs.forEach((r) => {
        const attended = Boolean(r?.checkedIn || r?.attended || r?.status === "attended" || r?.status === "checked-in");
        const code = String(r?.studentCode || "").trim();
        const evId = String(r?.eventId || "").trim();
        if (attended && code && evId) {
          const exists = certList.some(
            (c) =>
              String(c?.studentCode || "").trim().toLowerCase() === code.toLowerCase() &&
              String(c?.eventId || "").trim() === evId
          );
          if (!exists) {
            const ev = events.find((e) => String(e?.id ?? "") === evId);
            const profile = rosterByCode.get(code.toLowerCase());
            certList.push({
              id: `gcn-${Date.now()}-${syncedCerts}`,
              code: `HPU-GCN-${String(Math.floor(100000 + Math.random() * 900000))}`,
              studentCode: code,
              studentName: profile?.fullName || r?.studentName || `Sinh viên ${code}`,
              eventId: evId,
              eventTitle: ev?.title || r?.eventTitle || "Sự kiện HPUni",
              issuedAt: new Date().toLocaleDateString("vi-VN"),
              syncedWithAcademic: true
            });
            syncedCerts++;
          }
        }
      });
      writeJson(CERTS_STORAGE_KEY, certList);
    }

    const updatedCfg = {
      ...cfg,
      lastSyncAt: new Date().toLocaleString("vi-VN"),
      syncCount: Number(cfg.syncCount || 0) + 1
    };
    saveSyncConfig(updatedCfg);

    const summaryText = `Đồng bộ ${roster.length} hồ sơ SV, chuẩn hóa ${normalizedRegs} lượt đăng ký, đối chiếu ${events.length} sự kiện & ${syncedCerts} chứng nhận QLĐT.`;
    appendSyncLog({
      channel: mode || "Portal SV + QLĐT",
      status: "Thành công",
      detail: summaryText
    });

    if (typeof window.saveState === "function") {
      try {
        window.saveState();
      } catch (_) {}
    }
    if (typeof window.renderAll === "function") {
      try {
        window.renderAll();
      } catch (_) {}
    }

    renderSchoolIntegration();
    return summaryText;
  }

  function ensureSchoolIntegrationSection() {
    const host =
      document.getElementById("dashboard-organizer") ||
      document.querySelector("main") ||
      document.body;
    if (!host) return null;

    let sec = document.getElementById(SYNC_SECTION_ID);
    if (!sec) {
      sec = document.createElement("section");
      sec.id = SYNC_SECTION_ID;
      sec.className = "card hpu-ui-card";
      sec.style.cssText = "margin-top:18px;";

      sec.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">
          <div>
            <span class="hpu-ui-badge">HPUni · Liên thông hệ thống trường</span>
            <h3 class="hpu-ui-card-title" style="margin:4px 0 3px 0;">Kết nối Cổng thông tin sinh viên &amp; Quản lý đào tạo</h3>
            <div id="hpu-sync-subtitle" style="font-size:12.5px;color:#64748b;">Thống nhất hồ sơ sinh viên, lượt đăng ký, điểm danh và chứng nhận/ĐRL giữa HPUni và hệ thống trường.</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" id="hpu-sync-now-btn" class="btn-primary">Đồng bộ thống nhất ngay</button>
          </div>
        </div>

        <div id="hpu-sync-kpi-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px;"></div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;align-items:center;">
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#0f172a;cursor:pointer;">
            <input type="checkbox" id="hpu-sync-portal-chk" checked />
            <span>Cổng thông tin sinh viên (Hồ sơ &amp; MSV)</span>
          </label>

          <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#0f172a;cursor:pointer;">
            <input type="checkbox" id="hpu-sync-academic-chk" checked />
            <span>Quản lý đào tạo (Lịch, ĐRL &amp; Chứng nhận)</span>
          </label>

          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:4px;">Endpoint đồng bộ (tùy chọn cho chạy tĩnh)</label>
            <input id="hpu-sync-endpoint" type="text" placeholder="Để trống = đồng bộ localStorage nội bộ" style="width:100%;" />
          </div>
        </div>

        <div id="hpu-sync-notice" style="display:none;font-size:12.5px;padding:8px 12px;border-radius:10px;margin-bottom:12px;"></div>

        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>Thời điểm</th>
                <th>Kênh liên thông</th>
                <th>Trạng thái</th>
                <th>Chi tiết thống nhất dữ liệu</th>
              </tr>
            </thead>
            <tbody id="hpu-sync-tbody"></tbody>
          </table>
        </div>
      `;

      host.appendChild(sec);

      const cfg = loadSyncConfig();
      const portalChk = sec.querySelector("#hpu-sync-portal-chk");
      const acadChk = sec.querySelector("#hpu-sync-academic-chk");
      const endInput = sec.querySelector("#hpu-sync-endpoint");

      if (portalChk) portalChk.checked = cfg.portalEnabled;
      if (acadChk) acadChk.checked = cfg.academicEnabled;
      if (endInput) endInput.value = cfg.endpointUrl;

      const persistPrefs = () => {
        const cur = loadSyncConfig();
        saveSyncConfig({
          ...cur,
          portalEnabled: Boolean(portalChk?.checked),
          academicEnabled: Boolean(acadChk?.checked),
          endpointUrl: String(endInput?.value || "").trim()
        });
      };

      portalChk?.addEventListener("change", persistPrefs);
      acadChk?.addEventListener("change", persistPrefs);
      endInput?.addEventListener("change", persistPrefs);

      sec.querySelector("#hpu-sync-now-btn")?.addEventListener("click", () => {
        persistPrefs();
        const noticeEl = sec.querySelector("#hpu-sync-notice");
        const msg = syncPortalAndAcademicData("Portal SV + QLĐT");
        if (noticeEl) {
          noticeEl.style.display = "block";
          noticeEl.style.background = "#ecfdf5";
          noticeEl.style.color = "#065f46";
          noticeEl.textContent = msg;
        }
      });
    }

    return sec;
  }

  function renderSchoolIntegration() {
    const sec = ensureSchoolIntegrationSection();
    if (!sec) return;

    const cfg = loadSyncConfig();
    const roster = getUnifiedRoster();
    const st = getSyncState();
    const events = Array.isArray(st?.events) ? st.events : [];
    const regs = Array.isArray(st?.registrations) ? st.registrations : [];
    const certs = readJson(CERTS_STORAGE_KEY, []);
    const logs = loadSyncLogs();

    const kpiGrid = sec.querySelector("#hpu-sync-kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#1e3a8a;text-transform:uppercase;">Cổng thông tin SV</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${roster.length} hồ sơ</div>
          <div style="font-size:12px;color:#64748b;">${regs.length} lượt đăng ký đã đối chiếu</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#0f766e;text-transform:uppercase;">Quản lý đào tạo</div>
          <div style="font-size:20px;font-weight:800;color:#0f172a;margin:4px 0;">${events.length} sự kiện</div>
          <div style="font-size:12px;color:#64748b;">${Array.isArray(certs) ? certs.length : 0} chứng nhận/ĐRL đồng bộ</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;">
          <div style="font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;">Lần đồng bộ gần nhất</div>
          <div style="font-size:14px;font-weight:800;color:#0f172a;margin:4px 0;">${escapeSyncHtml(cfg.lastSyncAt)}</div>
          <div style="font-size:12px;color:#64748b;">Tổng lượt đồng bộ: <strong>${cfg.syncCount}</strong></div>
        </div>
      `;
    }

    const tbody = sec.querySelector("#hpu-sync-tbody");
    if (!tbody) return;

    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="4" class="empty-note">Chưa có phiên đồng bộ nào. Bấm "Đồng bộ thống nhất ngay" để đối chiếu dữ liệu.</td></tr>`;
      return;
    }

    tbody.innerHTML = logs
      .map(
        (item) => `
          <tr>
            <td>${escapeSyncHtml(item.time)}</td>
            <td><strong>${escapeSyncHtml(item.channel)}</strong></td>
            <td><span class="status-badge" style="background:#dcfce7;color:#166534;">${escapeSyncHtml(item.status)}</span></td>
            <td style="font-size:12.5px;color:#334155;">${escapeSyncHtml(item.detail)}</td>
          </tr>
        `
      )
      .join("");
  }

  if (typeof window.renderAll === "function" && !window.renderAll.__wrappedWithSchoolSync) {
    const origRenderAll = window.renderAll;
    window.renderAll = function wrappedRenderAllWithSchoolSync() {
      origRenderAll();
      renderSchoolIntegration();
    };
    window.renderAll.__wrappedWithSchoolSync = true;
  }

  window.hpuEnsureSchoolSyncMounted = renderSchoolIntegration;
  document.addEventListener("DOMContentLoaded", () => setTimeout(renderSchoolIntegration, 210));
  setTimeout(renderSchoolIntegration, 210);
})();