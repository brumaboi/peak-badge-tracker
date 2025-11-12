// js/app.v1.js  ← use this for the first commit (name it app.js in your repo)
const badges = window.BADGES || [];

let progress = {};                // in-memory only
let currentFilter = "all";        // not used yet
let currentSearch = "";           // not used yet

const badgeListEl = document.getElementById("badgeList");
const statsEl = document.getElementById("stats");
const emptyStateEl = document.getElementById("emptyState"); // not used yet
const searchInput = document.getElementById("searchInput"); // not used yet
const filterSelect = document.getElementById("filterSelect"); // not used yet
const resetButton = document.getElementById("resetButton"); // not used yet

function updateStats() {
  const total = badges.length;
  const completedCount = badges.reduce((acc, b) => acc + (progress[b.id] ? 1 : 0), 0);
  const percent = total ? Math.round((completedCount / total) * 100) : 0;

  const originalBadges = badges.filter((b) => b.original);
  const originalTotal = originalBadges.length;
  const originalCompleted = originalBadges.reduce((acc, b) => acc + (progress[b.id] ? 1 : 0), 0);

  statsEl.innerHTML = `
    <div><strong>${completedCount}</strong> / ${total} badges completed (${percent}%)</div>
    <div class="stats-pill">Original badges: <strong>${originalCompleted}</strong> / ${originalTotal}</div>
  `;
}

function renderBadges() {
  badgeListEl.innerHTML = "";

  badges.forEach((b) => {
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
      <p class="badge-reward"><strong>Reward:</strong> ${b.reward || "—"}</p>
    `;

    const checkbox = card.querySelector("input[type='checkbox']");
    checkbox.addEventListener("change", () => {
      progress[b.id] = checkbox.checked;
      updateStats();
      renderBadges();
    });

    badgeListEl.appendChild(card);
  });

  updateStats();
}

renderBadges();

