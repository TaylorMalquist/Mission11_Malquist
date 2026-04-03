import { useEffect, useState } from "react";
import type { Book } from "./types/Book";
import BookForm from "./components/BookForm";

function AdminBooks() {
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [editing, setEditing] = useState<Book | null>(null);
    const [creating, setCreating] = useState<boolean>(false);

    const loadBooks = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("http://localhost:5129/api/bookstore/all");
            if (!res.ok) throw new Error(`Load failed (${res.status})`);
            const data = await res.json();
            setBooks(data);
        } catch (e: any) {
            setError(e.message ?? "Failed to load books");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBooks();
    }, []);

    const handleCreate = async (payload: Omit<Book, "bookID">) => {
        setError("");
        try {
            const res = await fetch("http://localhost:5129/api/bookstore", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error(`Create failed (${res.status})`);
            await loadBooks();
            setCreating(false);
        } catch (e: any) {
            setError(e.message ?? "Failed to create book");
        }
    };

    const handleUpdate = async (book: Book) => {
        setError("");
        try {
            const res = await fetch(`http://localhost:5129/api/bookstore/${book.bookID}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(book),
            });
            if (!res.ok && res.status !== 204) throw new Error(`Update failed (${res.status})`);
            await loadBooks();
            setEditing(null);
        } catch (e: any) {
            setError(e.message ?? "Failed to update book");
        }
    };

    const handleDelete = async (bookID: number) => {
        setError("");
        try {
            const res = await fetch(`http://localhost:5129/api/bookstore/${bookID}`, {
                method: "DELETE",
            });
            if (!res.ok && res.status !== 204) throw new Error(`Delete failed (${res.status})`);
            await loadBooks();
        } catch (e: any) {
            setError(e.message ?? "Failed to delete book");
        }
    };

    return (
        <div className="container py-4 text-start">
            <h2 className="mb-3">Admin Books</h2>
            {error && <div className="alert alert-danger">{error}</div>}

            {!creating && !editing && (
                <div className="mb-3">
                    <button className="btn btn-primary" onClick={() => setCreating(true)}>Add New Book</button>
                </div>
            )}

            {creating && (
                <div className="card p-3 mb-4">
                    <h5 className="mb-3">Create Book</h5>
                    <BookForm
                        initial={null}
                        onCancel={() => setCreating(false)}
                        onSubmit={(b) => handleCreate(b as Omit<Book, "bookID">)}
                    />
                </div>
            )}

            {editing && (
                <div className="card p-3 mb-4">
                    <h5 className="mb-3">Edit Book</h5>
                    <BookForm
                        initial={editing}
                        onCancel={() => setEditing(null)}
                        onSubmit={(b) => handleUpdate(b as Book)}
                    />
                </div>
            )}

            <div className="card p-3">
                <h5 className="mb-3">All Books</h5>
                {loading ? (
                    <p>Loading...</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-sm">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Title</th>
                                    <th>Author</th>
                                    <th>Publisher</th>
                                    <th>ISBN</th>
                                    <th>Classification</th>
                                    <th>Category</th>
                                    <th>Pages</th>
                                    <th>Price</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {books.map(b => (
                                    <tr key={b.bookID}>
                                        <td>{b.bookID}</td>
                                        <td>{b.title}</td>
                                        <td>{b.author}</td>
                                        <td>{b.publisher}</td>
                                        <td>{b.isbn}</td>
                                        <td>{b.classification}</td>
                                        <td>{b.category}</td>
                                        <td>{b.pageCount}</td>
                                        <td>${b.price.toFixed(2)}</td>
                                        <td className="text-nowrap">
                                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => setEditing(b)}>Edit</button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(b.bookID)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminBooks;

