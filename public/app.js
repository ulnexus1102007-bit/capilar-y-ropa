import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const config = window.APP_CONFIG;
const message = document.querySelector('#catalogMessage');
const grid = document.querySelector('#productCards');
const rows = document.querySelector('#productRows');
const empty = document.querySelector('#emptyCatalog');
const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 2 });
let client;
let products = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = `notice ${isError ? 'notice-error' : ''}`;
  message.hidden = !text;
}

function makeCell(text, className = '') {
  const cell = document.createElement('td');
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

function render() {
  const query = document.querySelector('#searchProducts').value.trim().toLocaleLowerCase('es');
  const category = document.querySelector('#categoryFilter').value;
  const visible = products.filter((product) => {
    const matchesCategory = !category || product.categoria === category;
    const matchesQuery = !query || `${product.nombre} ${product.categoria}`.toLocaleLowerCase('es').includes(query);
    return matchesCategory && matchesQuery;
  });

  grid.replaceChildren();
  rows.replaceChildren();
  document.querySelector('#visibleCount').textContent = visible.length;
  empty.hidden = visible.length > 0;
  grid.hidden = visible.length === 0 || document.querySelector('#productTable').hidden === false;
  document.querySelector('#productTable').hidden = visible.length === 0 || !document.querySelector('.view-choice[data-view="table"]').classList.contains('is-active');
  grid.hidden = visible.length === 0 || !document.querySelector('.view-choice[data-view="cards"]').classList.contains('is-active');

  visible.forEach((product, index) => {
    const card = document.createElement('article');
    card.className = `product-card card-tone-${index % 4}`;
    const art = document.createElement('div');
    art.className = 'product-art';
    if (product.imagen_url) {
      const image = document.createElement('img');
      image.src = product.imagen_url;
      image.alt = `Foto de ${product.nombre}`;
      image.loading = 'lazy';
      image.onerror = () => { image.remove(); art.classList.add('no-photo'); };
      art.append(image);
    } else {
      const initial = document.createElement('span');
      initial.className = 'art-initial';
      initial.textContent = product.categoria.slice(0, 1).toUpperCase();
      art.append(initial);
    }
    const tag = document.createElement('span');
    tag.className = 'product-tag';
    tag.textContent = product.categoria;
    art.append(tag);
    const info = document.createElement('div');
    info.className = 'product-info';
    const name = document.createElement('h3');
    name.textContent = product.nombre;
    const footer = document.createElement('div');
    footer.className = 'product-info-bottom';
    const available = document.createElement('span');
    available.className = 'availability';
    available.textContent = 'DISPONIBLE';
    const price = document.createElement('b');
    price.textContent = money.format(product.precio);
    footer.append(available, price);
    info.append(name, footer);
    card.append(art, info);
    grid.append(card);

    const row = document.createElement('tr');
    const productCell = document.createElement('td');
    productCell.className = 'table-product-cell';
    if (product.imagen_url) {
      const thumb = document.createElement('img');
      thumb.src = product.imagen_url;
      thumb.alt = '';
      thumb.loading = 'lazy';
      productCell.append(thumb);
    } else {
      const thumb = document.createElement('span');
      thumb.className = 'table-thumb-placeholder';
      thumb.textContent = product.categoria.slice(0, 1).toUpperCase();
      productCell.append(thumb);
    }
    const productName = document.createElement('b');
    productName.textContent = product.nombre;
    productCell.append(productName);
    const categoryCell = makeCell(product.categoria);
    const statusCell = makeCell('●  Disponible', 'table-available');
    const priceCell = makeCell(money.format(product.precio), 'table-price');
    row.append(productCell, categoryCell, statusCell, priceCell);
    rows.append(row);
  });
}

async function loadCatalog() {
  if (!config?.supabaseUrl || !config?.supabaseKey) {
    showMessage('El catálogo aún no está conectado a Supabase.');
    return;
  }
  client = createClient(config.supabaseUrl, config.supabaseKey);
  const { data, error } = await client.from('productos')
    .select('id,nombre,categoria,precio,stock,imagen_url')
    .gt('stock', 0)
    .order('nombre', { ascending: true })
    .limit(500);
  if (error) {
    showMessage('No pudimos cargar los productos. Intenta de nuevo más tarde.', true);
    return;
  }
  products = data ?? [];
  const categories = [...new Set(products.map((item) => item.categoria))].sort((a, b) => a.localeCompare(b, 'es'));
  const select = document.querySelector('#categoryFilter');
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    select.append(option);
  });
  document.querySelector('#productCount').textContent = products.length;
  document.querySelector('#categoryCount').textContent = categories.length;
  showMessage('');
  render();
}

document.querySelector('#catalogFilters').addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});
document.querySelector('#searchProducts').addEventListener('input', render);
document.querySelector('#categoryFilter').addEventListener('change', render);
document.querySelector('#clearFilters').addEventListener('click', () => {
  document.querySelector('#searchProducts').value = '';
  document.querySelector('#categoryFilter').value = '';
  render();
});
document.querySelectorAll('.view-choice').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.view-choice').forEach((choice) => {
    const active = choice === button;
    choice.classList.toggle('is-active', active);
    choice.setAttribute('aria-pressed', String(active));
  });
  render();
}));

loadCatalog();
