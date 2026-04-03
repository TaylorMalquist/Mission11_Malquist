import { useState } from "react";
import type { Book } from "../types/Book";

type Props = {
    initial: Book | null;
    onSubmit: (book: Partial<Book>) => void;
    onCancel: () => void;
};

function BookForm({ initial, onSubmit, onCancel }: Props) {
    const [title, setTitle] = useState<string>(initial?.title ?? "");
    const [author, setAuthor] = useState<string>(initial?.author ?? "");
    const [publisher, setPublisher] = useState<string>(initial?.publisher ?? "");
    const [isbn, setIsbn] = useState<string>(initial?.isbn ?? "");
    const [classification, setClassification] = useState<string>(initial?.classification ?? "");
    const [category, setCategory] = useState<string>(initial?.category ?? "");
    const [pageCount, setPageCount] = useState<number>(initial?.pageCount ?? 0);
    const [price, setPrice] = useState<number>(initial?.price ?? 0);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload: Partial<Book> = {
            ...(initial?.bookID ? { bookID: initial.bookID } : {}),
            title, author, publisher, isbn, classification, category, pageCount, price
        };
        onSubmit(payload);
    };

    return (
        <form onSubmit={submit} className="row g-3">
            <div className="col-md-6">
                <label className="form-label">Title</label>
                <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">Author</label>
                <input className="form-control" value={author} onChange={(e) => setAuthor(e.target.value)} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">Publisher</label>
                <input className="form-control" value={publisher} onChange={(e) => setPublisher(e.target.value)} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">ISBN</label>
                <input className="form-control" value={isbn} onChange={(e) => setIsbn(e.target.value)} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">Classification</label>
                <input className="form-control" value={classification} onChange={(e) => setClassification(e.target.value)} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">Category</label>
                <input className="form-control" value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">Page Count</label>
                <input type="number" className="form-control" value={pageCount} onChange={(e) => setPageCount(Number(e.target.value))} required />
            </div>
            <div className="col-md-6">
                <label className="form-label">Price</label>
                <input type="number" step="0.01" className="form-control" value={price} onChange={(e) => setPrice(Number(e.target.value))} required />
            </div>

            <div className="col-12 d-flex gap-2">
                <button className="btn btn-primary" type="submit">{initial ? "Update" : "Create"}</button>
                <button className="btn btn-secondary" type="button" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    );
}

export default BookForm;

