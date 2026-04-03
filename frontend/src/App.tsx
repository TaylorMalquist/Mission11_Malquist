import './App.css'
import BookStore from './BookStore'
import { Routes, Route, Link } from 'react-router-dom'
import AdminBooks from './AdminBooks'

function App() {

  return (
    <>
      <nav className="navbar navbar-expand navbar-light bg-light px-3">
        <Link className="navbar-brand" to="/">Book Store</Link>
        <div className="navbar-nav">
          <Link className="nav-link" to="/">Home</Link>
          <Link className="nav-link" to="/adminbooks">Admin Books</Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<BookStore/>} />
        <Route path="/adminbooks" element={<AdminBooks/>} />
      </Routes>
    </>
  )
}

export default App
