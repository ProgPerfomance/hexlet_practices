(async () => {
  const seedResponse = await fetch("./seed.json");
  console.log("seed.json", seedResponse.status, seedResponse.ok);
  const data = await seedResponse.json();
  console.log("Книг", data.books.length, "Логины", data.users.map(user => user.login));

  const missingResponse = await fetch("./nothing.json");
  console.log("nothing.json", missingResponse.status, missingResponse.ok);

  try {
    await fetch("http://localhost:9/x.json");
  } catch (error) {
    console.log("Ошибка запроса", error.name);
  }
})();
