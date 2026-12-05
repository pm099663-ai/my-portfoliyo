const products = [
  { id: 1, name: "Studio Notebook", price: 249, category: "Desk edit", description: "A little space for your big ideas.", emoji: "📓", tone: "#e8e1d2", tag: "Bestseller" },
  { id: 2, name: "Ceramic Mug", price: 399, category: "Daily ritual", description: "Your favourite drink, made better.", emoji: "☕", tone: "#e8d9ce", tag: "Everyday" },
  { id: 3, name: "Soft Desk Lamp", price: 899, category: "Desk edit", description: "A warm glow for late ideas.", emoji: "💡", tone: "#e8e9d7", tag: "New" },
  { id: 4, name: "Canvas Tote", price: 299, category: "On the go", description: "Room for the things that matter.", emoji: "👜", tone: "#e6dfce", tag: "Popular" },
  { id: 5, name: "Leaf Planter", price: 549, category: "For your space", description: "A fresh touch for your corner.", emoji: "🪴", tone: "#dce7d8", tag: "Green pick" },
  { id: 6, name: "Wireless Speaker", price: 1299, category: "Tech corner", description: "Small size, feel-good sound.", emoji: "🔊", tone: "#e1e3e8", tag: "Featured" },
  { id: 7, name: "Daily Planner", price: 349, category: "Desk edit", description: "Make room for a better routine.", emoji: "🗓️", tone: "#e9e1ed", tag: "Thoughtful" },
  { id: 8, name: "Water Bottle", price: 449, category: "On the go", description: "A simple companion for every day.", emoji: "🧴", tone: "#dce8ed", tag: "Essential" }
];

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const emptyCart = document.getElementById("empty-cart");
const headerCount = document.getElementById("header-count");
const cartHeadingCount = document.getElementById("cart-heading-count");
const subtotalNode = document.getElementById("subtotal");
const deliveryNode = document.getElementById("delivery");
const grandTotalNode = document.getElementById("grand-total");
const deliveryHint = document.getElementById("delivery-hint");
const checkoutButton = document.getElementById("checkout-button");
const modal = document.getElementById("checkout-modal");
const modalItems = document.getElementById("modal-items");
const modalGrandTotal = document.getElementById("modal-grand-total");

const formatINR = (amount) => amount.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("goods-co-cart") || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(([id, quantity]) =>
        products.some(product => product.id === Number(id)) &&
        Number.isInteger(quantity) && quantity > 0 && quantity <= 99
      )
    );
  } catch {
    return {};
  }
}

let cart = loadCart();

function saveCart() {
  localStorage.setItem("goods-co-cart", JSON.stringify(cart));
}

function renderProducts() {
  const fragment = document.createDocumentFragment();
  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const art = document.createElement("div");
    art.className = "product-art";
    art.style.backgroundColor = product.tone;
    const tag = document.createElement("span");
    tag.className = "product-tag";
    tag.textContent = product.tag;
    const emoji = document.createElement("span");
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = product.emoji;
    art.append(tag, emoji);

    const info = document.createElement("div");
    info.className = "product-info";
    const name = document.createElement("h3");
    name.textContent = product.name;
    const price = document.createElement("strong");
    price.textContent = formatINR(product.price);
    info.append(name, price);

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    const button = document.createElement("button");
    button.className = "add-button";
    button.type = "button";
    button.dataset.action = "add";
    button.dataset.id = product.id;
    button.textContent = cart[product.id] ? `Add another · ${cart[product.id]} in bag` : "＋ Add to bag";

    card.append(art, info, description, button);
    fragment.append(card);
  });
  productGrid.replaceChildren(fragment);
}

function getTotals() {
  const subtotal = Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    return sum + (product ? product.price * quantity : 0);
  }, 0);
  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

function getItemCount() {
  return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}

function renderCart() {
  const fragment = document.createDocumentFragment();
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);

  entries.forEach(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;

    const row = document.createElement("tr");
    const itemCell = document.createElement("td");
    const item = document.createElement("div");
    item.className = "cart-product";
    const thumb = document.createElement("span");
    thumb.className = "cart-thumb";
    thumb.style.backgroundColor = product.tone;
    thumb.textContent = product.emoji;
    const name = document.createElement("span");
    name.textContent = product.name;
    item.append(thumb, name);
    itemCell.append(item);

    const priceCell = document.createElement("td");
    priceCell.textContent = formatINR(product.price);

    const quantityCell = document.createElement("td");
    const controls = document.createElement("div");
    controls.className = "qty-control";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.dataset.action = "decrease";
    minus.dataset.id = id;
    minus.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    minus.textContent = "−";
    const count = document.createElement("span");
    count.textContent = quantity;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.dataset.action = "increase";
    plus.dataset.id = id;
    plus.setAttribute("aria-label", `Increase ${product.name} quantity`);
    plus.textContent = "+";
    controls.append(minus, count, plus);
    quantityCell.append(controls);

    const totalCell = document.createElement("td");
    totalCell.textContent = formatINR(product.price * quantity);

    const removeCell = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.dataset.action = "remove";
    remove.dataset.id = id;
    remove.setAttribute("aria-label", `Remove ${product.name}`);
    remove.textContent = "×";
    removeCell.append(remove);

    row.append(itemCell, priceCell, quantityCell, totalCell, removeCell);
    fragment.append(row);
  });

  cartItems.replaceChildren(fragment);
  const count = getItemCount();
  const totals = getTotals();
  headerCount.textContent = count;
  cartHeadingCount.textContent = `(${count})`;
  subtotalNode.textContent = formatINR(totals.subtotal);
  deliveryNode.textContent = formatINR(totals.delivery);
  grandTotalNode.textContent = formatINR(totals.total);
  checkoutButton.disabled = count === 0;
  emptyCart.hidden = count !== 0;
  if (totals.subtotal === 0) {
    deliveryHint.textContent = "Add items to calculate delivery.";
  } else if (totals.delivery > 0) {
    deliveryHint.textContent = `Add ${formatINR(500 - totals.subtotal)} more for free delivery.`;
  } else {
    deliveryHint.textContent = "Nice! Your order qualifies for free delivery.";
  }
  renderProducts();
}

function addToCart(id) {
  const product = products.find(item => item.id === Number(id));
  if (!product) return;
  cart[id] = Math.min((cart[id] || 0) + 1, 99);
  saveCart();
  renderCart();
}

function changeQuantity(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  if (cart[id] > 99) cart[id] = 99;
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

productGrid.addEventListener("click", event => {
  const button = event.target.closest("button[data-action='add']");
  if (button) addToCart(button.dataset.id);
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

function openCheckoutPreview() {
  if (getItemCount() === 0) return;
  const fragment = document.createDocumentFragment();
  Object.entries(cart).forEach(([id, quantity]) => {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;
    const row = document.createElement("div");
    row.className = "modal-item";
    const label = document.createElement("span");
    label.textContent = `${product.name} × ${quantity}`;
    const amount = document.createElement("span");
    amount.textContent = formatINR(product.price * quantity);
    row.append(label, amount);
    fragment.append(row);
  });
  const totals = getTotals();
  const delivery = document.createElement("div");
  delivery.className = "modal-item";
  const deliveryLabel = document.createElement("span");
  deliveryLabel.textContent = "Delivery";
  const deliveryAmount = document.createElement("span");
  deliveryAmount.textContent = totals.delivery === 0 ? "Free" : formatINR(totals.delivery);
  delivery.append(deliveryLabel, deliveryAmount);
  fragment.append(delivery);
  modalItems.replaceChildren(fragment);
  modalGrandTotal.textContent = formatINR(totals.total);
  modal.showModal();
}

checkoutButton.addEventListener("click", openCheckoutPreview);
document.getElementById("close-modal").addEventListener("click", () => modal.close());
document.getElementById("done-button").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});

renderCart();