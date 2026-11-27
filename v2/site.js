const main = document.querySelector("main");
const pages = [...main.querySelectorAll("section")];
const navigation = document.querySelectorAll(".primary-nav a");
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
    const badge = document.createElement("img");
    badge.src = store.badge;
    badge.alt = `${store.label} — ${game.title}`;
    badge.width = 270;
    badge.height = 81;
    link.append(badge);
    storeLinks.append(link);
  }

  return card;
}

function renderSite({ studio, stores, legalLinks, games }) {
  const gameList = document.querySelector("#game-list");
  const developerLinks = document.querySelector("#developer-links");
  const legalNav = document.querySelector("#legal-links");
  const email = document.querySelector("#support-email");

  document.querySelector("#tagline").textContent = studio.tagline;
  document.querySelector("#about-copy").textContent = studio.about;
  document.querySelector("#support-copy").textContent = studio.support;
  email.textContent = studio.email;
  email.href = `mailto:${studio.email}`;
  document.querySelector("#copyright").textContent = `© ${new Date().getFullYear()} ${studio.name}`;

  for (const store of Object.values(stores)) {
    addTextLink(developerLinks, store.name, store.developerUrl);
  }
  for (const { name, url } of legalLinks) {
    addTextLink(legalNav, name, url);
  }

  const visibleGames = games.filter((game) => game.visible !== false);
  gameList.append(...visibleGames.map((game, index) => renderGame(game, stores, index)));
  status.hidden = visibleGames.length > 0;
  status.textContent = "No games are currently listed.";
}

window.addEventListener("hashchange", () => showPage({ moveFocus: true }));
showPage();

try {
  const response = await fetch(new URL("./site.json", import.meta.url));
  if (!response.ok) throw new Error(`Site data returned HTTP ${response.status}.`);
  renderSite(await response.json());
} catch (error) {
  console.error(error);
  status.textContent = "The site content couldn’t load. Refresh the page to try again.";
}
