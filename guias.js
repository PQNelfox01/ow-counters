let guides = [];

async function initGuides(){
    const res = await fetch("./guias.json");
    guides = await res.json();
    renderGuides(guides);

    document.getElementById("guide-search").addEventListener("input", applyFilters);
    document.getElementById("guide-role").addEventListener("change", applyFilters);   
}

function applyFilters() {
    const q = document.getElementById("guide-search").value.trim().toLowerCase();
    const role = document.getElementById("guide-role").value;

    const filtered = guides.filter((g) => {
        const matchRole = role === "all" || g.role === role;
        const matchText =
            g.title.toLowerCase().includes(q) ||
            g.summary.toLowerCase().includes(q);
        return matchRole && matchText;        
    });

    renderGuides(filtered);
}

function renderGuides(list) {
    const grid = document.getElementById("guias-grid");
    if (!list.length) {
        grid.innerHTML = `<p class="empty">No se encontraron guías.</p>`;
        return;
    }

    grid.innerHTML = list
    .map(
      (g) => `
      <article class="guide-card">
        ${g.image ? `<img src="${g.image}" alt="${g.title}" loading="lazy" />` : ""}
        <div class="guide-body">
          <span class="guide-role">${g.role.toUpperCase()}</span>
          <h2>${g.title}</h2>
          <p>${g.summary}</p>
          <ul>${g.tips.map((t) => `<li>${t}</li>`).join("")}</ul>
        </div>
      </article>
    `
    )
    .join("");
}

initGuides();