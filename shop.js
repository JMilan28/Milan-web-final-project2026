// Search, filter by category, and sort by price for the product list.
(function () {
  const list = document.querySelector(".product-list");
  const search = document.querySelector("#search");
  const category = document.querySelector("#category");
  const sort = document.querySelector("#sort");
  const empty = document.querySelector("#no-results");
  if (!list || !search || !category || !sort) return;

  const cards = Array.from(list.querySelectorAll(".product"));

  function priceOf(card) {
    return Number(card.querySelector(".price").textContent.replace(/[^0-9.]/g, ""));
  }

  function apply() {
    const q = search.value.trim().toLowerCase();
    let shown = 0;

    cards.forEach((card) => {
      const name = card.querySelector("h3").textContent.toLowerCase();
      const cat = card.querySelector(".category").textContent.trim();
      const match =
        (name.includes(q) || cat.toLowerCase().includes(q)) &&
        (category.value === "all" || cat === category.value);
      card.hidden = !match;
      if (match) shown++;
    });

    if (empty) empty.hidden = shown > 0;

    // Sort (re-adding a card to the list moves it to the end, in order)
    const ordered = cards.slice();
    if (sort.value === "low") ordered.sort((a, b) => priceOf(a) - priceOf(b));
    if (sort.value === "high") ordered.sort((a, b) => priceOf(b) - priceOf(a));
    ordered.forEach((card) => list.appendChild(card));
  }

  [search, category, sort].forEach((el) => el.addEventListener("input", apply));
})();
