const products = [
  { id: 'yeezy', name: 'Adidas Yeezy Boost 350', price: 999, category: 'shoes', image: 'shoe-1', text: 'Knit sneaker with a cushioned sole.' },
  { id: 'pegasus', name: 'Nike Zoom Pegasus 33', price: 799, category: 'shoes', image: 'shoe-2', text: 'Light running shoe with a floral print.' },
  { id: 'airmax', name: 'Nike Air Max 2017', price: 699, category: 'shoes', image: 'shoe-3', text: 'Breathable mesh with full-length Air.' },
  { id: 'ogio', name: 'OGIO Soho Backpack', price: 999, category: 'bag', image: 'bag-1', text: 'Red everyday pack with button details.' },
  { id: 'burton', name: 'Burton Backpack', price: 2799, category: 'bag', image: 'bag-2', text: 'Bright blue pack with a front pocket.' },
  { id: 'kathmandu', name: 'Kathmandu Backpack', price: 999, category: 'bag', image: 'bag-3', text: 'Black pack with padded straps.' },
  { id: 'seiko', name: 'Seiko Kinetic Watch', price: 299, category: 'watch', image: 'watch', text: 'Leather strap, 100 m water resistance.' },
  { id: 'tv', name: 'Mi LED TV 4A PRO 32', price: 1289, image: 'tv' },
  { id: 'headphone', name: 'Wireless Headphone', price: 199, image: 'headphone' },
  { id: 'xbox', name: 'Xbox One S', price: 299, image: 'xbox' }
];

const categoryTitles = { shoes: 'Shoes', bag: 'Backpack', watch: 'Watch' };
const getElement = id => document.getElementById(id);
const getProduct = id => products.find(product => product.id === id);

let selectedCategory = 'all';
let cart = {};

try {
  const savedCart = JSON.parse(localStorage.getItem('cart')) || {};
  cart = Object.fromEntries(
    Object.entries(savedCart).filter(([id, quantity]) => getProduct(id) && quantity > 0)
  );
} catch {}

function createProductCard(product) {
  return `
    <div class="col">
      <article class="card h-100 text-center p-3">
        <img src="images/${product.image}.png" alt="${product.name}" loading="lazy">
        <div class="card-body d-flex flex-column align-items-center">
          <h3 class="h5">${product.name}</h3>
          <p class="muted">${product.text}</p>
          <strong class="fs-4 mt-auto mb-3">$${product.price}</strong>
          <button class="btn btn-dark px-4" data-add="${product.id}">BUY NOW →</button>
        </div>
      </article>
    </div>`;
}

function renderProducts() {
  const searchText = getElement('search').value.trim().toLowerCase();
  const productSections = Object.entries(categoryTitles)
    .filter(([category]) => selectedCategory === 'all' || selectedCategory === category)
    .map(([category, title]) => {
      const matchingProducts = products.filter(product =>
        product.category === category &&
        `${product.name} ${title}`.toLowerCase().includes(searchText)
      );

      if (!matchingProducts.length) return '';

      const nextCategory = selectedCategory === category ? 'all' : category;
      const buttonText = selectedCategory === category ? 'Show all categories' : 'See All';

      return `
        <div class="d-flex justify-content-between align-items-center my-4">
          <h2 class="h3 m-0">${title}</h2>
          <button class="btn btn-link see-all" data-category="${nextCategory}">${buttonText}</button>
        </div>
        <div class="row row-cols-1 row-cols-md-3 g-4">
          ${matchingProducts.map(createProductCard).join('')}
        </div>`;
    })
    .join('');

  getElement('list').innerHTML = productSections || '<p class="text-center muted">No products found.</p>';
}

function renderCart() {
  const cartEntries = Object.entries(cart);
  const cartItems = cartEntries.map(([id, quantity]) => {
    const product = getProduct(id);

    return `
      <li class="list-group-item d-flex justify-content-between align-items-center gap-2 px-0">
        <div>${product.name}<div class="muted">$${product.price} × ${quantity}</div></div>
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-secondary" data-qty="-1" data-id="${id}" aria-label="Remove one">−</button>
          <button class="btn btn-outline-secondary" data-qty="1" data-id="${id}" aria-label="Add one">+</button>
        </div>
      </li>`;
  }).join('');

  const itemCount = cartEntries.reduce((total, [, quantity]) => total + quantity, 0);
  const cartTotal = cartEntries.reduce((total, [id, quantity]) => {
    return total + getProduct(id).price * quantity;
  }, 0);

  getElement('cartItems').innerHTML = cartItems || '<li class="list-group-item px-0 muted">Your cart is empty.</li>';
  getElement('count').textContent = itemCount;
  getElement('total').textContent = `$${cartTotal}`;
}

function changeQuantity(id, amount) {
  cart[id] = (cart[id] || 0) + amount;
  if (cart[id] <= 0) delete cart[id];

  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch {}

  renderCart();
}

function showToast(message) {
  getElement('toastText').textContent = message;
  bootstrap.Toast.getOrCreateInstance(getElement('toast'), { delay: 2000 }).show();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;

  const { add, qty, id, category } = button.dataset;

  if (add) {
    changeQuantity(add, 1);
    showToast(`${getProduct(add).name} added to cart`);
  }

  if (qty) changeQuantity(id, Number(qty));

  if (category) {
    selectedCategory = category;
    getElement('search').value = '';
    renderProducts();
    getElement('products').scrollIntoView({ behavior: 'smooth' });
  }
});

getElement('search').addEventListener('input', () => {
  selectedCategory = 'all';
  renderProducts();
});

getElement('searchForm').addEventListener('submit', event => {
  event.preventDefault();
  getElement('products').scrollIntoView({ behavior: 'smooth' });
});

getElement('subscribe').addEventListener('submit', event => {
  event.preventDefault();
  event.target.reset();
  showToast('Thanks for subscribing!');
});

renderProducts();
renderCart();
