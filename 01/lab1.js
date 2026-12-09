// 1.1. Паспорт страницы
{
  console.log("Адрес", location.href);
  console.log("Файл", location.pathname.split("/").pop());
  console.log("Язык", navigator.language);
  console.log("Размер окна", window.innerWidth, window.innerHeight);
  console.log("В сети", navigator.onLine);
  console.log("Имя", prompt("Как вас зовут?") ?? "Аноним");

  setTimeout(() => {
    location.hash = "#my";
    setTimeout(() => { location.hash = "#catalog"; }, 3000);
  }, 3000);

  let seconds = 0;
  const timer = setInterval(() => {
    seconds += 1;
    console.log(`Вы на странице ${seconds} с`);
    if (seconds === 10) clearInterval(timer);
  }, 1000);
}

// 1.2. Карта страницы
{
  for (const selector of ["nav", "#my-list", "#my", "main"]) {
    const node = document.querySelector(selector);
    // childNodes включает текстовые узлы с переносами строк. children включает только элементы.
    console.log(selector, node.childNodes.length, node.children.length);
  }

  const list = document.getElementById("my-list");
  console.log("Типы крайних узлов", list.firstChild.nodeType, list.lastChild.nodeType);
  console.log("Поддерево списка", countNodes(list));
}

function countNodes(node) {
  const counts = { [node.nodeType]: 1 };

  for (const child of node.childNodes) {
    for (const [type, count] of Object.entries(countNodes(child))) {
      counts[type] = (counts[type] ?? 0) + count;
    }
  }

  return counts;
}

// 1.3. Навигация по таблице
{
  const table = document.getElementById("books");
  const tbody = table.tBodies[0];
  console.log("Колонки", Array.from(table.tHead.rows[0].cells, cell => cell.textContent));
  console.log("Автор третьей книги", tbody.rows[2].cells[1].textContent);

  let oldest = tbody.rows[0];
  for (const row of tbody.rows) {
    console.log(`${row.cells[0].textContent} — ${row.cells[2].textContent}`);
    if (Number(row.cells[2].textContent) < Number(oldest.cells[2].textContent)) {
      oldest = row;
    }
  }

  console.log("Последняя книга", tbody.lastElementChild.cells[0].textContent);

  let row = tbody.firstElementChild;
  while (row) {
    console.log("ID книги", row.dataset.id);
    row = row.nextElementSibling;
  }

  console.log(`${oldest.cells[0].textContent} (${oldest.cells[2].textContent})`);
}

// 1.4. Поиск селекторами
{
  console.log(1, Array.from(document.querySelectorAll("tr.book .title"), cell => cell.textContent));
  console.log(2, document.querySelectorAll('tr.book[data-available="true"]').length);
  console.log(3, Array.from(document.querySelectorAll('tr.book[data-available="false"] .title'), cell => cell.textContent));
  console.log(4, Array.from(document.querySelectorAll('tr.book[data-genre="Фантастика"]')));

  const bulgakov = [...document.querySelectorAll("tr.book")]
    .filter(row => row.querySelector(".author").textContent.toLowerCase().includes("булгаков"))
    .map(row => row.querySelector(".title").textContent);
  console.log(5, bulgakov);
  console.log(6, document.querySelector("#books tbody tr:last-child"));
  console.log(7, document.querySelectorAll("#books tbody tr:nth-child(even)"));
  console.log(8, document.querySelectorAll("#books th[data-sort]"));
  console.log(9, document.querySelectorAll('a[href^="#"]'));
  console.log(10, document.querySelectorAll("#add-form [required]"));

  for (const genre of ["Роман", "Фантастика", "Повесть"]) {
    console.log(genre, titlesByGenre(genre));
  }
}

function titlesByGenre(genre) {
  return [...document.querySelectorAll("tr.book")]
    .filter(row => row.dataset.genre === genre)
    .map(row => row.querySelector(".title").textContent);
}

// 1.5. Очистка таблицы
// Выполните clearBookRows() в консоли. После обновления страницы вставьте этот блок
// и проверьте второй способ вызовом clearBookBody().
function clearBookRows() {
  document.querySelectorAll("#books tbody tr.book").forEach(row => row.remove());
  console.log(document.getElementsByClassName("book").length);
}

function clearBookBody() {
  document.getElementById("books").tBodies[0].textContent = "";
  console.log(document.getElementsByClassName("book").length);
}
