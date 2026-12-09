const library = new Library({ books, users, loans });
library.currentUser = users[0];

const state = { query: "", genre: "", sortKey: null, sortDir: 1 };
const table = document.getElementById("books");
const searchForm = document.getElementById("search-form");

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.classList.toggle("unavailable", !book.available);
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;

  for (const field of ["title", "author", "year", "genre", "rating"]) {
    const cell = row.insertCell();
    cell.className = field;
    cell.textContent = book[field];
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.textContent = book.available ? "Взять" : "Выдана";
  button.disabled = !book.available;
  button.addEventListener("click", () => take(book.id));
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  table.tBodies[0].replaceChildren(...list.map(createRow));
}

function renderMyBooks(userId) {
  const items = library.getActiveLoans(userId).map(loan => {
    const book = library.books.find(entry => entry.id === loan.bookId);
    const item = document.createElement("li");
    item.dataset.bookId = loan.bookId;
    item.textContent = `${book.title} — взята ${loan.takenAt}`;
    return item;
  });
  document.getElementById("my-list").replaceChildren(...items);
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks(library.currentUser?.id);
  document.getElementById("reader").textContent = library.currentUser
    ? library.currentUser.name
    : "Гость.";
}

searchForm.addEventListener("submit", event => event.preventDefault());
searchForm.elements.q.addEventListener("input", event => {
  state.query = event.target.value;
  refresh();
});
searchForm.elements.genre.addEventListener("change", event => {
  state.genre = event.target.value;
  refresh();
});

for (const heading of table.querySelectorAll("th[data-sort]")) {
  heading.addEventListener("click", () => {
    const key = heading.dataset.sort;
    state.sortDir = state.sortKey === key ? -state.sortDir : 1;
    state.sortKey = key;
    refresh();
  });
}

function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
  } catch (error) {
    alert(error.message);
  }
}

refresh();
