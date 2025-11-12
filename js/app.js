const badges = window.BADGES || [];
const STORAGE_KEY = "peak_badge_progress_v1";

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    console.error("Failed to load progress:", e);
    return {};
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error("Failed to save progress:", e);
  }
}

let progress = loadProgress();
let currentFilter = "all";
let currentSearch = "";

const badgeListEl = document.getElementById("badgeList");
const statsEl = document.getElementById("stats");
const emptyStateEl = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const resetButton = document.getElementById("resetButton");

function applyFilterAndSearch(list) {
  const search = currentSearch.trim().toLowerCase();

  return list.filter((b) => {
    const completed = !!progress[b.id];

    if (currentFilter === "unlocked" && !completed) return false;
    if (currentFilter === "locked" && completed) return false;
    if (currentFilter === "original" && !b.original) return false;
    if (currentFilter === "nonoriginal" && b.original) return false;

    if (search) {
      const haystack = (
        (b.name || "") +
        " " +
        (b.criteria || "") +
        " " +
        (b.reward || "")
      ).toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    return true;
  });
}

function updateStats() {
  const total = badges.length;
  const completedCount = badges.reduce(
    (acc, b) => acc + (progress[b.id] ? 1 : 0),
    0
  );
  const percent = total ? Math.round((completedCount / total) * 100) : 0;

  const originalBadges = badges.filter((b) => b.original);
  const originalTotal = originalBadges.length;
  const originalCompleted = originalBadges.reduce(
    (acc, b) => acc + (progress[b.id] ? 1 : 0),
    0
  );

  statsEl.innerHTML = `
    <div><strong>${completedCount}</strong> / ${total} badges completed (${percent}%)</div>
    <div class="stats-pill">
      Original badges: <strong>${originalCompleted}</strong> / ${originalTotal}
      ${
        originalTotal > 0 && originalCompleted === originalTotal
          ? " – 👑 Crown unlocked!"
          : ""
      }
    </div>
    <div class="stats-pill">
      Filter: <strong>${
        filterSelect.options[filterSelect.selectedIndex].text
      }</strong>
    </div>
  `;
}

function renderBadges() {
  const visible = applyFilterAndSearch(badges);
  badgeListEl.innerHTML = "";

  if (visible.length === 0) {
    emptyStateEl.style.display = "block";
  } else {
    emptyStateEl.style.display = "none";
  }

  visible.forEach((b) => {
    const card = document.createElement("article");
    card.className = "badge-card" + (progress[b.id] ? " completed" : "");
    card.dataset.badgeId = b.id;

    card.innerHTML = `
      <div class="badge-header">
        <div class="badge-main">
          <input type="checkbox" ${progress[b.id] ? "checked" : ""} />
          <div>
            <div class="badge-name">${b.name}</div>
            <div class="badge-meta">
              ${b.original ? '<span class="tag tag-original">Original</span>' : ""}
            </div>
          </div>
        </div>
      </div>
      <p class="badge-criteria">${b.criteria || ""}</p>
      <p class="badge-reward">
        <strong>Reward:</strong> ${b.reward || "—"}
      </p>
    `;

    const checkbox = card.querySelector("input[type='checkbox']");
    checkbox.addEventListener("change", () => {
      progress[b.id] = checkbox.checked;
      saveProgress(progress);
      updateStats();
      renderBadges();
    });

    badgeListEl.appendChild(card);
  });

  updateStats();
}

// Events
searchInput.addEventListener("input", () => {
  currentSearch = searchInput.value;
  renderBadges();
});

filterSelect.addEventListener("change", () => {
  currentFilter = filterSelect.value;
  renderBadges();
});

resetButton.addEventListener("click", () => {
  if (!confirm("Reset all badge progress in this browser?")) return;
  progress = {};
  saveProgress(progress);
  renderBadges();
});

// Initial render
renderBadges();
