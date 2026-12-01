const STORAGE_KEY = "hpu_events_role_dashboards";
const SYNC_API_URL = "DÁN_LINK_WEB_APP_CỦA_BẠN_VÀO_ĐÂY";

const DEFAULT_USERS = [
  {
    name: "Vũ Xuân Mai",
    account: "233148201036",
    email: "xuanmaivu1311@gmail.com",
    role: "student",
    department: "Công nghệ thông tin",
    className: "CN2301",
    password: "123"
  },
  {
    name: "Ban Chấp Hành Đoàn Trường",
    account: "btc.doanthanhnien@hpu.edu.vn",
    role: "organizer",
    department: "Đoàn Thanh niên",
    className: "",
    password: "123"
  },
  {
    name: "Quản trị viên HPUni",
    account: "admin@hpu.edu.vn",
    role: "admin",
    department: "Phòng Công tác sinh viên",
    className: "",
    password: "123"
  }
];

function createDefaultState() {
  return {
    session: {
      loggedIn: false,
      role: "student",
      account: "233148201036",
      name: "Vũ Xuân Mai"
    },
    users: DEFAULT_USERS.map((u) => ({ ...u })),
    categories: ["Hội thảo", "Việc làm", "Văn nghệ", "Thể thao"],
    locations: [
      "Hội trường A1",
      "Sân trường cơ sở chính",
      "Nhà đa năng",
      "Sân vận động trường",
      "Phòng B2.01",
      "Phòng máy C3"
    ],
    events: [
      {
        id: 1,
        title: "Hội thảo Chuyển đổi số trong giáo dục",
        category: "Hội thảo",
        date: "2026-12-05",
        location: "Hội trường A1",
        capacity: 200,
        registered: 164,
        checkedIn: 0,
        status: "APPROVED",
        closed: false,
        attendees: [
          {
            studentCode: "233148201036",
            name: "Vũ Xuân Mai",
            className: "CN2301",
            ticketCode: "HPU-EV001-0512-233148201036",
            checkedIn: false,
            checkInAt: "",
            checkOutAt: ""
          }
        ]
      },
      {
        id: 2,
        title: "Ngày hội việc làm Hải Phòng 2026",
        category: "Việc làm",
        date: "2026-12-12",
        location: "Sân trường cơ sở chính",
        capacity: 500,
        registered: 312,
        checkedIn: 0,
        status: "APPROVED",
        closed: false,
        attendees: []
      },
      {
        id: 3,
        title: "Đêm nhạc Giai điệu tuổi trẻ",
        category: "Văn nghệ",
        date: "2026-12-18",
        location: "Nhà đa năng",
        capacity: 300,
        registered: 300,
        checkedIn: 0,
        status: "APPROVED",
        closed: false,
        attendees: []
      },
      {
        id: 4,
        title: "Giải bóng đá sinh viên các khoa",
        category: "Thể thao",
        date: "2026-12-20",
        location: "Sân vận động trường",
        capacity: 160,
        registered: 96,
        checkedIn: 0,
        status: "APPROVED",
        closed: false,
        attendees: []
      },
      {
        id: 5,
        title: "Workshop Làm CV và phỏng vấn",
        category: "Việc làm",
        date: "2026-12-25",
        location: "Phòng B2.01",
        capacity: 60,
        registered: 21,
        checkedIn: 0,
        status: "APPROVED",
        closed: false,
        attendees: []
      },
      {
        id: 6,
        title: "Cuộc thi Lập trình ĐHHP Code Cup",
        category: "Hội thảo",
        date: "2027-01-08",
        location: "Phòng máy C3",
        capacity: 80,
        registered: 0,
        checkedIn: 0,
        status: "PENDING",
        closed: false,
        attendees: []
      }
    ],
    registrations: [
      {
        eventId: 1,
        studentCode: "233148201036",
        ticketCode: "HPU-EV001-0512-233148201036",
        checkedIn: false,
        checkInAt: "",
        checkOutAt: ""
      }
    ],
    waitlists: {},
    logs: [
      { time: "08:00", text: "Khởi tạo hệ thống HPUni Events." }
    ]
  };
}

let appState = loadState();
let selectedCategory = "ALL";
let selectedOrganizerEventId = null;
let activeScannerEventId = null;
let qrCodeInstance = null;
let html5QrScanner = null;
let isCameraRunning = false;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const fallback = createDefaultState();
    return {
      ...fallback,
      ...parsed,
      session: { ...fallback.session, ...(parsed.session || {}) },
      users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : fallback.users,
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : fallback.categories,
      locations: Array.isArray(parsed.locations) && parsed.locations.length ? parsed.locations : fallback.locations,
      events: Array.isArray(parsed.events) ? parsed.events : fallback.events,
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : fallback.registrations,
      waitlists: parsed.waitlists && typeof parsed.waitlists === "object" ? parsed.waitlists : {},
      logs: Array.isArray(parsed.logs) ? parsed.logs : fallback.logs
    };
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {}
}

function hasSyncUrl() {
  return Boolean(SYNC_API_URL && !SYNC_API_URL.includes("DÁN_LINK_WEB_APP"));
}

async function pushAttendanceToCloud(reg, statusText) {
  if (!hasSyncUrl() || !reg) return;
  try {
    await fetch(SYNC_API_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        ticketCode: reg.ticketCode,
        eventId: reg.eventId,
        studentCode: reg.studentCode,
        checkInAt: reg.checkInAt || "",
        checkOutAt: reg.checkOutAt || "",
        status: statusText || ""
      })
    });
  } catch {}
}

async function pullAttendanceFromCloud() {
  if (!hasSyncUrl()) return;
  try {
    const res = await fetch(SYNC_API_URL, { cache: "no-store" });
    const json = await res.json();
    if (!json.ok || !Array.isArray(json.data)) return;

    let changed = false;
    json.data.forEach((remote) => {
      const reg = appState.registrations.find(
        (r) => r.ticketCode.toLowerCase() === String(remote.ticketCode || "").trim().toLowerCase()
      );
      if (!reg) return;

      const nextIn = String(remote.checkInAt || "").trim();
      const nextOut = String(remote.checkOutAt || "").trim();
      const nextChecked = Boolean(nextIn || nextOut);

      if (
        reg.checkInAt !== nextIn ||
        reg.checkOutAt !== nextOut ||
        Boolean(reg.checkedIn) !== nextChecked
      ) {
        reg.checkInAt = nextIn;
        reg.checkOutAt = nextOut;
        reg.checkedIn = nextChecked;
        changed = true;

        const ev = appState.events.find((e) => e.id === reg.eventId);
        if (ev) {
          ev.attendees = ev.attendees || [];
          const att = ev.attendees.find((a) => a.ticketCode.toLowerCase() === reg.ticketCode.toLowerCase());
          if (att) {
            att.checkInAt = nextIn;
            att.checkOutAt = nextOut;
            att.checkedIn = nextChecked;
          }
          syncEventCheckinCount(ev);
        }
      }
    });

    if (changed) {
      saveState();
      renderAll();
      if (selectedOrganizerEventId) openAttendeesPanel(selectedOrganizerEventId);
    }
  } catch {}
}

function addLog(text) {
  const time = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  appState.logs.unshift({ time, text });
  if (appState.logs.length > 40) appState.logs.pop();
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast-item";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatShortDate(isoDate) {
  if (!isoDate || !isoDate.includes("-")) return isoDate || "";
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

function getCurrentStudentCode() {
  return appState.session.account || "233148201036";
}

function getCurrentStudentProfile() {
  const code = getCurrentStudentCode();
  const found = appState.users.find(
    (u) => u.account.toLowerCase() === code.toLowerCase() || (u.email && u.email.toLowerCase() === code.toLowerCase())
  );
  return {
    studentCode: code,
    name: found?.name || appState.session.name || "Sinh viên HPU",
    className: found?.className || "CN2301"
  };
}

function buildTicketCode(ev, studentCode) {
  const shortDate = formatShortDate(ev.date).replace("/", "");
  const cleanCode = String(studentCode).trim().toUpperCase();
  return `HPU-EV${String(ev.id).padStart(3, "0")}-${shortDate}-${cleanCode}`;
}

function syncEventCheckinCount(ev) {
  const attendees = ev.attendees || [];
  const count = attendees.filter((a) => Boolean(a.checkInAt || a.checkOutAt || a.checkedIn)).length;
  ev.checkedIn = count;
}

function getAttendanceStatusInfo(item) {
  if (item.checkInAt && item.checkOutAt) {
    return { text: "Hoàn tất (Vào & Ra)", cls: "status-approved" };
  }
  if (item.checkOutAt) {
    return { text: "Đã hoàn thành", cls: "status-approved" };
  }
  if (item.checkInAt || item.checkedIn) {
    return { text: "Đã vào (Chờ hoàn thành)", cls: "status-pending" };
  }
  return { text: "Chưa điểm danh", cls: "status-rejected" };
}

/* ==================== ĐĂNG NHẬP / ĐĂNG KÝ ==================== */
function updateAuthScreen() {
  const loginScreen = document.getElementById("login-screen");
  const appScreen = document.getElementById("app-screen");

  if (!appState.session.loggedIn) {
    loginScreen?.classList.remove("hidden");
    appScreen?.classList.add("hidden");
    return;
  }

  loginScreen?.classList.add("hidden");
  appScreen?.classList.remove("hidden");

  const roleMap = {
    student: "Sinh viên",
    organizer: "Ban tổ chức",
    admin: "Admin"
  };

  const roleBadge = document.getElementById("active-role-badge");
  const userDisplay = document.getElementById("current-user-display");
  if (roleBadge) roleBadge.textContent = roleMap[appState.session.role] || "Sinh viên";
  if (userDisplay) userDisplay.textContent = appState.session.account;

  document.querySelectorAll(".role-dashboard").forEach((sec) => sec.classList.add("hidden"));
  const targetId =
    appState.session.role === "organizer"
      ? "dashboard-organizer"
      : appState.session.role === "admin"
      ? "dashboard-admin"
      : "dashboard-student";
  document.getElementById(targetId)?.classList.remove("hidden");

  renderAll();
}

document.getElementById("switch-to-register-btn")?.addEventListener("click", () => {
  document.getElementById("login-form")?.classList.add("hidden");
  document.getElementById("register-form")?.classList.remove("hidden");
});

document.getElementById("switch-to-login-btn")?.addEventListener("click", () => {
  document.getElementById("register-form")?.classList.add("hidden");
  document.getElementById("login-form")?.classList.remove("hidden");
});

document.getElementById("forgot-password-btn")?.addEventListener("click", () => {
  showToast("Mật khẩu tài khoản mẫu mặc định là: 123");
});

document.getElementById("register-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("reg-role-select")?.value || "student";
  const name = document.getElementById("reg-fullname")?.value.trim() || "";
  const account = document.getElementById("reg-account")?.value.trim() || "";
  const department = document.getElementById("reg-department")?.value.trim() || "";
  const className = document.getElementById("reg-class")?.value.trim() || "";
  const password = document.getElementById("reg-password")?.value || "";

  if (!name || !account || !password) return;

  const exists = appState.users.some((u) => u.account.toLowerCase() === account.toLowerCase());
  if (exists) {
    showToast("Tài khoản này đã tồn tại.");
    return;
  }

  appState.users.push({ name, account, role, department, className, password });
  addLog(`Đăng ký tài khoản mới: ${account} (${role}).`);
  saveState();

  e.target.reset();
  document.getElementById("register-form")?.classList.add("hidden");
  document.getElementById("login-form")?.classList.remove("hidden");
  const loginRole = document.getElementById("login-role-select");
  const loginAccount = document.getElementById("login-account");
  if (loginRole) loginRole.value = role;
  if (loginAccount) loginAccount.value = account;
  showToast("Tạo tài khoản thành công! Vui lòng đăng nhập.");
});

document.getElementById("login-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("login-role-select")?.value || "student";
  const accountInput = document.getElementById("login-account")?.value.trim() || "";
  const passwordInput = document.getElementById("login-password")?.value || "";
  const captchaChecked = Boolean(document.getElementById("login-captcha-check")?.checked);

  if (!accountInput || !passwordInput) return;

  if (!captchaChecked) {
    showToast("Vui lòng tích xác nhận 'Tôi không phải là người máy'.");
    return;
  }

  const matchedUser = appState.users.find(
    (u) =>
      (u.account.toLowerCase() === accountInput.toLowerCase() ||
        (u.email && u.email.toLowerCase() === accountInput.toLowerCase())) &&
      u.password === passwordInput
  );

  appState.session = {
    loggedIn: true,
    role: matchedUser ? matchedUser.role : role,
    account: matchedUser ? matchedUser.account : accountInput,
    name: matchedUser ? matchedUser.name : accountInput
  };

  addLog(`Đăng nhập với vai trò ${appState.session.role} (${appState.session.account}).`);
  saveState();
  updateAuthScreen();
});

document.getElementById("logout-btn")?.addEventListener("click", async () => {
  await stopQrCamera();
  appState.session.loggedIn = false;
  saveState();
  updateAuthScreen();
});

document.getElementById("reset-demo-btn")?.addEventListener("click", async () => {
  await stopQrCamera();
  const currentSession = { ...appState.session };
  appState = createDefaultState();
  appState.session = { ...currentSession, loggedIn: true };
  selectedCategory = "ALL";
  selectedOrganizerEventId = null;
  activeScannerEventId = null;
  saveState();
  renderAll();
  showToast("Đã đặt lại dữ liệu mẫu.");
});

/* ==================== DASHBOARD SINH VIÊN ==================== */
function renderCategoryPills() {
  const box = document.getElementById("category-pills");
  if (!box) return;
  const list = ["ALL", ...appState.categories];
  box.innerHTML = list
    .map((cat) => {
      const label = cat === "ALL" ? "Tất cả" : cat;
      const active = selectedCategory === cat ? "active" : "";
      return `<button type="button" class="pill-btn ${active}" data-cat="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
    })
    .join("");

  box.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCategory = btn.dataset.cat;
      renderStudentDashboard();
    });
  });
}

function renderStudentDashboard() {
  renderCategoryPills();
  const studentCode = getCurrentStudentCode();
  const keyword = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("student-status-filter")?.value || "ALL";

  const approvedEvents = appState.events.filter((ev) => ev.status === "APPROVED");
  const myTickets = appState.registrations.filter((r) => r.studentCode === studentCode);
  const myWaitlistCount = Object.values(appState.waitlists || {}).reduce(
    (sum, arr) => sum + (Array.isArray(arr) && arr.includes(studentCode) ? 1 : 0),
    0
  );

  const elEvents = document.getElementById("stu-kpi-events");
  const elTickets = document.getElementById("stu-kpi-tickets");
  const elWaitlist = document.getElementById("stu-kpi-waitlist");
  if (elEvents) elEvents.textContent = approvedEvents.filter((e) => !e.closed).length;
  if (elTickets) elTickets.textContent = myTickets.length;
  if (elWaitlist) elWaitlist.textContent = myWaitlistCount;

  const filtered = approvedEvents.filter((ev) => {
    const matchCat = selectedCategory === "ALL" || ev.category === selectedCategory;
    const matchText =
      !keyword ||
      ev.title.toLowerCase().includes(keyword) ||
      ev.location.toLowerCase().includes(keyword) ||
      ev.category.toLowerCase().includes(keyword);

    const joined = myTickets.some((r) => r.eventId === ev.id);
    const waitlisted = Array.isArray(appState.waitlists[ev.id]) && appState.waitlists[ev.id].includes(studentCode);
    const full = ev.registered >= ev.capacity || ev.closed;

    let matchStatus = true;
    if (statusFilter === "JOINED") matchStatus = joined;
    else if (statusFilter === "WAITLIST") matchStatus = waitlisted;
    else if (statusFilter === "AVAILABLE") matchStatus = !joined && !waitlisted && !full;

    return matchCat && matchText && matchStatus;
  });

  const grid = document.getElementById("student-events-grid");
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `<div class="card"><p class="card-sub">Không tìm thấy sự kiện phù hợp.</p></div>`;
  } else {
    grid.innerHTML = filtered
      .map((ev) => {
        const joined = myTickets.some((r) => r.eventId === ev.id);
        const waitlisted = Array.isArray(appState.waitlists[ev.id]) && appState.waitlists[ev.id].includes(studentCode);
        const full = ev.registered >= ev.capacity;
        const pct = Math.min(100, Math.round((ev.registered / Math.max(1, ev.capacity)) * 100));

        let actionHtml = "";
        if (joined) {
          actionHtml = `
            <button type="button" class="btn-navy btn-sm" data-view-qr="${ev.id}">Vé QR</button>
            <button type="button" class="btn-outline btn-sm" data-cancel-reg="${ev.id}">Hủy</button>
          `;
        } else if (waitlisted) {
          actionHtml = `<span class="status-badge status-pending">Chờ slot</span>`;
        } else if (ev.closed) {
          actionHtml = `<span class="status-badge status-rejected">Đã đóng ĐK</span>`;
        } else if (full) {
          actionHtml = `<button type="button" class="btn-outline btn-sm" data-join-waitlist="${ev.id}">Vào danh sách chờ</button>`;
        } else {
          actionHtml = `<button type="button" class="btn-navy btn-sm" data-join-event="${ev.id}">Đăng ký</button>`;
        }

        return `
          <div class="event-card">
            <div>
              <span class="event-date-chip">${escapeHtml(formatShortDate(ev.date))}</span>
              <div class="event-title">${escapeHtml(ev.title)}</div>
              <div class="event-meta">${escapeHtml(ev.category)} · ${escapeHtml(ev.location)}</div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
              <div class="ticket-sub">${ev.registered}/${ev.capacity} đã đăng ký${full ? " · Hết chỗ" : ""}</div>
            </div>
            <div class="event-footer">${actionHtml}</div>
          </div>
        `;
      })
      .join("");
  }

  grid.querySelectorAll("[data-join-event]").forEach((btn) => {
    btn.addEventListener("click", () => joinEvent(Number(btn.dataset.joinEvent)));
  });
  grid.querySelectorAll("[data-join-waitlist]").forEach((btn) => {
    btn.addEventListener("click", () => joinWaitlist(Number(btn.dataset.joinWaitlist)));
  });
  grid.querySelectorAll("[data-cancel-reg]").forEach((btn) => {
    btn.addEventListener("click", () => cancelRegistration(Number(btn.dataset.cancelReg)));
  });
  grid.querySelectorAll("[data-view-qr]").forEach((btn) => {
    btn.addEventListener("click", () => openQrModalByEvent(Number(btn.dataset.viewQr)));
  });

  renderMyTickets(studentCode);
}

function renderMyTickets(studentCode) {
  const listEl = document.getElementById("my-tickets-list");
  if (!listEl) return;

  const regs = appState.registrations.filter((r) => r.studentCode === studentCode);
  const waitEvents = appState.events.filter(
    (ev) => Array.isArray(appState.waitlists[ev.id]) && appState.waitlists[ev.id].includes(studentCode)
  );

  if (!regs.length && !waitEvents.length) {
    listEl.innerHTML = `<p class="card-sub">Bạn chưa đăng ký sự kiện nào.</p>`;
    return;
  }

  const regHtml = regs.map((r) => {
    const ev = appState.events.find((e) => e.id === r.eventId);
    if (!ev) return "";
    const info = getAttendanceStatusInfo(r);
    const timeDetail = `Vào: ${r.checkInAt || "--:--"} · Hoàn thành/Ra: ${r.checkOutAt || "--:--"}`;
    return `
      <div class="ticket-row">
        <div>
          <strong>${escapeHtml(ev.title)}</strong>
          <div class="ticket-sub">Mã QR riêng: <strong>${escapeHtml(r.ticketCode)}</strong> · ${escapeHtml(formatShortDate(ev.date))} · ${escapeHtml(ev.location)}</div>
          <div class="ticket-sub">${escapeHtml(timeDetail)}</div>
        </div>
        <div class="row-actions">
          <span class="status-badge ${info.cls}">${escapeHtml(info.text)}</span>
          <button type="button" class="btn-navy btn-sm" data-open-ticket="${escapeHtml(r.ticketCode)}">Xem QR</button>
          <button type="button" class="btn-outline btn-sm" data-cancel-ticket="${ev.id}">Hủy vé</button>
        </div>
      </div>
    `;
  });

  const waitHtml = waitEvents.map(
    (ev) => `
      <div class="ticket-row">
        <div>
          <strong>${escapeHtml(ev.title)}</strong>
          <div class="ticket-sub">Đang chờ slot · ${escapeHtml(formatShortDate(ev.date))} · ${escapeHtml(ev.location)}</div>
        </div>
        <span class="status-badge status-pending">Danh sách chờ</span>
      </div>
    `
  );

  listEl.innerHTML = [...regHtml, ...waitHtml].join("");

  listEl.querySelectorAll("[data-open-ticket]").forEach((btn) => {
    btn.addEventListener("click", () => openQrModalByTicketCode(btn.dataset.openTicket));
  });
  listEl.querySelectorAll("[data-cancel-ticket]").forEach((btn) => {
    btn.addEventListener("click", () => cancelRegistration(Number(btn.dataset.cancelTicket)));
  });
}

function joinEvent(eventId) {
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev || ev.closed || ev.registered >= ev.capacity) return;

  const profile = getCurrentStudentProfile();
  if (appState.registrations.some((r) => r.eventId === eventId && r.studentCode === profile.studentCode)) return;

  const ticketCode = buildTicketCode(ev, profile.studentCode);
  ev.registered += 1;
  ev.attendees = ev.attendees || [];
  if (!ev.attendees.some((a) => a.studentCode === profile.studentCode)) {
    ev.attendees.push({
      studentCode: profile.studentCode,
      name: profile.name,
      className: profile.className,
      ticketCode,
      checkedIn: false,
      checkInAt: "",
      checkOutAt: ""
    });
  }

  appState.registrations.push({
    eventId,
    studentCode: profile.studentCode,
    ticketCode,
    checkedIn: false,
    checkInAt: "",
    checkOutAt: ""
  });

  addLog(`SV ${profile.studentCode} đăng ký "${ev.title}" — mã QR: ${ticketCode}.`);
  saveState();
  renderAll();
  showToast(`Đăng ký thành công! Mã QR riêng: ${ticketCode}`);
}

function joinWaitlist(eventId) {
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev) return;
  const studentCode = getCurrentStudentCode();
  appState.waitlists[eventId] = appState.waitlists[eventId] || [];
  if (!appState.waitlists[eventId].includes(studentCode)) {
    appState.waitlists[eventId].push(studentCode);
    addLog(`SV ${studentCode} vào danh sách chờ "${ev.title}".`);
    saveState();
    renderAll();
    showToast("Đã vào danh sách chờ.");
  }
}

function cancelRegistration(eventId) {
  const studentCode = getCurrentStudentCode();
  const idx = appState.registrations.findIndex((r) => r.eventId === eventId && r.studentCode === studentCode);
  if (idx === -1) return;

  appState.registrations.splice(idx, 1);
  const ev = appState.events.find((e) => e.id === eventId);
  if (ev) {
    ev.registered = Math.max(0, ev.registered - 1);
    ev.attendees = (ev.attendees || []).filter((a) => a.studentCode !== studentCode);
    syncEventCheckinCount(ev);
    addLog(`SV ${studentCode} hủy vé sự kiện "${ev.title}".`);
  }

  saveState();
  renderAll();
  showToast("Đã hủy đăng ký sự kiện.");
}

/* ==================== VÉ QR & QUÉT CAMERA ĐIỂM DANH ==================== */
function drawQrCode(ticketCode) {
  const container = document.getElementById("qr-code-container");
  if (!container) return;
  container.innerHTML = "";

  if (typeof QRCode !== "undefined") {
    qrCodeInstance = new QRCode(container, {
      text: String(ticketCode),
      width: 164,
      height: 164,
      colorDark: "#072c44",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  } else {
    container.innerHTML = `<strong>${escapeHtml(ticketCode)}</strong>`;
  }
}

function openQrModalByTicketCode(ticketCode) {
  const reg = appState.registrations.find((r) => r.ticketCode === ticketCode);
  if (!reg) return;
  const ev = appState.events.find((e) => e.id === reg.eventId);
  if (!ev) return;

  const user = appState.users.find((u) => u.account.toLowerCase() === reg.studentCode.toLowerCase());
  const att = (ev.attendees || []).find((a) => a.studentCode.toLowerCase() === reg.studentCode.toLowerCase());
  const studentName = att?.name || user?.name || appState.session.name || "Sinh viên HPU";
  const studentClass = att?.className || user?.className || "";

  const info = getAttendanceStatusInfo(reg);
  document.getElementById("qr-status-badge").textContent = info.text;
  document.getElementById("qr-event-title").textContent = ev.title;
  document.getElementById("qr-event-meta").textContent = `${ev.category} · ${formatShortDate(ev.date)} · ${ev.location}`;

  const studentInfoEl = document.getElementById("qr-student-info");
  if (studentInfoEl) {
    studentInfoEl.textContent = `Sinh viên: ${studentName} (${reg.studentCode}${studentClass ? " - " + studentClass : ""})`;
  }

  document.getElementById("qr-ticket-code").textContent = reg.ticketCode;
  document.getElementById("qr-checkin-state").textContent =
    `${info.text} | Vào: ${reg.checkInAt || "--:--"} · Hoàn thành/Ra: ${reg.checkOutAt || "--:--"}`;

  drawQrCode(reg.ticketCode);
  document.getElementById("qr-modal")?.classList.remove("hidden");
}

function openQrModalByEvent(eventId) {
  const studentCode = getCurrentStudentCode();
  const reg = appState.registrations.find((r) => r.eventId === eventId && r.studentCode === studentCode);
  if (reg) openQrModalByTicketCode(reg.ticketCode);
}

document.getElementById("close-qr-modal")?.addEventListener("click", () => {
  document.getElementById("qr-modal")?.classList.add("hidden");
});

document.getElementById("confirm-qr-btn")?.addEventListener("click", () => {
  document.getElementById("qr-modal")?.classList.add("hidden");
});

function extractTicketCode(rawText) {
  const cleaned = String(rawText || "").trim();
  if (!cleaned) return "";
  if (cleaned.includes("|")) return cleaned.split("|")[0].trim();
  if (cleaned.includes(":")) return cleaned.split(":").pop().trim();
  return cleaned;
}

async function startQrCamera() {
  const readerEl = document.getElementById("qr-camera-reader");
  if (!readerEl || typeof Html5Qrcode === "undefined" || isCameraRunning) return;

  try {
    if (!html5QrScanner) {
      html5QrScanner = new Html5Qrcode("qr-camera-reader");
    }
    await html5QrScanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 210, height: 210 } },
      (decodedText) => {
        const code = extractTicketCode(decodedText);
        const input = document.getElementById("scanner-code-input");
        if (input) input.value = code;
        processAttendance(code);
      },
      () => {}
    );
    isCameraRunning = true;
  } catch {
    showToast("Không bật được camera. Bạn có thể chọn mã vé mẫu hoặc nhập mã thủ công.");
  }
}

async function stopQrCamera() {
  if (html5QrScanner && isCameraRunning) {
    try {
      await html5QrScanner.stop();
      await html5QrScanner.clear();
    } catch {}
  }
  isCameraRunning = false;
}

function processAttendance(rawCode, forcedMode = null) {
  const code = extractTicketCode(rawCode);
  if (!code) {
    showToast("Vui lòng quét hoặc nhập mã vé.");
    return;
  }

  const reg = appState.registrations.find(
    (r) =>
      r.ticketCode.toLowerCase() === code.toLowerCase() ||
      r.ticketCode.toLowerCase().endsWith(`-${code.toLowerCase()}`) ||
      code.toLowerCase().endsWith(`-${r.ticketCode.split("-").pop().toLowerCase()}`)
  );

  if (!reg) {
    showToast("Không tìm thấy mã vé này trong hệ thống.");
    return;
  }

  if (activeScannerEventId && reg.eventId !== activeScannerEventId) {
    showToast("Mã vé này thuộc sự kiện khác, không khớp với sự kiện đang chọn.");
    return;
  }

  const ev = appState.events.find((e) => e.id === reg.eventId);
  const mode = forcedMode || document.getElementById("scan-mode-select")?.value || "AUTO";
  const nowTime = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

  let action = mode;
  if (action === "AUTO") {
    action = !reg.checkInAt && !reg.checkedIn ? "IN" : "OUT";
  }

  const user = appState.users.find((u) => u.account.toLowerCase() === reg.studentCode.toLowerCase());
  const attMatch = (ev?.attendees || []).find((a) => a.studentCode.toLowerCase() === reg.studentCode.toLowerCase());
  const stuLabel = `${attMatch?.name || user?.name || reg.studentCode} (${reg.studentCode})`;

  if (action === "IN") {
    reg.checkInAt = reg.checkInAt || nowTime;
    reg.checkedIn = true;
    showToast(`Đã điểm danh VÀO [${reg.checkInAt}] — ${stuLabel}`);
    if (ev) addLog(`Điểm danh VÀO [${reg.checkInAt}] cho ${stuLabel} (${reg.ticketCode}) — "${ev.title}".`);
  } else {
    if (!reg.checkInAt) {
      reg.checkInAt = nowTime;
      reg.checkedIn = true;
    }
    reg.checkOutAt = nowTime;
    showToast(`Đã điểm danh HOÀN THÀNH / RA [${reg.checkOutAt}] — ${stuLabel}`);
    if (ev) addLog(`Điểm danh HOÀN THÀNH / RA [${reg.checkOutAt}] cho ${stuLabel} (${reg.ticketCode}) — "${ev.title}".`);
  }

  if (ev) {
    ev.attendees = ev.attendees || [];
    let att = ev.attendees.find((a) => a.ticketCode.toLowerCase() === reg.ticketCode.toLowerCase());
    if (!att) {
      att = {
        studentCode: reg.studentCode,
        name: user?.name || reg.studentCode,
        className: user?.className || "CN2301",
        ticketCode: reg.ticketCode,
        checkedIn: true,
        checkInAt: reg.checkInAt,
        checkOutAt: reg.checkOutAt
      };
      ev.attendees.push(att);
    } else {
      att.checkedIn = true;
      att.checkInAt = reg.checkInAt;
      att.checkOutAt = reg.checkOutAt;
    }
    syncEventCheckinCount(ev);
  }

  const lastResultEl = document.getElementById("scanner-last-result");
  if (lastResultEl) {
    lastResultEl.textContent =
      action === "IN"
        ? `✓ Ghi nhận VÀO lúc ${reg.checkInAt} — ${stuLabel}`
        : `✓ Ghi nhận HOÀN THÀNH / RA lúc ${reg.checkOutAt} — ${stuLabel}`;
  }

  saveState();
  pushAttendanceToCloud(reg, getAttendanceStatusInfo(reg).text);
  stopQrCamera();
  document.getElementById("scanner-modal")?.classList.add("hidden");
  renderAll();
  if (selectedOrganizerEventId) openAttendeesPanel(selectedOrganizerEventId);
}

function openScannerModal(eventId = null) {
  activeScannerEventId = eventId;
  const contextMeta = document.getElementById("scanner-context-meta");
  const lastResultEl = document.getElementById("scanner-last-result");
  if (lastResultEl) lastResultEl.textContent = "";

  let candidates = appState.registrations;
  if (eventId) {
    const ev = appState.events.find((e) => e.id === eventId);
    candidates = appState.registrations.filter((r) => r.eventId === eventId);
    if (contextMeta && ev) {
      contextMeta.textContent = `Đang quét QR điểm danh cho sự kiện: ${ev.title}`;
    }
  } else if (contextMeta) {
    contextMeta.textContent = "Đưa camera vào mã QR riêng trên vé của sinh viên sau khi tham gia / hoàn thành sự kiện.";
  }

  const input = document.getElementById("scanner-code-input");
  const quickBox = document.getElementById("scanner-quick-tickets");
  const sampleList = candidates.slice(0, 6);

  if (sampleList.length && input && quickBox) {
    input.value = sampleList[0].ticketCode;
    quickBox.innerHTML = sampleList
      .map((r) => `<button type="button" class="quick-chip" data-code="${escapeHtml(r.ticketCode)}">${escapeHtml(r.ticketCode)}</button>`)
      .join("");
    quickBox.querySelectorAll(".quick-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        input.value = chip.dataset.code;
      });
    });
  } else if (input && quickBox) {
    input.value = "";
    quickBox.innerHTML = `<span class="ticket-sub">Chưa có mã vé sinh viên nào trong mục này.</span>`;
  }

  document.getElementById("scanner-modal")?.classList.remove("hidden");
  startQrCamera();
}

document.getElementById("open-org-scanner-btn")?.addEventListener("click", () => {
  openScannerModal(null);
});

document.getElementById("scan-current-event-btn")?.addEventListener("click", () => {
  openScannerModal(selectedOrganizerEventId);
});

document.getElementById("toggle-camera-btn")?.addEventListener("click", () => {
  if (isCameraRunning) stopQrCamera();
  else startQrCamera();
});

document.getElementById("close-scanner-modal")?.addEventListener("click", async () => {
  await stopQrCamera();
  document.getElementById("scanner-modal")?.classList.add("hidden");
});

document.getElementById("submit-checkin-btn")?.addEventListener("click", () => {
  const code = document.getElementById("scanner-code-input")?.value || "";
  processAttendance(code);
});

/* ==================== DASHBOARD BAN TỔ CHỨC ==================== */
function populateOrganizerSelects() {
  const catSel = document.getElementById("ev-category");
  const locSel = document.getElementById("ev-location");
  if (catSel) {
    catSel.innerHTML = appState.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  }
  if (locSel) {
    locSel.innerHTML = appState.locations.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join("");
  }
}

function renderOrganizerDashboard() {
  populateOrganizerSelects();

  const elTotal = document.getElementById("org-kpi-total");
  const elPending = document.getElementById("org-kpi-pending");
  const elReg = document.getElementById("org-kpi-reg");
  if (elTotal) elTotal.textContent = appState.events.length;
  if (elPending) elPending.textContent = appState.events.filter((e) => e.status === "PENDING").length;
  if (elReg) elReg.textContent = appState.events.reduce((s, e) => s + e.registered, 0);

  const tbody = document.getElementById("organizer-events-tbody");
  if (!tbody) return;

  tbody.innerHTML = appState.events
    .map((ev) => {
      syncEventCheckinCount(ev);
      const badge =
        ev.status === "APPROVED"
          ? `<span class="status-badge status-approved">Đã duyệt</span>`
          : ev.status === "REJECTED"
          ? `<span class="status-badge status-rejected">Từ chối</span>`
          : `<span class="status-badge status-pending">Chờ duyệt</span>`;

      const toggleLabel = ev.closed ? "Mở ĐK" : "Đóng ĐK";
      return `
        <tr>
          <td><strong>${escapeHtml(ev.title)}</strong><div class="ticket-sub">${escapeHtml(ev.category)}</div></td>
          <td>${escapeHtml(formatShortDate(ev.date))}</td>
          <td>${escapeHtml(ev.location)}</td>
          <td>${ev.registered}/${ev.capacity}</td>
          <td>${ev.checkedIn}</td>
          <td>${badge}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn-outline btn-sm" data-edit-ev="${ev.id}">Sửa</button>
              <button type="button" class="btn-outline btn-sm" data-toggle-ev="${ev.id}">${toggleLabel}</button>
              <button type="button" class="btn-navy btn-sm" data-ds-ev="${ev.id}">DS</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-edit-ev]").forEach((btn) => {
    btn.addEventListener("click", () => startEditEvent(Number(btn.dataset.editEv)));
  });
  tbody.querySelectorAll("[data-toggle-ev]").forEach((btn) => {
    btn.addEventListener("click", () => toggleCloseEvent(Number(btn.dataset.toggleEv)));
  });
  tbody.querySelectorAll("[data-ds-ev]").forEach((btn) => {
    btn.addEventListener("click", () => openAttendeesPanel(Number(btn.dataset.dsEv)));
  });
}

function startEditEvent(eventId) {
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev) return;
  document.getElementById("ev-edit-id").value = ev.id;
  document.getElementById("ev-name").value = ev.title;
  document.getElementById("ev-category").value = ev.category;
  document.getElementById("ev-date").value = ev.date;
  document.getElementById("ev-location").value = ev.location;
  document.getElementById("ev-capacity").value = ev.capacity;
  document.getElementById("org-form-title").textContent = "Chỉnh sửa sự kiện";
  document.getElementById("org-submit-btn").textContent = "Lưu thay đổi";
  document.getElementById("org-cancel-edit-btn").classList.remove("hidden");
}

function resetOrganizerForm() {
  document.getElementById("create-event-form")?.reset();
  document.getElementById("ev-edit-id").value = "";
  document.getElementById("ev-capacity").value = "100";
  document.getElementById("org-form-title").textContent = "Tạo sự kiện mới";
  document.getElementById("org-submit-btn").textContent = "Gửi duyệt";
  document.getElementById("org-cancel-edit-btn").classList.add("hidden");
}

document.getElementById("org-cancel-edit-btn")?.addEventListener("click", resetOrganizerForm);

document.getElementById("create-event-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = Number(document.getElementById("ev-edit-id")?.value || 0);
  const title = document.getElementById("ev-name")?.value.trim() || "";
  const category = document.getElementById("ev-category")?.value || "Hội thảo";
  const date = document.getElementById("ev-date")?.value || "";
  const location = document.getElementById("ev-location")?.value || "Hội trường A1";
  const capacity = Math.max(1, Number(document.getElementById("ev-capacity")?.value || 100));

  if (!title || !date) return;

  if (editId) {
    const ev = appState.events.find((item) => item.id === editId);
    if (ev) {
      ev.title = title;
      ev.category = category;
      ev.date = date;
      ev.location = location;
      ev.capacity = capacity;
      addLog(`Cập nhật sự kiện "${title}".`);
      showToast("Đã cập nhật sự kiện.");
    }
  } else {
    const nextId = appState.events.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    appState.events.unshift({
      id: nextId,
      title,
      category,
      date,
      location,
      capacity,
      registered: 0,
      checkedIn: 0,
      status: "PENDING",
      closed: false,
      attendees: []
    });
    addLog(`Tạo sự kiện mới "${title}" (chờ duyệt).`);
    showToast("Đã gửi sự kiện chờ duyệt.");
  }

  saveState();
  resetOrganizerForm();
  renderAll();
});

function toggleCloseEvent(eventId) {
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev) return;
  ev.closed = !ev.closed;
  addLog(`${ev.closed ? "Đóng" : "Mở"} đăng ký sự kiện "${ev.title}".`);
  saveState();
  renderAll();
}

function openAttendeesPanel(eventId) {
  selectedOrganizerEventId = eventId;
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev) return;

  const panel = document.getElementById("attendees-panel");
  const select = document.getElementById("attendee-event-select");
  if (select) {
    select.innerHTML = appState.events
      .map((item) => `<option value="${item.id}" ${item.id === eventId ? "selected" : ""}>${escapeHtml(item.title)}</option>`)
      .join("");
  }

  document.getElementById("attendees-panel-title").textContent = `Danh sách đăng ký: ${ev.title}`;
  document.getElementById("attendees-panel-meta").textContent =
    `Ngày: ${formatShortDate(ev.date)} · Địa điểm: ${ev.location} · Đã ĐK: ${ev.registered}/${ev.capacity}`;

  const q = (document.getElementById("attendee-search-input")?.value || "").trim().toLowerCase();
  const filter = document.getElementById("attendee-filter-select")?.value || "ALL";

  const rows = (ev.attendees || []).filter((a) => {
    const matchText =
      !q ||
      a.studentCode.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      (a.className || "").toLowerCase().includes(q) ||
      a.ticketCode.toLowerCase().includes(q);
    const hasMark = Boolean(a.checkInAt || a.checkOutAt || a.checkedIn);
    if (filter === "CHECKED_IN") return matchText && hasMark;
    if (filter === "NOT_CHECKED_IN") return matchText && !hasMark;
    return matchText;
  });

  const tbody = document.getElementById("attendees-tbody");
  if (!tbody) return;

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="ticket-sub">Chưa có sinh viên phù hợp trong danh sách của sự kiện này.</td></tr>`;
  } else {
    tbody.innerHTML = rows
      .map((a, idx) => {
        const st = getAttendanceStatusInfo(a);
        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(a.studentCode)}</td>
            <td>${escapeHtml(a.name)}</td>
            <td>${escapeHtml(a.className || "-")}</td>
            <td><strong>${escapeHtml(a.ticketCode)}</strong></td>
            <td>Vào: ${escapeHtml(a.checkInAt || "--:--")} · Hoàn thành: ${escapeHtml(a.checkOutAt || "--:--")}</td>
            <td><span class="status-badge ${st.cls}">${escapeHtml(st.text)}</span></td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn-outline btn-sm" data-mark-in="${escapeHtml(a.ticketCode)}">Vào</button>
                <button type="button" class="btn-navy btn-sm" data-mark-out="${escapeHtml(a.ticketCode)}">Hoàn thành</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  tbody.querySelectorAll("[data-mark-in]").forEach((btn) => {
    btn.addEventListener("click", () => processAttendance(btn.dataset.markIn, "IN"));
  });
  tbody.querySelectorAll("[data-mark-out]").forEach((btn) => {
    btn.addEventListener("click", () => processAttendance(btn.dataset.markOut, "OUT"));
  });

  panel?.classList.remove("hidden");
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

document.getElementById("close-attendees-btn")?.addEventListener("click", () => {
  selectedOrganizerEventId = null;
  document.getElementById("attendees-panel")?.classList.add("hidden");
});

document.getElementById("quick-add-attendee-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!selectedOrganizerEventId) return;
  const ev = appState.events.find((item) => item.id === selectedOrganizerEventId);
  if (!ev) return;

  const studentCode = document.getElementById("quick-msv-input")?.value.trim() || "";
  const name = document.getElementById("quick-name-input")?.value.trim() || "";
  const className = document.getElementById("quick-class-input")?.value.trim() || "";
  if (!studentCode || !name || !className) return;

  ev.attendees = ev.attendees || [];
  if (ev.attendees.some((a) => a.studentCode.toLowerCase() === studentCode.toLowerCase())) {
    showToast("Sinh viên này đã có trong sự kiện.");
    return;
  }

  const ticketCode = buildTicketCode(ev, studentCode);
  ev.attendees.push({
    studentCode,
    name,
    className,
    ticketCode,
    checkedIn: false,
    checkInAt: "",
    checkOutAt: ""
  });
  ev.registered += 1;
  appState.registrations.push({
    eventId: ev.id,
    studentCode,
    ticketCode,
    checkedIn: false,
    checkInAt: "",
    checkOutAt: ""
  });

  addLog(`Thêm SV ${studentCode} (${name}) vào "${ev.title}" — mã QR: ${ticketCode}.`);
  saveState();
  e.target.reset();
  renderAll();
  openAttendeesPanel(ev.id);
  showToast(`Đã thêm sinh viên! Mã QR: ${ticketCode}`);
});

/* ==================== DASHBOARD QUẢN TRỊ ==================== */
function renderAdminDashboard() {
  const approved = appState.events.filter((e) => e.status === "APPROVED").length;
  const pendingEvents = appState.events.filter((e) => e.status === "PENDING");
  const totalReg = appState.events.reduce((s, e) => s + e.registered, 0);
  const totalChecked = appState.events.reduce((s, e) => s + (e.checkedIn || 0), 0);
  const rate = totalReg > 0 ? Math.min(100, Math.round((totalChecked / totalReg) * 100)) : 0;

  document.getElementById("kpi-approved").textContent = approved;
  document.getElementById("kpi-pending").textContent = pendingEvents.length;
  document.getElementById("kpi-registered").textContent = totalReg;
  document.getElementById("kpi-checkin-rate").textContent = `${rate}%`;

  const pendingBox = document.getElementById("pending-events-list");
  if (pendingBox) {
    if (!pendingEvents.length) {
      pendingBox.innerHTML = `<p class="card-sub">Không có sự kiện nào đang chờ duyệt.</p>`;
    } else {
      pendingBox.innerHTML = pendingEvents
        .map(
          (ev) => `
            <div class="pending-item">
              <div>
                <strong>${escapeHtml(ev.title)}</strong>
                <div class="ticket-sub">${escapeHtml(ev.category)} · ${escapeHtml(formatShortDate(ev.date))} · ${escapeHtml(ev.location)} · ${ev.capacity} chỗ</div>
              </div>
              <div class="row-actions">
                <button type="button" class="btn-navy btn-sm" data-approve-ev="${ev.id}">Duyệt</button>
                <button type="button" class="btn-outline btn-sm" data-reject-ev="${ev.id}">Từ chối</button>
              </div>
            </div>
          `
        )
        .join("");

      pendingBox.querySelectorAll("[data-approve-ev]").forEach((btn) => {
        btn.addEventListener("click", () => decideEvent(Number(btn.dataset.approveEv), "APPROVED"));
      });
      pendingBox.querySelectorAll("[data-reject-ev]").forEach((btn) => {
        btn.addEventListener("click", () => decideEvent(Number(btn.dataset.rejectEv), "REJECTED"));
      });
    }
  }

  const catStats = document.getElementById("category-stats-list");
  if (catStats) {
    catStats.innerHTML = appState.categories
      .map((cat) => {
        const sum = appState.events.filter((e) => e.category === cat).reduce((acc, e) => acc + e.registered, 0);
        return `<div class="pending-item"><span>${escapeHtml(cat)}</span><strong>${sum} lượt</strong></div>`;
      })
      .join("");
  }

  const catTags = document.getElementById("category-tags-list");
  if (catTags) {
    catTags.innerHTML = appState.categories
      .map(
        (c, i) => `<span class="tag-chip">${escapeHtml(c)} <button type="button" data-del-cat="${i}">×</button></span>`
      )
      .join("");
    catTags.querySelectorAll("[data-del-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.categories.splice(Number(btn.dataset.delCat), 1);
        saveState();
        renderAll();
      });
    });
  }

  const locTags = document.getElementById("location-tags-list");
  if (locTags) {
    locTags.innerHTML = appState.locations
      .map(
        (l, i) => `<span class="tag-chip">${escapeHtml(l)} <button type="button" data-del-loc="${i}">×</button></span>`
      )
      .join("");
    locTags.querySelectorAll("[data-del-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.locations.splice(Number(btn.dataset.delLoc), 1);
        saveState();
        renderAll();
      });
    });
  }

  const logList = document.getElementById("audit-log-list");
  if (logList) {
    logList.innerHTML = appState.logs
      .map((item) => `<div class="audit-item"><span>${escapeHtml(item.text)}</span><span class="ticket-sub">${escapeHtml(item.time)}</span></div>`)
      .join("");
  }
}

function decideEvent(eventId, status) {
  const ev = appState.events.find((e) => e.id === eventId);
  if (!ev) return;
  ev.status = status;
  addLog(`${status === "APPROVED" ? "Duyệt" : "Từ chối"} sự kiện "${ev.title}".`);
  saveState();
  renderAll();
  showToast(status === "APPROVED" ? "Đã duyệt sự kiện." : "Đã từ chối sự kiện.");
}

document.getElementById("add-category-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("new-category-input");
  const val = input?.value.trim() || "";
  if (!val || appState.categories.includes(val)) return;
  appState.categories.push(val);
  input.value = "";
  saveState();
  renderAll();
});

document.getElementById("add-location-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("new-location-input");
  const val = input?.value.trim() || "";
  if (!val || appState.locations.includes(val)) return;
  appState.locations.push(val);
  input.value = "";
  saveState();
  renderAll();
});

/* ==================== XUẤT CSV ==================== */
function exportEventsCsv(filename) {
  const rows = [["ID", "Ten su kien", "Loai", "Ngay", "Dia diem", "Da dang ky", "Suc chua", "Trang thai"]];
  appState.events.forEach((e) => {
    rows.push([e.id, e.title, e.category, e.date, e.location, e.registered, e.capacity, e.status]);
  });
  const csvContent = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById("export-org-csv-btn")?.addEventListener("click", () => exportEventsCsv("su-kien-btc.csv"));
document.getElementById("export-admin-csv-btn")?.addEventListener("click", () => exportEventsCsv("bao-cao-su-kien-hpu.csv"));

/* ==================== RENDER TỔNG ==================== */
document.getElementById("search-input")?.addEventListener("input", renderStudentDashboard);
document.getElementById("student-status-filter")?.addEventListener("change", renderStudentDashboard);

function renderAll() {
  renderStudentDashboard();
  renderOrganizerDashboard();
  renderAdminDashboard();
}

updateAuthScreen();
pullAttendanceFromCloud();
setInterval(pullAttendanceFromCloud, 5000);