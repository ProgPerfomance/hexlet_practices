const library = new Library();

const state = { query: "", genre: "", sortKey: null, sortDir: 1 };
const table = document.getElementById("books");
const searchForm = document.getElementById("search-form");
const loginSection = document.getElementById("login");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const authButton = document.getElementById("login-btn");
const addForm = document.getElementById("add-form");
const addError = document.getElementById("add-error");
const myList = document.getElementById("my-list");
const historyList = document.getElementById("history");
const message = document.getElementById("message");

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
    item.textContent = `${book.title} — взята ${loan.takenAt} `;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "return";
    button.textContent = "Вернуть";
    item.append(button);
    return item;
  });
  myList.replaceChildren(...items);

  const historyItems = library.getHistory(userId).map(createHistoryItem);
  historyList.replaceChildren(...historyItems);
  document.getElementById("history-title").classList.toggle("hidden", userId === undefined);
}

function createHistoryItem(loan) {
  const book = library.books.find(entry => entry.id === loan.bookId);
  const item = document.createElement("li");
  item.textContent = `${book.title} — возвращена ${loan.returnedAt} `;

  const label = document.createElement("label");
  label.textContent = "Оценка ";
  const select = document.createElement("select");
  select.dataset.loanId = loan.id;
  select.setAttribute("aria-label", `Оценка за книгу «${book.title}»`);

  const placeholder = new Option("Выбрать", "");
  placeholder.disabled = true;
  select.add(placeholder);
  for (let rating = 1; rating <= 5; rating += 1) {
    select.add(new Option(String(rating), String(rating)));
  }
  select.value = loan.rating ?? "";
  label.append(select);

  item.append(label);
  return item;
}

function renderAuth() {
  const user = library.currentUser;
  const open = !loginSection.classList.contains("hidden");
  document.getElementById("reader").textContent = user ? `Здравствуйте, ${user.name}!` : "Гость.";
  authButton.textContent = user ? "Выйти" : open ? "Закрыть" : "Войти";
}

function setLoginOpen(open) {
  loginSection.classList.toggle("hidden", !open);
  loginError.textContent = "";
  renderAuth();
  if (open) loginForm.elements.login.focus();
}

function showMessage(text, target = message) {
  target.textContent = text;
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks(library.currentUser?.id);
  renderAuth();
}

function act(action, target = message) {
  message.textContent = "";
  try {
    action();
    refresh();
    return true;
  } catch (error) {
    showMessage(error.message, target);
    return false;
  }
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

table.tHead.addEventListener("click", event => {
  const heading = event.target.closest("th[data-sort]");
  if (!heading) return;

  const key = heading.dataset.sort;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
});

table.tBodies[0].addEventListener("click", event => {
  const button = event.target.closest("button.take");
  if (!button || button.disabled) return;

  const bookId = Number(button.closest("tr.book").dataset.id);
  act(() => library.takeBook(bookId));
});

document.getElementById("auth").addEventListener("click", event => {
  if (event.target.closest("#login-btn") !== authButton) return;

  if (library.currentUser) {
    act(() => library.logout());
  } else {
    setLoginOpen(loginSection.classList.contains("hidden"));
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !loginSection.classList.contains("hidden")) {
    setLoginOpen(false);
    authButton.focus();
  }
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(loginForm);
  if (act(() => library.login(data.get("login"), data.get("password")), loginError)) {
    loginForm.reset();
    setLoginOpen(false);
    authButton.focus();
  }
});

addForm.addEventListener("submit", event => {
  event.preventDefault();
  addError.textContent = "";
  const formData = new FormData(addForm);
  const data = Object.fromEntries(formData);
  data.available = formData.has("available");

  if (act(() => library.addBook(data), addError)) addForm.reset();
});
addForm.addEventListener("reset", () => { addError.textContent = ""; });

myList.addEventListener("click", event => {
  const button = event.target.closest("button.return");
  if (!button) return;

  const bookId = Number(button.closest("li").dataset.bookId);
  act(() => library.returnBook(bookId));
});

historyList.addEventListener("change", event => {
  const select = event.target.closest("select[data-loan-id]");
  if (!select) return;

  const loanId = Number(select.dataset.loanId);
  if (!act(() => library.rateLoan(loanId, Number(select.value)))) {
    renderMyBooks(library.currentUser?.id);
  }
});

window.addEventListener("resize", () => console.log(window.innerWidth));

const originalTitle = document.title;
document.addEventListener("visibilitychange", () => {
  document.title = document.hidden ? "Вернись" : originalTitle;
});

async function init() {
  try {
    await library.load();
    refresh();
    message.textContent = "";
    document.querySelector("main").inert = false;
    authButton.disabled = false;
  } catch (error) {
    showMessage(`Не удалось загрузить данные: ${error.message}`);
  }
}

init();
