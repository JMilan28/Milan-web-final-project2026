// Sample cart for Jhudiel Motor Oil. No real payment, it only simulates the flow.

(function () {
  const STORAGE_KEY = "motoroil-cart";
  let cart = load();

  // ---------- Storage ----------
  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {}
  }

  // ---------- Helpers ----------
  function peso(n) {
    return "\u20B1" + n.toLocaleString("en-PH");
  }

  // Turns "₱1,650" into 1650
  function parsePrice(text) {
    return Number(text.replace(/[^0-9.]/g, ""));
  }

  function totalItems() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function totalPrice() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  // ---------- Cart actions ----------
  function addToCart(name, size, price) {
    const id = name + "|" + size;
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, size, price, qty: 1 });
    }
    update();
  }

  function changeQty(id, amount) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += amount;
    if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
    update();
  }

  function removeItem(id) {
    cart = cart.filter((i) => i.id !== id);
    update();
  }

  function checkout() {
    if (cart.length === 0) return;
    footer.style.display = "none";
    body.innerHTML =
      '<form class="checkout-form" novalidate><h3>Checkout</h3>' +
      '<label>Full name<input id="co-name" type="text" autocomplete="name"></label>' +
      '<label>Phone<input id="co-phone" type="tel" placeholder="09XX XXX XXXX"></label>' +
      '<label>Delivery address<input id="co-address" type="text" autocomplete="street-address"></label>' +
      '<label>Payment<select id="co-pay"><option>Cash on delivery</option><option>GCash</option>' +
      '<option>Maya</option><option>Bank transfer</option></select></label>' +
      '<p class="auth-error" id="co-error"></p>' +
      '<button type="submit" class="cart-checkout">Place order (sample)</button>' +
      '<button type="button" class="cart-back">Back to cart</button></form>';
  }

  function placeOrder() {
    const name = body.querySelector("#co-name").value.trim();
    const phone = body.querySelector("#co-phone").value.replace(/[\s-]/g, "");
    const address = body.querySelector("#co-address").value.trim();
    const pay = body.querySelector("#co-pay").value;
    const error = body.querySelector("#co-error");

    if (name.length < 2) return (error.textContent = "Please enter your full name.");
    if (!/^(09|\+639)\d{9}$/.test(phone)) return (error.textContent = "Enter a valid PH mobile number, like 0912 345 6789.");
    if (address.length < 5) return (error.textContent = "Please enter your delivery address.");

    const total = peso(totalPrice());
    const orderNo = "JMO-" + Math.floor(100000 + Math.random() * 900000);
    cart = [];
    update();
    body.innerHTML =
      '<p class="cart-empty"><strong>Order ' + orderNo + " placed!</strong><br>Thank you, " + name +
      ".<br>Payment: " + pay + "<br>Total: " + total +
      "<br><br>This is a sample, so no real payment was made.</p>";
    footer.style.display = "none";
  }

  // ---------- Build the cart panel ----------
  const overlay = document.createElement("div");
  overlay.className = "cart-overlay";

  const panel = document.createElement("aside");
  panel.className = "cart-panel";
  panel.innerHTML =
    '<div class="cart-head"><h2>Your cart</h2>' +
    '<button class="cart-close" aria-label="Close cart">&times;</button></div>' +
    '<div class="cart-body"></div>' +
    '<div class="cart-footer">' +
    '<p class="cart-total">Total: <strong></strong></p>' +
    '<button class="cart-checkout">Checkout (sample)</button></div>';

  document.body.appendChild(overlay);
  document.body.appendChild(panel);

  const body = panel.querySelector(".cart-body");
  const footer = panel.querySelector(".cart-footer");
  const totalEl = panel.querySelector(".cart-total strong");
  const cartLink = document.querySelector("#cart-link");

  function openCart() {
    render();
    overlay.classList.add("open");
    panel.classList.add("open");
  }

  function closeCart() {
    overlay.classList.remove("open");
    panel.classList.remove("open");
  }

  // ---------- Render ----------
  function render() {
    footer.style.display = "";

    if (cart.length === 0) {
      body.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
      footer.style.display = "none";
      return;
    }

    body.innerHTML = cart
      .map(
        (item) =>
          '<div class="cart-item">' +
          '<div class="cart-info"><strong>' + item.name + "</strong>" +
          "<span>" + item.size + " &middot; " + peso(item.price) + "</span></div>" +
          '<div class="cart-qty">' +
          '<button data-act="minus" data-id="' + item.id + '">-</button>' +
          "<span>" + item.qty + "</span>" +
          '<button data-act="plus" data-id="' + item.id + '">+</button></div>' +
          '<button class="cart-remove" data-act="remove" data-id="' + item.id + '" aria-label="Remove">&times;</button>' +
          "</div>"
      )
      .join("");

    totalEl.textContent = peso(totalPrice());
  }

  function update() {
    save();
    if (cartLink) cartLink.textContent = "Cart (" + totalItems() + ")";
    render();
  }

  // ---------- Events ----------
  // "Add to cart" buttons: reads name, size and price from each product card
  document.querySelectorAll(".product button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".product");
      const name = card.querySelector("h3").textContent.trim();
      const size = card.querySelector("h3 + p").textContent.trim();
      const price = parsePrice(card.querySelector(".price").textContent);

      addToCart(name, size, price);

      // Quick feedback on the button
      const original = btn.textContent;
      btn.textContent = "Added!";
      setTimeout(() => (btn.textContent = original), 800);
    });
  });

  if (cartLink) {
    cartLink.addEventListener("click", (e) => {
      e.preventDefault();
      openCart();
    });
  }

  overlay.addEventListener("click", closeCart);
  panel.querySelector(".cart-close").addEventListener("click", closeCart);
  panel.querySelector(".cart-checkout").addEventListener("click", checkout);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  // Plus, minus and remove buttons inside the cart
  body.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.act === "plus") changeQty(id, 1);
    if (btn.dataset.act === "minus") changeQty(id, -1);
    if (btn.dataset.act === "remove") removeItem(id);
  });

  // Checkout form: submit and back button
  body.addEventListener("submit", (e) => {
    e.preventDefault();
    placeOrder();
  });
  body.addEventListener("click", (e) => {
    if (e.target.closest(".cart-back")) render();
  });

  // Show saved count on page load
  update();
})();
