// =====================================
// RICKY'S MILKEA - script.js (vanilla JavaScript, no framework)
//  1. Product + add-on data        5. Coupon, totals, checkout, receipt
//  2. Menu: display, filter, search 6. Navigation + active link
//  3. Customize drink modal         7. New items, add-ons, contact form
//  4. Cart (add, +/-, remove, save) 8. Login, validation, orders (bottom)
//  Used by all 3 pages (index, menu, about) - code for a missing section is skipped.
// =====================================

// PRODUCT DATA

const products = [
    { id: 1, name: "Classic Pearl Milk Tea", category: "Classic", price: 89, image: "classic-pearl.jpg", focus: "50% 55%", tag: "BEST SELLER", description: "Creamy milk tea with delicious chewy pearls." },
    { id: 2, name: "Wintermelon Milk Tea", category: "Classic", price: 99, image: "wintermelon.jpg", focus: "47% 50%", tag: "POPULAR", description: "Sweet wintermelon flavor with creamy milk." },
    { id: 3, name: "Okinawa Milk Tea", category: "Classic", price: 109, image: "okinawa.jpg", focus: "50% 68%", tag: "FAVORITE", description: "Rich and smooth Okinawa brown sugar flavor." },
    { id: 4, name: "Strawberry Milk Tea", category: "Fruit", price: 99, image: "strawberry.jpg", focus: "50% 55%", tag: "FRUITY", description: "Sweet and refreshing strawberry milk tea." },
    { id: 5, name: "Red Velvet Milk Tea", category: "Fruit", price: 89, image: "redvelvet.jpg", focus: "50% 50%", tag: "REFRESHING", description: "Perfect for those who love a sweet and indulgent treat! ❤️." },
    { id: 6, name: "Matcha Milk Tea", category: "Special", price: 119, image: "matcha.jpg", focus: "50% 55%", tag: "SPECIAL", description: "Smooth matcha flavor blended with milk." },
    { id: 7, name: "Chocolate Milk Tea", category: "Special", price: 109, image: "chocolate.jpg", focus: "50% 55%", tag: "CHOCOLATE", description: "Chocolate goodness in every refreshing sip." },
    { id: 8, name: "Taro Milk Tea", category: "Special", price: 109, image: "taro.jpg", focus: "50% 45%", tag: "CREAMY", description: "A creamy and sweet taro milk tea." },
    { id: 9, name: "Brown Sugar Milk Tea", category: "Classic", price: 119, image: "brown-sugar.jpg", focus: "50% 50%", tag: "PREMIUM", description: "Rich brown sugar flavor with chewy pearls." },
    { id: 10, name: "Cookies & Cream Milk Tea", category: "Special", price: 119, image: "cookies-cream.jpg", focus: "50% 35%", tag: "SPECIAL", description: "Creamy chocolate milk tea topped with whipped cream and crushed cookies." },
    { id: 11, name: "Dark Chocolate Milk Tea", category: "Special", price: 119, image: "dark-choco.jpg", focus: "50% 60%", tag: "CHOCOLATE", description: "Rich and smooth dark chocolate blended with creamy milk tea." },
    { id: 12, name: "Java Chips Milk Tea", category: "Special", price: 129, image: "javachips.jpg", focus: "50% 50%", tag: "BEST CHOICE", description: "A delicious blend of creamy milk tea and crunchy chocolate chips." },
    { id: 13, name: "Mango Dream Milk Tea", category: "Fruit", price: 119, image: "mango.jpg", focus: "50% 50%", tag: "NEW", isNew: true, description: "Sweet mango blended with creamy milk tea." },
    { id: 14, name: "Hokkaido Milk Tea", category: "Classic", price: 109, image: "hokkaido.jpg", focus: "0% 50%", emoji: "🥛", tag: "NOT AVAILABLE", description: "Currently unavailable.", available: false },
    { id: 15, name: "Ube Cream Milk Tea", category: "Special", price: 129, image: "ube.jpg", focus: "50% 55%", emoji: "🍠", tag: "NOT AVAILABLE", description: "Currently unavailable.", available: false }
];

const addons = [
    { name: "Pearls", price: 15, image: "pearls.jpg", emoji: "⚫" },
    { name: "Nata De Coco", price: 20, image: "nata-de-coco.jpg", emoji: "🥥" },
    { name: "Sprinkles", price: 25, image: "sprinkles.jpg", emoji: "🌈" }
];

const emojiFor = { Classic: "🧋", Fruit: "🍓", Special: "✨" };

// shows the product photo, or an emoji if the image file is missing
function imgHTML(p) {
    const fb = p.emoji || emojiFor[p.category] || "🧋";
    if (!p.image) return `<span class="img-fallback">${fb}</span>`;
    const pos = p.focus ? ` style="object-position:${p.focus}"` : "";
    return `<img src="${p.image}" alt="${p.name}" loading="lazy"${pos} onerror="this.outerHTML='<span class=\\'img-fallback\\'>${fb}</span>'">`;
}

function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.remove("show"), 2200);
}


// VARIABLES

let cart = [];
try { cart = JSON.parse(localStorage.getItem("rmCart")) || []; } catch (e) { cart = []; }
let selectedProduct = null;
let appliedCoupon = false;
try { appliedCoupon = localStorage.getItem("rmCoupon") === "1"; } catch (e) {}

const productGrid = document.getElementById("productGrid");
const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const customModal = document.getElementById("customModal");
const checkoutModal = document.getElementById("checkoutModal");
const receiptModal = document.getElementById("receiptModal");


// DISPLAY PRODUCTS

function displayProducts(category = "All", search = "") {

    if (!productGrid) return;   // only the Menu page has the product grid

    productGrid.innerHTML = "";

    const filteredProducts = products.filter(product => {
        const matchesCategory = category === "All" || product.category === category;
        const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `<p class="no-products">No products found. Try another search.</p>`;
        return;
    }

    filteredProducts.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card" + (product.available === false ? " is-unavailable" : "");

        card.innerHTML = `
            <div class="product-image">
                ${imgHTML(product)}
                <div class="product-tag">${product.tag}</div>
            </div>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>

                <div class="product-bottom">
                    <span class="product-price">₱${product.price.toFixed(2)}</span>

                    <button class="add-button"
                        data-id="${product.id}"
                        ${product.available === false ? "disabled" : ""}>
                        ${product.available === false ? "Not Available" : "+ Customize"}
                    </button>
                </div>
            </div>
        `;

        productGrid.appendChild(card);
    });
}

displayProducts();


// MENU FILTER

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        const category = button.dataset.category;
        const search = document.getElementById("searchInput").value;

        displayProducts(category, search);
    });

});


// SEARCH

const searchInput = document.getElementById("searchInput");

if (searchInput) searchInput.addEventListener("input", function() {

    const activeButton = document.querySelector(".filter-btn.active");
    const category = activeButton.dataset.category;

    displayProducts(category, this.value);

});


// TOPPINGS IN THE CUSTOMIZE MODAL (same pictures as the add-ons)

const toppingList = document.getElementById("toppingList");

if (toppingList) {
    toppingList.innerHTML = addons.map(a => `
        <label class="topping-option">
            <input type="checkbox" class="topping" value="${a.name}" data-price="${a.price}">
            <span class="topping-img">${imgHTML({ name: a.name, image: a.image, emoji: a.emoji })}</span>
            <span class="topping-name">${a.name}</span>
            <span class="topping-price">+₱${a.price}</span>
        </label>`).join("");
}


// OPEN CUSTOMIZATION MODAL

function openCustomize(productId) {

    selectedProduct = products.find(product => product.id === productId);

    if (!selectedProduct || selectedProduct.available === false) {
        showToast("Sorry! This product is currently not available.");
        return;
    }

    document.getElementById("customProductName").textContent = selectedProduct.name;
    document.getElementById("sugarLevel").value = "50%";
    document.getElementById("iceLevel").value = "Regular Ice";
    document.querySelectorAll(".topping").forEach(topping => topping.checked = false);

    customModal.classList.add("show");
}

if (productGrid) productGrid.addEventListener("click", function(event) {
    const button = event.target.closest(".add-button");
    if (button) openCustomize(Number(button.dataset.id));
});


// CLOSE CUSTOMIZATION MODAL

document.getElementById("closeCustomModal").addEventListener("click", () => {
    customModal.classList.remove("show");
});


// ADD CUSTOMIZED PRODUCT

document.getElementById("addCustomizedDrink").addEventListener("click", () => {

    if (!selectedProduct) return;

    const sugar = document.getElementById("sugarLevel").value;
    const ice = document.getElementById("iceLevel").value;

    const selectedToppings = [];
    let extraPrice = 0;

    document.querySelectorAll(".topping:checked").forEach(topping => {
        selectedToppings.push(topping.value);
        extraPrice += Number(topping.dataset.price);
    });

    const toppingsText = selectedToppings.length > 0
        ? selectedToppings.join(", ")
        : "No extra toppings";

    cart.push({
        cartId: Date.now() + Math.random(),
        id: selectedProduct.id,
        name: selectedProduct.name,
        price: selectedProduct.price + extraPrice,
        quantity: 1,
        sugar: sugar,
        ice: ice,
        toppings: toppingsText
    });

    customModal.classList.remove("show");
    updateCart();
    openCart();

});


// CART OPEN AND CLOSE

function openCart() {
    cartSidebar.classList.add("show");
    cartOverlay.classList.add("show");
}

function closeCart() {
    cartSidebar.classList.remove("show");
    cartOverlay.classList.remove("show");
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);


// UPDATE CART

function updateCart() {

    const cartItems = document.getElementById("cartItems");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty-cart">Your cart is empty.</p>`;
    }

    cart.forEach(item => {

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div>
                <h4>${item.name}</h4>

                <p>
                    Sugar: ${item.sugar}<br>
                    Ice: ${item.ice}<br>
                    Toppings: ${item.toppings}
                </p>

                <div class="cart-item-actions">
                    <button data-action="minus" data-id="${item.cartId}" aria-label="Decrease quantity">−</button>
                    <span>${item.quantity}</span>
                    <button data-action="plus" data-id="${item.cartId}" aria-label="Increase quantity">+</button>
                    <button class="remove-item" data-action="remove" data-id="${item.cartId}">Remove</button>
                </div>
            </div>

            <div class="cart-item-price">
                ₱${(item.price * item.quantity).toFixed(2)}
            </div>
        `;

        cartItems.appendChild(cartItem);

    });

    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countEl = document.getElementById("cartCount");
    if (countEl.textContent !== String(count)) {
        countEl.classList.remove("bump");
        void countEl.offsetWidth;   // restart the animation
        countEl.classList.add("bump");
    }
    countEl.textContent = count;

    updateTotal();
    try { localStorage.setItem("rmCart", JSON.stringify(cart)); } catch (e) {}

}


// CART QUANTITY AND REMOVE

document.getElementById("cartItems").addEventListener("click", function(event) {

    const button = event.target.closest("button");
    if (!button) return;

    const action = button.dataset.action;
    const cartId = Number(button.dataset.id);

    const item = cart.find(product => product.cartId === cartId);
    if (!item) return;

    if (action === "plus") {
        item.quantity++;
    }

    if (action === "minus") {
        item.quantity--;
        if (item.quantity <= 0) {
            cart = cart.filter(product => product.cartId !== cartId);
        }
    }

    if (action === "remove") {
        cart = cart.filter(product => product.cartId !== cartId);
    }

    updateCart();

});


// TOTAL AND DISCOUNT

function updateTotal() {

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const discount = appliedCoupon && subtotal >= 250
        ? subtotal * 0.10
        : 0;

    const total = subtotal - discount;

    document.getElementById("subtotal").textContent = "₱" + subtotal.toFixed(2);
    document.getElementById("discount").textContent = "₱" + discount.toFixed(2);
    document.getElementById("total").textContent = "₱" + total.toFixed(2);

    // keep the coupon message in sync (e.g. when items are removed and the cart drops below ₱250)
    const couponMessage = document.getElementById("couponMessage");
    if (appliedCoupon && couponMessage) {
        if (subtotal >= 250) {
            couponMessage.textContent = "Coupon applied! You saved 10%.";
        } else if (subtotal > 0) {
            couponMessage.textContent = "Add ₱" + (250 - subtotal).toFixed(2) + " more to use this coupon.";
        } else {
            couponMessage.textContent = "";
        }
    }

    return { subtotal, discount, total };
}


// APPLY COUPON

function applyCoupon() {

    const code = document.getElementById("couponInput").value.trim().toUpperCase();
    const message = document.getElementById("couponMessage");

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (code === "SWEET10") {

        if (subtotal >= 250) {
            appliedCoupon = true;
            message.textContent = "Coupon applied! You saved 10%.";
        } else {
            appliedCoupon = false;
            message.textContent = "Your order must reach ₱250 to use this coupon.";
        }

    } else {
        appliedCoupon = false;
        message.textContent = "Invalid coupon code.";
    }

    try { localStorage.setItem("rmCoupon", appliedCoupon ? "1" : "0"); } catch (e) {}

    updateTotal();

}

document.getElementById("applyCoupon").addEventListener("click", applyCoupon);

document.getElementById("couponInput").addEventListener("keydown", event => {
    if (event.key === "Enter") applyCoupon();
});


// COPY COUPON

document.getElementById("copyCoupon")?.addEventListener("click", async function() {

    try {
        await navigator.clipboard.writeText("SWEET10");
        this.textContent = "Copied!";
    } catch (error) {
        this.textContent = "SWEET10";
    }

});


// CHECKOUT (login required)

document.getElementById("checkoutButton").addEventListener("click", () => {

    if (cart.length === 0) {
        showToast("Your cart is empty. Please add a drink first.");
        return;
    }

    if (!cart.some(item => !item.addon)) {
        showToast("Please add at least one drink. Add-ons can't be ordered alone.");
        return;
    }

    if (!currentUser()) {
        pendingCheckout = true;
        closeCart();
        openLogin("Please log in to place your order.");
        return;
    }

    closeCart();
    checkoutModal.classList.add("show");

});


// CLOSE CHECKOUT

document.getElementById("closeCheckoutModal").addEventListener("click", () => {
    checkoutModal.classList.remove("show");
});


// PLACE ORDER

document.getElementById("checkoutForm").addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) return;
    if (!validateCheckout()) return;

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const payment = document.getElementById("paymentMethod").value;

    const totals = updateTotal();
    const orderNo = saveOrder(totals);

    let receipt = "";

    receipt += "RICKY'S MILKEA\n";
    receipt += "Order No: " + orderNo + "\n";
    receipt += "--------------------------\n";

    receipt += "Customer: " + name + "\n";
    receipt += "Phone: " + phone + "\n";
    receipt += "Details: " + address + "\n";
    receipt += "Payment: " + payment + "\n";

    receipt += "--------------------------\n";

    cart.forEach(item => {
        receipt += item.name + "\n";
        receipt += "Quantity: " + item.quantity + "\n";
        receipt += "Price: ₱" + (item.price * item.quantity).toFixed(2) + "\n";
        receipt += "Sugar: " + item.sugar + "\n";
        receipt += "Ice: " + item.ice + "\n";
        receipt += "Toppings: " + item.toppings + "\n\n";
    });

    receipt += "Subtotal: ₱" + totals.subtotal.toFixed(2) + "\n";
    receipt += "Discount: ₱" + totals.discount.toFixed(2) + "\n";
    receipt += "TOTAL: ₱" + totals.total.toFixed(2) + "\n";
    receipt += "--------------------------\n";
    receipt += "Thank you for choosing Ricky's Milkea!";

    document.getElementById("receiptDetails").textContent = receipt;

    checkoutModal.classList.remove("show");
    receiptModal.classList.add("show");

});


// FINISH ORDER

document.getElementById("finishOrder").addEventListener("click", () => {

    receiptModal.classList.remove("show");

    cart = [];
    appliedCoupon = false;
    try { localStorage.removeItem("rmCoupon"); } catch (e) {}

    document.getElementById("couponInput").value = "";
    document.getElementById("couponMessage").textContent = "";
    document.getElementById("checkoutForm").reset();

    updateCart();
    prefillCheckout();

});


// NAVIGATION MENU

const menuToggle = document.getElementById("menuToggle");
const navbar = document.getElementById("navbar");

menuToggle.addEventListener("click", () => {
    navbar.classList.toggle("show");
});

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => navbar.classList.remove("show"));
});


// HEADER SCROLL EFFECT

const header = document.getElementById("header");

function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 50);
    header.style.top = Math.max(0, 38 - window.scrollY) + "px";   // sits under the promo bar, then sticks to the top
}

window.addEventListener("scroll", updateHeader);
updateHeader();


// ACTIVE NAVIGATION LINK (works across the 3 pages)

const currentPage = (location.pathname.split("/").pop() || "index.html").toLowerCase();
const navLinks = document.querySelectorAll(".navbar .nav-link");
const pageLinks = [...navLinks].filter(link => link.getAttribute("href").split("#")[0].toLowerCase() === currentPage);

function updateActiveLink() {

    // default = first section of this page, then the last section already scrolled past
    let currentId = pageLinks.length ? pageLinks[0].getAttribute("href").split("#")[1] : "";

    pageLinks.forEach(link => {
        const section = document.getElementById(link.getAttribute("href").split("#")[1]);
        if (section && window.scrollY >= section.offsetTop - 150) currentId = section.id;
    });

    navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === currentPage + "#" + currentId);
    });
}

window.addEventListener("scroll", updateActiveLink);
updateActiveLink();


// INITIALIZE CART

if (appliedCoupon && cart.reduce((sum, item) => sum + item.price * item.quantity, 0) >= 250) {
    document.getElementById("couponInput").value = "SWEET10";
    document.getElementById("couponMessage").textContent = "Coupon applied! You saved 10%.";
}

updateCart();


// NEW ITEMS (Home page)

const newGrid = document.getElementById("newGrid");

if (newGrid) {

    newGrid.innerHTML = products.filter(p => p.isNew).map(p => `
        <div class="new-card">
            <span class="new-badge">${p.available === false ? "NOT AVAILABLE" : "NEW"}</span>
            <div class="new-img">${imgHTML(p)}</div>
            <h3>${p.name}</h3>
            <p>${p.description}</p>
            <div class="product-bottom">
                <span class="product-price">₱${p.price.toFixed(2)}</span>
                <button class="add-button new-order" data-id="${p.id}" ${p.available === false ? "disabled" : ""}>${p.available === false ? "Not Available" : "Order Now"}</button>
            </div>
        </div>`).join("");

    newGrid.addEventListener("click", e => {
        const b = e.target.closest(".new-order");
        if (b) openCustomize(Number(b.dataset.id));
    });

}


// ADD-ONS (Menu page)

const addonsGrid = document.getElementById("addonsGrid");

if (addonsGrid) {

    addonsGrid.innerHTML = addons.map((a, i) => `
        <div class="addon-card">
            <div class="addon-img">${imgHTML({ name: a.name, image: a.image, emoji: a.emoji })}</div>
            <h3>${a.name}</h3>
            <strong>+₱${a.price}</strong>
            <button class="add-button" data-addon="${i}">+ Add</button>
        </div>`).join("");

    addonsGrid.addEventListener("click", e => {
        const b = e.target.closest("[data-addon]");
        if (!b) return;
        const a = addons[b.dataset.addon];
        const existing = cart.find(i => i.addon === a.name);
        if (existing) existing.quantity++;
        else cart.push({ cartId: Date.now() + Math.random(), addon: a.name, id: "a" + b.dataset.addon,
            name: "Add-on: " + a.name, price: a.price, quantity: 1, sugar: "—", ice: "—", toppings: "—" });
        updateCart();
        showToast(a.name + " added to cart");
    });

}


// CONTACT FORM (About page): validated, then opens the email app

const contactForm = document.getElementById("contactForm");

if (contactForm) contactForm.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateContact()) return;
    const n = document.getElementById("cName").value.trim();
    const m = document.getElementById("cMsg").value.trim();
    const em = document.getElementById("cEmail").value.trim();
    const btn = contactForm.querySelector("button[type=submit]");

    // keep a copy on this device, so the message is never lost
    try {
        const saved = JSON.parse(localStorage.getItem("rmMessages")) || [];
        saved.unshift({ name: n, email: em, message: m, date: new Date().toLocaleString("en-PH") });
        localStorage.setItem("rmMessages", JSON.stringify(saved));
    } catch (err) {}

    btn.disabled = true;
    btn.textContent = "Sending...";
    let sent = false;

    // 1) send straight to the shop's inbox (works without an email app)
    try {
        const res = await fetch("https://formsubmit.co/ajax/rickysmilkea@gmail.com", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ name: n, email: em, message: m, _subject: "Message from " + n + " (Ricky's Milkea website)" })
        });
        const data = await res.json();
        sent = res.ok && String(data.success) !== "false";
    } catch (err) { sent = false; }

    btn.disabled = false;
    btn.textContent = "Send Message ↗";

    // show the message on the page
    document.getElementById("sentName").textContent = n;
    document.getElementById("sentEmail").textContent = em;
    document.getElementById("sentMessage").textContent = m;
    document.getElementById("sentNote").textContent = sent
        ? "Thank you! Your message was sent. Here is a copy:"
        : "We could not send it online, so your email app will open. Here is a copy:";
    contactForm.hidden = true;
    document.getElementById("contactSent").hidden = false;

    // 2) fallback: open the email app
    if (!sent) {
        window.location.href = "mailto:rickysmilkea@gmail.com?subject=" +
            encodeURIComponent("Message from " + n) + "&body=" + encodeURIComponent(m + "\n\nReply to: " + em);
    }
    showToast(sent ? "Message sent! Thank you, " + n + "." : "Opening your email app…");
    contactForm.reset();
});

const sendAnother = document.getElementById("sendAnother");
if (sendAnother) sendAnother.addEventListener("click", () => {
    document.getElementById("contactSent").hidden = true;
    contactForm.hidden = false;
});


// ESC CLOSES PANELS

document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    closeCart();
    [customModal, checkoutModal].forEach(m => m.classList.remove("show"));
});


// =====================================
// ACCOUNTS - Login/Register, form validation, order history
// (Account and order data are kept in the browser's localStorage.)
// =====================================

const USERS_KEY = "rmUsers";
const SESSION_KEY = "rmSession";
const ORDERS_KEY = "rmOrders";

let pendingCheckout = false;   // true when a guest tried to checkout
let authMode = "login";        // "login" or "register"


// ---------- STORAGE HELPERS ----------

function readStore(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
    } catch (e) {
        return fallback;
    }
}

function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// Encodes the password so it is not saved as plain text.
function encodePw(pw) {
    const bytes = new TextEncoder().encode(pw);
    return btoa(Array.from(bytes, b => String.fromCharCode(b)).join(""));
}

function currentUser() {
    return readStore(SESSION_KEY, null);
}


// ---------- FORM VALIDATION ----------

function setError(input, message) {
    clearError(input);
    input.classList.add("invalid");
    const small = document.createElement("small");
    small.className = "field-error";
    small.textContent = message;
    input.insertAdjacentElement("afterend", small);
}

function clearError(input) {
    input.classList.remove("invalid");
    const next = input.nextElementSibling;
    if (next && next.classList.contains("field-error")) next.remove();
}

const rules = {
    name: v => /^\p{L}[\p{L} .'-]{1,}$/u.test(v) || "Please enter your full name (letters only).",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Please enter a valid email address.",
    phone: v => /^(09|\+639)\d{9}$/.test(v.replace(/[\s-]/g, "")) || "Use a PH mobile number, e.g. 0912-345-6789.",
    address: v => v.length >= 5 || "Please enter your address or pickup details.",
    message: v => v.length >= 10 || "Message must be at least 10 characters.",
    password: v => v.length >= 6 || "Password must be at least 6 characters."
};

function check(id, rule) {
    const input = document.getElementById(id);
    const result = rules[rule](input.value.trim());
    if (result === true) {
        clearError(input);
        return true;
    }
    setError(input, result);
    return false;
}

function validateCheckout() {
    // each check runs, so every error is shown at once
    const results = [
        check("customerName", "name"),
        check("customerPhone", "phone"),
        check("customerAddress", "address")
    ];
    return results.every(Boolean);
}

function validateContact() {
    const results = [
        check("cName", "name"),
        check("cEmail", "email"),
        check("cMsg", "message")
    ];
    return results.every(Boolean);
}

// remove the red error as soon as the user types again
document.querySelectorAll("input, textarea").forEach(field => {
    field.addEventListener("input", () => clearError(field));
});


// ---------- ORDER HISTORY ----------

function saveOrder(totals) {
    const user = currentUser();
    const orderNo = "RM-" + Date.now().toString().slice(-6);

    const orders = readStore(ORDERS_KEY, []);
    orders.unshift({
        id: orderNo,
        email: user ? user.email : "guest",
        date: new Date().toLocaleString("en-PH"),
        items: cart.reduce((sum, item) => sum + item.quantity, 0),
        total: totals.total
    });
    writeStore(ORDERS_KEY, orders.slice(0, 30));

    return orderNo;
}


// ---------- LOGIN / REGISTER UI ----------

const loginModal = document.getElementById("loginModal");
const authForm = document.getElementById("authForm");
const authView = document.getElementById("authView");
const accountView = document.getElementById("accountView");

function setAuthMode(mode) {
    authMode = mode;
    const isLogin = mode === "login";

    document.getElementById("authTitle").textContent = isLogin ? "Login" : "Create Account";
    document.getElementById("authSubmit").textContent = isLogin ? "Login" : "Register";
    document.getElementById("authSwitchText").textContent = isLogin ? "No account yet?" : "Already have an account?";
    document.getElementById("authSwitch").textContent = isLogin ? "Register" : "Login";
    document.getElementById("authNameWrap").hidden = isLogin;

    authForm.querySelectorAll("input").forEach(clearError);
}

function openLogin(note) {
    authView.hidden = false;
    accountView.hidden = true;
    setAuthMode("login");
    document.getElementById("authNote").textContent = note || "";
    loginModal.classList.add("show");
}

function openAccount() {
    const user = currentUser();
    authView.hidden = true;
    accountView.hidden = false;

    document.getElementById("accountName").textContent = user.name;
    document.getElementById("accountEmail").textContent = user.email;

    const list = document.getElementById("orderList");
    list.innerHTML = "";

    const myOrders = readStore(ORDERS_KEY, []).filter(o => o.email === user.email);

    if (myOrders.length === 0) {
        list.innerHTML = `<p class="empty-orders">No orders yet. Your orders will show here.</p>`;
    }

    myOrders.forEach(order => {
        const row = document.createElement("div");
        row.className = "order-item";
        row.innerHTML = `<div><strong></strong><small></small></div><span></span>`;
        row.querySelector("strong").textContent = order.id;
        row.querySelector("small").textContent = order.date + " · " + order.items + " item(s)";
        row.querySelector("span").textContent = "₱" + order.total.toFixed(2);
        list.appendChild(row);
    });

    loginModal.classList.add("show");
}

function closeLogin() {
    loginModal.classList.remove("show");
    pendingCheckout = false;
}

function updateAuthUI() {
    const user = currentUser();
    document.getElementById("loginLabel").textContent = user ? user.name.split(" ")[0] : "Login";
}

function prefillCheckout() {
    const user = currentUser();
    const nameField = document.getElementById("customerName");
    if (user && !nameField.value) nameField.value = user.name;
}

authForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("authEmail").value.trim().toLowerCase();
    const password = document.getElementById("authPassword").value;

    const valid = [
        authMode === "register" ? check("authName", "name") : true,
        check("authEmail", "email"),
        check("authPassword", "password")
    ].every(Boolean);

    if (!valid) return;

    const users = readStore(USERS_KEY, []);
    let user;

    if (authMode === "register") {
        if (users.some(u => u.email === email)) {
            setError(document.getElementById("authEmail"), "This email is already registered.");
            return;
        }
        user = {
            name: document.getElementById("authName").value.trim(),
            email: email,
            pass: encodePw(password)
        };
        users.push(user);
        writeStore(USERS_KEY, users);
    } else {
        user = users.find(u => u.email === email && u.pass === encodePw(password));
        if (!user) {
            setError(document.getElementById("authPassword"), "Wrong email or password.");
            return;
        }
    }

    writeStore(SESSION_KEY, { name: user.name, email: user.email });
    authForm.reset();
    updateAuthUI();
    prefillCheckout();
    loginModal.classList.remove("show");
    showToast("Welcome, " + user.name.split(" ")[0] + "!");

    // continue to checkout if the user was stopped there
    if (pendingCheckout) {
        pendingCheckout = false;
        checkoutModal.classList.add("show");
    }
});

document.getElementById("authSwitch").addEventListener("click", () => {
    setAuthMode(authMode === "login" ? "register" : "login");
});

document.getElementById("loginButton").addEventListener("click", () => {
    currentUser() ? openAccount() : openLogin();
});

document.getElementById("logoutButton").addEventListener("click", () => {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    updateAuthUI();
    closeLogin();
    showToast("You have been logged out.");
});

document.getElementById("closeLoginModal").addEventListener("click", closeLogin);

loginModal.addEventListener("click", event => {
    if (event.target === loginModal) closeLogin();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLogin();
});


// ---------- INITIALIZE ----------

updateAuthUI();
prefillCheckout();


// =====================================
// HERO LOGO: AUTO-FIT TO THE CIRCLE
// Finds where the logo really is inside hero-drink.png (ignores the white
// space around it), then sizes + centers it so it fills the circle evenly.
// If the browser blocks reading the picture, the CSS size is used instead.
// =====================================

const heroPhoto = document.querySelector(".hero-photo");
const heroCircle = document.querySelector(".hero-image-circle");
const HERO_FILL = 0.92;   // how much of the circle the logo fills (0.92 = 92%). Raise it for bigger, lower it for smaller.

function findLogoBox(img) {
    const w = img.naturalWidth, h = img.naturalHeight;
    const scale = Math.min(1, 600 / Math.max(w, h));            // scan a smaller copy (faster)
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    const cv = document.createElement("canvas");
    cv.width = cw; cv.height = ch;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, cw, ch);
    const d = ctx.getImageData(0, 0, cw, ch).data;      // throws if the browser blocks it

    let minX = cw, minY = ch, maxX = -1, maxY = -1;
    for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
            const i = (y * cw + x) * 4;
            const visible = d[i + 3] > 20 && (d[i] < 238 || d[i + 1] < 238 || d[i + 2] < 238);
            if (visible) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX < 0) return null;
    return { x: minX / scale, y: minY / scale, w: (maxX - minX + 1) / scale, h: (maxY - minY + 1) / scale };
}

function fitHeroPhoto() {
    if (!heroPhoto || !heroCircle || !heroPhoto.naturalWidth) return;

    try {
        if (!heroPhoto._box) heroPhoto._box = findLogoBox(heroPhoto);
    } catch (e) {
        return;   // keep the CSS size
    }
    const box = heroPhoto._box;
    if (!box) return;

    const D = heroCircle.getBoundingClientRect().width;          // circle diameter
    const k = (D * HERO_FILL) / Math.max(box.w, box.h);          // zoom so the logo fills the circle
    const W = heroPhoto.naturalWidth * k, H = heroPhoto.naturalHeight * k;

    // where the middle of the logo is inside the scaled picture
    const cx = (box.x + box.w / 2) * k, cy = (box.y + box.h / 2) * k;

    heroPhoto.style.width = W + "px";
    heroPhoto.style.height = H + "px";
    heroPhoto.style.maxWidth = "none";
    heroPhoto.style.objectFit = "fill";
    heroPhoto.style.transform = `translate(calc(${-cx}px + var(--logo-x)), calc(${-cy}px + var(--logo-y)))`;   // --logo-x / --logo-y in style.css nudge it
    heroPhoto.style.transformOrigin = "0 0";
    heroPhoto.style.top = "50%";
    heroPhoto.style.left = "50%";
}

if (heroPhoto) {
    if (heroPhoto.complete) fitHeroPhoto();
    heroPhoto.addEventListener("load", fitHeroPhoto);
    window.addEventListener("resize", fitHeroPhoto);
}
