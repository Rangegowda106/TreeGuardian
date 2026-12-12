(function () {
  "use strict";

  const App = {
    init() {
      this.applyTheme();
      this.bindGlobalEvents();
      this.renderSidebar();
      this.renderProfile();
      this.initReveal();
      this.initCounters();
      this.hideLoader();
    },
    applyTheme() {
      const saved = localStorage.getItem(TreeStorage.keys.theme) || "light";
      document.documentElement.dataset.theme = saved;
      document.querySelectorAll("[data-theme-toggle]").forEach(button => {
        button.innerHTML = saved === "dark" ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
      });
    },
    toggleTheme() {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem(TreeStorage.keys.theme, next);
      this.applyTheme();
    },
    bindGlobalEvents() {
      document.addEventListener("click", event => {
        const themeButton = event.target.closest("[data-theme-toggle]");
        if (themeButton) this.toggleTheme();
        const menu = event.target.closest("[data-menu-toggle]");
        if (menu) {
          document.querySelector(".sidebar")?.classList.toggle("open");
          document.querySelector(".sidebar-overlay")?.classList.toggle("open");
        }
        const overlay = event.target.closest(".sidebar-overlay");
        if (overlay) {
          document.querySelector(".sidebar")?.classList.remove("open");
          overlay.classList.remove("open");
        }
        const notification = event.target.closest("[data-notifications]");
        if (notification) document.querySelector(".notification-panel")?.classList.toggle("open");
        const button = event.target.closest(".btn");
        if (button) this.ripple(button, event);
      });
      window.addEventListener("scroll", () => document.querySelector(".topbar")?.classList.toggle("scrolled", window.scrollY > 20), { passive: true });
    },
    ripple(button, event) {
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.append(ripple);
      setTimeout(() => ripple.remove(), 600);
    },
    renderSidebar() {
      const active = document.body.dataset.page;
      const links = [
        ["dashboard", "dashboard.html", "fa-chart-pie", "Dashboard"],
        ["add-tree", "add-tree.html", "fa-tree-city", "Add New Tree"],
        ["my-trees", "my-trees.html", "fa-leaf", "My Trees"],
        ["tree-details", "tree-details.html", "fa-circle-info", "Tree Details"],
        ["tree-health", "tree-health.html", "fa-heart-pulse", "Tree Health"],
        ["location", "location.html", "fa-map-location-dot", "Location Map"],
        ["qr", "qr-generator.html", "fa-qrcode", "QR Generator"],
        ["reports", "reports.html", "fa-chart-column", "Reports & Analytics"],
        ["profile", "profile.html", "fa-user", "User Profile"],
        ["settings", "settings.html", "fa-gear", "Settings"]
      ];
      const nav = document.querySelector("[data-sidebar-nav]");
      if (!nav) return;
      nav.innerHTML = links.map(([key, href, icon, label]) =>
        `<a href="${href}" class="${active === key ? "active" : ""}"><i class="fa-solid ${icon}"></i>${label}</a>`
      ).join("") + '<a href="index.html"><i class="fa-solid fa-arrow-right-from-bracket"></i>Logout</a>';
    },
    renderProfile() {
      const profile = TreeStorage.getProfile();
      document.querySelectorAll("[data-profile-name]").forEach(el => el.textContent = profile.fullName || "Tree Guardian");
      document.querySelectorAll("[data-profile-photo]").forEach(el => el.src = profile.photo || "https://ui-avatars.com/api/?name=Tree+Guardian&background=0b9e62&color=fff");
    },
    initReveal() {
      const elements = document.querySelectorAll(".reveal");
      if (!("IntersectionObserver" in window)) return elements.forEach(el => el.classList.add("visible"));
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }), { threshold: .12 });
      elements.forEach(el => observer.observe(el));
    },
    initCounters() {
      document.querySelectorAll("[data-counter]").forEach(element => {
        const target = Number(element.dataset.counter) || 0;
        const duration = 900;
        const started = performance.now();
        const frame = now => {
          const progress = Math.min((now - started) / duration, 1);
          element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3))).toLocaleString();
          if (progress < 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
    },
    hideLoader() {
      const loader = document.querySelector(".spinner-overlay");
      if (!loader) return;
      setTimeout(() => {
        loader.style.opacity = "0";
        setTimeout(() => loader.remove(), 350);
      }, 350);
    },
    toast(title, message, type = "success") {
      let container = document.querySelector(".toast-container");
      if (!container) {
        container = document.createElement("div");
        container.className = "toast-container";
        document.body.append(container);
      }
      const icon = type === "error" ? "fa-circle-xmark" : type === "warning" ? "fa-triangle-exclamation" : "fa-circle-check";
      const toast = document.createElement("div");
      toast.className = `toast ${type}`;
      toast.innerHTML = `<i class="fa-solid ${icon}"></i><div><strong>${this.escape(title)}</strong><span>${this.escape(message)}</span></div>`;
      container.append(toast);
      setTimeout(() => toast.remove(), 4200);
    },
    escape(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
    },
    formatDate(value) {
      if (!value) return "Not set";
      return new Intl.DateTimeFormat(undefined, { year:"numeric", month:"short", day:"numeric" }).format(new Date(`${value}T00:00:00`));
    },
    calculateAge(date) {
      if (!date) return "Unknown";
      const birth = new Date(`${date}T00:00:00`);
      const now = new Date();
      if (birth > now) return "Future date";
      let years = now.getFullYear() - birth.getFullYear();
      let months = now.getMonth() - birth.getMonth();
      if (months < 0) { years--; months += 12; }
      return years > 0 ? `${years} yr${years === 1 ? "" : "s"}${months ? `, ${months} mo` : ""}` : `${months} mo`;
    },
    statusClass(status) {
      return `status-${String(status || "").toLowerCase().replaceAll(" ", "-")}`;
    },
    getQuery(name) {
      return new URLSearchParams(location.search).get(name);
    },
    confirmDelete(name) {
      return confirm(`Delete "${name}"? This cannot be undone.`);
    },
    createShell(title, active, content) {
      return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | TreeGuardian</title><link rel="stylesheet" href="css/style.css"><link rel="stylesheet" href="css/dashboard.css"><link rel="stylesheet" href="css/forms.css"><link rel="stylesheet" href="css/trees.css"><link rel="stylesheet" href="css/animations.css"><link rel="stylesheet" href="css/responsive.css"></head><body data-page="${active}"><div class="dashboard-shell"><aside class="sidebar"><a class="brand" href="dashboard.html"><span class="brand-mark"><i class="fa-solid fa-tree"></i></span>TreeGuardian</a><nav class="sidebar-nav" data-sidebar-nav></nav><div class="sidebar-footer"><a class="btn btn-outline btn-block" href="index.html"><i class="fa-solid fa-house"></i>Public Home</a></div></aside><div class="sidebar-overlay"></div><main class="dashboard-main"><header class="dashboard-topbar"><div style="display:flex;align-items:center;gap:12px"><button class="icon-btn menu-toggle" data-menu-toggle><i class="fa-solid fa-bars"></i></button><h1>${title}</h1></div><div class="topbar-tools"><div class="notification-wrap"><button class="icon-btn" data-notifications><i class="fa-solid fa-bell"></i><span class="notification-dot"></span></button><div class="notification-panel"><h4>Notifications</h4><div data-notification-list></div></div></div><button class="icon-btn" data-theme-toggle></button><div class="user-chip"><img data-profile-photo alt=""><span data-profile-name></span></div></div></header><div class="dashboard-content">${content}</div></main></div><div class="toast-container"></div><script src="js/storage.js"></script><script src="js/app.js"></script></body></html>`;
    }
  };

  window.TreeApp = App;
  document.addEventListener("DOMContentLoaded", () => App.init());
})();
