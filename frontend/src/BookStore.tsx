import { useEffect, useState } from "react";
import type { Book } from "./types/Book";

function BookStore() {

    const[books, setBooks] = useState<Book[]>([]);
    const[pageSize, setPageSize] = useState<number>(10);
    const[pageNum, setPageNum] = useState<number>(1);
    const[totalItems, setTotalItems] = useState<number>(0);
    const[totalPages, setTotalPages] = useState<number>(0);
    const[sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    useEffect(() => {
        const fetchBooks = async() => {
            const response = await fetch(
                `http://localhost:5129/api/bookstore?pageSize=${pageSize}&pageNum=${pageNum}&sortBy=title&sortOrder=${sortOrder}`
            );
            const data = await response.json();
            setBooks(data.books);
            setTotalItems(data.totalBooks);
            setTotalPages(Math.ceil(data.totalBooks / pageSize));
        };
        
        fetchBooks();
    }, [pageSize, pageNum, sortOrder]);

    useEffect(() => {
        // When changing sort, jump back to the first page so results don't appear inconsistent.
        setPageNum(1);
    }, [sortOrder]);

    return(
        <>
        <h1>Book Store</h1>
        <br/>
        <label>
            Sort by Title: 
            <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}>
                <option value="asc">A - Z</option>
                <option value="desc">Z - A</option>
            </select>
        </label>
        <br/>
        {books.map((b) => (
            <div id="bookCard" className="card" key={b.bookID}>
                <h3 className="card-title">{b.title}</h3>

                <div className="card-body">
                    <ul className="list-unstyled">
                        <li><strong>Author:</strong> {b.author}</li>
                        <li><strong>Publisher:</strong> {b.publisher}</li>
                        <li><strong>IBSN:</strong> {b.isbn}</li>
                        <li><strong>Classification:</strong> {b.classification}</li>
                        <li><strong>Category:</strong> {b.category}</li>
                        <li><strong>Number of Pages:</strong> {b.pageCount}</li>
                        <li><strong>Price: </strong> ${b.price}</li>
                    </ul>  
                </div>
            </div>
        ))}

        <div className="pagination">
  <button disabled={pageNum === 1} onClick={() => setPageNum(pageNum - 1)}>
    Previous
  </button>

  {[...Array(totalPages)].map((_, index) => (
    <button
      key={index + 1}
      onClick={() => setPageNum(index + 1)}
    >
      {index + 1}
    </button>
  ))}

  <button disabled={pageNum === totalPages} onClick={() => setPageNum(pageNum + 1)}>
    Next
  </button>
</div>
        <br/>
        <label>
            Results Per Page:
            <select value={pageSize} onChange={(p) => setPageSize(Number(p.target.value))}>
                <option value='5'>5</option>
                <option value='10'>10</option>
            </select>
        </label>
        </>
    );
}

export default BookStore;