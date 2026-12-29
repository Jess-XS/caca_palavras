(() => {
  type Difficulty = "facil" | "medio" | "dificil";

  type Coord = {
    row: number;
    col: number;
  };

  type Direction = {
    dr: number;
    dc: number;
  };

  type DifficultyConfig = {
    label: string;
    description: string;
    gridSize: number;
    wordCount: number;
    cellFontSize: string;
    directions: Direction[];
  };

  type PlacedWord = {
    word: string;
    cells: Coord[];
    found: boolean;
    color: string;
  };

  const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
    facil: {
      label: "Fácil",
      description: "Grade 8×8 • 6 palavras • Horizontal e vertical",
      gridSize: 8,
      wordCount: 6,
      cellFontSize: "1.3rem",
      directions: [
        { dr: 0, dc: 1 },
        { dr: 1, dc: 0 },
      ],
    },
    medio: {
      label: "Médio",
      description: "Grade 11×11 • 9 palavras • Horizontal, vertical e diagonais",
      gridSize: 11,
      wordCount: 9,
      cellFontSize: "1.05rem",
      directions: [
        { dr: 0, dc: 1 },
        { dr: 1, dc: 0 },
        { dr: 1, dc: 1 },
        { dr: -1, dc: 1 },
      ],
    },
    dificil: {
      label: "Difícil",
      description: "Grade 14×14 • 12 palavras • Todas as 8 direções (inclusive invertidas)",
      gridSize: 14,
      wordCount: 12,
      cellFontSize: "0.9rem",
      directions: [
        { dr: 0, dc: 1 },
        { dr: 0, dc: -1 },
        { dr: 1, dc: 0 },
        { dr: -1, dc: 0 },
        { dr: 1, dc: 1 },
        { dr: 1, dc: -1 },
        { dr: -1, dc: 1 },
        { dr: -1, dc: -1 },
      ],
    },
  };

  const WORD_BANKS: Record<Difficulty, string[]> = {
    facil: [
      "GATO", "CASA", "BOLA", "SOLAR", "LIVRO", "NUVEM", "PEIXE", "FLOR",
      "PRAIA", "DADO", "FOGO", "MUNDO", "PATO", "VERDE", "CORAL", "TIGRE",
      "NOITE", "VENTO", "CARTA", "PEDRA", "CHAVE", "MANGA", "LIMAO", "MELAO",
      "PIANO", "TREM", "NAVIO", "URSO", "ZEBRA", "PANDA", "LOBO", "SAPO",
      "NEVE", "ROSA", "LAGO", "TORRE", "REDE", "CAFE", "BOLO", "SOPA",
    ],
    medio: [
      "PLANETA", "FLORESTA", "CACHORRO", "GUITARRA", "ESTRELA", "MONTANHA",
      "TECLADO", "OCEANOS", "GIRASSOL", "PINGUIM", "DRAGAO", "CASTELO",
      "ARCOIRIS", "COMETA", "TESOURO", "VULCAO", "CAVERNA", "TARTARUGA",
      "BORBOLETA", "FOGUETE", "CADERNO", "MOCHILA", "RELOGIO", "ESPELHO",
      "VIOLINO", "ABACAXI", "MORANGO", "COZINHA", "JARDIM", "PINTURA",
      "CAMINHO", "SILENCIO", "ENERGIA", "CRISTAL", "HORIZONTE", "MISTERIO",
      "AVENTURA", "SOLUCAO", "PROJETO", "MEMORIA",
    ],
    dificil: [
      "ASTRONOMIA", "BIBLIOTECA", "CHOCOLATE", "DINOSSAURO", "ELETRICIDADE",
      "FOTOGRAFIA", "HELICOPTERO", "IMAGINACAO", "LABIRINTO", "MATEMATICA",
      "NAVEGACAO", "ORQUESTRA", "PRIMAVERA", "QUILOMETRO", "RELAMPAGO",
      "SUBMARINO", "TECNOLOGIA", "UNIVERSO", "VELOCIDADE", "ARQUITETURA",
      "BORBOLETAS", "COMPUTADOR", "DESCOBERTA", "EQUILIBRIO", "FERRAMENTA",
      "GEOGRAFIA", "HIPOPOTAMO", "INSPIRACAO", "JORNALISMO", "LUMINOSIDADE",
      "METEORITO", "NATUREZA", "OBSERVATORIO", "PARALELEPIPEDO", "REVOLUCAO",
      "SINFONIA", "TELESCOPIO", "VULCANISMO", "ALGORITMO", "CONSTELACAO",
    ],
  };

  const FOUND_COLORS = [
    "#4ade80",
    "#38bdf8",
    "#fbbf24",
    "#f472b6",
    "#a78bfa",
    "#fb923c",
    "#2dd4bf",
    "#f87171",
    "#a3e635",
    "#60a5fa",
    "#e879f9",
    "#facc15",
  ];

  // Frequência aproximada de letras no português para preenchimento mais natural
  const FILLER_ALPHABET = "AAAAEEEEOOOSSSSRRRRIIINNNDDMMUUTTCCLLPPVVGGHHQBFZJX";

  const boardEl = document.getElementById("board") as HTMLDivElement;
  const wordListEl = document.getElementById("word-list") as HTMLUListElement;
  const difficultyDescEl = document.getElementById("difficulty-desc") as HTMLParagraphElement;
  const foundCountEl = document.getElementById("found-count") as HTMLSpanElement;
  const timerEl = document.getElementById("timer") as HTMLSpanElement;
  const hintBtn = document.getElementById("hint-btn") as HTMLButtonElement;
  const newGameBtn = document.getElementById("new-game-btn") as HTMLButtonElement;
  const playAgainBtn = document.getElementById("play-again-btn") as HTMLButtonElement;
  const winBannerEl = document.getElementById("win-banner") as HTMLDivElement;
  const winSubtitleEl = document.getElementById("win-subtitle") as HTMLSpanElement;
  const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".tab-btn"));

  let currentDifficulty: Difficulty = "facil";
  let grid: string[][] = [];
  let placedWords: PlacedWord[] = [];
  let cellElements: HTMLDivElement[][] = [];
  let isSelecting = false;
  let startCoord: Coord | null = null;
  let currentSelection: Coord[] = [];
  let elapsedSeconds = 0;
  let timerId: number | null = null;

  // Guarda palavras recentemente usadas por dificuldade para garantir sempre um jogo diferente ao reiniciar
  const recentWordsByDifficulty: Record<Difficulty, Set<string>> = {
    facil: new Set<string>(),
    medio: new Set<string>(),
    dificil: new Set<string>(),
  };

  function shuffle<T>(items: T[]): T[] {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pickFreshWords(difficulty: Difficulty, count: number, maxLength: number): string[] {
    const bank = WORD_BANKS[difficulty].filter((w) => w.length <= maxLength);
    const recent = recentWordsByDifficulty[difficulty];

    const unused = shuffle(bank.filter((w) => !recent.has(w)));
    const used = shuffle(bank.filter((w) => recent.has(w)));
    const candidates = [...unused, ...used];

    const chosen: string[] = [];
    for (const candidate of candidates) {
      if (chosen.length >= count) break;
      const overlapsSubstring = chosen.some(
        (existing) => existing.includes(candidate) || candidate.includes(existing)
      );
      if (!overlapsSubstring) {
        chosen.push(candidate);
      }
    }

    // Se já usamos quase o banco inteiro, reinicia o histórico mantendo apenas as atuais para não repetir na próxima
    if (recent.size + chosen.length >= bank.length) {
      recent.clear();
    }
    chosen.forEach((w) => recent.add(w));

    return chosen;
  }

  function canPlaceWord(
    board: string[][],
    word: string,
    row: number,
    col: number,
    dir: Direction
  ): boolean {
    const size = board.length;
    const endRow = row + dir.dr * (word.length - 1);
    const endCol = col + dir.dc * (word.length - 1);

    if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) {
      return false;
    }

    for (let i = 0; i < word.length; i++) {
      const r = row + dir.dr * i;
      const c = col + dir.dc * i;
      const existing = board[r][c];
      if (existing !== "" && existing !== word[i]) {
        return false;
      }
    }
    return true;
  }

  function generatePuzzle(difficulty: Difficulty): { grid: string[][]; words: PlacedWord[] } {
    const config = DIFFICULTIES[difficulty];
    const size = config.gridSize;

    for (let attempt = 0; attempt < 30; attempt++) {
      const board: string[][] = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => "")
      );
      const selectedWords = pickFreshWords(difficulty, config.wordCount, size).sort(
        (a, b) => b.length - a.length
      );
      const placements: PlacedWord[] = [];
      let allPlaced = true;

      for (let wIdx = 0; wIdx < selectedWords.length; wIdx++) {
        const word = selectedWords[wIdx];
        const dirs = shuffle(config.directions);
        let placed = false;

        for (let tries = 0; tries < 180 && !placed; tries++) {
          const dir = dirs[tries % dirs.length];
          const row = Math.floor(Math.random() * size);
          const col = Math.floor(Math.random() * size);

          if (canPlaceWord(board, word, row, col, dir)) {
            const cells: Coord[] = [];
            for (let i = 0; i < word.length; i++) {
              const r = row + dir.dr * i;
              const c = col + dir.dc * i;
              board[r][c] = word[i];
              cells.push({ row: r, col: c });
            }
            placements.push({
              word,
              cells,
              found: false,
              color: FOUND_COLORS[wIdx % FOUND_COLORS.length],
            });
            placed = true;
          }
        }

        if (!placed) {
          allPlaced = false;
          break;
        }
      }

      if (allPlaced) {
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (board[r][c] === "") {
              const randIdx = Math.floor(Math.random() * FILLER_ALPHABET.length);
              board[r][c] = FILLER_ALPHABET[randIdx];
            }
          }
        }
        placements.sort((a, b) => a.word.localeCompare(b.word));
        return { grid: board, words: placements };
      }
    }

    throw new Error("Não foi possível gerar o tabuleiro.");
  }

  function formatTime(totalSeconds: number): string {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function startTimer(): void {
    stopTimer();
    elapsedSeconds = 0;
    timerEl.textContent = "00:00";
    timerId = window.setInterval(() => {
      elapsedSeconds += 1;
      timerEl.textContent = formatTime(elapsedSeconds);
    }, 1000);
  }

  function stopTimer(): void {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function updateFoundCounter(): void {
    const found = placedWords.filter((w) => w.found).length;
    foundCountEl.textContent = `${found} / ${placedWords.length}`;
  }

  function getLineCoords(start: Coord, end: Coord): Coord[] {
    const dr = end.row - start.row;
    const dc = end.col - start.col;

    if (dr === 0 && dc === 0) {
      return [start];
    }

    const absR = Math.abs(dr);
    const absC = Math.abs(dc);

    let stepR = 0;
    let stepC = 0;
    let steps = 0;

    // Trava a seleção na linha reta válida mais próxima (horizontal, vertical ou diagonal 45°)
    if (absR >= absC * 2) {
      stepR = Math.sign(dr);
      steps = absR;
    } else if (absC >= absR * 2) {
      stepC = Math.sign(dc);
      steps = absC;
    } else {
      stepR = Math.sign(dr);
      stepC = Math.sign(dc);
      steps = Math.max(absR, absC);
    }

    const size = grid.length;
    const coords: Coord[] = [];
    for (let i = 0; i <= steps; i++) {
      const r = start.row + stepR * i;
      const c = start.col + stepC * i;
      if (r < 0 || r >= size || c < 0 || c >= size) break;
      coords.push({ row: r, col: c });
    }
    return coords;
  }

  function clearSelectionHighlight(): void {
    for (const coord of currentSelection) {
      cellElements[coord.row][coord.col].classList.remove("selecting");
    }
    currentSelection = [];
  }

  function applySelectionHighlight(coords: Coord[]): void {
    clearSelectionHighlight();
    currentSelection = coords;
    for (const coord of coords) {
      cellElements[coord.row][coord.col].classList.add("selecting");
    }
  }

  function getCoordFromPoint(clientX: number, clientY: number): Coord | null {
    const target = document.elementFromPoint(clientX, clientY);
    if (!target || !(target instanceof HTMLElement)) return null;
    const cell = target.closest(".cell") as HTMLElement | null;
    if (!cell || !cell.dataset.row || !cell.dataset.col) return null;
    return {
      row: Number(cell.dataset.row),
      col: Number(cell.dataset.col),
    };
  }

  function checkSelection(): void {
    if (currentSelection.length < 2) {
      clearSelectionHighlight();
      return;
    }

    const forward = currentSelection.map((c) => grid[c.row][c.col]).join("");
    const backward = forward.split("").reverse().join("");

    const match = placedWords.find(
      (entry) => !entry.found && (entry.word === forward || entry.word === backward)
    );

    if (match) {
      match.found = true;
      for (const coord of currentSelection) {
        const el = cellElements[coord.row][coord.col];
        el.classList.add("found");
        el.style.backgroundColor = match.color;
      }
      renderWordList();
      updateFoundCounter();

      if (placedWords.every((w) => w.found)) {
        stopTimer();
        const cfg = DIFFICULTIES[currentDifficulty];
        winSubtitleEl.textContent = `Nível ${cfg.label} concluído em ${formatTime(elapsedSeconds)}.`;
        winBannerEl.classList.remove("hidden");
      }
    }

    clearSelectionHighlight();
  }

  function renderWordList(): void {
    wordListEl.innerHTML = "";
    for (const entry of placedWords) {
      const li = document.createElement("li");
      li.className = entry.found ? "word-item found" : "word-item";

      const label = document.createElement("span");
      label.textContent = entry.word;

      const dot = document.createElement("span");
      dot.className = "word-dot";
      if (entry.found) {
        dot.style.backgroundColor = entry.color;
      }

      li.appendChild(label);
      li.appendChild(dot);
      wordListEl.appendChild(li);
    }
  }

  function renderBoard(): void {
    const config = DIFFICULTIES[currentDifficulty];
    const size = grid.length;

    boardEl.innerHTML = "";
    boardEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    boardEl.style.setProperty("--cell-font-size", config.cellFontSize);

    cellElements = [];

    for (let r = 0; r < size; r++) {
      const rowEls: HTMLDivElement[] = [];
      for (let c = 0; c < size; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.textContent = grid[r][c];
        cell.dataset.row = String(r);
        cell.dataset.col = String(c);
        boardEl.appendChild(cell);
        rowEls.push(cell);
      }
      cellElements.push(rowEls);
    }
  }

  function startNewGame(difficulty: Difficulty = currentDifficulty): void {
    currentDifficulty = difficulty;
    const config = DIFFICULTIES[difficulty];

    tabButtons.forEach((btn) => {
      const active = btn.dataset.difficulty === difficulty;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    difficultyDescEl.textContent = config.description;
    winBannerEl.classList.add("hidden");
    isSelecting = false;
    startCoord = null;
    currentSelection = [];

    const puzzle = generatePuzzle(difficulty);
    grid = puzzle.grid;
    placedWords = puzzle.words;

    renderBoard();
    renderWordList();
    updateFoundCounter();
    startTimer();
  }

  boardEl.addEventListener("pointerdown", (event: PointerEvent) => {
    const coord = getCoordFromPoint(event.clientX, event.clientY);
    if (!coord) return;
    isSelecting = true;
    startCoord = coord;
    applySelectionHighlight([coord]);
  });

  window.addEventListener("pointermove", (event: PointerEvent) => {
    if (!isSelecting || !startCoord) return;
    const coord = getCoordFromPoint(event.clientX, event.clientY);
    if (!coord) return;
    applySelectionHighlight(getLineCoords(startCoord, coord));
  });

  window.addEventListener("pointerup", () => {
    if (!isSelecting) return;
    isSelecting = false;
    startCoord = null;
    checkSelection();
  });

  window.addEventListener("pointercancel", () => {
    if (!isSelecting) return;
    isSelecting = false;
    startCoord = null;
    clearSelectionHighlight();
  });

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const diff = btn.dataset.difficulty as Difficulty | undefined;
      if (diff) {
        startNewGame(diff);
      }
    });
  });

  newGameBtn.addEventListener("click", () => startNewGame(currentDifficulty));
  playAgainBtn.addEventListener("click", () => startNewGame(currentDifficulty));

  hintBtn.addEventListener("click", () => {
    const remaining = placedWords.filter((w) => !w.found);
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    const first = pick.cells[0];
    const el = cellElements[first.row][first.col];
    el.classList.remove("hint-pulse");
    void el.offsetWidth;
    el.classList.add("hint-pulse");
  });

  startNewGame("facil");
})();
