const products = [
  {
    name: "Wireless noise-cancelling headphones",
    category: "audio",
    categoryLabel: "Audio",
    icon: "🎧",
    rating: 4.7,
    searchTerms: ["wireless noise cancelling headphones", "headphones"],
    offers: [
      { store: "Amazon", price: 7990, rating: 4.6 },
      { store: "Flipkart", price: 8499, rating: 4.5 },
      { store: "Croma", price: 8999, rating: 4.4 },
    ],
  },
  {
    name: "Everyday smartphone, 128 GB",
    category: "phones",
    categoryLabel: "Phones",
    icon: "📱",
    rating: 4.5,
    searchTerms: ["everyday smartphone 128 gb", "smartphone 128 gb"],
    offers: [
      { store: "Flipkart", price: 14999, rating: 4.5 },
      { store: "Amazon", price: 15490, rating: 4.4 },
      { store: "Croma", price: 15999, rating: 4.3 },
    ],
  },
  {
    name: "Compact pour-over coffee maker",
    category: "home",
    categoryLabel: "Home",
    icon: "☕",
    rating: 4.8,
    searchTerms: ["compact pour over coffee maker", "coffee maker"],
    offers: [
      { store: "Croma", price: 2299, rating: 4.8 },
      { store: "Amazon", price: 2499, rating: 4.7 },
      { store: "Flipkart", price: 2699, rating: 4.6 },
    ],
  },
  {
    name: "Portable Bluetooth speaker",
    category: "audio",
    categoryLabel: "Audio",
    icon: "🔊",
    rating: 4.3,
    searchTerms: ["portable bluetooth speaker", "bluetooth speaker"],
    offers: [
      { store: "Amazon", price: 3499, rating: 4.4 },
      { store: "Croma", price: 3799, rating: 4.3 },
      { store: "Flipkart", price: 3999, rating: 4.2 },
    ],
  },
  {
    name: "Stainless steel electric kettle",
    category: "home",
    categoryLabel: "Home",
    icon: "🫖",
    rating: 4.6,
    searchTerms: ["stainless steel electric kettle", "electric kettle"],
    offers: [
      { store: "Flipkart", price: 1599, rating: 4.6 },
      { store: "Amazon", price: 1699, rating: 4.5 },
      { store: "Croma", price: 1899, rating: 4.4 },
    ],
  },
  {
    name: "5G smartphone, 256 GB",
    category: "phones",
    categoryLabel: "Phones",
    icon: "📱",
    rating: 4.4,
    searchTerms: ["5g smartphone 256 gb", "smartphone 256 gb"],
    offers: [
      { store: "Amazon", price: 22999, rating: 4.4 },
      { store: "Croma", price: 23499, rating: 4.3 },
      { store: "Flipkart", price: 23999, rating: 4.2 },
    ],
  },
];

const searchForm = document.querySelector("#search-form");
const productUrlInput = document.querySelector("#product-url");
const sortOrder = document.querySelector("#sort-order");
const productGrid = document.querySelector("#product-grid");
const resultsCount = document.querySelector("#results-count");
const processUrl = document.querySelector("#process-url");
const processIndex = document.querySelector("#process-index");
const processMatches = document.querySelector("#process-matches");
let matchedProducts = [];
let hasSearched = false;

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

function normalizeWords(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function readProductUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Please enter a web address that starts with http:// or https://.");
  }

  const decodedPath = decodeURIComponent(url.pathname);
  const ignoredWords = new Set(["product", "products", "item", "items", "shop", "store"]);
  const pathWords = normalizeWords(decodedPath.replace(/\.[a-z0-9]+$/i, ""))
    .split(" ")
    .filter((word) => word && !ignoredWords.has(word) && !/^\d{7,}$/.test(word));

  return { host: url.hostname, pathWords };
}

function findIndexedProducts(pathWords) {
  const searchablePath = ` ${pathWords.join(" ")} `;

  return products
    .map((product) => {
      const matchedTerm = product.searchTerms
        .map(normalizeWords)
        .filter((term) => searchablePath.includes(` ${term} `))
        .sort((first, second) => second.length - first.length)[0];

      return { product, matchedTerm };
    })
    .filter((match) => match.matchedTerm)
    .sort((first, second) => second.matchedTerm.length - first.matchedTerm.length)
    .map((match) => match.product);
}

function getSortedProducts() {
  return [...matchedProducts].sort((first, second) => {
    if (sortOrder.value === "rating") {
      return second.rating - first.rating;
    }

    return first.offers[0].price - second.offers[0].price;
  });
}

function renderProducts() {
  const visibleProducts = getSortedProducts();
  if (!hasSearched) {
    resultsCount.textContent = "Submit the example URL above to start.";
    productGrid.innerHTML = "";
    return;
  }

  if (visibleProducts.length === 0) {
    resultsCount.textContent = "No matching products found in the sample index.";
    productGrid.innerHTML = `
      <div class="empty-state">
        <strong>No sample match</strong>
        This demo only checks product words in the URL path. It does not open or read the web page.
      </div>
    `;
    return;
  }

  resultsCount.textContent = `${visibleProducts.length} ${
    visibleProducts.length === 1 ? "product" : "products"
  } found in the sample index`;

  productGrid.innerHTML = visibleProducts
    .map((product) => {
      const offers = [...product.offers].sort((first, second) => first.price - second.price);
      const lowestPrice = offers[0].price;
      const offerRows = offers
        .map((offer, index) => {
          const storeClass = ["", "store-two", "store-three"][index];
          const bestPrice =
            offer.price === lowestPrice ? '<span class="best-price">Best price</span>' : "";

          return `
            <li class="offer-row">
              <span class="store-name">
                <span class="store-dot ${storeClass}" aria-hidden="true"></span>
                ${offer.store}
              </span>
              <span class="offer-data">
                <span class="offer-price">${bestPrice}${formatPrice(offer.price)}</span>
                <span class="offer-rating" aria-label="Sample rating ${offer.rating} out of 5">★ ${offer.rating.toFixed(1)}</span>
              </span>
            </li>
          `;
        })
        .join("");

      return `
        <article class="product-card">
          <div class="product-info">
            <span class="product-icon" aria-hidden="true">${product.icon}</span>
            <p class="product-category">${product.categoryLabel} · ★ ${product.rating}</p>
            <h3>${product.name}</h3>
          </div>
          <ul class="offer-list" aria-label="Sample prices for ${product.name}">
            ${offerRows}
          </ul>
        </article>
      `;
    })
    .join("");
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  hasSearched = true;

  try {
    const { host, pathWords } = readProductUrl(productUrlInput.value.trim());
    const readableWords = pathWords.join(" ");
    matchedProducts = findIndexedProducts(pathWords);

    processUrl.textContent = readableWords
      ? `Host: ${host}. Product words found in the URL path: “${readableWords}”.`
      : `Host: ${host}. No product-name words were found in the URL path.`;
    processIndex.textContent = matchedProducts.length
      ? `Found ${matchedProducts.length} matching ${matchedProducts.length === 1 ? "entry" : "entries"} in the local sample index.`
      : "No matching entry. The app did not visit the website to look for more details.";
    processMatches.textContent = matchedProducts.length
      ? "Showing fictional store offers with sample prices and numeric ratings."
      : "No listings to show. Try the example URL or another URL with a product name in its path.";
  } catch (error) {
    matchedProducts = [];
    processUrl.textContent = error instanceof Error ? error.message : "The URL could not be read.";
    processIndex.textContent = "The sample index was not searched.";
    processMatches.textContent = "Enter a valid product URL to continue.";
  }

  renderProducts();
  document.querySelector("#results").scrollIntoView({ behavior: "smooth" });
});

sortOrder.addEventListener("change", renderProducts);

renderProducts();
