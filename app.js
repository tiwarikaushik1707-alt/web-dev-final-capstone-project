const STORAGE_KEY = "job-application-tracker-records";

const statuses = [
  "Saved",
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
];

const boardStatuses = ["Saved", "Applied", "Screening", "Interview"];
const priorityWeight = { High: 3, Medium: 2, Low: 1 };

const demoApplications = [
  {
    id: createId(),
    company: "Northstar Systems",
    role: "Frontend Developer",
    location: "Bengaluru / Hybrid",
    source: "LinkedIn",
    status: "Interview",
    priority: "High",
    appliedDate: "2026-04-24",
    followUpDate: "2026-05-06",
    interviewDate: "2026-05-08T10:30",
    salary: "10-14 LPA",
    link: "https://example.com/jobs/frontend-developer",
    notes: "Prepare React performance examples and portfolio walkthrough.",
    updatedAt: new Date().toISOString(),
  },
  {
    id: createId(),
    company: "Cedar Finance",
    role: "UI Engineer Intern",
    location: "Remote",
    source: "Referral",
    status: "Applied",
    priority: "Medium",
    appliedDate: "2026-04-29",
    followUpDate: "2026-05-09",
    interviewDate: "",
    salary: "Stipend based",
    link: "https://example.com/jobs/ui-engineer",
    notes: "Sent resume and GitHub portfolio through employee referral.",
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: createId(),
    company: "PixelWave Labs",
    role: "Junior Web Developer",
    location: "Pune",
    source: "Campus Drive",
    status: "Offer",
    priority: "High",
    appliedDate: "2026-04-12",
    followUpDate: "",
    interviewDate: "",
    salary: "8 LPA",
    link: "https://example.com/jobs/junior-web-developer",
    notes: "Offer received. Compare joining date and training details.",
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: createId(),
    company: "MetroCloud",
    role: "Full Stack Trainee",
    location: "Hyderabad",
    source: "Naukri",
    status: "Screening",
    priority: "Low",
    appliedDate: "2026-04-20",
    followUpDate: "2026-05-05",
    interviewDate: "",
    salary: "6-8 LPA",
    link: "https://example.com/jobs/full-stack-trainee",
    notes: "HR asked for availability and updated transcript.",
    updatedAt: new Date(Date.now() - 259200000).toISOString(),
  },
];

const state = {
  applications: loadApplications(),
  view: "dashboard",
  filters: {
    search: "",
    status: "all",
    priority: "all",
    sort: "updated-desc",
  },
};

const els = {
  viewTitle: document.querySelector("#viewTitle"),
  navItems: document.querySelectorAll(".nav-item"),
  views: document.querySelectorAll(".view"),
  openFormBtn: document.querySelector("#openFormBtn"),
  exportCsvBtn: document.querySelector("#exportCsvBtn"),
  seedDataBtn: document.querySelector("#seedDataBtn"),
  dialog: document.querySelector("#applicationDialog"),
  form: document.querySelector("#applicationForm"),
  formTitle: document.querySelector("#formTitle"),
  closeFormBtn: document.querySelector("#closeFormBtn"),
  cancelBtn: document.querySelector("#cancelBtn"),
  deleteBtn: document.querySelector("#deleteBtn"),
  applicationId: document.querySelector("#applicationId"),
  companyInput: document.querySelector("#companyInput"),
  roleInput: document.querySelector("#roleInput"),
  locationInput: document.querySelector("#locationInput"),
  sourceInput: document.querySelector("#sourceInput"),
  statusInput: document.querySelector("#statusInput"),
  priorityInput: document.querySelector("#priorityInput"),
  appliedDateInput: document.querySelector("#appliedDateInput"),
  followUpDateInput: document.querySelector("#followUpDateInput"),
  interviewDateInput: document.querySelector("#interviewDateInput"),
  salaryInput: document.querySelector("#salaryInput"),
  linkInput: document.querySelector("#linkInput"),
  notesInput: document.querySelector("#notesInput"),
  searchInput: document.querySelector("#searchInput"),
  statusFilter: document.querySelector("#statusFilter"),
  priorityFilter: document.querySelector("#priorityFilter"),
  sortSelect: document.querySelector("#sortSelect"),
  applicationsTable: document.querySelector("#applicationsTable"),
  emptyApplications: document.querySelector("#emptyApplications"),
  emptyInterviews: document.querySelector("#emptyInterviews"),
  interviewGrid: document.querySelector("#interviewGrid"),
  kanbanBoard: document.querySelector("#kanbanBoard"),
  upcomingList: document.querySelector("#upcomingList"),
  statusChart: document.querySelector("#statusChart"),
  sourceReport: document.querySelector("#sourceReport"),
  metricTotal: document.querySelector("#metricTotal"),
  metricInterviews: document.querySelector("#metricInterviews"),
  metricOffers: document.querySelector("#metricOffers"),
  metricResponse: document.querySelector("#metricResponse"),
  nextFollowUpTitle: document.querySelector("#nextFollowUpTitle"),
  nextFollowUpMeta: document.querySelector("#nextFollowUpMeta"),
};

function loadApplications() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.applications));
}

function formatDate(value, options = {}) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

function normalize(value) {
  return String(value || "").toLowerCase().trim();
}

function createId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `app-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function statusClass(status) {
  return normalize(status).replace(/\s+/g, "-");
}

function getFilteredApplications() {
  const search = normalize(state.filters.search);

  return [...state.applications]
    .filter((app) => {
      const haystack = normalize(
        `${app.company} ${app.role} ${app.location} ${app.source} ${app.notes}`
      );
      const matchesSearch = !search || haystack.includes(search);
      const matchesStatus =
        state.filters.status === "all" || app.status === state.filters.status;
      const matchesPriority =
        state.filters.priority === "all" || app.priority === state.filters.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      if (state.filters.sort === "applied-desc") {
        return new Date(b.appliedDate || 0) - new Date(a.appliedDate || 0);
      }
      if (state.filters.sort === "company-asc") {
        return a.company.localeCompare(b.company);
      }
      if (state.filters.sort === "priority-desc") {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
    });
}

function renderNavigation() {
  els.navItems.forEach((item) => {
    const isActive = item.dataset.view === state.view;
    item.classList.toggle("active", isActive);
  });

  els.views.forEach((view) => {
    view.classList.toggle("active", view.id === `${state.view}View`);
  });

  els.viewTitle.textContent = state.view[0].toUpperCase() + state.view.slice(1);
}

function renderFilters() {
  const statusOptions = statuses
    .map((status) => `<option value="${status}">${status}</option>`)
    .join("");
  els.statusFilter.innerHTML = `<option value="all">All statuses</option>${statusOptions}`;
  els.statusInput.innerHTML = statusOptions;

  els.searchInput.value = state.filters.search;
  els.statusFilter.value = state.filters.status;
  els.priorityFilter.value = state.filters.priority;
  els.sortSelect.value = state.filters.sort;
}

function renderMetrics() {
  const total = state.applications.length;
  const interviews = state.applications.filter((app) => app.status === "Interview").length;
  const offers = state.applications.filter((app) => app.status === "Offer").length;
  const responses = state.applications.filter((app) =>
    ["Screening", "Interview", "Offer", "Rejected"].includes(app.status)
  ).length;

  els.metricTotal.textContent = total;
  els.metricInterviews.textContent = interviews;
  els.metricOffers.textContent = offers;
  els.metricResponse.textContent = total ? `${Math.round((responses / total) * 100)}%` : "0%";
}

function renderApplicationsTable() {
  const applications = getFilteredApplications();
  els.emptyApplications.classList.toggle("hidden", applications.length > 0);

  els.applicationsTable.innerHTML = applications
    .map(
      (app) => `
        <tr>
          <td class="company-cell">
            <strong>${escapeHtml(app.company)}</strong>
            <span>${escapeHtml(app.location || "Location not set")}</span>
          </td>
          <td class="role-cell">
            <strong>${escapeHtml(app.role)}</strong>
            <span>${escapeHtml(app.source || "Source not set")}</span>
          </td>
          <td><span class="pill ${statusClass(app.status)}">${app.status}</span></td>
          <td><strong class="priority-${normalize(app.priority)}">${app.priority}</strong></td>
          <td>${formatDate(app.appliedDate)}</td>
          <td>${renderNextStep(app)}</td>
          <td>
            <div class="table-actions">
              <button class="small-button" data-action="edit" data-id="${app.id}" type="button">Edit</button>
              ${
                app.link
                  ? `<a class="small-button" href="${escapeAttribute(app.link)}" target="_blank" rel="noreferrer">Open</a>`
                  : ""
              }
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderNextStep(app) {
  if (app.interviewDate) return `Interview ${formatDate(app.interviewDate, { hour: "2-digit", minute: "2-digit" })}`;
  if (app.followUpDate) return `Follow up ${formatDate(app.followUpDate)}`;
  if (app.status === "Offer") return "Review offer";
  if (app.status === "Rejected") return "Archive notes";
  return "Set next action";
}

function renderKanban() {
  els.kanbanBoard.innerHTML = boardStatuses
    .map((status) => {
      const apps = state.applications.filter((app) => app.status === status);
      const cards = apps
        .slice(0, 4)
        .map(
          (app) => `
            <article class="mini-card">
              <strong>${escapeHtml(app.company)}</strong>
              <span>${escapeHtml(app.role)}</span>
            </article>
          `
        )
        .join("");
      return `
        <section class="kanban-column">
          <h4>${status}<span>${apps.length}</span></h4>
          ${cards || '<p class="muted-text">No applications</p>'}
        </section>
      `;
    })
    .join("");
}

function renderUpcoming() {
  const upcoming = state.applications
    .flatMap((app) => {
      const items = [];
      if (app.followUpDate) {
        items.push({
          type: "Follow-up",
          date: app.followUpDate,
          title: app.company,
          detail: app.role,
        });
      }
      if (app.interviewDate) {
        items.push({
          type: "Interview",
          date: app.interviewDate,
          title: app.company,
          detail: app.role,
        });
      }
      return items;
    })
    .filter((item) => new Date(item.date) >= startOfToday())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 6);

  els.upcomingList.innerHTML = upcoming.length
    ? upcoming
        .map(
          (item) => `
            <article class="timeline-item">
              <strong>${item.type}: ${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.detail)} - ${formatDate(item.date, {
                hour: item.date.includes("T") ? "2-digit" : undefined,
                minute: item.date.includes("T") ? "2-digit" : undefined,
              })}</span>
            </article>
          `
        )
        .join("")
    : '<div class="empty-state"><h3>No upcoming actions</h3><p>Add follow-up or interview dates to stay on track.</p></div>';

  const next = upcoming[0];
  els.nextFollowUpTitle.textContent = next ? `${next.type}: ${next.title}` : "No pending tasks";
  els.nextFollowUpMeta.textContent = next
    ? `${next.detail} - ${formatDate(next.date, {
        hour: next.date.includes("T") ? "2-digit" : undefined,
        minute: next.date.includes("T") ? "2-digit" : undefined,
      })}`
    : "Add an application to begin tracking.";
}

function renderInterviews() {
  const interviews = state.applications
    .filter((app) => app.interviewDate)
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

  els.emptyInterviews.classList.toggle("hidden", interviews.length > 0);
  els.interviewGrid.innerHTML = interviews
    .map(
      (app) => `
        <article class="interview-card">
          <strong>${escapeHtml(app.company)}</strong>
          <span>${escapeHtml(app.role)} - ${escapeHtml(app.location || "Location not set")}</span>
          <div class="meta-row">
            <span class="pill interview">${formatDate(app.interviewDate, { hour: "2-digit", minute: "2-digit" })}</span>
            <span class="pill ${statusClass(app.status)}">${app.status}</span>
          </div>
          <p>${escapeHtml(app.notes || "Add preparation notes before the interview.")}</p>
          <button class="small-button" data-action="edit" data-id="${app.id}" type="button">Update notes</button>
        </article>
      `
    )
    .join("");
}

function renderReports() {
  const max = Math.max(1, ...statuses.map((status) => countByStatus(status)));
  els.statusChart.innerHTML = statuses
    .map((status) => {
      const count = countByStatus(status);
      return `
        <div class="bar-row">
          <span>${status}</span>
          <div class="bar-track" aria-hidden="true">
            <div class="bar-fill" style="width: ${(count / max) * 100}%"></div>
          </div>
          <strong>${count}</strong>
        </div>
      `;
    })
    .join("");

  const sources = state.applications.reduce((acc, app) => {
    const source = app.source || "Unspecified";
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});

  const sourceEntries = Object.entries(sources).sort((a, b) => b[1] - a[1]);
  els.sourceReport.innerHTML = sourceEntries.length
    ? sourceEntries
        .map(
          ([source, count]) => `
            <article class="source-item">
              <strong>${escapeHtml(source)}</strong>
              <span>${count} application${count === 1 ? "" : "s"}</span>
            </article>
          `
        )
        .join("")
    : '<div class="empty-state"><h3>No source data</h3><p>Add applications to compare sources.</p></div>';
}

function countByStatus(status) {
  return state.applications.filter((app) => app.status === status).length;
}

function openApplicationForm(id) {
  const app = id ? state.applications.find((item) => item.id === id) : null;
  els.form.reset();
  els.applicationId.value = app?.id || "";
  els.formTitle.textContent = app ? "Edit application" : "Add application";
  els.deleteBtn.classList.toggle("hidden", !app);

  els.companyInput.value = app?.company || "";
  els.roleInput.value = app?.role || "";
  els.locationInput.value = app?.location || "";
  els.sourceInput.value = app?.source || "";
  els.statusInput.value = app?.status || "Applied";
  els.priorityInput.value = app?.priority || "Medium";
  els.appliedDateInput.value = app?.appliedDate || new Date().toISOString().slice(0, 10);
  els.followUpDateInput.value = app?.followUpDate || "";
  els.interviewDateInput.value = app?.interviewDate || "";
  els.salaryInput.value = app?.salary || "";
  els.linkInput.value = app?.link || "";
  els.notesInput.value = app?.notes || "";
  els.dialog.showModal();
}

function handleSubmit(event) {
  event.preventDefault();
  const id = els.applicationId.value || createId();
  const existingIndex = state.applications.findIndex((app) => app.id === id);
  const record = {
    id,
    company: els.companyInput.value.trim(),
    role: els.roleInput.value.trim(),
    location: els.locationInput.value.trim(),
    source: els.sourceInput.value.trim(),
    status: els.statusInput.value,
    priority: els.priorityInput.value,
    appliedDate: els.appliedDateInput.value,
    followUpDate: els.followUpDateInput.value,
    interviewDate: els.interviewDateInput.value,
    salary: els.salaryInput.value.trim(),
    link: els.linkInput.value.trim(),
    notes: els.notesInput.value.trim(),
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    state.applications[existingIndex] = record;
  } else {
    state.applications.unshift(record);
  }

  saveApplications();
  els.dialog.close();
  render();
}

function deleteCurrentApplication() {
  const id = els.applicationId.value;
  if (!id) return;
  const app = state.applications.find((item) => item.id === id);
  const confirmed = window.confirm(`Delete ${app.company} - ${app.role}?`);
  if (!confirmed) return;
  state.applications = state.applications.filter((item) => item.id !== id);
  saveApplications();
  els.dialog.close();
  render();
}

function exportCsv() {
  const headers = [
    "Company",
    "Role",
    "Location",
    "Source",
    "Status",
    "Priority",
    "Applied Date",
    "Follow-up Date",
    "Interview Date",
    "Salary",
    "Link",
    "Notes",
  ];
  const rows = state.applications.map((app) => [
    app.company,
    app.role,
    app.location,
    app.source,
    app.status,
    app.priority,
    app.appliedDate,
    app.followUpDate,
    app.interviewDate,
    app.salary,
    app.link,
    app.notes,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `job-applications-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function seedDemoData() {
  if (state.applications.length) {
    const confirmed = window.confirm("Replace current applications with demo data?");
    if (!confirmed) return;
  }
  state.applications = demoApplications.map((app) => ({ ...app, id: createId() }));
  saveApplications();
  render();
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

function render() {
  renderNavigation();
  renderMetrics();
  renderApplicationsTable();
  renderKanban();
  renderUpcoming();
  renderInterviews();
  renderReports();
}

function bindEvents() {
  els.navItems.forEach((item) => {
    item.addEventListener("click", () => {
      state.view = item.dataset.view;
      renderNavigation();
    });
  });

  els.openFormBtn.addEventListener("click", () => openApplicationForm());
  els.closeFormBtn.addEventListener("click", () => els.dialog.close());
  els.cancelBtn.addEventListener("click", () => els.dialog.close());
  els.form.addEventListener("submit", handleSubmit);
  els.deleteBtn.addEventListener("click", deleteCurrentApplication);
  els.exportCsvBtn.addEventListener("click", exportCsv);
  els.seedDataBtn.addEventListener("click", seedDemoData);

  els.searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value;
    renderApplicationsTable();
  });
  els.statusFilter.addEventListener("change", (event) => {
    state.filters.status = event.target.value;
    renderApplicationsTable();
  });
  els.priorityFilter.addEventListener("change", (event) => {
    state.filters.priority = event.target.value;
    renderApplicationsTable();
  });
  els.sortSelect.addEventListener("change", (event) => {
    state.filters.sort = event.target.value;
    renderApplicationsTable();
  });

  document.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-action='edit']");
    if (editButton) {
      openApplicationForm(editButton.dataset.id);
    }
  });
}

renderFilters();
bindEvents();
render();
