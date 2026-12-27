const API_BASE = "/api/v1/recipes";

const state = {
  recipes: [],
  editingId: null,
  viewingRecipe: null,
  deletingRecipe: null,
  searchTimer: null,
};

const els = {
  grid: document.getElementById("recipeGrid"),
  empty: document.getElementById("emptyState"),
  emptyMsg: document.getElementById("emptyMessage"),
  statTotal: document.getElementById("statTotal"),
  statAvgTime: document.getElementById("statAvgTime"),
  statCategories: document.getElementById("statCategories"),
  search: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  sortSelect: document.getElementById("sortSelect"),
  formModal: document.getElementById("formModal"),
  formModalTitle: document.getElementById("formModalTitle"),
  recipeForm: document.getElementById("recipeForm"),
  formErrorBox: document.getElementById("formErrorBox"),
  saveBtn: document.getElementById("saveRecipeBtn"),
  viewModal: document.getElementById("viewModal"),
  deleteModal: document.getElementById("deleteModal"),
  deleteRecipeName: document.getElementById("deleteRecipeName"),
  toast: document.getElementById("toast"),
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add("hidden"), 2800);
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) return;
    const payload = await res.json();
    const { total, average_total_time_minutes, by_category } = payload.data;
    els.statTotal.textContent = total;
    els.statAvgTime.textContent = `${average_total_time_minutes} min`;
    els.statCategories.textContent = Object.keys(by_category || {}).length;
  } catch {
    // Keep previous stats if offline
  }
}

async function fetchRecipes() {
  const params = new URLSearchParams();
  const search = els.search.value.trim();
  const category = els.categoryFilter.value;
  const [sort, order] = els.sortSelect.value.split(":");

  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (sort) params.set("sort", sort);
  if (order) params.set("order", order);

  try {
    const res = await fetch(`${API_BASE}?${params.toString()}`);
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || "Failed to load recipes.");
    state.recipes = payload.data || [];
    renderRecipes();
  } catch (err) {
    showToast(err.message);
  }
}

function renderRecipes() {
  const hasFilter = Boolean(els.search.value.trim() || els.categoryFilter.value);

  if (state.recipes.length === 0) {
    els.grid.innerHTML = "";
    els.emptyMsg.textContent = hasFilter
      ? "No recipes match your search or category filter."
      : "Start building your collection by adding your first recipe.";
    els.empty.classList.remove("hidden");
    return;
  }

  els.empty.classList.add("hidden");
  els.grid.innerHTML = state.recipes
    .map((recipe) => {
      const totalTime = recipe.prep_time + recipe.cook_time;
      return `
        <article class="recipe-card">
          <div class="card-top">
            <span class="badge">${escapeHtml(recipe.category)}</span>
            <span class="ingredient-count">${recipe.ingredients.length} ingredients</span>
          </div>
          <h2 class="card-title">${escapeHtml(recipe.name)}</h2>
          <p class="card-desc">${escapeHtml(recipe.description)}</p>
          <div class="card-meta">
            <span class="chip">Prep ${recipe.prep_time}m</span>
            <span class="chip">Cook ${recipe.cook_time}m</span>
            <span class="chip">Total ${totalTime}m</span>
            <span class="chip">${recipe.servings} servings</span>
          </div>
          <div class="card-actions">
            <button class="btn btn-primary btn-sm" type="button" data-action="view" data-id="${escapeHtml(recipe.id)}">View</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="edit" data-id="${escapeHtml(recipe.id)}">Edit</button>
            <button class="btn btn-danger-outline btn-sm" type="button" data-action="delete" data-id="${escapeHtml(recipe.id)}">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function clearFormError() {
  els.formErrorBox.innerHTML = "";
  els.formErrorBox.classList.add("hidden");
}

function showFormError(message, errors = []) {
  const list = errors.length
    ? `<ul>${errors.map((e) => `<li><strong>${escapeHtml(e.field)}:</strong> ${escapeHtml(e.message)}</li>`).join("")}</ul>`
    : "";
  els.formErrorBox.innerHTML = `<strong>${escapeHtml(message)}</strong>${list}`;
  els.formErrorBox.classList.remove("hidden");
}

function openFormModal(recipe = null) {
  clearFormError();
  if (recipe) {
    state.editingId = recipe.id;
    els.formModalTitle.textContent = "Edit Recipe";
    els.saveBtn.textContent = "Save Changes";
    document.getElementById("recipeName").value = recipe.name;
    document.getElementById("recipeCategory").value = recipe.category;
    document.getElementById("recipeDescription").value = recipe.description;
    document.getElementById("recipePrep").value = recipe.prep_time;
    document.getElementById("recipeCook").value = recipe.cook_time;
    document.getElementById("recipeServings").value = recipe.servings;
    document.getElementById("recipeIngredients").value = recipe.ingredients.join("\n");
    document.getElementById("recipeInstructions").value = recipe.instructions;
  } else {
    state.editingId = null;
    els.formModalTitle.textContent = "Add Recipe";
    els.saveBtn.textContent = "Save Recipe";
    els.recipeForm.reset();
  }
  els.formModal.classList.remove("hidden");
  document.getElementById("recipeName").focus();
}

function closeFormModal() {
  els.formModal.classList.add("hidden");
  state.editingId = null;
}

function openViewModal(recipe) {
  state.viewingRecipe = recipe;
  document.getElementById("viewCategory").textContent = recipe.category;
  document.getElementById("viewTitle").textContent = recipe.name;
  document.getElementById("viewDescription").textContent = recipe.description;
  document.getElementById("viewPrep").textContent = `${recipe.prep_time} min`;
  document.getElementById("viewCook").textContent = `${recipe.cook_time} min`;
  document.getElementById("viewTotal").textContent = `${recipe.prep_time + recipe.cook_time} min`;
  document.getElementById("viewServings").textContent = `${recipe.servings}`;
  document.getElementById("viewIngredients").innerHTML = recipe.ingredients
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
  document.getElementById("viewInstructions").textContent = recipe.instructions;
  document.getElementById("viewDates").textContent =
    `Created: ${formatDate(recipe.created_at)}  •  Updated: ${formatDate(recipe.updated_at)}`;
  els.viewModal.classList.remove("hidden");
}

function closeViewModal() {
  els.viewModal.classList.add("hidden");
  state.viewingRecipe = null;
}

function openDeleteModal(recipe) {
  state.deletingRecipe = recipe;
  els.deleteRecipeName.textContent = recipe.name;
  els.deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
  els.deleteModal.classList.add("hidden");
  state.deletingRecipe = null;
}

async function handleFormSubmit(event) {
  event.preventDefault();
  clearFormError();

  const ingredients = document
    .getElementById("recipeIngredients")
    .value.split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const payload = {
    name: document.getElementById("recipeName").value,
    category: document.getElementById("recipeCategory").value,
    description: document.getElementById("recipeDescription").value,
    prep_time: Number(document.getElementById("recipePrep").value),
    cook_time: Number(document.getElementById("recipeCook").value),
    servings: Number(document.getElementById("recipeServings").value),
    ingredients,
    instructions: document.getElementById("recipeInstructions").value,
  };

  const isEdit = Boolean(state.editingId);
  const url = isEdit ? `${API_BASE}/${state.editingId}` : API_BASE;
  const method = isEdit ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) {
      showFormError(body.message || "Could not save recipe.", body.errors || []);
      return;
    }

    closeFormModal();
    showToast(isEdit ? "Recipe updated!" : "Recipe added!");
    await Promise.all([fetchRecipes(), fetchStats()]);
  } catch {
    showFormError("Network error. Make sure the CookCraft API server is running.");
  }
}

async function confirmDelete() {
  if (!state.deletingRecipe) return;
  const { id, name } = state.deletingRecipe;

  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    const body = await res.json();
    if (!res.ok) {
      showToast(body.message || "Failed to delete recipe.");
      return;
    }
    closeDeleteModal();
    showToast(`Deleted "${name}".`);
    await Promise.all([fetchRecipes(), fetchStats()]);
  } catch {
    showToast("Network error. Could not delete recipe.");
  }
}

// Event bindings
document.getElementById("openAddBtn").addEventListener("click", () => openFormModal());
document.getElementById("emptyAddBtn").addEventListener("click", () => openFormModal());
document.getElementById("closeFormBtn").addEventListener("click", closeFormModal);
document.getElementById("cancelFormBtn").addEventListener("click", closeFormModal);
document.getElementById("closeViewBtn").addEventListener("click", closeViewModal);
document.getElementById("viewCloseFooterBtn").addEventListener("click", closeViewModal);
document.getElementById("viewEditBtn").addEventListener("click", () => {
  const recipe = state.viewingRecipe;
  closeViewModal();
  if (recipe) openFormModal(recipe);
});
document.getElementById("closeDeleteBtn").addEventListener("click", closeDeleteModal);
document.getElementById("cancelDeleteBtn").addEventListener("click", closeDeleteModal);
document.getElementById("confirmDeleteBtn").addEventListener("click", confirmDelete);
els.recipeForm.addEventListener("submit", handleFormSubmit);

els.grid.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  const recipe = state.recipes.find((r) => r.id === btn.dataset.id);
  if (!recipe) return;
  if (btn.dataset.action === "view") openViewModal(recipe);
  if (btn.dataset.action === "edit") openFormModal(recipe);
  if (btn.dataset.action === "delete") openDeleteModal(recipe);
});

els.search.addEventListener("input", () => {
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(fetchRecipes, 180);
});
els.categoryFilter.addEventListener("change", fetchRecipes);
els.sortSelect.addEventListener("change", fetchRecipes);

// Close modals on Escape or clicking backdrop
[els.formModal, els.viewModal, els.deleteModal].forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.classList.add("hidden");
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeFormModal();
    closeViewModal();
    closeDeleteModal();
  }
});

// Initial load
Promise.all([fetchRecipes(), fetchStats()]);
