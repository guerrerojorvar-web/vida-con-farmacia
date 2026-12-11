const fallbackResources = [
  {
    title: "USP–NF: estándares de calidad",
    description: "Acceso a monografías, métodos generales y estándares de referencia de la Farmacopea de Estados Unidos.",
    category: "Farmacopeas",
    source: "USP",
    url: "https://www.usp.org/",
    icon: "menu_book",
  },
  {
    title: "European Pharmacopoeia",
    description: "Consultas oficiales sobre estándares europeos, métodos analíticos y requisitos de calidad.",
    category: "Farmacopeas",
    source: "EDQM",
    url: "https://www.edqm.eu/en/european-pharmacopoeia-ph.-eur.-11th-edition",
    icon: "public",
  },
  {
    title: "Guía de caracterización de materias primas",
    description: "Criterios técnicos para revisar identidad, pureza, trazabilidad y documentación de proveedores.",
    category: "Materia prima",
    source: "PharmaSalud",
    url: "#contacto",
    icon: "inventory_2",
  },
  {
    title: "Estudios de estabilidad acelerada",
    description: "Conceptos prácticos sobre condiciones, muestreo, análisis y evaluación de datos de estabilidad.",
    category: "Estabilidad",
    source: "PharmaSalud",
    url: "#contacto",
    icon: "timer",
  },
  {
    title: "Formulación magistral: guía de consulta",
    description: "Puntos clave para preparar, conservar y controlar fórmulas magistrales con trazabilidad.",
    category: "Fórmulas magistrales",
    source: "PharmaSalud",
    url: "#contacto",
    icon: "prescriptions",
  },
  {
    title: "Artículos de tecnología farmacéutica",
    description: "Selección de lecturas sobre desarrollo, evaluación de calidad y nuevas tecnologías de formulación.",
    category: "Artículos",
    source: "Biblioteca",
    url: "#contacto",
    icon: "article",
  },
];

const state = {
  resources: [...fallbackResources],
  filter: "Todos",
  query: "",
};

const resourceGrid = document.querySelector("#resource-grid");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#global-search");
const filterRow = document.querySelector("#filter-row");
const menuButton = document.querySelector("#menu-button");
const mobileNav = document.querySelector("#mobile-nav");
const themeToggle = document.querySelector("#theme-toggle");
const toast = document.querySelector("#toast");
const toastMessage = document.querySelector("#toast-message");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function sanitizeUrl(value) {
  const url = String(value || "").trim();
  return /^https?:\/\//i.test(url) || url.startsWith("#") ? url : "#";
}

function resourceCard(resource) {
  const title = escapeHtml(resource.title);
  const description = escapeHtml(resource.description);
  const category = escapeHtml(resource.category);
  const source = escapeHtml(resource.source || "Fuente técnica");
  const icon = escapeHtml(resource.icon || "science");
  const safeUrl = sanitizeUrl(resource.url);
  const url = escapeHtml(safeUrl);
  const external = /^https?:\/\//i.test(safeUrl);

  return `
    <article class="resource-card">
      <div class="resource-card-top">
        <span class="resource-icon">
          <span class="material-symbols-rounded">${icon}</span>
        </span>
        <span class="resource-category">${category}</span>
      </div>
      <h3>${title}</h3>
      <p>${description}</p>
      <div class="resource-card-bottom">
        <span class="resource-source">${source}</span>
        <a
          class="resource-link"
          href="${url}"
          ${external ? 'target="_blank" rel="noopener noreferrer"' : ""}
          aria-label="Abrir ${title}"
        >
          Consultar
          <span class="material-symbols-rounded">arrow_outward</span>
        </a>
      </div>
    </article>
  `;
}

function renderResources() {
  const query = state.query.trim().toLocaleLowerCase("es");
  const filtered = state.resources.filter((resource) => {
    const matchesFilter = state.filter === "Todos" || resource.category === state.filter;
    const searchable = `${resource.title} ${resource.description} ${resource.category} ${resource.source}`.toLocaleLowerCase("es");
    return matchesFilter && (!query || searchable.includes(query));
  });

  resourceGrid.innerHTML = filtered.map(resourceCard).join("");
  emptyState.hidden = filtered.length !== 0;
  resourceGrid.hidden = filtered.length === 0;
}

function setFilter(filter) {
  state.filter = filter;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.filter === filter);
  });
  renderResources();
}

function showToast(message) {
  toastMessage.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 3200);
}

async function loadSupabaseResources() {
  const config = window.SUPABASE_CONFIG || {};
  if (!config.url || !config.anonKey || !window.supabase) {
    return;
  }

  try {
    const client = window.supabase.createClient(config.url, config.anonKey);
    const { data, error } = await client
      .from("resources")
      .select("title,description,category,source,url,icon")
      .eq("published", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    if (Array.isArray(data) && data.length > 0) {
      state.resources = data;
      renderResources();
    }
  } catch (error) {
    console.error("No fue posible cargar recursos de Supabase:", error);
    showToast("Se muestran recursos de demostración. Revisa la conexión a Supabase.");
  }
}

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = searchInput.value;
  renderResources();
  document.querySelector("#recursos").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelectorAll("[data-search]").forEach((button) => {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.search;
    state.query = button.dataset.search;
    renderResources();
    document.querySelector("#recursos").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

filterRow.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-filter]");
  if (chip) {
    setFilter(chip.dataset.filter);
  }
});

document.querySelectorAll("[data-category-link]").forEach((link) => {
  link.addEventListener("click", () => {
    const category = link.dataset.categoryLink;
    if (category === "Artículos") {
      return;
    }
    state.query = "";
    searchInput.value = "";
    setFilter(category);
  });
});

document.querySelector("#clear-filters").addEventListener("click", () => {
  state.query = "";
  searchInput.value = "";
  setFilter("Todos");
});

menuButton.addEventListener("click", () => {
  const open = mobileNav.classList.toggle("open");
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  menuButton.querySelector(".material-symbols-rounded").textContent = open ? "close" : "menu";
});

mobileNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mobileNav.classList.remove("open");
    menuButton.querySelector(".material-symbols-rounded").textContent = "menu";
  }
});

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const icon = themeToggle.querySelector(".material-symbols-rounded");
  icon.textContent = theme === "dark" ? "light_mode" : "dark_mode";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Usar tema claro" : "Usar tema oscuro");
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#101412" : "#f7fbf8";
}

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem("pharmasalud-theme", nextTheme);
});

const savedTheme = localStorage.getItem("pharmasalud-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
applyTheme(savedTheme || preferredTheme);

document.querySelector("#year").textContent = new Date().getFullYear();
renderResources();
loadSupabaseResources();
