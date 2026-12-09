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
}
