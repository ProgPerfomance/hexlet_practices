function today() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

class Library {
  constructor({ books, users, loans }) {
    this.users = users.map(user => ({ ...user }));
    this.loans = loans.map(loan => ({ ...loan }));
    this.currentUser = null;

    const issuedBookIds = new Set(this.loans.filter(loan => loan.returnedAt === null).map(loan => loan.bookId));
    this.books = books.map(book => ({ ...book, available: book.available && !issuedBookIds.has(book.id) }));
  }

  find({ query = "", genre = "", sortKey, sortDir = 1 } = {}) {
    const needle = query.trim().toLowerCase();
    const matches = this.books.filter(book =>
      (!genre || book.genre === genre) &&
      (book.title.toLowerCase().includes(needle) || book.author.toLowerCase().includes(needle))
    );

    if (sortKey) {
      matches.sort((a, b) => {
        const first = a[sortKey];
        const second = b[sortKey];
        const order = typeof first === "string" ? first.localeCompare(second, "ru") : first - second;
        return sortDir * order;
      });
    }
    return matches;
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");

    const book = this.books.find(entry => entry.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

    const loan = {
      id: Math.max(0, ...this.loans.map(entry => entry.id)) + 1,
      userId: this.currentUser.id,
      bookId,
      takenAt: today(),
      returnedAt: null,
      rating: null
    };
    this.loans.push(loan);
    book.available = false;
    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
  }

  login(login, password) {
    const user = this.users.find(entry => entry.login === login.trim() && entry.password === password);
    if (!user) throw new Error("Неверный логин или пароль");

    this.currentUser = user;
    return user;
  }

  logout() {
    this.currentUser = null;
  }

  addBook(data) {
    const title = data.title.trim();
    const author = data.author.trim();
    const year = Number(data.year);
    const genres = ["Роман", "Фантастика", "Повесть"];

    if (title.length < 2) throw new Error("В названии должно быть минимум два символа");
    if (!author) throw new Error("Введите автора");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Введите целый год от 1450 до 2026");
    }
    if (!genres.includes(data.genre)) throw new Error("Выберите жанр из списка");

    const book = {
      id: Math.max(0, ...this.books.map(entry => entry.id)) + 1,
      title,
      author,
      year,
      genre: data.genre,
      condition: data.condition,
      available: data.available === true,
      rating: 0
    };
    this.books.push(book);
    return book;
  }

  getHistory(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt !== null);
  }

  returnBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы вернуть книгу");

    const loan = this.getActiveLoans(this.currentUser.id).find(entry => entry.bookId === bookId);
    if (!loan) throw new Error("У вас нет активной выдачи этой книги");

    const book = this.books.find(entry => entry.id === bookId);
    if (!book) throw new Error("Книга не найдена");

    loan.returnedAt = today();
    book.available = !this.loans.some(entry => entry.bookId === bookId && entry.returnedAt === null);
    return loan;
  }

  rateLoan(loanId, rating) {
    if (!this.currentUser) throw new Error("Войдите, чтобы оценить книгу");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Выберите оценку от 1 до 5");
    }

    const loan = this.getHistory(this.currentUser.id).find(entry => entry.id === loanId);
    if (!loan) throw new Error("Оценить можно книгу из своей истории");

    loan.rating = rating;
    return loan;
  }
}
