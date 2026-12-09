function prepareClickDemo() {
  library.loans.find(loan => loan.bookId === 2 && loan.returnedAt === null).returnedAt = today();
  library.books.find(book => book.id === 2).available = true;
  library.currentUser = null;
  refresh();
}

function traceClick() {
  const catalog = document.getElementById("catalog");
  const table = document.getElementById("books");
  catalog.addEventListener("click", () => console.log("catalog capture"), true);
  catalog.addEventListener("click", () => console.log("catalog"));
  table.tBodies[0].addEventListener("click", () => console.log("TBODY"));
  table.addEventListener("click", () => console.log("books"));
  document.body.addEventListener("click", () => console.log("BODY"));
}

function stopAtBody() {
  document.body.addEventListener("click", () => console.log("BODY"));
  document.getElementById("books").tBodies[0].addEventListener("click", event => {
    console.log("TBODY");
    event.stopPropagation();
  });
}
