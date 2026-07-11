"use strict";

const TOTAL_PAIRS = 10;
const CARD_BACK_ID = "capa";

const IMAGE_SOURCES = Object.fromEntries([
  ...Array.from({ length: 20 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return [`img${number}`, `img${number}.jpg`];
  }),
  [CARD_BACK_ID, "capa.jpg"]
]);

const MEANINGS = [
  {
    symbolId: "img01",
    illustrationId: "img02",
    name: "Sankofa",
    translation: "Volte e busque",
    description:
      "Símbolo da importância de aprender com o passado. Toda experiência de vida pode nos tornar mais sábios. Mesmo uma experiência difícil pode ensinar como não proceder."
  },
  {
    symbolId: "img03",
    illustrationId: "img04",
    name: "Duafe",
    translation: "Pente de madeira",
    description:
      "Símbolo de beleza, limpeza e cuidado. Também representa qualidades como bondade, amor, atenção e valorização pessoal."
  },
  {
    symbolId: "img05",
    illustrationId: "img06",
    name: "Fafanto",
    translation: "Borboleta",
    description:
      "Símbolo de transformação e mudança. Representa beleza, graça, crescimento e a importância de acolher as mudanças com resiliência e elegância."
  },
  {
    symbolId: "img07",
    illustrationId: "img08",
    name: "Ohene Kyiniie",
    translation: "Guarda-chuva do rei",
    description:
      "Símbolo de liderança e proteção. Recorda que a verdadeira liderança envolve responsabilidade, cuidado e segurança para todas as pessoas da comunidade."
  },
  {
    symbolId: "img09",
    illustrationId: "img10",
    name: "Nkonsonkonson",
    translation: "Elo de corrente",
    description:
      "Símbolo de unidade e relações humanas. Lembra que cada pessoa pode contribuir para a comunidade e que, quando existe união, há mais força para enfrentar os desafios."
  },
  {
    symbolId: "img11",
    illustrationId: "img12",
    name: "Ananse Ntontan",
    translation: "Teia de aranha",
    description:
      "Símbolo de sabedoria, criatividade, inteligência e engenhosidade. Enfatiza o pensamento estratégico, a inovação e a capacidade de adaptar-se e superar desafios."
  },
  {
    symbolId: "img13",
    illustrationId: "img14",
    name: "Abe Dua",
    translation: "Palmeira",
    description:
      "Símbolo de riqueza, resistência e engenhosidade. Assim como diferentes partes da palmeira podem ser aproveitadas, ensina sobre recursos, sustentabilidade e prosperidade."
  },
  {
    symbolId: "img15",
    illustrationId: "img16",
    name: "Kete Pa",
    translation: "Boa cama",
    description:
      "Símbolo de um bom casamento, harmonia, acolhimento, tranquilidade e bom descanso."
  },
  {
    symbolId: "img17",
    illustrationId: "img18",
    name: "Dwennimmen",
    translation: "Chifres de carneiro",
    description:
      "Símbolo de força unida à humildade. Ensina que até mesmo as pessoas fortes precisam agir com respeito, equilíbrio e humildade."
  },
  {
    symbolId: "img19",
    illustrationId: "img20",
    name: "Denkyem",
    translation: "Crocodilo",
    description:
      "Símbolo de adaptabilidade. O crocodilo vive na água, mas respira o ar, demonstrando a capacidade de ajustar-se às diferentes circunstâncias."
  }
];

const CARDS = MEANINGS.flatMap((meaning, index) => [
  {
    id: meaning.symbolId,
    pair: index + 1,
    type: "symbol",
    alt: `Símbolo ${meaning.name}`
  },
  {
    id: meaning.illustrationId,
    pair: index + 1,
    type: "illustration",
    alt: `Representação de ${meaning.translation}`
  }
]);

const RESOURCES = [
  ...CARDS.map((card) => ({
    id: card.id,
    src: IMAGE_SOURCES[card.id],
    alt: card.alt
  })),
  {
    id: CARD_BACK_ID,
    src: IMAGE_SOURCES[`${CARD_BACK_ID}`],
    alt: "Imagem da capa das cartas"
  }
];

const $ = (id) => document.getElementById(id);

const initialScreen = $("initialScreen");
const gameScreen = $("gameScreen");
const meaningScreen = $("meaningScreen");
const resultModal = $("resultModal");
const screens = [initialScreen, gameScreen, meaningScreen];

const previewImages = [$("previewImage1"), $("previewImage2"), $("previewImage3")];
const previewCards = [...document.querySelectorAll(".preview-card")];

const imageCache = new Map();

let resourcesReady = false;
let missingFilesCount = 0;
let firstCard = null;
let secondCard = null;
let boardLocked = false;
let moves = 0;
let matchedPairs = 0;
let elapsedSeconds = 0;
let timerInterval = null;
let timerStarted = false;
let meaningRendered = false;

function createFallbackImage(resourceId, isCardBack = false) {
  const mainText = isCardBack ? "◈" : resourceId.replace("img", "").toUpperCase();
  const footerText = isCardBack ? "ADINKRA" : resourceId.toUpperCase();

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#241006" />
          <stop offset=".52" stop-color="#713111" />
          <stop offset="1" stop-color="#d78329" />
        </linearGradient>
      </defs>
      <rect width="960" height="540" rx="38" fill="url(#g)" />
      <rect x="22" y="22" width="916" height="496" rx="28" fill="none" stroke="#f5c65f" stroke-width="7" />
      <circle cx="480" cy="255" r="150" fill="#160a05" fill-opacity=".55" stroke="#ffe8a6" stroke-width="8" />
      <text x="480" y="310" text-anchor="middle" font-family="Arial" font-size="${isCardBack ? 130 : 150}" font-weight="900" fill="#fff4cc">${mainText}</text>
      <rect x="325" y="430" width="310" height="58" rx="29" fill="#140906" fill-opacity=".58" />
      <text x="480" y="468" text-anchor="middle" font-family="Arial" font-size="25" font-weight="800" letter-spacing="5" fill="#fff4cc">${footerText}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function loadImageResource(resource) {
  return new Promise((resolve) => {
    const image = new Image();
    image.alt = resource.alt;
    image.decoding = "async";

    image.onload = () => {
      imageCache.set(resource.id, resource.src);
      resolve(false);
    };

    image.onerror = () => {
      missingFilesCount += 1;
      imageCache.set(
        resource.id,
        createFallbackImage(resource.id, resource.id === CARD_BACK_ID)
      );
      resolve(true);
    };

    image.src = resource.src;
  });
}

async function preloadAllResources() {
  resourcesReady = false;
  missingFilesCount = 0;
  imageCache.clear();

  $("startButton").hidden = true;
  $("startButton").disabled = true;

  let completed = 0;
  updateLoadingProgress(completed);

  await Promise.all(
    RESOURCES.map(async (resource) => {
      $("loadingText").textContent =
        resource.id === CARD_BACK_ID
          ? "Preparando capa.jpg..."
          : `Preparando ${resource.src}...`;

      await loadImageResource(resource);
      completed += 1;
      updateLoadingProgress(completed);
    })
  );

  resourcesReady = true;
  finishLoading();
}

function updateLoadingProgress(completed) {
  const percentage = Math.round((completed / RESOURCES.length) * 100);

  $("loadingPercentage").textContent = `${percentage}%`;
  $("loadingCounter").textContent = `${completed} de ${RESOURCES.length} recursos preparados`;
  $("loadingBar").style.width = `${percentage}%`;
  $("loadingTrack").setAttribute("aria-valuenow", String(completed));
}

function finishLoading() {
  $("loadingPercentage").textContent = "100%";
  $("loadingBar").style.width = "100%";

  if (missingFilesCount === 0) {
    $("loadingText").textContent = "Todas as imagens estão carregadas e prontas.";
    $("fileInformation").innerHTML = `
      <span aria-hidden="true">✓</span>
      <p>
        As imagens <strong>img01.jpg</strong> até <strong>img20.jpg</strong>
        e <strong>capa.jpg</strong> foram encontradas corretamente.
      </p>
    `;
  } else {
    $("loadingText").textContent = "O jogo está pronto com imagens provisórias de segurança.";
    $("fileInformation").innerHTML = `
      <span aria-hidden="true">!</span>
      <p>
        ${missingFilesCount} arquivo(s) não foram encontrados. Verifique se todos os arquivos
        estão na mesma pasta de <strong>index.html</strong> e possuem a extensão <strong>.jpg</strong>.
      </p>
    `;
  }

  refreshInitialPreview(false);
  $("startButton").hidden = false;
  $("startButton").disabled = false;
}

function shuffle(items) {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }

  return result;
}

function createImage(resourceId, altText) {
  const image = document.createElement("img");
  image.src = imageCache.get(resourceId) || IMAGE_SOURCES[resourceId];
  image.alt = altText;
  image.draggable = false;
  image.loading = "eager";
  return image;
}

function refreshInitialPreview(animate = true) {
  if (!resourcesReady) {
    return;
  }

  const selectedCards = shuffle(
    CARDS.filter((card) => card.type === "illustration")
  ).slice(0, 3);

  if (animate) {
    previewCards.forEach((card) => card.classList.add("preview-changing"));
  }

  window.setTimeout(
    () => {
      selectedCards.forEach((card, index) => {
        previewImages[index].src = imageCache.get(card.id) || IMAGE_SOURCES[card.id];
        previewImages[index].alt = card.alt;
      });

      previewCards.forEach((card) => card.classList.remove("preview-changing"));
    },
    animate ? 250 : 0
  );
}

function showOnlyScreen(targetScreen) {
  screens.forEach((screen) => {
    const isTarget = screen === targetScreen;
    screen.hidden = !isTarget;
    screen.setAttribute("aria-hidden", isTarget ? "false" : "true");
    screen.classList.remove("is-visible");
  });

  if (targetScreen !== initialScreen) {
    window.requestAnimationFrame(() => targetScreen.classList.add("is-visible"));
  }

  document.body.classList.toggle("page-locked", targetScreen === initialScreen);
}

function openGameScreen() {
  if (!resourcesReady) {
    return;
  }

  closeResultModal();
  resetGameState();
  createBoard();
  showOnlyScreen(gameScreen);
  window.scrollTo({ top: 0, behavior: "auto" });
}

function returnToInitialScreen() {
  stopTimer();
  closeResultModal();
  refreshInitialPreview(true);
  showOnlyScreen(initialScreen);
  $("loadingText").textContent = "As imagens continuam preparadas para uma nova partida.";
  window.scrollTo({ top: 0, behavior: "auto" });
}

function openMeaningScreen() {
  closeResultModal();
  renderMeaningScreen();
  showOnlyScreen(meaningScreen);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function backToCompletedGame() {
  showOnlyScreen(gameScreen);

  window.setTimeout(() => {
    $("completionPanel").scrollIntoView({ behavior: "smooth", block: "center" });
  }, 100);
}

function createBoard() {
  const grid = $("memoryGrid");
  grid.innerHTML = "";
  const fragment = document.createDocumentFragment();

  shuffle(CARDS).forEach((cardData, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `memory-card ${cardData.type}-card`;
    button.dataset.id = cardData.id;
    button.dataset.pair = String(cardData.pair);
    button.setAttribute("aria-label", `Carta ${index + 1}, fechada`);

    const inner = document.createElement("span");
    inner.className = "memory-card-inner";

    const back = document.createElement("span");
    back.className = "memory-card-face memory-card-back";
    back.setAttribute("aria-hidden", "true");
    back.appendChild(createImage(CARD_BACK_ID, ""));

    const front = document.createElement("span");
    front.className = "memory-card-face memory-card-front";
    front.appendChild(createImage(cardData.id, cardData.alt));

    inner.append(back, front);
    button.appendChild(inner);
    button.addEventListener("click", () => flipCard(button));
    fragment.appendChild(button);
  });

  grid.appendChild(fragment);
}

function flipCard(card) {
  if (
    boardLocked ||
    card.classList.contains("is-flipped") ||
    card.classList.contains("is-matched")
  ) {
    return;
  }

  startTimer();
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", `Carta aberta: ${card.dataset.id}`);

  if (!firstCard) {
    firstCard = card;
    $("gameInstruction").textContent = "Agora selecione a segunda carta.";
    return;
  }

  secondCard = card;
  moves += 1;
  updateGameStatus();

  if (firstCard.dataset.pair === secondCard.dataset.pair) {
    registerMatchedPair();
  } else {
    hideIncorrectCards();
  }
}

function registerMatchedPair() {
  boardLocked = true;

  [firstCard, secondCard].forEach((card) => {
    card.classList.add("is-matched");
    card.disabled = true;
    card.setAttribute("aria-label", "Carta encontrada");
  });

  matchedPairs += 1;
  updateGameStatus();
  $("gameInstruction").textContent = "Muito bem! Você encontrou um par.";

  window.setTimeout(() => {
    firstCard = null;
    secondCard = null;
    boardLocked = false;

    if (matchedPairs === TOTAL_PAIRS) {
      finishGame();
    } else {
      $("gameInstruction").textContent = "Continue procurando os pares restantes.";
    }
  }, 650);
}

function hideIncorrectCards() {
  boardLocked = true;
  firstCard.classList.add("is-wrong");
  secondCard.classList.add("is-wrong");
  $("gameInstruction").textContent = "As imagens não formam um par. Observe novamente.";

  window.setTimeout(() => {
    firstCard.classList.remove("is-flipped", "is-wrong");
    secondCard.classList.remove("is-flipped", "is-wrong");
    firstCard.setAttribute("aria-label", "Carta fechada");
    secondCard.setAttribute("aria-label", "Carta fechada");
    firstCard = null;
    secondCard = null;
    boardLocked = false;
    $("gameInstruction").textContent = "Selecione duas novas cartas.";
  }, 1000);
}

function startTimer() {
  if (timerStarted) {
    return;
  }

  timerStarted = true;
  timerInterval = window.setInterval(() => {
    elapsedSeconds += 1;
    $("timer").textContent = formatTime(elapsedSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
  }

  timerInterval = null;
  timerStarted = false;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateGameStatus() {
  $("movesCounter").textContent = String(moves);
  $("pairsCounter").textContent = String(matchedPairs);
  $("pairsProgressBar").style.width = `${(matchedPairs / TOTAL_PAIRS) * 100}%`;
  $("pairsProgress").setAttribute("aria-valuenow", String(matchedPairs));
}

function resetGameState() {
  stopTimer();
  firstCard = null;
  secondCard = null;
  boardLocked = false;
  moves = 0;
  matchedPairs = 0;
  elapsedSeconds = 0;

  $("movesCounter").textContent = "0";
  $("timer").textContent = "00:00";
  $("pairsCounter").textContent = "0";
  $("pairsProgressBar").style.width = "0%";
  $("pairsProgress").setAttribute("aria-valuenow", "0");
  $("gameInstruction").textContent =
    "Selecione duas cartas para encontrar os pares correspondentes.";
  $("completionPanel").hidden = true;
}

function restartGame() {
  closeResultModal();
  resetGameState();
  createBoard();
  showOnlyScreen(gameScreen);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function finishGame() {
  stopTimer();
  $("finalMoves").textContent = String(moves);
  $("finalTime").textContent = formatTime(elapsedSeconds);
  $("gameInstruction").textContent = "Parabéns! Todos os pares foram encontrados.";
  $("completionPanel").hidden = false;
  window.setTimeout(openResultModal, 500);
}

function openResultModal() {
  resultModal.hidden = false;
  resultModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("page-locked");
}

function closeResultModal() {
  resultModal.hidden = true;
  resultModal.setAttribute("aria-hidden", "true");
  document.body.classList.toggle("page-locked", !initialScreen.hidden);
}

function renderMeaningScreen() {
  if (meaningRendered) {
    return;
  }

  meaningRendered = true;
  const grid = $("meaningGrid");
  grid.innerHTML = "";

  MEANINGS.forEach((meaning, index) => {
    const article = document.createElement("article");
    article.className = "meaning-card";

    const images = document.createElement("div");
    images.className = "meaning-images";
    images.append(
      createMeaningFigure(meaning.symbolId, `Símbolo ${meaning.name}`, "SÍMBOLO", true),
      createMeaningFigure(
        meaning.illustrationId,
        `Representação de ${meaning.translation}`,
        "REPRESENTAÇÃO",
        false
      )
    );

    const body = document.createElement("div");
    body.className = "meaning-body";

    const number = document.createElement("p");
    number.className = "meaning-number";
    number.textContent = `ADINKRA ${String(index + 1).padStart(2, "0")}`;

    const title = document.createElement("h3");
    title.textContent = meaning.name;

    const translation = document.createElement("p");
    translation.className = "meaning-translation";
    translation.textContent = `“${meaning.translation}”`;

    const description = document.createElement("p");
    description.className = "meaning-description";
    description.textContent = meaning.description;

    body.append(number, title, translation, description);
    article.append(images, body);
    grid.appendChild(article);
  });
}

function createMeaningFigure(imageId, altText, labelText, isSymbol) {
  const figure = document.createElement("figure");
  figure.className = isSymbol ? "meaning-image-box symbol" : "meaning-image-box";

  const caption = document.createElement("figcaption");
  caption.className = "meaning-image-label";
  caption.textContent = labelText;

  figure.append(createImage(imageId, altText), caption);
  return figure;
}

$("startButton").addEventListener("click", openGameScreen);
$("restartButton").addEventListener("click", restartGame);
$("homeButton").addEventListener("click", returnToInitialScreen);
$("accessMeaningButton").addEventListener("click", openMeaningScreen);
$("modalMeaningButton").addEventListener("click", openMeaningScreen);
$("playAgainButton").addEventListener("click", restartGame);
$("modalHomeButton").addEventListener("click", returnToInitialScreen);
$("backToGameButton").addEventListener("click", backToCompletedGame);
$("meaningHomeButton").addEventListener("click", returnToInitialScreen);
$("meaningPlayAgainButton").addEventListener("click", restartGame);
$("modalOverlay").addEventListener("click", closeResultModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !resultModal.hidden) {
    closeResultModal();
  }
});

preloadAllResources();
