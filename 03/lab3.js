{
  const tbody = document.getElementById("books").tBodies[0];
  tbody.prepend(tbody.lastElementChild);
  console.log("Перемещение последней строки", tbody.firstElementChild.dataset.id);

  const sortedRows = [...tbody.rows].sort((a, b) =>
    a.cells[0].textContent.localeCompare(b.cells[0].textContent, "ru")
  );
  for (const row of sortedRows) tbody.append(row);

  const template = document.createElement("template");
  template.innerHTML = "<li><span></span></li>";
  for (const title of ["Война и мир", "Собачье сердце"]) {
    const item = template.content.cloneNode(true);
    item.querySelector("span").textContent = title;
    document.getElementById("my-list").append(item);
  }
}

{
  const button = document.getElementById("login-btn");
  const section = document.getElementById("login");

  function setLoginOpen(open) {
    section.classList.toggle("hidden", !open);
    button.textContent = open ? "Закрыть" : "Войти";
  }

  button.addEventListener("click", () => setLoginOpen(section.classList.contains("hidden")));
  document.getElementById("login-form").addEventListener("submit", event => event.preventDefault());
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setLoginOpen(false);
  });

  const heading = document.querySelector("h1");
  const first = () => console.log("Первый обработчик h1");
  const second = () => console.log("Второй обработчик h1");
  heading.addEventListener("click", first);
  heading.addEventListener("click", second);
  heading.removeEventListener("click", second);

  document.addEventListener("click", event => {
    console.log(event.type, event.target.tagName, event.clientX, event.clientY);
  });
}

console.log(library.find().length);
console.log(library.find({ query: "БУЛ" }).map(book => book.title));
console.log(library.find({ genre: "Повесть" }).length);
console.log(library.find({ query: "гипер", genre: "Роман" }).length);
console.log(library.find({ sortKey: "title" }).map(book => book.title));
console.log(library.find({ sortKey: "year", sortDir: -1 })[0].title);
console.log(library.books[0].title);
