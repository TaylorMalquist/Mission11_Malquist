import { useEffect, useState } from "react";
import type { Book } from "./types/Book";

interface CartItem {
    book: Book;
    quantity: number;
}

function BookStore() {

    const[books, setBooks] = useState<Book[]>([]);
    const[categories, setCategories] = useState<string[]>([]);
    const[pageSize, setPageSize] = useState<number>(10);
    const[pageNum, setPageNum] = useState<number>(1);
    const[totalItems, setTotalItems] = useState<number>(0);
    const[totalPages, setTotalPages] = useState<number>(0);
    const[sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const[selectedCategory, setSelectedCategory] = useState<string>("all");
    const[cart, setCart] = useState<CartItem[]>([]);
    const[showCart, setShowCart] = useState<boolean>(false);
    const[lastShoppingPage, setLastShoppingPage] = useState<number>(1);
    const[lastShoppingCategory, setLastShoppingCategory] = useState<string>("all");

    const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = cart.reduce((total, item) => total + (item.book.price * item.quantity), 0);

    useEffect(() => {
        const fetchBooks = async() => {
            const response = await fetch(
                `http://localhost:5129/api/bookstore?pageSize=${pageSize}&pageNum=${pageNum}&sortBy=title&sortOrder=${sortOrder}&category=${selectedCategory}`
            );
            const data = await response.json();
            setBooks(data.books);
            setTotalItems(data.totalBooks);
            setTotalPages(Math.ceil(data.totalBooks / pageSize));
        };
        
        fetchBooks();
    }, [pageSize, pageNum, sortOrder, selectedCategory]);

    useEffect(() => {
        const fetchCategories = async() => {
            const response = await fetch("http://localhost:5129/api/bookstore/categories");
            const data = await response.json();
            setCategories(data);
        };

        fetchCategories();
    }, []);

    useEffect(() => {
        // When changing sort, jump back to the first page so results don't appear inconsistent.
        setPageNum(1);
    }, [sortOrder]);

    useEffect(() => {
        // Filtering always resets paging and keeps page buttons in sync with the filtered count.
        setPageNum(1);
    }, [selectedCategory]);

    useEffect(() => {
        const savedCart = sessionStorage.getItem("bookstore-cart");
        if (savedCart) {
            setCart(JSON.parse(savedCart));
        }

        const savedPageNum = sessionStorage.getItem("bookstore-pageNum");
        if (savedPageNum) {
            setPageNum(Number(savedPageNum));
        }

        const savedCategory = sessionStorage.getItem("bookstore-category");
        if (savedCategory) {
            setSelectedCategory(savedCategory);
        }
    }, []);

    useEffect(() => {
        sessionStorage.setItem("bookstore-cart", JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        sessionStorage.setItem("bookstore-pageNum", String(pageNum));
        sessionStorage.setItem("bookstore-category", selectedCategory);
    }, [pageNum, selectedCategory]);

    const addToCart = (book: Book) => {
        const previousCart = [...cart];
        setCart((prev) => {
            const existingItem = prev.find((item) => item.book.bookID === book.bookID);

            if (existingItem) {
                const newQty = existingItem.quantity + 1;
                triggerToast(`${book.title} — Qty: ${newQty}`, previousCart);
                return prev.map((item) =>
                    item.book.bookID === book.bookID
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            triggerToast(`${book.title} — Qty: 1`, previousCart);
            return [...prev, { book, quantity: 1 }];
        });
    };

    const updateQuantity = (bookID: number, change: number) => {
        const previousCart = [...cart];
        const target = cart.find((i) => i.book.bookID === bookID);
        const targetTitle = target ? target.book.title : '';
        const newQty = target ? Math.max(0, target.quantity + change) : 0;
        triggerToast(`${targetTitle} — Qty: ${newQty}`, previousCart);

        setCart((prev) => {
            const updated = prev
                .map((item) =>
                    item.book.bookID === bookID
                        ? { ...item, quantity: item.quantity + change }
                        : item
                )
                .filter((item) => item.quantity > 0);
            return updated;
        });
    };

    const viewCart = () => {
        setLastShoppingPage(pageNum);
        setLastShoppingCategory(selectedCategory);
        setShowCart(true);
    };

    const continueShopping = () => {
        setSelectedCategory(lastShoppingCategory);
        setPageNum(lastShoppingPage);
        setShowCart(false);
    };

    // Toast state and helpers
    const[toastVisible, setToastVisible] = useState<boolean>(false);
    const[toastMessage, setToastMessage] = useState<string>('');
    const[lastCartSnapshot, setLastCartSnapshot] = useState<CartItem[] | null>(null);
    const toastTimeoutRef = (globalThis as any)._toastTimeoutRef as { current?: number } || { current: undefined };

    // New boostrap add on requirement #1 - Toast notifications
    const triggerToast = (message: string, prevCart: CartItem[]) => {
        setToastMessage(message);
        setLastCartSnapshot(prevCart);
        setToastVisible(true);
        if (toastTimeoutRef.current) {
            window.clearTimeout(toastTimeoutRef.current);
        }
        // Auto-hide after 3 seconds
        toastTimeoutRef.current = window.setTimeout(() => {
            setToastVisible(false);
            toastTimeoutRef.current = undefined;
        }, 3000);
        (globalThis as any)._toastTimeoutRef = toastTimeoutRef;
    };


    // New boostrap add on requirement #2 - Undo button for toast notifications
    const undoLastChange = () => {
        if (lastCartSnapshot) {
            setCart(lastCartSnapshot);
        }
        setToastVisible(false);
        if (toastTimeoutRef.current) {
            window.clearTimeout(toastTimeoutRef.current);
            toastTimeoutRef.current = undefined;
        }
    };

    return(
        <div className="container py-4">
            {/* Toast container (top-right) */}
            <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1080 }}>
                <div className={`toast align-items-center text-bg-primary ${toastVisible ? 'show' : 'hide'} border-0`} role="alert" aria-live="assertive" aria-atomic="true">
                    <div className="d-flex">
                        <div className="toast-body">
                            {toastMessage}
                        </div>
                        <div className="d-flex align-items-center gap-2 me-2">
                            <button className="btn btn-sm btn-light" onClick={undoLastChange}>Undo</button>
                            <button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Close" onClick={() => setToastVisible(false)}></button>
                        </div>
                    </div>
                </div>
            </div>

            <h1 className="text-center mb-4 store-title">Book Store</h1>

            {!showCart ? (
                <div className="row g-4">
                    <div className="col-lg-3">
                        <div className="card p-3 text-start">
                            <h5>Filters</h5>
                            <label className="mb-3">
                                Category:
                                <select
                                    className="form-select mt-1"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                >
                                    <option value="all">All Categories</option>
                                    {categories.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </label>

                            <label className="mb-3">
                                Sort by Title:
                                <select
                                    className="form-select mt-1"
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
                                >
                                    <option value="asc">A - Z</option>
                                    <option value="desc">Z - A</option>
                                </select>
                            </label>

                            <label>
                                Results Per Page:
                                <select
                                    className="form-select mt-1"
                                    value={pageSize}
                                    onChange={(p) => setPageSize(Number(p.target.value))}
                                >
                                    <option value='5'>5</option>
                                    <option value='10'>10</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    <div className="col-lg-6">
                        {books.map((b) => (
                            <div id="bookCard" className="card mb-3 text-start" key={b.bookID}>
                                <h3 className="card-title px-3 pt-3">{b.title}</h3>

                                <div className="card-body">
                                    <ul className="list-unstyled">
                                        <li><strong>Author:</strong> {b.author}</li>
                                        <li><strong>Publisher:</strong> {b.publisher}</li>
                                        <li><strong>IBSN:</strong> {b.isbn}</li>
                                        <li><strong>Classification:</strong> {b.classification}</li>
                                        <li><strong>Category:</strong> {b.category}</li>
                                        <li><strong>Number of Pages:</strong> {b.pageCount}</li>
                                        <li><strong>Price:</strong> ${b.price.toFixed(2)}</li>
                                    </ul>

                                    <button className="btn btn-primary mt-2" onClick={() => addToCart(b)}>
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        ))}

                        <div className="d-flex flex-wrap gap-2 justify-content-center align-items-center mt-3">
                            <button className="btn btn-outline-secondary" disabled={pageNum === 1} onClick={() => setPageNum(pageNum - 1)}>
                                Previous
                            </button>

                            {[...Array(totalPages)].map((_, index) => (
                                <button
                                    className={`btn ${pageNum === index + 1 ? "btn-primary" : "btn-outline-primary"}`}
                                    key={index + 1}
                                    onClick={() => setPageNum(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            ))}

                            <button className="btn btn-outline-secondary" disabled={pageNum === totalPages || totalPages === 0} onClick={() => setPageNum(pageNum + 1)}>
                                Next
                            </button>
                        </div>
                    </div>

                    <div className="col-lg-3">
                        <div className="card p-3 text-start">
                            <h5>Cart Summary</h5>
                            <p className="mb-1"><strong>Total Items:</strong> {cartItemCount}</p>
                            <p className="mb-3"><strong>Total Price:</strong> ${cartTotal.toFixed(2)}</p>
                            <button className="btn btn-success" onClick={viewCart}>View Cart</button>
                            <p className="small text-muted mt-3 mb-0">Showing {books.length} of {totalItems} books</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="row justify-content-center">
                    <div className="col-lg-9">
                        <div className="card p-3 text-start">
                            <h4 className="mb-3">Shopping Cart</h4>
                            {cart.length === 0 ? (
                                <p>Your cart is empty.</p>
                            ) : (
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Price</th>
                                            <th>Quantity</th>
                                            <th>Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cart.map((item) => (
                                            <tr key={item.book.bookID}>
                                                <td>{item.book.title}</td>
                                                <td>${item.book.price.toFixed(2)}</td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <button className="btn btn-sm btn-outline-danger" onClick={() => updateQuantity(item.book.bookID, -1)}>-</button>
                                                        <span>{item.quantity}</span>
                                                        <button className="btn btn-sm btn-outline-success" onClick={() => updateQuantity(item.book.bookID, 1)}>+</button>
                                                    </div>
                                                </td>
                                                <td>${(item.book.price * item.quantity).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            <h5 className="text-end mt-3">Total: ${cartTotal.toFixed(2)}</h5>
                            <div className="d-flex justify-content-end mt-2">
                                <button className="btn btn-primary" onClick={continueShopping}>Continue Shopping</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BookStore;