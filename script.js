// Use country code + number only, with no plus sign or spaces.
const WHATSAPP_PHONE_NUMBER = "96181626360";

// Change the currency symbol and locale here. The PDF masks all prices as $$$.
const CURRENCY_SYMBOL = "$";
const CURRENCY_LOCALE = "en-US";

// Product catalog. Set the confirmed shop price here when available.
const PRODUCTS = [
  {
    id: "gaella-bamboo-usb",
    name: "Gaella Bamboo USB 3.0 Drive",
    price: 25,
    image: "assets/p6.jpg",
    description: "High-Speed Performance: USB 3.0 for fast and smooth data transfer\nDual Interface: Type C and USB-A\nPremium Bamboo Design: High-Quality eco-friendly bamboo USB with a matching bamboo box\nPersonalized Customization: Laser engraving on bamboo with customized file content\n3 years warranty"
  }
];

const CAPACITY_PRICES = { 32: 25, 64: 28, 128: 39 };
const CAPACITY_ORIGINAL_PRICES = { 32: 40, 64: 45, 128: 63 };
const cart = loadCart();
let capacity = 32;
let engraving = "Front";
let quantity = 1;
const orderFiles = new Map();
let lastFocus = null;
let lastScrollY = 0;

const homeView = document.querySelector("[data-home-view]");
const productView = document.querySelector("[data-product-view]");
const cartView = document.querySelector("[data-cart-view]");
const cartItems = document.querySelector("[data-cart-items]");
const cartMessage = document.querySelector("[data-cart-message]");
const storefront = document.querySelector("#storefront");

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("gaella-cart") || "[]");
    return Array.isArray(saved) ? saved.filter((item) => item && typeof item.key === "string" && Number.isInteger(item.quantity) && item.quantity > 0).map((item) => ({
      ...item,
      capacity: Number(item.capacity) || 32,
      engraving: item.engraving || "Front",
      frontText: typeof item.frontText === "string" ? item.frontText : item.engraving === "Back" ? "" : item.engravingText || "",
      backText: typeof item.backText === "string" ? item.backText : item.engraving === "Back" ? item.engravingText || "" : "",
      note: typeof item.note === "string" ? item.note : "",
      fileName: typeof item.fileName === "string" ? item.fileName : "",
      price: Number(item.price) || PRODUCTS[0].price
    })) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem("gaella-cart", JSON.stringify(cart)); } catch { /* Keep this visit's cart usable if storage is disabled. */ }
}

function money(amount) {
  return `${CURRENCY_SYMBOL}${Number(amount).toLocaleString(CURRENCY_LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function priceFor(capacityValue) {
  return CAPACITY_PRICES[capacityValue] || CAPACITY_PRICES[32];
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function setView(name) {
  const isProduct = name === "product";
  homeView.hidden = name !== "home";
  productView.hidden = !isProduct;
  document.querySelector(".menu-button").hidden = isProduct;
  document.querySelector(".back-button").hidden = !isProduct;
  storefront.scrollTop = 0;
  window.scrollTo(0, 0);
}

function openCart() {
  closeMenu();
  lastFocus = document.activeElement;
  lastScrollY = window.scrollY;
  window.scrollTo(0, 0);
  document.body.classList.add("cart-open");
  cartView.classList.add("is-open");
  cartView.setAttribute("aria-hidden", "false");
  cartMessage.textContent = "";
  renderCart();
  cartView.querySelector("[data-close-cart]").focus();
}

function closeCart() {
  cartView.classList.remove("is-open");
  cartView.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  window.scrollTo(0, lastScrollY);
}

function showMenu() {
  document.querySelector("[data-menu-panel]").classList.add("is-open");
  document.querySelector("[data-menu-close]").focus();
}

function closeMenu() {
  document.querySelector("[data-menu-panel]").classList.remove("is-open");
}

function updateProductPrice() {
  document.querySelector("[data-product-price]").textContent = money(priceFor(capacity));
  document.querySelector("[data-original-price]").textContent = money(CAPACITY_ORIGINAL_PRICES[capacity]);
  document.querySelectorAll("[data-capacity]").forEach((button) => button.classList.toggle("selected", Number(button.dataset.capacity) === capacity));
  document.querySelectorAll("[data-engraving]").forEach((button) => button.classList.toggle("selected", button.dataset.engraving === engraving));
}

function renderProduct() {
  const product = PRODUCTS[0];
  document.querySelector("[data-product-name]").textContent = product.name;
  document.querySelector("[data-product-description]").innerHTML = product.description.split("\n").map((line) => `<li>${escapeHTML(line)}</li>`).join("");
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((badge) => { badge.textContent = String(totalCount); });
  document.querySelector("[data-cart-total]").textContent = money(cart.reduce((sum, item) => sum + item.price * item.quantity, 0));
  document.querySelector("[data-clear-cart]").hidden = cart.length === 0;

  if (!cart.length) {
    cartItems.innerHTML = '<div class="empty-cart">Your cart is empty.</div>';
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => {
    const frontText = item.frontText || "";
    const backText = item.backText || "";
    const hasEngravingText = frontText || backText;
    const note = item.note || "";
    const fileName = item.fileName || "";
    const hasDetails = hasEngravingText || note || fileName;
    return `
    <article class="cart-item${hasDetails ? " has-engraving" : ""}" data-cart-key="${escapeHTML(item.key)}">
      <img class="cart-thumb" src="assets/p6.jpg" alt="Gaella bamboo USB drive">
      <div class="cart-item-info">
        <p class="cart-item-meta">Capacity: ${item.capacity} G<br>Price: ${money(item.price)}</p>
        <div class="cart-item-quantity" aria-label="Quantity for item ${index + 1}">
          <button type="button" data-action="decrease" aria-label="Decrease quantity">&#8722;</button><span>${item.quantity}</span><button type="button" data-action="increase" aria-label="Increase quantity">+</button>
        </div>
        <p class="cart-item-title">${escapeHTML(item.name)}</p>
        ${hasDetails ? `<div class="cart-engraving">${hasEngravingText ? `<span class="engraving-title">Engraving Design:</span><span class="cart-engraving-sides"><i>Front</i><i>Back</i></span><span class="cart-engraving-text"><i>${escapeHTML(frontText)}</i><i>${escapeHTML(backText)}</i></span>` : ""}${note ? `<span class="cart-order-note"><strong>Note:</strong> ${escapeHTML(note)}</span>` : ""}${fileName ? `<span class="cart-order-note"><strong>Attachment:</strong> ${escapeHTML(fileName)}</span>` : ""}</div>` : ""}
        <button class="remove-item" type="button" data-action="remove">REMOVE FROM CART</button>
      </div>
    </article>`;
  }).join("");
}

function addToCart(openAfter = false) {
  const product = PRODUCTS[0];
  const frontText = document.querySelector("#front-engraving-text").value.trim();
  const backText = document.querySelector("#back-engraving-text").value.trim();
  const note = document.querySelector("[data-order-note]").value.trim();
  const attachedFile = document.querySelector("[data-order-file]").files[0];
  const engravingForItem = frontText && backText ? "Both" : frontText ? "Front" : backText ? "Back" : engraving;
  engraving = engravingForItem;
  updateProductPrice();
  const fileName = attachedFile ? attachedFile.name : "";
  if (attachedFile) orderFiles.set(fileName, attachedFile);
  const key = `${product.id}-${capacity}-${engravingForItem.toLowerCase()}-${frontText.toLowerCase()}-${backText.toLowerCase()}-${note.toLowerCase()}-${fileName.toLowerCase()}`;
  const existing = cart.find((item) => item.key === key);
  if (existing) existing.quantity += quantity;
  else cart.push({ key, name: product.name, price: priceFor(capacity), capacity, engraving: engravingForItem, frontText, backText, note, fileName, quantity });
  saveCart();
  renderCart();
  if (openAfter) openCart();
}

document.querySelectorAll("[data-show-product]").forEach((button) => button.addEventListener("click", () => setView("product")));
document.querySelector("[data-order-file]").addEventListener("change", (event) => {
  const file = event.target.files[0];
  document.querySelector("[data-file-name]").textContent = file ? file.name : "No file selected";
});
document.querySelector("[data-back]").addEventListener("click", () => setView("home"));
document.querySelector("[data-open-cart]").addEventListener("click", openCart);
document.querySelector("[data-close-cart]").addEventListener("click", closeCart);
document.querySelector("[data-menu]").addEventListener("click", showMenu);
document.querySelector("[data-menu-close]").addEventListener("click", closeMenu);
document.querySelectorAll("[data-menu-link]").forEach((link) => link.addEventListener("click", () => {
  closeMenu();
  if (link.dataset.menuLink === "product") setView("product");
  else if (link.dataset.menuLink === "home") setView("home");
  else { setView("home"); document.querySelector("#contact").scrollIntoView(); }
}));
document.querySelector("[data-home-link]").addEventListener("click", (event) => {
  event.preventDefault();
  closeCart();
  setView("home");
});

document.querySelectorAll("[data-capacity]").forEach((button) => button.addEventListener("click", () => {
  capacity = Number(button.dataset.capacity);
  updateProductPrice();
}));
document.querySelectorAll("[data-engraving]").forEach((button) => button.addEventListener("click", () => {
  engraving = button.dataset.engraving;
  updateProductPrice();
}));
document.querySelectorAll("[data-front-field] input, [data-back-field] input").forEach((input) => input.addEventListener("input", () => {
  const frontText = document.querySelector("#front-engraving-text").value.trim();
  const backText = document.querySelector("#back-engraving-text").value.trim();
  if (frontText && backText) engraving = "Both";
  else if (frontText) engraving = "Front";
  else if (backText) engraving = "Back";
  updateProductPrice();
}));
document.querySelectorAll("[data-quantity]").forEach((button) => button.addEventListener("click", () => {
  quantity = Math.max(1, quantity + (button.dataset.quantity === "plus" ? 1 : -1));
  document.querySelector("[data-quantity-value]").textContent = String(quantity);
}));
document.querySelector("[data-add-product]").addEventListener("click", () => addToCart());
document.querySelector("[data-buy]").addEventListener("click", () => addToCart(true));

const galleryTrack = document.querySelector("[data-gallery-track]");
const galleryDots = [...document.querySelectorAll("[data-gallery-dot]")];
const galleryImages = [...galleryTrack.children];
const galleryLength = galleryImages.length;
const galleryCopies = galleryImages.map((image) => image.cloneNode(true));
galleryCopies.forEach((image) => { image.alt = ""; image.setAttribute("aria-hidden", "true"); image.loading = "lazy"; });
galleryTrack.prepend(...galleryCopies.map((image) => image.cloneNode(true)));
galleryTrack.append(...galleryCopies);
const galleryStep = () => galleryTrack.clientWidth;
galleryTrack.scrollLeft = galleryLength * galleryStep();
let galleryScrollTimer;
let galleryDrag = null;
let galleryDragged = false;

galleryDots.forEach((dot) => dot.addEventListener("click", () => {
  const imageIndex = Number(dot.dataset.galleryDot);
  galleryTrack.scrollTo({ left: (galleryLength + imageIndex) * galleryStep(), behavior: "smooth" });
}));

galleryTrack.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  galleryDrag = { x: event.clientX, left: galleryTrack.scrollLeft, pointerId: event.pointerId };
  galleryDragged = false;
  galleryTrack.setPointerCapture(event.pointerId);
});
galleryTrack.addEventListener("pointermove", (event) => {
  if (!galleryDrag || event.pointerId !== galleryDrag.pointerId) return;
  const delta = event.clientX - galleryDrag.x;
  if (Math.abs(delta) > 4) galleryDragged = true;
  if (galleryDragged) galleryTrack.scrollLeft = galleryDrag.left - delta;
});
const finishGalleryDrag = (event) => {
  if (!galleryDrag || (event && event.pointerId !== galleryDrag.pointerId)) return;
  galleryDrag = null;
  if (galleryDragged) setTimeout(() => { galleryDragged = false; }, 0);
};
galleryTrack.addEventListener("pointerup", finishGalleryDrag);
galleryTrack.addEventListener("pointercancel", finishGalleryDrag);
galleryTrack.addEventListener("click", (event) => {
  if (galleryDragged) { event.preventDefault(); event.stopPropagation(); }
}, true);

galleryTrack.addEventListener("scroll", () => {
  const slide = Math.round(galleryTrack.scrollLeft / galleryStep());
  const index = ((slide - galleryLength) % galleryLength + galleryLength) % galleryLength;
  galleryDots.forEach((dot, dotIndex) => {
    const active = dotIndex === index;
    dot.classList.toggle("active", active);
    if (active) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
  clearTimeout(galleryScrollTimer);
  galleryScrollTimer = setTimeout(() => {
    const currentSlide = Math.round(galleryTrack.scrollLeft / galleryStep());
    if (currentSlide < galleryLength || currentSlide >= galleryLength * 2) {
      const originalSlide = ((currentSlide - galleryLength) % galleryLength + galleryLength) % galleryLength;
      galleryTrack.scrollLeft = (galleryLength + originalSlide) * galleryStep();
    }
  }, 120);
}, { passive: true });

const productGalleryTrack = document.querySelector("[data-product-gallery-track]");
const productGalleryDots = [...document.querySelectorAll("[data-product-gallery-dot]")];
const productGalleryImages = [...productGalleryTrack.children];
const productGalleryLength = productGalleryImages.length;
const productGalleryCopies = productGalleryImages.map((image) => image.cloneNode(true));
productGalleryCopies.forEach((image) => { image.alt = ""; image.setAttribute("aria-hidden", "true"); image.loading = "lazy"; });
productGalleryTrack.prepend(...productGalleryCopies.map((image) => image.cloneNode(true)));
productGalleryTrack.append(...productGalleryCopies);
const productGalleryStep = () => productGalleryTrack.clientWidth;
productGalleryTrack.scrollLeft = productGalleryLength * productGalleryStep();
let productGalleryScrollTimer;
let productGalleryDrag = null;
let productGalleryDragged = false;

productGalleryDots.forEach((dot) => dot.addEventListener("click", () => {
  const imageIndex = Number(dot.dataset.productGalleryDot);
  productGalleryTrack.scrollTo({ left: (productGalleryLength + imageIndex) * productGalleryStep(), behavior: "smooth" });
}));
productGalleryTrack.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  productGalleryDrag = { x: event.clientX, left: productGalleryTrack.scrollLeft, pointerId: event.pointerId };
  productGalleryDragged = false;
  productGalleryTrack.setPointerCapture(event.pointerId);
});
productGalleryTrack.addEventListener("pointermove", (event) => {
  if (!productGalleryDrag || event.pointerId !== productGalleryDrag.pointerId) return;
  const delta = event.clientX - productGalleryDrag.x;
  if (Math.abs(delta) > 4) productGalleryDragged = true;
  if (productGalleryDragged) productGalleryTrack.scrollLeft = productGalleryDrag.left - delta;
});
const finishProductGalleryDrag = (event) => {
  if (!productGalleryDrag || (event && event.pointerId !== productGalleryDrag.pointerId)) return;
  productGalleryDrag = null;
  if (productGalleryDragged) setTimeout(() => { productGalleryDragged = false; }, 0);
};
productGalleryTrack.addEventListener("pointerup", finishProductGalleryDrag);
productGalleryTrack.addEventListener("pointercancel", finishProductGalleryDrag);
productGalleryTrack.addEventListener("click", (event) => {
  if (productGalleryDragged) { event.preventDefault(); event.stopPropagation(); }
}, true);
productGalleryTrack.addEventListener("scroll", () => {
  const slide = Math.round(productGalleryTrack.scrollLeft / productGalleryStep());
  const index = ((slide - productGalleryLength) % productGalleryLength + productGalleryLength) % productGalleryLength;
  productGalleryDots.forEach((dot, dotIndex) => {
    const active = dotIndex === index;
    dot.classList.toggle("active", active);
    if (active) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
  clearTimeout(productGalleryScrollTimer);
  productGalleryScrollTimer = setTimeout(() => {
    const currentSlide = Math.round(productGalleryTrack.scrollLeft / productGalleryStep());
    if (currentSlide < productGalleryLength || currentSlide >= productGalleryLength * 2) {
      const originalSlide = ((currentSlide - productGalleryLength) % productGalleryLength + productGalleryLength) % productGalleryLength;
      productGalleryTrack.scrollLeft = (productGalleryLength + originalSlide) * productGalleryStep();
    }
  }, 120);
}, { passive: true });

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const row = button.closest("[data-cart-key]");
  const index = cart.findIndex((item) => item.key === row.dataset.cartKey);
  if (index < 0) return;
  if (button.dataset.action === "remove") cart.splice(index, 1);
  else if (button.dataset.action === "increase") cart[index].quantity += 1;
  else if (button.dataset.action === "decrease") {
    cart[index].quantity -= 1;
    if (cart[index].quantity <= 0) cart.splice(index, 1);
  }
  saveCart();
  renderCart();
});

document.querySelector("[data-clear-cart]").addEventListener("click", () => {
  cart.splice(0, cart.length);
  saveCart();
  renderCart();
});

document.querySelector("[data-checkout]").addEventListener("click", async () => {
  if (!cart.length) {
    cartMessage.textContent = "Add an item before placing your order.";
    return;
  }
  const itemLines = cart.map((item) => {
    const engravingDetails = [item.frontText && `front text: ${item.frontText}`, item.backText && `back text: ${item.backText}`].filter(Boolean).join(", ");
    return `- ${item.name} (${item.capacity} G, engraving: ${item.engraving}${engravingDetails ? `, ${engravingDetails}` : ""}${item.note ? `, note: ${item.note}` : ""}${item.fileName ? `, attachment: ${item.fileName}` : ""}) x${item.quantity} -- ${money(item.price)} each = ${money(item.price * item.quantity)}`;
  });
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderMessage = ["Hello! I'd like to place an order:", "", ...itemLines, "", `Grand total: ${money(total)}`, "", "Payment method: Whish", "phone number: +961 81 766 909", "", "Please confirm availability. Thank you!"].join("\n");
  const files = [...new Set(cart.map((item) => item.fileName).filter(Boolean))].map((name) => orderFiles.get(name)).filter(Boolean);
  if (cart.some((item) => item.fileName)) {
    if (!files.length || !navigator.share || !navigator.canShare || !navigator.canShare({ files })) {
      cartMessage.textContent = "This browser cannot share the selected file. Try opening the site in a mobile browser with file sharing enabled.";
      return;
    }
    try {
      await navigator.share({ title: "Gaella order", text: orderMessage, files });
    } catch (error) {
      if (error.name !== "AbortError") cartMessage.textContent = "Could not share the file. Please try again from your device's share menu.";
    }
    return;
  }
  const encodedMessage = encodeURIComponent(orderMessage);
  window.open(`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodedMessage}`, "_blank", "noopener,noreferrer");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeMenu();
  }
});

renderProduct();
updateProductPrice();
renderCart();
