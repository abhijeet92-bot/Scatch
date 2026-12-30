document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");
    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    button.textContent = reveal ? "Hide" : "Show";
    button.setAttribute("aria-label", `${reveal ? "Hide" : "Show"} password`);
  });
});

document.querySelectorAll(".needs-validation").forEach((form) => {
  form.addEventListener("submit", (event) => {
    const password = form.querySelector("[name='password']");
    const confirmation = form.querySelector("[name='confirmPassword']");
    if (password && confirmation) confirmation.setCustomValidity(password.value === confirmation.value ? "" : "Passwords do not match.");
    if (!form.checkValidity()) {
      event.preventDefault();
      event.stopPropagation();
    }
    form.classList.add("was-validated");
  });
  const password = form.querySelector("[name='password']");
  const confirmation = form.querySelector("[name='confirmPassword']");
  if (password && confirmation) password.addEventListener("input", () => confirmation.setCustomValidity(password.value === confirmation.value ? "" : "Passwords do not match."));
});

const cartCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

function updateCartTotals() {
  const rows = [...document.querySelectorAll("[data-cart-row]")];
  let subtotalCents = 0;
  let itemCount = 0;

  rows.forEach((row) => {
    const input = row.querySelector("[data-cart-quantity]");
    const rawQuantity = Number(input.value);
    const quantity = Number.isInteger(rawQuantity) && rawQuantity > 0 ? Math.min(99, rawQuantity) : 1;
    const lineCents = Number(row.dataset.unitPriceCents) * quantity;
    subtotalCents += lineCents;
    itemCount += quantity;
    row.querySelector("[data-line-total]").textContent = cartCurrency.format(lineCents / 100);
  });

  const formattedTotal = cartCurrency.format(subtotalCents / 100);
  document.querySelector("[data-cart-subtotal]")?.replaceChildren(formattedTotal);
  document.querySelector("[data-order-total]")?.replaceChildren(formattedTotal);
  const count = document.querySelector("[data-cart-item-count]");
  if (count) count.textContent = String(itemCount);
  const label = document.querySelector("[data-cart-item-label]");
  if (label) label.textContent = itemCount === 1 ? "item" : "items";
}

function clampCartQuantity(input) {
  const maximum = Math.min(99, Number(input.max) || 99);
  const value = Number(input.value);
  input.value = String(Number.isInteger(value) ? Math.max(1, Math.min(maximum, value)) : 1);
}

document.addEventListener("input", (event) => {
  if (!event.target.matches("[data-cart-quantity]") || event.target.value === "") return;
  clampCartQuantity(event.target);
  updateCartTotals();
});

document.addEventListener("change", (event) => {
  if (!event.target.matches("[data-cart-quantity]")) return;
  clampCartQuantity(event.target);
  updateCartTotals();
});

document.querySelectorAll("[data-cart-update]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    const input = form.querySelector("[data-cart-quantity]");
    clampCartQuantity(input);
    if (!form.reportValidity()) event.preventDefault();
  });
});

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-cart-remove]");
  if (!form) return;
  event.preventDefault();
  const row = form.closest("[data-cart-row]");
  const button = form.querySelector("button[type='submit']");
  button.disabled = true;
  row.remove();
  updateCartTotals();
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      credentials: "same-origin",
      redirect: "follow",
    });
    if (!response.ok) throw new Error("Cart removal failed.");
    window.location.reload();
  } catch {
    window.location.reload();
  }
});

updateCartTotals();

const searchCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const searchControl = document.querySelector("[data-search-control]");
const searchToggle = document.querySelector("[data-search-toggle]");
const navSearchForm = document.querySelector("[data-search-form]");
const navSearchInput = document.querySelector("[data-search-input]");
const navSearchClear = document.querySelector("[data-search-clear]");
const navSuggestions = document.querySelector("[data-search-suggestions]");
const searchPage = document.querySelector("[data-search-page]");
let searchTimer;
let searchRequest;

function searchProductLink(product) {
  return `/products/${encodeURIComponent(product.slug)}`;
}

function createSearchMessage(message) {
  const element = document.createElement("p");
  element.className = "search-empty";
  element.textContent = message;
  return element;
}

function renderNavSuggestions(products, query) {
  navSuggestions.replaceChildren();
  if (!products.length) {
    navSuggestions.append(createSearchMessage("No products found."));
  } else {
    products.forEach((product) => {
      const link = document.createElement("a");
      link.className = "search-suggestion";
      link.href = searchProductLink(product);
      link.setAttribute("role", "option");
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = "";
      image.loading = "lazy";
      const copy = document.createElement("span");
      copy.className = "search-suggestion-copy";
      const name = document.createElement("strong");
      name.textContent = product.name;
      const category = document.createElement("span");
      category.textContent = product.category;
      copy.append(name, category);
      const price = document.createElement("span");
      price.className = "search-suggestion-price";
      price.textContent = searchCurrency.format(Number(product.price));
      link.append(image, copy, price);
      navSuggestions.append(link);
    });
  }
  navSuggestions.hidden = false;
  navSearchInput.setAttribute("aria-expanded", "true");
  navSearchInput.setAttribute("aria-label", `${products.length} product search results for ${query}`);
}

function renderSearchPageResults(products, query) {
  const results = document.querySelector("[data-search-page-results]");
  const count = document.querySelector("[data-search-result-count]");
  if (!results || !count) return;
  results.replaceChildren();
  count.textContent = query ? `${products.length} matching ${products.length === 1 ? "product" : "products"}` : "";
  if (!query) {
    results.append(createSearchMessage("Enter a product name to search."));
    return;
  }
  if (!products.length) {
    results.append(createSearchMessage("No products found."));
    return;
  }
  products.forEach((product) => {
    const article = document.createElement("article");
    article.className = "search-result";
    const imageLink = document.createElement("a");
    imageLink.className = "search-result-image";
    imageLink.href = searchProductLink(product);
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    imageLink.append(image);
    const copy = document.createElement("div");
    copy.className = "search-result-copy";
    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.category;
    const name = document.createElement("h2");
    name.textContent = product.name;
    const price = document.createElement("strong");
    price.textContent = searchCurrency.format(Number(product.price));
    const view = document.createElement("a");
    view.className = "button button-light";
    view.href = searchProductLink(product);
    view.textContent = "View Product";
    copy.append(category, name, price, view);
    article.append(imageLink, copy);
    results.append(article);
  });
}

async function loadProductSearch(query, destination) {
  if (searchRequest) searchRequest.abort();
  searchRequest = new AbortController();
  try {
    const response = await fetch(`/search/results?q=${encodeURIComponent(query)}`, { signal: searchRequest.signal });
    if (!response.ok) throw new Error("Search request failed.");
    const data = await response.json();
    if (destination === "nav" && navSearchInput.value.trim() === query) renderNavSuggestions(data.products, query);
    if (destination === "page" && document.querySelector("[data-page-search-input]")?.value.trim() === query) renderSearchPageResults(data.products, query);
  } catch (error) {
    if (error.name !== "AbortError" && destination === "nav") renderNavSuggestions([], query);
    if (error.name !== "AbortError" && destination === "page") renderSearchPageResults([], query);
  }
}

if (searchControl && searchToggle && navSearchForm && navSearchInput && navSuggestions) {
  searchToggle.addEventListener("click", () => {
    navSearchForm.hidden = !navSearchForm.hidden;
    searchToggle.setAttribute("aria-expanded", String(!navSearchForm.hidden));
    if (!navSearchForm.hidden) navSearchInput.focus();
    else navSuggestions.hidden = true;
  });

  navSearchInput.addEventListener("input", () => {
    const query = navSearchInput.value.trim();
    navSearchClear.hidden = !query;
    clearTimeout(searchTimer);
    if (!query) {
      navSuggestions.hidden = true;
      navSearchInput.setAttribute("aria-expanded", "false");
      if (searchRequest) searchRequest.abort();
      return;
    }
    searchTimer = setTimeout(() => loadProductSearch(query, "nav"), 180);
  });

  navSearchClear.addEventListener("click", () => {
    navSearchInput.value = "";
    navSearchClear.hidden = true;
    navSuggestions.hidden = true;
    navSearchInput.setAttribute("aria-expanded", "false");
    if (searchRequest) searchRequest.abort();
    navSearchInput.focus();
  });

  document.addEventListener("click", (event) => {
    if (!searchControl.contains(event.target)) navSuggestions.hidden = true;
  });

  navSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      navSuggestions.hidden = true;
      navSearchForm.hidden = true;
      searchToggle.setAttribute("aria-expanded", "false");
      searchToggle.focus();
    }
  });
}

if (searchPage) {
  const pageForm = searchPage.querySelector("[data-page-search-form]");
  const pageInput = searchPage.querySelector("[data-page-search-input]");
  const clearButton = searchPage.querySelector("[data-page-search-clear]");
  if (pageForm && pageInput) {
    pageInput.addEventListener("input", () => {
      const query = pageInput.value.trim();
      clearButton.hidden = !query;
      clearTimeout(searchTimer);
      if (!query) {
        renderSearchPageResults([], "");
        if (searchRequest) searchRequest.abort();
        return;
      }
      searchTimer = setTimeout(() => loadProductSearch(query, "page"), 180);
    });
    clearButton.addEventListener("click", () => {
      pageInput.value = "";
      clearButton.hidden = true;
      renderSearchPageResults([], "");
      pageInput.focus();
      history.replaceState(null, "", "/search");
    });
  }
}