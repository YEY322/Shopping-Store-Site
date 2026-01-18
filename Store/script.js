// --- DEĞİŞKENLER ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

const cartPanel = document.getElementById('side-cart');
const favoritesPanel = document.getElementById('side-favorites');
const overlay = document.getElementById('overlay');
const cartCountElement = document.getElementById('cart-count');
const cartItemsContainer = document.getElementById('cart-items-container');
const favoritesItemsContainer = document.getElementById('favorites-items-container');
const cartTotalElement = document.getElementById('cart-total');

// FİLTRELEME ELEMANLARI
const searchInput = document.getElementById('search-input');
const priceFilter = document.getElementById('price-filter');
const products = document.querySelectorAll('.product-card');

// Görünümler
const homeView = document.getElementById('home-view');
const productDetailView = document.getElementById('product-detail-view');

// Detay Elemanları
const pdpImg = document.getElementById('pdp-img');
const pdpTitle = document.getElementById('pdp-title');
const pdpPrice = document.getElementById('pdp-price');
const pdpOldPrice = document.getElementById('pdp-old-price');
const pdpBreadcrumbTitle = document.getElementById('pdp-breadcrumb-title');
const similarGrid = document.getElementById('similar-products-grid');
const pdpAddToCartBtn = document.getElementById('pdp-add-to-cart');

// --- SAYFA YÜKLENİNCE ---
updateCartUI();
updateFavoritesUI();

// Mobil Menü
const hamburgerBtn = document.getElementById('hamburger-btn');
const navMenu = document.getElementById('nav-menu');
const aboutModal = document.getElementById('about-modal');
const closeModalBtns = document.querySelectorAll('.close-about, .close-modal');

if(hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => { navMenu.classList.toggle('active'); });
}

// ==========================================
// 🔥 YENİ ARAMA VE FİLTRELEME MOTORU 🔥
// ==========================================

function filterProducts() {
    const searchTerm = searchInput.value.toLocaleLowerCase('tr').trim();
    const filterValue = priceFilter.value;

    products.forEach(product => {
        // 1. Ürün Başlığını Al
        const title = product.querySelector('h3').innerText.toLocaleLowerCase('tr');
        
        // 2. Ürün Fiyatını Al (Noktayı silip sayıya çevir)
        const priceText = product.querySelector('.price').innerText;
        const price = parseInt(priceText.replace(/\D/g, '')); 

        // 3. Arama Kontrolü
        const matchesSearch = title.includes(searchTerm);

        // 4. Fiyat Filtresi Kontrolü
        let matchesPrice = false;
        if (filterValue === 'all') {
            matchesPrice = true;
        } else if (filterValue === '1500' && price < 1500) {
            matchesPrice = true;
        } else if (filterValue === '3000' && price < 3000) {
            matchesPrice = true;
        } else if (filterValue === 'high' && price >= 3000) {
            matchesPrice = true;
        }

        // 5. Sonuç: İkisi de uyuyorsa göster, yoksa gizle
        if (matchesSearch && matchesPrice) {
            product.style.display = "block";
        } else {
            product.style.display = "none";
        }
    });
}

// Olay Dinleyicileri
searchInput.addEventListener('input', filterProducts);
priceFilter.addEventListener('change', filterProducts);

// ==========================================

// --- FAVORİ MANTIĞI ---
function toggleFavorite(product) {
    const existingIndex = favorites.findIndex(p => p.title === product.title);
    if(existingIndex > -1) {
        favorites.splice(existingIndex, 1);
        showToast('Favorilerden çıkarıldı', 'error');
    } else {
        favorites.push(product);
        showToast('Favorilere eklendi!');
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesUI();
    
    // İkonları güncelle
    document.querySelectorAll('.product-card').forEach(card => {
        if(card.querySelector('h3').innerText === product.title) {
            const btn = card.querySelector('.fav-btn');
            if(existingIndex > -1) { 
                btn.classList.remove('active');
                btn.querySelector('i').classList.replace('fas', 'far');
            } else { 
                btn.classList.add('active');
                btn.querySelector('i').classList.replace('far', 'fas');
            }
        }
    });
}

function updateFavoritesUI() {
    favoritesItemsContainer.innerHTML = '';
    if(favorites.length === 0) {
        favoritesItemsContainer.innerHTML = '<p class="empty-msg">Favori ürününüz yok.</p>';
        return;
    }
    favorites.forEach((item, index) => {
        favoritesItemsContainer.innerHTML += `
            <div class="cart-item">
                <div>
                    <strong>${item.title}</strong>
                    <small>${item.price.toLocaleString()} TL</small>
                </div>
                <div style="display:flex; gap:10px;">
                    <button onclick="addToCart('${item.title}', ${item.price})" style="color:#2ecc71;"><i class="fas fa-shopping-cart"></i></button>
                    <button onclick="removeFromFavorites(${index})" style="color:#ff4757;"><i class="fas fa-trash"></i></button>
                </div>
            </div>`;
    });
}

window.removeFromFavorites = function(index) {
    const item = favorites[index];
    favorites.splice(index, 1);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesUI();
    showToast('Favorilerden silindi', 'error');
    document.querySelectorAll('.product-card').forEach(card => {
        if(card.querySelector('h3').innerText === item.title) {
            const btn = card.querySelector('.fav-btn');
            btn.classList.remove('active');
            btn.querySelector('i').classList.replace('fas', 'far');
        }
    });
};

function toggleFavoritesPanel() {
    favoritesPanel.classList.toggle('open');
    overlay.classList.toggle('active');
    if(navMenu) navMenu.classList.remove('active');
}
document.getElementById('open-favorites-desktop').onclick = toggleFavoritesPanel;
document.getElementById('open-favorites-mobile').onclick = toggleFavoritesPanel;
document.getElementById('close-favorites').onclick = () => {
    favoritesPanel.classList.remove('open');
    overlay.classList.remove('active');
};

// --- SEPET MANTIĞI ---
function toggleCart() {
    cartPanel.classList.toggle('open');
    overlay.classList.toggle('active');
    if(navMenu) navMenu.classList.remove('active');
}
document.getElementById('cart-icon').addEventListener('click', toggleCart);
document.getElementById('close-cart').addEventListener('click', toggleCart);

overlay.addEventListener('click', () => {
    cartPanel.classList.remove('open');
    favoritesPanel.classList.remove('open');
    overlay.classList.remove('active');
    aboutModal.style.display = 'none';
    if(navMenu) navMenu.classList.remove('active');
});

function addToCart(title, price) {
    cart.push({ title, price });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    showToast(`${title} sepete eklendi!`);
}

function updateCartUI() {
    const badge = document.getElementById('cart-count');
    badge.innerText = cart.length;
    badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
    
    cartItemsContainer.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        cartItemsContainer.innerHTML += `
            <div class="cart-item">
                <div>
                    <strong>${item.title}</strong>
                    <small>${item.price.toLocaleString()} TL</small>
                </div>
                <button onclick="removeFromCart(${index})"><i class="fas fa-trash"></i></button>
            </div>`;
    });
    if(cart.length===0) cartItemsContainer.innerHTML = '<p class="empty-msg">Sepetiniz şu an boş.</p>';
    cartTotalElement.innerText = total.toLocaleString() + ' TL';
}

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    showToast('Ürün sepetten çıkarıldı', 'error');
};

// --- ÜRÜN KART TIKLAMALARI ---
products.forEach(card => {
    const favBtn = card.querySelector('.fav-btn');
    favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const title = card.querySelector('h3').innerText;
        const price = parseInt(card.querySelector('.price').innerText.replace(/\D/g,''));
        toggleFavorite({title, price});
    });

    const cartBtn = card.querySelector('.add-to-cart');
    cartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const title = card.querySelector('h3').innerText;
        const price = parseInt(card.querySelector('.price').innerText.replace(/\D/g,''));
        addToCart(title, price);
    });

    card.addEventListener('click', (e) => {
        if(e.target.closest('.add-to-cart') || e.target.closest('.fav-btn')) return;
        const img = card.querySelector('img').src;
        const title = card.querySelector('h3').innerText;
        const price = parseInt(card.querySelector('.price').innerText.replace(/\D/g,''));
        let oldPrice = 0;
        if(card.querySelector('.old-price')) oldPrice = parseInt(card.querySelector('.old-price').innerText.replace(/\D/g,''));
        openProductDetail(img, title, price, oldPrice);
    });
});

// --- SAYFA GEÇİŞLERİ ---
function goHome() {
    productDetailView.style.display = 'none';
    homeView.style.display = 'block';
    window.scrollTo(0, 0);
}

function openProductDetail(imgSrc, title, price, oldPrice) {
    pdpImg.src = imgSrc;
    pdpTitle.innerText = title;
    pdpBreadcrumbTitle.innerText = title;
    pdpPrice.innerText = price.toLocaleString() + " TL";
    pdpOldPrice.innerText = oldPrice ? oldPrice.toLocaleString() + " TL" : "";

    similarGrid.innerHTML = '';
    const randomProducts = Array.from(products).sort(() => 0.5 - Math.random()).slice(0, 3);
    
    randomProducts.forEach(prod => {
        let clone = prod.cloneNode(true);
        clone.addEventListener('click', (e) => {
            if(e.target.closest('.add-to-cart') || e.target.closest('.fav-btn')) return;
            const cImg = clone.querySelector('img').src;
            const cTitle = clone.querySelector('h3').innerText;
            const cPrice = parseInt(clone.querySelector('.price').innerText.replace(/\D/g,''));
            const cOld = clone.querySelector('.old-price') ? parseInt(clone.querySelector('.old-price').innerText.replace(/\D/g,'')) : 0;
            openProductDetail(cImg, cTitle, cPrice, cOld);
            window.scrollTo(0, 0);
        });
        similarGrid.appendChild(clone);
    });

    pdpAddToCartBtn.onclick = function() { addToCart(title, price); };

    homeView.style.display = 'none';
    productDetailView.style.display = 'block';
    window.scrollTo(0, 0);
}

// --- SLIDER & SAYAC ---
const slides = document.querySelectorAll('.slide');
const nextBtn = document.querySelector('.next-btn');
const prevBtn = document.querySelector('.prev-btn');
let currentSlide = 0;

function showSlide(index) {
    slides.forEach((slide, i) => {
        slide.classList.remove('active');
        if (i === index) slide.classList.add('active');
    });
}
function nextSlide() { currentSlide = (currentSlide + 1) % slides.length; showSlide(currentSlide); }
function prevSlide() { currentSlide = (currentSlide - 1 + slides.length) % slides.length; showSlide(currentSlide); }

if(nextBtn) {
    setInterval(nextSlide, 5000);
    nextBtn.onclick = nextSlide;
    prevBtn.onclick = prevSlide;
}

function updateCountdown() {
    const hoursEl = document.getElementById('hours');
    if(!hoursEl) return;
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    let diff = midnight - now;
    if (diff < 0) { midnight.setDate(midnight.getDate() + 1); diff = midnight - now; }
    
    document.getElementById('hours').innerText = ('0' + Math.floor((diff / 1000 / 60 / 60) % 24)).slice(-2);
    document.getElementById('minutes').innerText = ('0' + Math.floor((diff / 1000 / 60) % 60)).slice(-2);
    document.getElementById('seconds').innerText = ('0' + Math.floor((diff / 1000) % 60)).slice(-2);
}
setInterval(updateCountdown, 1000); updateCountdown();

// --- DİĞER ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type==='success'?'check':'exclamation'}-circle"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function scrollToProducts() { document.querySelector('.products-section').scrollIntoView({ behavior: 'smooth' }); }

// Ödeme
const checkoutScreen = document.getElementById('checkout-screen');
const checkoutBtn = document.querySelector('.checkout-btn');
const backToShopBtn = document.getElementById('back-to-shop');
const checkoutItemsList = document.getElementById('checkout-items-list');
const subTotalSpan = document.getElementById('sub-total');
const finalTotalSpan = document.getElementById('final-total');

checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) { showToast("Sepetiniz boş!", 'error'); return; }
    toggleCart(); 
    checkoutScreen.style.display = 'block';
    checkoutItemsList.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
        total += item.price;
        checkoutItemsList.innerHTML += `
            <div class="summary-item" style="display:flex; justify-content:space-between; margin-bottom:10px;">
                <span>${item.title}</span><span>${item.price.toLocaleString()} TL</span>
            </div>`;
    });
    subTotalSpan.innerText = total.toLocaleString() + ' TL';
    finalTotalSpan.innerText = total.toLocaleString() + ' TL';
});

backToShopBtn.addEventListener('click', () => { checkoutScreen.style.display = 'none'; });

document.getElementById('confirm-payment').addEventListener('click', (e) => {
    e.preventDefault();
    if(document.getElementById('payment-form').checkValidity()) {
        showToast("Sipariş alındı!");
        setTimeout(() => { cart = []; localStorage.setItem('cart', '[]'); updateCartUI(); window.location.reload(); }, 2000);
    } else { showToast("Alanları doldurun", 'error'); }
});

const darkModeBtn = document.getElementById('dark-mode-toggle');
darkModeBtn.addEventListener('click', () => { 
    document.body.classList.toggle('dark-mode'); 
    const icon = darkModeBtn.querySelector('i');
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.replace('fa-moon', 'fa-sun');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
    }
});

// Hakkımızda Modalı
document.querySelectorAll('.about-trigger').forEach(btn => {
    btn.onclick = (e) => {
        e.preventDefault();
        aboutModal.style.display = 'block';
        overlay.classList.add('active');
    };
});

closeModalBtns.forEach(btn => {
    btn.onclick = () => {
        aboutModal.style.display = 'none';
        overlay.classList.remove('active');
    }
});