// 2.1
{
  document.querySelector("h1").textContent = "Библиотека колледжа";
  document.getElementById("year").textContent = new Date().getFullYear();

  const auth = document.getElementById("auth");
  const logoutLink = ' <a href="#">Выйти</a>';

  auth.textContent = "Здравствуйте, Анна!";
  auth.insertAdjacentHTML("beforeend", logoutLink);
  console.log("Обычное приветствие", auth.innerHTML);

  const name = "<b>Анна</b>";
  // textContent показывает угловые скобки и буквы b как текст.
  auth.textContent = `Здравствуйте, ${name}!`;
  auth.insertAdjacentHTML("beforeend", logoutLink);
  console.log("Теги как текст", auth.textContent);

  // innerHTML разбирает <b> и выделяет имя жирным.
  auth.innerHTML = `Здравствуйте, ${name}!`;
  auth.insertAdjacentHTML("beforeend", logoutLink);
  console.log("Теги как разметка", auth.innerHTML);
}

// 2.2
{
  console.log(Array.from(document.querySelectorAll("th[data-sort]"), th => th.dataset.sort));

  for (const button of document.querySelectorAll(".take")) {
    button.setAttribute("title", button.disabled ? "Книга выдана" : "Взять книгу");
  }

  const row = document.querySelector('tr.book[data-id="6"]');
  const button = row.querySelector(".take");
  row.dataset.available = "true";
  button.disabled = false;
  button.textContent = "Взять";
  button.title = "Взять книгу";

  console.log({ ...row.dataset });
  console.log(readDataset(row));
}

function readDataset(row) {
  return Object.fromEntries(Object.entries(row.dataset).map(([key, value]) => {
    if (value === "true" || value === "false") return [key, value === "true"];
    if (value.trim() && Number.isFinite(Number(value))) return [key, Number(value)];
    return [key, value];
  }));
}

// 2.3
{
  const rows = document.querySelectorAll("tr.book");
  rows.forEach((row, index) => {
    row.classList.toggle("highlight", Number(row.querySelector(".rating").textContent) >= 4.5);
    row.classList.toggle("odd", index % 2 === 0);
  });

  const login = document.getElementById("login");
  login.classList.remove("hidden");
  console.log("Вход открыт", !login.classList.contains("hidden"));
  login.classList.add("hidden");

  console.log(rows[0].classList.contains("highlight"), rows[0].className);

  const unavailable = document.querySelectorAll('tr.book[data-available="false"]');
  unavailable.forEach(row => { row.style.opacity = "0.5"; });
  console.log("Прозрачность", unavailable[0].style.opacity);
  unavailable.forEach(row => row.style.removeProperty("opacity"));

  const style = document.createElement("style");
  style.textContent = ".odd { background: #f4f4f4; }";
  document.head.prepend(style);
}

// 2.4
{
  const list = document.getElementById("my-list");
  list.append(createListItem("Гиперион"));
  list.prepend(createListItem("Война и мир"));
  list.firstElementChild.after(createListItem("Собачье сердце"));
  list.lastElementChild.remove();
  list.children[1].replaceWith(createListItem("Солярис"));
  console.log("Список после перемещений", Array.from(list.children, item => item.textContent));

  const tbody = document.getElementById("books").tBodies[0];
  const copy = tbody.firstElementChild.cloneNode(true);
  copy.dataset.id = "7";
  copy.querySelector(".title").textContent = "Копия";
  tbody.append(copy);
  console.log("Копия", copy.dataset.id, copy.querySelector(".title").textContent);

  list.insertAdjacentHTML("beforebegin", "<p>Книги на руках</p>");
  list.insertAdjacentHTML("afterbegin", "<li>Война и мир</li>");
  list.insertAdjacentHTML("beforeend", "<li>Гиперион</li>");
  list.insertAdjacentHTML("afterend", "<p>Конец списка</p>");
  list.lastElementChild.remove();
  list.children[1].replaceWith(createListItem("Солярис"));
  console.log("Четыре позиции", list.previousElementSibling, list.outerHTML, list.nextElementSibling);
  list.previousElementSibling.remove();
  list.nextElementSibling.remove();
}

function createListItem(text) {
  const item = document.createElement("li");
  item.textContent = text;
  return item;
}

// 2.5
function stars(rating) {
  const filled = Math.round(rating);
  return [..."★".repeat(filled), ..."☆".repeat(5 - filled)].join(" ");
}

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.classList.toggle("unavailable", !book.available);
  row.classList.toggle("highlight", book.rating >= 4.5);
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;

  for (const field of ["title", "author", "year", "genre"]) {
    const cell = row.insertCell();
    cell.className = field;
    cell.textContent = book[field];
  }

  const rating = row.insertCell();
  rating.className = "rating star";
  rating.classList.toggle("top", book.rating >= 4.7);
  rating.dataset.value = book.rating;
  rating.textContent = stars(book.rating);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.disabled = !book.available;
  button.textContent = book.available ? "Взять" : "Выдана";
  button.title = book.available ? "Взять книгу" : "Книга выдана";
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  const rows = list.map((book, index) => {
    const row = createRow(book);
    row.classList.toggle("odd", index % 2 === 0);
    return row;
  });

  document.getElementById("books").tBodies[0].replaceChildren(...rows);
}

{
  const exampleBook = { ...books[0], id: 8, title: "<i>Тест</i>" };
  const examples = [
    ["Все", books],
    ["Доступные", books.filter(book => book.available)],
    ["Романы", books.filter(book => book.genre === "Роман")],
    ["Год по убыванию", [...books].sort((a, b) => b.year - a.year)],
    ["Пустой каталог", []],
    ["Название с тегами", [exampleBook]]
  ];
  const tbody = document.getElementById("books").tBodies[0];

  for (const [label, list] of examples) {
    renderCatalog(list);
    console.log(label, Array.from(tbody.rows, row => row.cells[0].textContent));
  }

  console.assert(tbody.rows[0].cells[0].children.length === 0, "Название должно быть текстом");
  renderCatalog(books);
}

// 2.6
function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  let history = document.getElementById("history");
  if (!history) {
    const heading = document.createElement("h3");
    heading.textContent = "История";
    history = document.createElement("ul");
    history.id = "history";
    list.after(heading, history);
  }

  const activeItems = [];
  const historyItems = [];
  for (const loan of loans.filter(entry => entry.userId === userId)) {
    const book = books.find(entry => entry.id === loan.bookId);
    if (!book) continue;

    if (loan.returnedAt === null) {
      const item = createListItem(`${book.title} — взята ${loan.takenAt}`);
      item.dataset.bookId = book.id;
      activeItems.push(item);
    } else {
      historyItems.push(createListItem(`${book.title} — ${stars(loan.rating)}`));
    }
  }

  list.replaceChildren(...activeItems);
  history.replaceChildren(...historyItems);
}

for (const userId of [1, 2, 99]) {
  renderMyBooks(userId);
  console.log(userId, document.getElementById("my-list").textContent, document.getElementById("history").textContent);
}
renderMyBooks(1);
