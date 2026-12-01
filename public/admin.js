import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const config = window.APP_CONFIG;
const loginView = document.querySelector('#loginView');
const adminView = document.querySelector('#adminView');
const identity = document.querySelector('#adminIdentity');
const signOutButton = document.querySelector('#signOutButton');
const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 2 });
let client;
let products = [];
let sales = [];

function setNotice(id, text, error = false) {
  const element = document.getElementById(id);
  element.textContent = text;
  element.className = `notice ${error ? 'notice-error' : ''}`;
  element.hidden = !text;
}

function showLogin(message = '') {
  loginView.hidden = false;
  adminView.hidden = true;
  identity.hidden = true;
  signOutButton.hidden = true;
  setNotice('loginMessage', message, Boolean(message));
}

function formatDate(value) {
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
}

function emptyRow(body, colspan, text) {
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = colspan;
  cell.className = 'empty-cell';
  cell.textContent = text;
  row.append(cell);
  body.append(row);
}

function makeTextCell(value, className = '') {
  const cell = document.createElement('td');
  cell.textContent = value;
  if (className) cell.className = className;
  return cell;
}

function renderInventory() {
  const body = document.querySelector('#inventoryRows');
  const select = document.querySelector('#saleProduct');
  body.replaceChildren();
  select.replaceChildren();
  const prompt = document.createElement('option');
  prompt.value = '';
  prompt.textContent = 'Selecciona un producto';
  prompt.disabled = true;
  prompt.selected = true;
  select.append(prompt);

  products.forEach((product) => {
    const row = document.createElement('tr');
    const productCell = document.createElement('td');
    productCell.className = 'inventory-name';
    if (product.imagen_url) {
      const img = document.createElement('img');
      img.src = product.imagen_url;
      img.alt = '';
      productCell.append(img);
    }
    const name = document.createElement('b');
    name.textContent = product.nombre;
    productCell.append(name);
    row.append(productCell, makeTextCell(product.categoria), makeTextCell(money.format(product.precio)), makeTextCell(String(product.stock), product.stock <= 5 ? 'low-quantity' : ''));
    body.append(row);

    if (product.stock > 0) {
      const option = document.createElement('option');
      option.value = product.id;
      option.dataset.stock = String(product.stock);
      option.dataset.price = String(product.precio);
      option.textContent = `${product.nombre} · stock ${product.stock} · ${money.format(product.precio)}`;
      select.append(option);
    }
  });
  if (!products.length) emptyRow(body, 4, 'Todavía no hay productos registrados.');
  if (!products.some((item) => item.stock > 0)) select.disabled = true;
  else select.disabled = false;
}

function renderSales() {
  const body = document.querySelector('#salesRows');
  const recent = document.querySelector('#recentSales');
  body.replaceChildren();
  recent.replaceChildren();
  sales.forEach((sale) => {
    const row = document.createElement('tr');
    const code = `V-${String(sale.id).padStart(6, '0')}`;
    const invoiceCell = document.createElement('td');
    const invoiceButton = document.createElement('button');
    invoiceButton.type = 'button';
    invoiceButton.className = 'text-button invoice-trigger';
    invoiceButton.textContent = code;
    invoiceButton.addEventListener('click', () => showInvoice(sale));
    invoiceCell.append(invoiceButton);
    row.append(invoiceCell, makeTextCell(formatDate(sale.fecha)), makeTextCell(sale.producto_nombre), makeTextCell(String(sale.cantidad)), makeTextCell(money.format(sale.total), 'table-price'));
    body.append(row);

    if (recent.children.length < 5) {
      const item = document.createElement('div');
      item.className = 'simple-row';
      const details = document.createElement('span');
      details.textContent = `${sale.producto_nombre} · ${sale.cantidad} u.`;
      const total = document.createElement('b');
      total.textContent = money.format(sale.total);
      item.append(details, total);
      recent.append(item);
    }
  });
  if (!sales.length) {
    emptyRow(body, 5, 'Aún no hay ventas registradas.');
    const empty = document.createElement('p');
    empty.className = 'empty-note';
    empty.textContent = 'Las ventas aparecerán aquí.';
    recent.append(empty);
  }
}

function renderDashboard() {
  const totalStock = products.reduce((total, product) => total + Number(product.stock), 0);
  const revenue = sales.reduce((total, sale) => total + Number(sale.total), 0);
  document.querySelector('#metricProducts').textContent = products.length;
  document.querySelector('#metricStock').textContent = totalStock;
  document.querySelector('#metricSales').textContent = sales.length;
  document.querySelector('#metricRevenue').textContent = money.format(revenue);
  const low = products.filter((product) => product.stock <= 5).sort((a, b) => a.stock - b.stock);
  document.querySelector('#lowStockCount').textContent = low.length;
  const lowList = document.querySelector('#lowStockList');
  lowList.replaceChildren();
  if (!low.length) {
    const item = document.createElement('p');
    item.className = 'empty-note';
    item.textContent = 'No hay productos con cinco unidades o menos.';
    lowList.append(item);
  }
  low.forEach((product) => {
    const item = document.createElement('div');
    item.className = 'simple-row';
    const name = document.createElement('span');
    name.textContent = product.nombre;
    const qty = document.createElement('b');
    qty.className = 'low-quantity';
    qty.textContent = `${product.stock} u.`;
    item.append(name, qty);
    lowList.append(item);
  });
}

async function refreshAdmin() {
  const [productResult, salesResult] = await Promise.all([
    client.from('productos').select('*').order('nombre', { ascending: true }).limit(500),
    client.from('ventas').select('*').order('fecha', { ascending: false }).limit(500)
  ]);
  if (productResult.error || salesResult.error) {
    setNotice('productMessage', 'No pudimos cargar los datos. Revisa la conexión y las políticas de Supabase.', true);
    return;
  }
  products = productResult.data ?? [];
  sales = salesResult.data ?? [];
  renderInventory();
  renderSales();
  renderDashboard();
}

async function enterAdmin(session) {
  if (!session?.user) return showLogin();
  const { data: member, error } = await client.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
  if (error || !member) {
    await client.auth.signOut();
    return showLogin('Esta cuenta todavía no tiene permisos de administrador en Supabase.');
  }
  loginView.hidden = true;
  adminView.hidden = false;
  identity.textContent = session.user.email;
  identity.hidden = false;
  signOutButton.hidden = false;
  await refreshAdmin();
}

document.querySelector('#loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!client) return setNotice('loginMessage', 'Falta conectar el proyecto Supabase.', true);
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  const { data, error } = await client.auth.signInWithPassword({
    email: document.querySelector('#loginEmail').value.trim(),
    password: document.querySelector('#loginPassword').value
  });
  button.disabled = false;
  if (error) return setNotice('loginMessage', 'Correo o contraseña incorrectos.', true);
  await enterAdmin(data.session);
});

signOutButton.addEventListener('click', async () => {
  await client?.auth.signOut();
  showLogin('Sesión cerrada.');
});

document.querySelectorAll('[data-open-panel]').forEach((button) => button.addEventListener('click', () => {
  const target = button.dataset.openPanel;
  document.querySelectorAll('.admin-panel').forEach((panel) => { panel.hidden = panel.id !== target; });
  document.querySelectorAll('.tab-button').forEach((tab) => tab.classList.toggle('is-current', tab.dataset.openPanel === target));
  document.querySelector(`#${target}`).scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

document.querySelector('#productImage').addEventListener('change', (event) => {
  const preview = document.querySelector('#productPreview');
  const file = event.currentTarget.files?.[0];
  if (!file) { preview.hidden = true; preview.removeAttribute('src'); return; }
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
});

document.querySelector('#productForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const values = new FormData(form);
  const file = values.get('imagen');
  button.disabled = true;
  setNotice('productMessage', 'Guardando producto…');
  try {
    let imageUrl = null;
    if (file instanceof File && file.size > 0) {
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!validTypes.includes(file.type)) throw new Error('Elige una imagen JPG, PNG, WEBP o GIF.');
      if (file.size > 5 * 1024 * 1024) throw new Error('La imagen debe pesar 5 MB o menos.');
      const extension = file.type.split('/')[1].replace('jpeg', 'jpg');
      const path = `productos/${crypto.randomUUID()}.${extension}`;
      const uploaded = await client.storage.from('productos').upload(path, file, { contentType: file.type, upsert: false });
      if (uploaded.error) throw uploaded.error;
      imageUrl = client.storage.from('productos').getPublicUrl(path).data.publicUrl;
    }
    const { error } = await client.from('productos').insert({
      nombre: String(values.get('nombre')).trim(),
      categoria: String(values.get('categoria')).trim(),
      precio: Number(values.get('precio')),
      stock: Number(values.get('stock')),
      imagen_url: imageUrl
    });
    if (error) throw error;
    form.reset();
    document.querySelector('#productPreview').hidden = true;
    setNotice('productMessage', 'Producto guardado. Ya aparece en el catálogo si tiene stock.');
    await refreshAdmin();
  } catch (error) {
    setNotice('productMessage', error.message || 'No se pudo guardar el producto.', true);
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#saleForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('button[type="submit"]');
  const productoId = Number(document.querySelector('#saleProduct').value);
  const cantidad = Number(document.querySelector('#saleQuantity').value);
  if (!productoId || !Number.isInteger(cantidad) || cantidad < 1) return setNotice('saleMessage', 'Selecciona un producto y una cantidad válida.', true);
  const selected = document.querySelector('#saleProduct').selectedOptions[0];
  if (cantidad > Number(selected.dataset.stock)) return setNotice('saleMessage', `Solo hay ${selected.dataset.stock} unidades disponibles.`, true);
  button.disabled = true;
  try {
    const { data, error } = await client.rpc('registrar_venta', { p_producto_id: productoId, p_cantidad: cantidad });
    if (error) throw error;
    setNotice('saleMessage', 'Venta registrada y stock actualizado.');
    await refreshAdmin();
    if (data?.id) showInvoice(data);
  } catch (error) {
    setNotice('saleMessage', error.message || 'No se pudo registrar la venta.', true);
  } finally {
    button.disabled = false;
  }
});

function showInvoice(sale) {
  const overlay = document.querySelector('#invoiceOverlay');
  document.querySelector('#invoiceNumber').textContent = `V-${String(sale.id).padStart(6, '0')}`;
  document.querySelector('#invoiceDate').textContent = formatDate(sale.fecha);
  document.querySelector('#invoiceTotal').textContent = money.format(sale.total);
  const line = document.querySelector('#invoiceLine');
  line.replaceChildren();
  [sale.producto_nombre, money.format(sale.precio_unitario), `${sale.cantidad} u.`, money.format(sale.total)].forEach((text) => {
    const span = document.createElement('span');
    span.textContent = text;
    line.append(span);
  });
  overlay.hidden = false;
}

document.querySelector('#closeInvoice').addEventListener('click', () => { document.querySelector('#invoiceOverlay').hidden = true; });
document.querySelector('#printInvoice').addEventListener('click', () => window.print());

if (config?.supabaseUrl && config?.supabaseKey) {
  client = createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } });
  client.auth.getSession().then(({ data }) => enterAdmin(data.session));
  client.auth.onAuthStateChange((_event, session) => { queueMicrotask(() => { if (!session) showLogin(); }); });
} else {
  showLogin('El panel aún no está conectado a Supabase.');
}
