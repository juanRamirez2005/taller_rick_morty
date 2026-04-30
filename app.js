(function () {
  const API = "https://rickandmortyapi.com/api/character";
  const dom = {
    searchInput: document.getElementById("searchInput"),
    statusFilter: document.getElementById("statusFilter"),
    genderFilter: document.getElementById("genderFilter"),
    sortSelect: document.getElementById("sortSelect"),
    characters: document.getElementById("characters"),
    pagination: document.getElementById("pagination"),
    favoritesBtn: document.getElementById("favoritesBtn"),
    favCount: document.getElementById("favCount"),
    exportBtn: document.getElementById("exportBtn"),
    importBtn: document.getElementById("importBtn"),
    importFile: document.getElementById("importFile"),
    detailModalEl: document.getElementById("detailModal"),
    detailTitle: document.getElementById("detailTitle"),
    detailBody: document.getElementById("detailBody"),
    favoritesModalEl: document.getElementById("favoritesModal"),
    favoritesList: document.getElementById("favoritesList"),
    clearFavsBtn: document.getElementById("clearFavsBtn"),
    hangmanDifficulty: document.getElementById("hangmanDifficulty"),
    hangmanNewBtn: document.getElementById("hangmanNewBtn"),
    hangmanHintBtn: document.getElementById("hangmanHintBtn"),
    hangmanFigure: document.getElementById("hangmanFigure"),
    hangmanWord: document.getElementById("hangmanWord"),
    hangmanAttempts: document.getElementById("hangmanAttempts"),
    hangmanKeyboard: document.getElementById("hangmanKeyboard"),
    hangmanWrong: document.getElementById("hangmanWrong"),
    hangmanWins: document.getElementById("hangmanWins"),
    hangmanLosses: document.getElementById("hangmanLosses"),
    hangmanResultModalEl: document.getElementById("hangmanResultModal"),
    hangmanResultTitle: document.getElementById("hangmanResultTitle"),
    hangmanResultBody: document.getElementById("hangmanResultBody"),
    hangmanAddFavBtn: document.getElementById("hangmanAddFavBtn"),
  };

  const detailModal = new bootstrap.Modal(dom.detailModalEl);
  const favsModal = new bootstrap.Modal(dom.favoritesModalEl);

  let state = {
    page: 1,
    totalPages: 1,
    query: "",
    status: "",
    gender: "",
    sort: "name-asc",
    results: [],
  };
  let favorites = {};

  function loadFavorites() {
    try {
      const raw = localStorage.getItem("rm_favorites");
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }
  function saveFavorites() {
    localStorage.setItem("rm_favorites", JSON.stringify(favorites));
    renderFavCount();
  }
  function renderFavCount() {
    dom.favCount.textContent = Object.keys(favorites).length;
  }
  function pickChar(c) {
    return {
      id: c.id,
      name: c.name,
      image: c.image,
      species: c.species,
      status: c.status,
      gender: c.gender,
      origin: c.origin?.name || "",
      location: c.location?.name || "",
      url: c.url,
    };
  }

  favorites = loadFavorites();
  renderFavCount();

  function fetchCharacters() {
    dom.characters.innerHTML =
      '<div class="col-12 text-center py-5">Cargando...</div>';
    const params = new URLSearchParams();
    params.set("page", state.page);
    if (state.query) params.set("name", state.query);
    if (state.status) params.set("status", state.status);
    if (state.gender) params.set("gender", state.gender);
    fetch(API + "?" + params.toString())
      .then((res) => {
        if (!res.ok) throw res;
        return res.json();
      })
      .then((data) => {
        state.totalPages = data.info.pages;
        state.results = data.results;
        renderCharacters(state.results);
        renderPagination();
      })
      .catch((err) => {
        if (err.status === 404 || err.status === 400) {
          state.results = [];
          state.totalPages = 1;
          dom.characters.innerHTML =
            '<div class="col-12 text-center py-5">No se encontraron resultados.</div>';
          renderPagination();
        } else {
          dom.characters.innerHTML =
            '<div class="col-12 text-center py-5 text-danger">Error al cargar datos.</div>';
          console.error(err);
        }
      });
  }

  function renderCharacters(list) {
    if (!list || list.length === 0) {
      dom.characters.innerHTML =
        '<div class="col-12 text-center py-5">No hay personajes para mostrar.</div>';
      return;
    }
    const sorted = [...list];
    if (state.sort === "name-asc")
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    else sorted.sort((a, b) => b.name.localeCompare(a.name));
    dom.characters.innerHTML = sorted
      .map((c) => {
        const fav = favorites[c.id];
        const starClass = fav ? "bi-star-fill text-warning" : "bi-star";
        return `
      <div class="col-sm-6 col-md-4 col-lg-3">
        <div class="card h-100 shadow-sm">
          <img src="${c.image}" class="card-img-top" alt="${c.name}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title mb-1">${c.name}</h5>
            <p class="card-text text-muted mb-2">${c.species} · ${c.status}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <button class="btn btn-sm btn-primary details-btn" data-id="${c.id}">Ver</button>
              <button class="btn btn-sm btn-outline-secondary fav-btn" data-id="${c.id}" aria-label="fav">
                <i class="${starClass}"></i>
              </button>
            </div>
          </div>
        </div>
      </div>`;
      })
      .join("");
  }

  function renderPagination() {
    dom.pagination.innerHTML = "";
    const prevDisabled = state.page <= 1 ? "disabled" : "";
    const nextDisabled = state.page >= state.totalPages ? "disabled" : "";
    dom.pagination.innerHTML = `
      <li class="page-item ${prevDisabled}"><button class="page-link" data-action="prev">Anterior</button></li>
      <li class="page-item disabled"><span class="page-link">Página ${state.page} de ${state.totalPages}</span></li>
      <li class="page-item ${nextDisabled}"><button class="page-link" data-action="next">Siguiente</button></li>
    `;
  }

  function showDetails(id) {
    const found = state.results.find((r) => r.id == id);
    const getAndShow = found
      ? Promise.resolve(found)
      : fetch(API + "/" + id).then((r) => r.json());
    getAndShow
      .then((data) => {
        dom.detailTitle.textContent = data.name;
        dom.detailBody.innerHTML = `
        <div class="row">
          <div class="col-md-4 text-center">
            <img src="${data.image}" class="img-fluid rounded" alt="${data.name}">
          </div>
          <div class="col-md-8">
            <p><strong>Especie:</strong> ${data.species}</p>
            <p><strong>Estado:</strong> ${data.status}</p>
            <p><strong>Género:</strong> ${data.gender}</p>
            <p><strong>Origen:</strong> ${data.origin?.name || "-"}</p>
            <p><strong>Ubicación:</strong> ${data.location?.name || "-"}</p>
            <p><strong>Episodios:</strong> ${data.episode?.length || 0}</p>
            <a href="${data.url}" target="_blank" class="btn btn-sm btn-outline-secondary">Ver en API</a>
          </div>
        </div>
      `;
        detailModal.show();
      })
      .catch((err) => console.error(err));
  }

  function toggleFavorite(id) {
    if (favorites[id]) {
      delete favorites[id];
      saveFavorites();
      renderCharacters(state.results);
      renderFavoritesList();
    } else {
      const found = state.results.find((r) => r.id == id);
      if (found) {
        favorites[id] = pickChar(found);
        saveFavorites();
        renderCharacters(state.results);
        renderFavoritesList();
      } else {
        fetch(API + "/" + id)
          .then((r) => r.json())
          .then((data) => {
            favorites[data.id] = pickChar(data);
            saveFavorites();
            renderCharacters(state.results);
            renderFavoritesList();
          })
          .catch((err) => console.error(err));
      }
    }
  }

  function renderFavoritesList() {
    const items = Object.values(favorites);
    if (!items || items.length === 0) {
      dom.favoritesList.innerHTML = '<div class="p-3">No hay favoritos.</div>';
      return;
    }
    dom.favoritesList.innerHTML = items
      .map(
        (c) => `
      <div class="d-flex align-items-center gap-2 p-2 border-bottom">
        <img src="${c.image}" alt="${c.name}" width="48" height="48" class="rounded" />
        <div class="flex-grow-1">
          <div class="fw-bold">${c.name}</div>
          <div class="text-muted small">${c.species} · ${c.status}</div>
        </div>
        <div>
          <button class="btn btn-sm btn-primary view-fav-btn" data-id="${c.id}">Ver</button>
          <button class="btn btn-sm btn-outline-danger ms-1 remove-fav-btn" data-id="${c.id}">Quitar</button>
        </div>
      </div>
    `,
      )
      .join("");
  }

  function exportFavorites() {
    const data = Object.values(favorites);
    if (!data.length) return alert("No hay favoritos para exportar.");
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rm-favorites.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importFavoritesFromFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed))
          parsed.forEach((item) => {
            if (item && item.id) favorites[item.id] = pickChar(item);
          });
        else if (typeof parsed === "object" && parsed !== null)
          Object.values(parsed).forEach((item) => {
            if (item && item.id) favorites[item.id] = pickChar(item);
          });
        saveFavorites();
        renderFavoritesList();
        alert("Importación completada.");
      } catch (err) {
        alert("Archivo inválido.");
      }
    };
    reader.readAsText(file);
  }

  function clearFavorites() {
    if (!confirm("Eliminar todos los favoritos?")) return;
    favorites = {};
    saveFavorites();
    renderFavoritesList();
  }

  function debounce(fn, wait = 400) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  dom.searchInput.addEventListener(
    "input",
    debounce((e) => {
      state.query = e.target.value.trim();
      state.page = 1;
      fetchCharacters();
    }, 500),
  );
  dom.statusFilter.addEventListener("change", () => {
    state.status = dom.statusFilter.value;
    state.page = 1;
    fetchCharacters();
  });
  dom.genderFilter.addEventListener("change", () => {
    state.gender = dom.genderFilter.value;
    state.page = 1;
    fetchCharacters();
  });
  dom.sortSelect.addEventListener("change", () => {
    state.sort = dom.sortSelect.value;
    renderCharacters(state.results);
  });

  dom.pagination.addEventListener("click", (e) => {
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    if (action === "prev" && state.page > 1) {
      state.page--;
      fetchCharacters();
    }
    if (action === "next" && state.page < state.totalPages) {
      state.page++;
      fetchCharacters();
    }
  });

  dom.characters.addEventListener("click", (e) => {
    const favBtn = e.target.closest(".fav-btn");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.id);
      return;
    }
    const detailsBtn = e.target.closest(".details-btn");
    if (detailsBtn) {
      showDetails(detailsBtn.dataset.id);
      return;
    }
  });

  dom.favoritesBtn.addEventListener("click", () => {
    renderFavoritesList();
    favsModal.show();
  });
  dom.exportBtn.addEventListener("click", exportFavorites);
  dom.importBtn.addEventListener("click", () => dom.importFile.click());
  dom.importFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) importFavoritesFromFile(file);
    e.target.value = "";
  });

  dom.favoritesList.addEventListener("click", (e) => {
    const view = e.target.closest(".view-fav-btn");
    if (view) {
      showDetails(view.dataset.id);
      favsModal.hide();
      return;
    }
    const remove = e.target.closest(".remove-fav-btn");
    if (remove) {
      delete favorites[remove.dataset.id];
      saveFavorites();
      renderFavoritesList();
      renderCharacters(state.results);
      return;
    }
  });

  dom.clearFavsBtn.addEventListener("click", clearFavorites);

  // --- Hangman game implementation ---
  const hangmanModal = dom.hangmanResultModalEl
    ? new bootstrap.Modal(dom.hangmanResultModalEl)
    : null;
  const HANGMAN_PICS = [
    ``,
    `   _______
   |/      
   |       
   |       
   |        
   |
  _|___
`,
    `   _______
   |/   |  
   |   ( ) 
   |       
   |        
   |
  _|___
`,
    `   _______
   |/   |  
   |   ( ) 
   |    |  
   |    |   
   |
  _|___
`,
    `   _______
   |/   |  
   |   ( ) 
   |   /|  
   |    |   
   |
  _|___
`,
    `   _______
   |/   |  
   |   ( ) 
   |   /|\
   |    |   
   |
  _|___
`,
    `   _______
   |/   |  
   |   ( ) 
   |   /|\
   |    |   
   |   / \
  _|___
`,
  ];

  function loadHangmanStats() {
    try {
      const s = localStorage.getItem("rm_hangman_stats");
      return s ? JSON.parse(s) : { wins: 0, losses: 0 };
    } catch (e) {
      return { wins: 0, losses: 0 };
    }
  }
  function saveHangmanStats(st) {
    localStorage.setItem("rm_hangman_stats", JSON.stringify(st));
  }

  let hangmanState = {
    char: null,
    word: "",
    normalized: "",
    revealed: [],
    wrong: [],
    maxAttempts: 7,
    attemptsLeft: 7,
  };

  function updateHangmanScoreUI() {
    const s = loadHangmanStats();
    if (dom.hangmanWins) dom.hangmanWins.textContent = s.wins;
    if (dom.hangmanLosses) dom.hangmanLosses.textContent = s.losses;
  }

  function renderHangmanKeyboard() {
    if (!dom.hangmanKeyboard) return;
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    dom.hangmanKeyboard.innerHTML = letters
      .split("")
      .map(
        (l) =>
          `<button class="btn btn-outline-secondary btn-sm hangman-key" data-letter="${l}">${l}</button>`,
      )
      .join(" ");
  }

  function updateHangmanDisplay() {
    if (!dom.hangmanWord) return;
    dom.hangmanFigure &&
      (dom.hangmanFigure.textContent =
        HANGMAN_PICS[
          Math.min(hangmanState.wrong.length, HANGMAN_PICS.length - 1)
        ]);
    dom.hangmanWord.innerHTML = hangmanState.word
      .split("")
      .map((ch, i) => {
        const isLetter = /[A-Z]/.test(hangmanState.normalized[i]);
        if (isLetter)
          return `<span class="mx-1">${hangmanState.revealed[i] ? ch : "_"}</span>`;
        return `<span class="mx-1 text-muted">${ch}</span>`;
      })
      .join("");
    dom.hangmanAttempts &&
      (dom.hangmanAttempts.textContent = `Intentos: ${hangmanState.attemptsLeft}`);
    dom.hangmanWrong &&
      (dom.hangmanWrong.textContent = hangmanState.wrong.join(", "));
  }

  function revealRandomLetter() {
    const unrevealedIndexes = hangmanState.normalized
      .split("")
      .map((c, i) =>
        /^[A-Z]$/.test(c) && !hangmanState.revealed[i] ? i : null,
      )
      .filter((i) => i !== null);
    if (unrevealedIndexes.length === 0) return;
    const idx =
      unrevealedIndexes[Math.floor(Math.random() * unrevealedIndexes.length)];
    hangmanState.revealed[idx] = true;
    hangmanState.attemptsLeft = Math.max(0, hangmanState.attemptsLeft - 1);
    updateHangmanDisplay();
    checkHangmanEnd();
  }

  function checkHangmanEnd() {
    function disableHangmanKeyboard() {
      if (!dom.hangmanKeyboard) return;
      dom.hangmanKeyboard
        .querySelectorAll(".hangman-key")
        .forEach((b) => (b.disabled = true));
    }

    function revealAllHangmanLetters() {
      hangmanState.revealed = hangmanState.normalized.split("").map(() => true);
    }

    if (hangmanState.revealed.every(Boolean)) {
      const stats = loadHangmanStats();
      stats.wins++;
      saveHangmanStats(stats);
      updateHangmanScoreUI();
      disableHangmanKeyboard();
      updateHangmanDisplay();
      if (dom.hangmanResultTitle)
        dom.hangmanResultTitle.textContent = "¡Ganaste!";
      if (dom.hangmanResultBody)
        dom.hangmanResultBody.innerHTML = `<div class="text-center"><img src="${hangmanState.char?.image || ""}" class="img-fluid mb-2" style="max-height:160px"/><p>Has adivinado <strong>${hangmanState.word}</strong></p></div>`;
      hangmanModal && hangmanModal.show();
      return true;
    }

    if (hangmanState.attemptsLeft <= 0) {
      const stats = loadHangmanStats();
      stats.losses++;
      saveHangmanStats(stats);
      updateHangmanScoreUI();
      revealAllHangmanLetters();
      disableHangmanKeyboard();
      updateHangmanDisplay();
      if (dom.hangmanResultTitle)
        dom.hangmanResultTitle.textContent = "Perdiste";
      if (dom.hangmanResultBody)
        dom.hangmanResultBody.innerHTML = `<div class="text-center"><img src="${hangmanState.char?.image || ""}" class="img-fluid mb-2" style="max-height:160px"/><p>La palabra era <strong>${hangmanState.word}</strong></p></div>`;
      hangmanModal && hangmanModal.show();
      return true;
    }

    return false;
  }

  function handleHangmanLetter(letter, btnEl) {
    if (!btnEl) return;
    btnEl.disabled = true;
    if (hangmanState.normalized.includes(letter)) {
      hangmanState.normalized.split("").forEach((c, i) => {
        if (c === letter) hangmanState.revealed[i] = true;
      });
      updateHangmanDisplay();
      checkHangmanEnd();
    } else {
      if (!hangmanState.wrong.includes(letter)) {
        hangmanState.wrong.push(letter);
        hangmanState.attemptsLeft = Math.max(0, hangmanState.attemptsLeft - 1);
        updateHangmanDisplay();
        checkHangmanEnd();
      }
    }
  }

  async function fetchRandomCharacter() {
    try {
      const r = await fetch(API);
      const info = await r.json();
      const pages = info.info?.pages || 1;
      const page = Math.floor(Math.random() * pages) + 1;
      const r2 = await fetch(API + "?page=" + page);
      const data = await r2.json();
      const results = data.results || [];
      return results[Math.floor(Math.random() * results.length)];
    } catch (e) {
      console.error(e);
      return null;
    }
  }

  async function startNewHangman() {
    if (!dom.hangmanNewBtn) return;
    renderHangmanKeyboard();
    const difficulty = dom.hangmanDifficulty?.value || "medium";
    const map = { easy: 10, medium: 7, hard: 5 };
    hangmanState = {
      char: null,
      word: "",
      normalized: "",
      revealed: [],
      wrong: [],
      maxAttempts: map[difficulty] || 7,
      attemptsLeft: map[difficulty] || 7,
    };
    updateHangmanScoreUI();
    dom.hangmanKeyboard &&
      dom.hangmanKeyboard
        .querySelectorAll(".hangman-key")
        .forEach((b) => (b.disabled = false));
    const ch = await fetchRandomCharacter();
    if (!ch) {
      dom.hangmanWord.textContent = "Error al obtener personaje.";
      return;
    }
    hangmanState.char = ch;
    hangmanState.word = ch.name;
    hangmanState.normalized = ch.name.toUpperCase();
    hangmanState.revealed = hangmanState.normalized
      .split("")
      .map((c) => !/[A-Z]/.test(c));
    hangmanState.wrong = [];
    updateHangmanDisplay();
  }

  if (dom.hangmanKeyboard)
    dom.hangmanKeyboard.addEventListener("click", (e) => {
      const btn = e.target.closest(".hangman-key");
      if (!btn) return;
      const letter = btn.dataset.letter;
      handleHangmanLetter(letter, btn);
    });
  if (dom.hangmanNewBtn)
    dom.hangmanNewBtn.addEventListener("click", startNewHangman);
  if (dom.hangmanHintBtn)
    dom.hangmanHintBtn.addEventListener("click", () => {
      revealRandomLetter();
    });
  if (dom.hangmanAddFavBtn)
    dom.hangmanAddFavBtn.addEventListener("click", () => {
      if (hangmanState.char) {
        favorites[hangmanState.char.id] = pickChar(hangmanState.char);
        saveFavorites();
        renderFavoritesList();
      }
      hangmanModal && hangmanModal.hide();
    });
  updateHangmanScoreUI();
  const hangmanTabBtn = document.getElementById("hangman-tab");
  if (hangmanTabBtn)
    hangmanTabBtn.addEventListener("click", () => startNewHangman());

  // --- end Hangman ---

  function pickChar(c) {
    return {
      id: c.id,
      name: c.name,
      image: c.image,
      species: c.species,
      status: c.status,
      gender: c.gender,
      origin: c.origin?.name || "",
      location: c.location?.name || "",
      url: c.url,
    };
  }

  favorites = loadFavorites();
  renderFavCount();
  fetchCharacters();
})();
