const main = document.querySelector("main");
const pages = [...main.querySelectorAll("section")];
const navigation = document.querySelectorAll(".primary-nav a");
const gameList = document.querySelector("#game-list");
const status = document.querySelector("#site-status");

function showPage({ moveFocus = false } = {}) {
  const currentHash = window.location.hash;
  const page = pages.find(({ id }) => `#${id}` === currentHash) ?? pages[0];

  for (const section of pages) {
    section.hidden = section !== page;
  }
  for (const link of navigation) {
    if (link.hash === `#${page.id}`) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  if (moveFocus && currentHash === `#${page.id}`) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function addTextLink(container, name, url) {
  const link = document.createElement("a");
  link.textContent = name;
  link.href = url;
  if (link.pathname === window.location.pathname) {
    link.setAttribute("aria-current", "page");
  }
  container.append(link);
}

function renderGame(game, stores, index) {
  const card = document.querySelector("#game-card").content.cloneNode(true);
  const artwork = card.querySelector(".game-art");
  const image = artwork.querySelector("img");
  const storeLinks = card.querySelector(".store-links");

  card.querySelector(".game-title").textContent = game.title;
  artwork.style.setProperty("--art-color", game.artwork.color);
  if (game.artwork.kind === "banner") {
    artwork.classList.add("game-art--banner");
    image.width = 960;
    image.height = 540;
  }
  image.loading = index < 3 ? "eager" : "lazy";
  image.addEventListener("error", () => { image.hidden = true; });
  image.src = game.artwork.src;

  for (const [id, store] of Object.entries(stores)) {
    const url = game.links[id];
    if (!url) continue;

    const link = document.createElement("a");
    link.href = url;
    link.textContent = store.name;
    link.setAttribute("aria-label", `${store.name} — ${game.title}`);

    if (store.lightBadge) {
      const badge = document.createElement("img");
      badge.alt = "";
      badge.width = store.lightBadge.width;
      badge.height = store.lightBadge.height;
      badge.addEventListener("error", () => {
        link.classList.remove("store-badge");
        link.textContent = store.name;
      });
      link.classList.add("store-badge");
      link.replaceChildren(badge);
      badge.src = store.lightBadge.src;
    }

    storeLinks.append(link);
  }

  return card;
}

function renderHome({ studio, stores, games }) {
  const email = document.querySelector("#support-email");

  document.querySelector("#tagline").textContent = studio.tagline;
  document.querySelector("#about-copy").textContent = studio.about;
  document.querySelector("#support-copy").textContent = studio.support;
  email.textContent = studio.email;
  email.href = `mailto:${studio.email}`;

  const visibleGames = games.filter((game) => game.visible !== false);
  gameList.append(...visibleGames.map((game, index) => renderGame(game, stores, index)));
  status.hidden = visibleGames.length > 0;
  status.textContent = "No games are currently listed.";
}

function renderFooter({ studio, stores, legalLinks }) {
  const developerLinks = document.querySelector("#developer-links");
  const legalNav = document.querySelector("#legal-links");
  document.querySelector("#copyright").textContent = `© ${new Date().getFullYear()} ${studio.name}`;

  for (const store of Object.values(stores)) {
    const link = document.createElement("a");
    link.href = store.developerUrl;
    const badge = document.createElement("img");
    badge.src = store.badge;
    badge.alt = `${studio.name} on ${store.name}`;
    badge.width = 270;
    badge.height = 81;
    link.append(badge);
    developerLinks.append(link);
  }
  for (const { name, url } of legalLinks) {
    addTextLink(legalNav, name, url);
  }
}

if (gameList) {
  window.addEventListener("hashchange", () => showPage({ moveFocus: true }));
  showPage();
}

try {
  const response = await fetch(new URL("./site.json", import.meta.url));
  if (!response.ok) throw new Error(`Site data returned HTTP ${response.status}.`);
  const data = await response.json();
  renderFooter(data);
  if (gameList) renderHome(data);
} catch (error) {
  console.error(error);
  if (status) status.textContent = "The site content couldn’t load. Refresh the page to try again.";
}
