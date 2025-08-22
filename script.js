const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const storage = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

(() => { $("#year").textContent = new Date().getFullYear(); })();


let todos = storage.get("todos", []); 
const todoInput = $("#todo-input");
const todoAddBtn = $("#todo-add");
const todoList = $("#todo-list");
const todoFilter = $("#todo-filter");
const todoClearBtn = $("#todo-clear");

function saveTodos() { storage.set("todos", todos); }

function renderTodos() {
  const filter = todoFilter.value;
  todoList.innerHTML = "";

  todos
    .filter(t => filter === "all" ? true : filter === "done" ? t.done : !t.done)
    .forEach(t => {
      const li = document.createElement("li");
      li.className = `todo-item ${t.done ? "done" : ""}`;

      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.checked = t.done;
      chk.addEventListener("change", () => {
        t.done = chk.checked;
        saveTodos();
        renderTodos();
      });

      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = t.text;
      span.contentEditable = "true";
      span.addEventListener("blur", () => {
        const v = span.textContent.trim();
        if (v.length === 0) { 
          todos = todos.filter(x => x.id !== t.id);
        } else {
          t.text = v;
        }
        saveTodos();
        renderTodos();
      });

      // delete
      const del = document.createElement("button");
      del.className = "icon-btn";
      del.textContent = "Delete";
      del.addEventListener("click", () => {
        todos = todos.filter(x => x.id !== t.id);
        saveTodos();
        renderTodos();
      });

      li.append(chk, span, del);
      todoList.appendChild(li);
    });
}

todoAddBtn.addEventListener("click", () => {
  const v = todoInput.value.trim();
  if (!v) return;
  todos.push({ id: crypto.randomUUID(), text: v, done: false });
  todoInput.value = "";
  saveTodos();
  renderTodos();
});

todoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") todoAddBtn.click();
});

todoFilter.addEventListener("change", renderTodos);

todoClearBtn.addEventListener("click", () => {
  todos = todos.filter(t => !t.done);
  saveTodos();
  renderTodos();
});

renderTodos();

let notes = storage.get("notes", []); 
const noteInput = $("#note-input");
const noteSaveBtn = $("#note-save");
const noteList = $("#note-list");
const noteSearch = $("#note-search");

function saveNotes() { storage.set("notes", notes); }

function renderNotes() {
  const q = noteSearch.value.trim().toLowerCase();
  noteList.innerHTML = "";

  notes
    .filter(n => n.text.toLowerCase().includes(q))
    .sort((a,b) => b.ts - a.ts) 
    .forEach(n => {
      const li = document.createElement("li");
      li.className = "note-item";

      const ts = new Date(n.ts).toLocaleString();
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = ts;


      const span = document.createElement("span");
      span.textContent = n.text;
      span.contentEditable = "true";
      span.addEventListener("blur", () => {
        const v = span.textContent.trim();
        if (v.length === 0) {
          notes = notes.filter(x => x.id !== n.id);
        } else {
          n.text = v;
          n.ts = Date.now();
        }
        saveNotes();
        renderNotes();
      });


      
      const del = document.createElement("button");
      del.className = "icon-btn";
      del.textContent = "Delete";
      del.addEventListener("click", () => {
        notes = notes.filter(x => x.id !== n.id);
        saveNotes();
        renderNotes();
      });

      li.append(badge, span, del);
      noteList.appendChild(li);
    });
}

noteSaveBtn.addEventListener("click", () => {
  const v = noteInput.value.trim();
  if (!v) return;
  notes.push({ id: crypto.randomUUID(), text: v, ts: Date.now() });
  noteInput.value = "";
  saveNotes();
  renderNotes();
});

noteSearch.addEventListener("input", renderNotes);

renderNotes();


const productsData = [
  { name: "Laptop", category: "electronics", price: 800, rating: 4.5 },
  { name: "T-Shirt", category: "clothes", price: 20, rating: 4.2 },
  { name: "Smartphone", category: "electronics", price: 500, rating: 4.8 },
  { name: "Novel", category: "books", price: 15, rating: 4.0 },
  { name: "Headphones", category: "electronics", price: 100, rating: 4.3 },
  { name: "Jeans", category: "clothes", price: 45, rating: 4.1 },
  { name: "Hoodie", category: "clothes", price: 35, rating: 4.4 },
  { name: "Textbook", category: "books", price: 60, rating: 4.6 },
  { name: "eReader", category: "electronics", price: 120, rating: 4.7 },
  { name: "Notebook", category: "books", price: 10, rating: 3.9 }
];

const productList = $("#product-list");
const categoryFilter = $("#categoryFilter");
const sortOption = $("#sortOption");
const priceMax = $("#priceMax");
const priceMaxLabel = $("#priceMaxLabel");
const productSearch = $("#productSearch");

function renderProducts() {
  const category = categoryFilter.value;
  const maxPrice = Number(priceMax.value);
  const query = productSearch.value.trim().toLowerCase();
  priceMaxLabel.textContent = `₹${maxPrice}`;

  let items = productsData
    .filter(p => (category === "all" || p.category === category))
    .filter(p => p.price <= maxPrice)
    .filter(p => p.name.toLowerCase().includes(query));

  switch (sortOption.value) {
    case "price-asc": items.sort((a,b) => a.price - b.price); break;
    case "price-desc": items.sort((a,b) => b.price - a.price); break;
    case "rating-desc": items.sort((a,b) => b.rating - a.rating); break;
    case "name-asc": items.sort((a,b) => a.name.localeCompare(b.name)); break;
  }

  productList.innerHTML = "";
  items.forEach(p => {
    const card = document.createElement("div");
    card.className = "product";
    card.innerHTML = `
      <h4>${p.name}</h4>
      <p><strong>Category:</strong> ${p.category}</p>
      <p><strong>Price:</strong> ₹${p.price}</p>
      <p><strong>Rating:</strong> ${p.rating.toFixed(1)} ⭐</p>
    `;
    productList.appendChild(card);
  });

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "product";
    empty.innerHTML = `<p>No products match your filters.</p>`;
    productList.appendChild(empty);
  }
}

[categoryFilter, sortOption, priceMax, productSearch].forEach(el =>
  el.addEventListener("input", renderProducts)
);

renderProducts();
