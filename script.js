/* =============================================
   DATABASE — localStorage
============================================= */
function getDB(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}
function setDB(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
function getNextId(key) {
  const n = parseInt(localStorage.getItem(key + "_seq") || "0") + 1;
  localStorage.setItem(key + "_seq", n);
  return n;
}

/* =============================================
   NAVIGATION
============================================= */
function showSection(id, el) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".menu-item").forEach(m => m.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (el) el.classList.add("active");
  document.getElementById("breadcrumb-title").textContent =
    { dashboard:"Dashboard", events:"Events", participants:"Participants", registrations:"Registrations" }[id];

  if (id === "dashboard")     renderDashboard();
  if (id === "events")        renderEvents();
  if (id === "participants")  renderParticipants();
  if (id === "registrations") renderRegistrations();
  updateBadges();
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
}

/* =============================================
   MODALS
============================================= */
function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  clearErr("event-error");
  clearErr("participant-error");
  clearErr("reg-error");
}
function clearErr(id) { const e = document.getElementById(id); if(e) e.textContent=""; }
function showErr(id, msg) { const e = document.getElementById(id); if(e) e.textContent = msg; }

document.querySelectorAll(".modal-overlay").forEach(ov => {
  ov.addEventListener("click", e => { if (e.target === ov) ov.classList.remove("open"); });
});

/* =============================================
   TOAST
============================================= */
function toast(msg, type = "success") {
  const t = document.getElementById("toast");
  document.getElementById("toast-msg").textContent = msg;
  document.getElementById("toast-icon").textContent = type === "success" ? "✅" : "❌";
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
}

/* =============================================
   BADGES
============================================= */
function updateBadges() {
  document.getElementById("badge-events").textContent        = getDB("events").length;
  document.getElementById("badge-participants").textContent  = getDB("participants").length;
  document.getElementById("badge-registrations").textContent = getDB("registrations").length;
}

/* =============================================
   HELPERS
============================================= */
const catColors = { Tech:"#6366f1", Cultural:"#f97316", Sports:"#22c55e", Academic:"#38bdf8" };
const catEmoji  = { Tech:"💻", Cultural:"🎭", Sports:"⚽", Academic:"📚" };
const avColors  = ["#6366f1","#f97316","#22c55e","#ec4899","#f59e0b","#38bdf8"];

function catBadge(cat) {
  return `<span class="badge badge-${cat.toLowerCase()}">${catEmoji[cat]||""} ${cat}</span>`;
}
function statusBadge(s) {
  return `<span class="badge badge-${s.toLowerCase()}">${s}</span>`;
}

/* =============================================
   DASHBOARD
============================================= */
function renderDashboard() {
  const events = getDB("events");
  const parts  = getDB("participants");
  const regs   = getDB("registrations");

  document.getElementById("stat-events").textContent       = events.length;
  document.getElementById("stat-upcoming").textContent     = events.filter(e=>e.status==="Upcoming").length;
  document.getElementById("stat-participants").textContent = parts.length;
  document.getElementById("stat-regs").textContent         = regs.length;

  // Recent events
  const reEl = document.getElementById("dash-recent-events");
  if (!events.length) {
    reEl.innerHTML = `<div class="no-data"><i class="fas fa-inbox"></i><p>No events yet</p></div>`;
  } else {
    reEl.innerHTML = events.slice(-5).reverse().map(e => `
      <div class="event-list-item">
        <div class="ev-cat-dot" style="background:${catColors[e.category]}22;color:${catColors[e.category]}">
          ${catEmoji[e.category]||"🎪"}
        </div>
        <div style="flex:1;">
          <div class="ev-name">${e.name}</div>
          <div class="ev-meta"><i class="fas fa-calendar-alt"></i> ${e.date} &nbsp;·&nbsp; <i class="fas fa-map-marker-alt"></i> ${e.venue}</div>
        </div>
        ${statusBadge(e.status)}
      </div>`).join("");
  }

  // Category chart
  const cats = { Tech:0, Cultural:0, Sports:0, Academic:0 };
  events.forEach(e => { if (cats[e.category] !== undefined) cats[e.category]++; });
  const max = Math.max(...Object.values(cats), 1);
  const fills = { Tech:"linear-gradient(90deg,#6366f1,#8b5cf6)", Cultural:"linear-gradient(90deg,#f97316,#f59e0b)", Sports:"linear-gradient(90deg,#22c55e,#16a34a)", Academic:"linear-gradient(90deg,#38bdf8,#0ea5e9)" };
  document.getElementById("dash-category-chart").innerHTML =
    Object.entries(cats).map(([k,v]) => `
      <div class="cat-bar-item">
        <div class="cat-label">${k}</div>
        <div class="cat-track"><div class="cat-fill" style="width:${(v/max)*100}%;background:${fills[k]}"></div></div>
        <div class="cat-count" style="color:${catColors[k]}">${v}</div>
      </div>`).join("");

  // Latest registrations
  const pMap = {}; parts.forEach(p => pMap[p.id] = p);
  const eMap = {}; events.forEach(e => eMap[e.id] = e);
  const lrEl = document.getElementById("dash-latest-regs");
  if (!regs.length) {
    lrEl.innerHTML = `<div class="no-data"><i class="fas fa-inbox"></i><p>No registrations yet</p></div>`;
  } else {
    lrEl.innerHTML = regs.slice(-6).reverse().map((r, i) => {
      const p = pMap[r.participantId] || { name:"Unknown", dept:"—" };
      const e = eMap[r.eventId]      || { name:"Unknown Event" };
      return `
        <div class="reg-list-item">
          <div class="reg-av" style="background:${avColors[i % avColors.length]}">${p.name.charAt(0)}</div>
          <div style="flex:1;">
            <div style="font-size:.875rem;font-weight:600;">${p.name} <span style="color:var(--muted);font-weight:400;">·</span> ${p.dept}</div>
            <div style="font-size:.75rem;color:var(--muted);margin-top:2px;"><i class="fas fa-calendar-alt"></i> ${e.name} &nbsp;·&nbsp; ${r.date}</div>
          </div>
          ${statusBadge(r.status)}
        </div>`;
    }).join("");
  }
}

/* =============================================
   EVENTS — CRUD
============================================= */
let editEventId = null;
let evFilter    = "all";

function openEventModal(id = null) {
  editEventId = id;
  document.getElementById("event-modal-title").textContent = id ? "Edit Event" : "Add New Event";
  clearEventForm();
  if (id) {
    const ev = getDB("events").find(e => e.id === id);
    if (ev) {
      document.getElementById("event-name").value      = ev.name;
      document.getElementById("event-category").value  = ev.category;
      document.getElementById("event-date").value      = ev.date;
      document.getElementById("event-time").value      = ev.time || "";
      document.getElementById("event-venue").value     = ev.venue;
      document.getElementById("event-seats").value     = ev.seats || "";
      document.getElementById("event-organizer").value = ev.organizer || "";
      document.getElementById("event-status").value    = ev.status;
      document.getElementById("event-desc").value      = ev.desc || "";
    }
  }
  openModal("event-modal");
}

function clearEventForm() {
  ["event-name","event-date","event-time","event-venue","event-seats","event-organizer","event-desc"]
    .forEach(id => document.getElementById(id).value = "");
  document.getElementById("event-category").value = "";
  document.getElementById("event-status").value   = "Upcoming";
}

function saveEvent() {
  const name     = document.getElementById("event-name").value.trim();
  const category = document.getElementById("event-category").value;
  const date     = document.getElementById("event-date").value;
  const venue    = document.getElementById("event-venue").value.trim();
  if (!name)     return showErr("event-error","⚠ Event name is required.");
  if (!category) return showErr("event-error","⚠ Please select a category.");
  if (!date)     return showErr("event-error","⚠ Date is required.");
  if (!venue)    return showErr("event-error","⚠ Venue is required.");

  const ev = {
    id:        editEventId || getNextId("events"),
    name, category, date, venue,
    time:      document.getElementById("event-time").value,
    seats:     document.getElementById("event-seats").value || "N/A",
    organizer: document.getElementById("event-organizer").value.trim(),
    status:    document.getElementById("event-status").value,
    desc:      document.getElementById("event-desc").value.trim(),
  };

  let events = getDB("events");
  events = editEventId ? events.map(e => e.id === editEventId ? ev : e) : [...events, ev];
  setDB("events", events);
  closeModal("event-modal");
  renderEvents();
  renderDashboard();
  updateBadges();
  toast(editEventId ? "Event updated!" : "Event added!");
  editEventId = null;
}

function deleteEvent(id) {
  if (!confirm("Delete this event? Registrations for it will also be removed.")) return;
  setDB("events", getDB("events").filter(e => e.id !== id));
  setDB("registrations", getDB("registrations").filter(r => r.eventId !== id));
  renderEvents();
  renderDashboard();
  updateBadges();
  toast("Event deleted.", "error");
}

function filterEvents(f, el) {
  evFilter = f;
  document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
  el.classList.add("active");
  renderEvents();
}

function renderEvents() {
  let events = getDB("events");
  if (evFilter !== "all") {
    events = events.filter(e =>
      e.status === evFilter || e.category === evFilter
    );
  }

  const container = document.getElementById("events-cards");

  if (!events.length) {
    container.innerHTML = `<div class="no-data full-span"><i class="fas fa-inbox"></i><p>No events found</p></div>`;
    return;
  }

  const regs = getDB("registrations");

  container.innerHTML = events.map(e => {
    const regCount = regs.filter(r => r.eventId === e.id).length;
    const stripe = catColors[e.category] || "#6366f1";
    return `
      <div class="event-card">
        <div class="event-card-stripe" style="background:${stripe}"></div>
        <div class="event-card-body">
          <div class="event-card-top">
            <div>
              <div style="margin-bottom:6px;">${catBadge(e.category)}</div>
              <div class="event-card-title">${e.name}</div>
            </div>
            ${statusBadge(e.status)}
          </div>
          <div class="event-card-meta">
            <div class="event-meta-row"><i class="fas fa-calendar"></i> ${e.date} ${e.time ? "at "+e.time : ""}</div>
            <div class="event-meta-row"><i class="fas fa-map-marker-alt"></i> ${e.venue}</div>
            <div class="event-meta-row"><i class="fas fa-chair"></i> ${e.seats} seats</div>
            <div class="event-meta-row"><i class="fas fa-users"></i> ${regCount} registered</div>
            ${e.organizer ? `<div class="event-meta-row"><i class="fas fa-user-tie"></i> ${e.organizer}</div>` : ""}
          </div>
          ${e.desc ? `<p style="font-size:.78rem;color:var(--muted);margin-bottom:12px;line-height:1.5;">${e.desc}</p>` : ""}
          <div class="event-card-footer">
            <button class="btn btn-sm btn-edit" onclick="openEventModal(${e.id})"><i class="fas fa-edit"></i> Edit</button>
            <button class="btn btn-sm btn-del"  onclick="deleteEvent(${e.id})"><i class="fas fa-trash"></i> Delete</button>
          </div>
        </div>
      </div>`;
  }).join("");
}

/* =============================================
   PARTICIPANTS — CRUD
============================================= */
let editPartId = null;

function openParticipantModal(id = null) {
  editPartId = id;
  document.getElementById("participant-modal-title").textContent = id ? "Edit Participant" : "Add Participant";
  clearPartForm();
  if (id) {
    const p = getDB("participants").find(p => p.id === id);
    if (p) {
      document.getElementById("p-name").value  = p.name;
      document.getElementById("p-roll").value  = p.roll;
      document.getElementById("p-dept").value  = p.dept;
      document.getElementById("p-year").value  = p.year;
      document.getElementById("p-email").value = p.email || "";
      document.getElementById("p-phone").value = p.phone || "";
    }
  }
  openModal("participant-modal");
}

function clearPartForm() {
  ["p-name","p-roll","p-email","p-phone"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("p-dept").value = "";
  document.getElementById("p-year").value = "1st Year";
}

function saveParticipant() {
  const name = document.getElementById("p-name").value.trim();
  const roll = document.getElementById("p-roll").value.trim();
  const dept = document.getElementById("p-dept").value;
  if (!name) return showErr("participant-error","⚠ Name is required.");
  if (!roll) return showErr("participant-error","⚠ Roll number is required.");
  if (!dept) return showErr("participant-error","⚠ Please select a department.");

  const p = {
    id:    editPartId || getNextId("participants"),
    name, roll, dept,
    year:  document.getElementById("p-year").value,
    email: document.getElementById("p-email").value.trim(),
    phone: document.getElementById("p-phone").value.trim(),
  };

  let list = getDB("participants");
  list = editPartId ? list.map(x => x.id === editPartId ? p : x) : [...list, p];
  setDB("participants", list);
  closeModal("participant-modal");
  renderParticipants();
  renderDashboard();
  updateBadges();
  toast(editPartId ? "Participant updated!" : "Participant added!");
  editPartId = null;
}

function deleteParticipant(id) {
  if (!confirm("Delete this participant? Their registrations will also be removed.")) return;
  setDB("participants", getDB("participants").filter(p => p.id !== id));
  setDB("registrations", getDB("registrations").filter(r => r.participantId !== id));
  renderParticipants();
  renderDashboard();
  updateBadges();
  toast("Participant removed.", "error");
}

function renderParticipants(list = null) {
  const data  = list || getDB("participants");
  const tbody = document.getElementById("participants-body");
  document.getElementById("participants-count-label").textContent =
    `${data.length} Participant${data.length !== 1 ? "s" : ""}`;

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-msg"><i class="fas fa-inbox"></i> No participants yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:34px;height:34px;border-radius:9px;background:${avColors[i % avColors.length]};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:.8rem;flex-shrink:0;">${p.name.charAt(0)}</div>
          <strong>${p.name}</strong>
        </div>
      </td>
      <td><code style="background:var(--bg);padding:2px 8px;border-radius:5px;font-size:.8rem;">${p.roll}</code></td>
      <td>${p.dept}</td>
      <td>${p.year}</td>
      <td>${p.email || "—"}</td>
      <td>${p.phone || "—"}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-edit" onclick="openParticipantModal(${p.id})"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-del"  onclick="deleteParticipant(${p.id})"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`).join("");
}

function searchParticipants(val) {
  const q = val.toLowerCase();
  const res = getDB("participants").filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.roll.toLowerCase().includes(q) ||
    p.dept.toLowerCase().includes(q)
  );
  renderParticipants(res);
}

/* =============================================
   REGISTRATIONS — CRUD
============================================= */
function openRegModal() {
  const events = getDB("events");
  const parts  = getDB("participants");
  document.getElementById("reg-event").innerHTML =
    `<option value="">-- Choose Event --</option>` +
    events.map(e => `<option value="${e.id}">${e.name} (${e.date})</option>`).join("");
  document.getElementById("reg-participant").innerHTML =
    `<option value="">-- Choose Participant --</option>` +
    parts.map(p => `<option value="${p.id}">${p.name} — ${p.roll}</option>`).join("");
  openModal("reg-modal");
}

function saveRegistration() {
  const eid = parseInt(document.getElementById("reg-event").value);
  const pid = parseInt(document.getElementById("reg-participant").value);
  const st  = document.getElementById("reg-status").value;
  if (!eid) return showErr("reg-error","⚠ Please select an event.");
  if (!pid) return showErr("reg-error","⚠ Please select a participant.");

  const regs = getDB("registrations");
  if (regs.find(r => r.eventId === eid && r.participantId === pid))
    return showErr("reg-error","⚠ Already registered for this event.");

  regs.push({ id: getNextId("registrations"), eventId: eid, participantId: pid, date: new Date().toISOString().split("T")[0], status: st });
  setDB("registrations", regs);
  closeModal("reg-modal");
  renderRegistrations();
  renderDashboard();
  updateBadges();
  toast("Registration successful!");
}

function deleteRegistration(id) {
  if (!confirm("Remove this registration?")) return;
  setDB("registrations", getDB("registrations").filter(r => r.id !== id));
  renderRegistrations();
  renderDashboard();
  updateBadges();
  toast("Registration removed.", "error");
}

function renderRegistrations() {
  const regs   = getDB("registrations");
  const eMap   = {}; getDB("events").forEach(e => eMap[e.id] = e);
  const pMap   = {}; getDB("participants").forEach(p => pMap[p.id] = p);
  const tbody  = document.getElementById("registrations-body");

  if (!regs.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-msg"><i class="fas fa-inbox"></i> No registrations yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = regs.map((r, i) => {
    const p  = pMap[r.participantId] || { name:"Unknown", roll:"—" };
    const ev = eMap[r.eventId]       || { name:"Unknown Event", category:"" };
    return `
      <tr>
        <td>${i + 1}</td>
        <td>
          <div style="display:flex;align-items:center;gap:9px;">
            <div style="width:30px;height:30px;border-radius:8px;background:${avColors[i%avColors.length]};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:.75rem;flex-shrink:0;">${p.name.charAt(0)}</div>
            <strong>${p.name}</strong>
          </div>
        </td>
        <td><code style="background:var(--bg);padding:2px 8px;border-radius:5px;font-size:.78rem;">${p.roll}</code></td>
        <td>${ev.name}</td>
        <td>${r.date}</td>
        <td>${statusBadge(r.status)}</td>
        <td>
          <button class="btn btn-sm btn-del" onclick="deleteRegistration(${r.id})"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`;
  }).join("");
}

/* =============================================
   GLOBAL SEARCH
============================================= */
function globalSearch(val) {
  if (!val.trim()) return;
  const q      = val.toLowerCase();
  const events = getDB("events").filter(e =>
    e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q)
  );
  const parts  = getDB("participants").filter(p =>
    p.name.toLowerCase().includes(q) || p.roll.toLowerCase().includes(q) || p.dept.toLowerCase().includes(q)
  );
  if (events.length) {
    showSection("events", document.querySelector("[onclick*=events]"));
    // re-render filtered
    const container = document.getElementById("events-cards");
    const regs = getDB("registrations");
    container.innerHTML = events.map(e => {
      const regCount = regs.filter(r => r.eventId === e.id).length;
      const stripe = catColors[e.category] || "#6366f1";
      return `
        <div class="event-card">
          <div class="event-card-stripe" style="background:${stripe}"></div>
          <div class="event-card-body">
            <div class="event-card-top">
              <div>
                <div style="margin-bottom:6px;">${catBadge(e.category)}</div>
                <div class="event-card-title">${e.name}</div>
              </div>
              ${statusBadge(e.status)}
            </div>
            <div class="event-card-meta">
              <div class="event-meta-row"><i class="fas fa-calendar"></i> ${e.date}</div>
              <div class="event-meta-row"><i class="fas fa-map-marker-alt"></i> ${e.venue}</div>
              <div class="event-meta-row"><i class="fas fa-users"></i> ${regCount} registered</div>
            </div>
            <div class="event-card-footer">
              <button class="btn btn-sm btn-edit" onclick="openEventModal(${e.id})"><i class="fas fa-edit"></i> Edit</button>
              <button class="btn btn-sm btn-del"  onclick="deleteEvent(${e.id})"><i class="fas fa-trash"></i> Delete</button>
            </div>
          </div>
        </div>`;
    }).join("");
  } else if (parts.length) {
    showSection("participants", document.querySelector("[onclick*=participants]"));
    renderParticipants(parts);
  }
}

/* =============================================
   CLEAR ALL DATA
============================================= */
function clearAllData() {
  if (!confirm("This will DELETE all events, participants and registrations. Are you sure?")) return;
  ["events","participants","registrations"].forEach(k => localStorage.removeItem(k));
  renderDashboard();
  updateBadges();
  toast("All data cleared.", "error");
}

/* =============================================
   INIT
============================================= */
window.onload = () => {
  renderDashboard();
  updateBadges();
};