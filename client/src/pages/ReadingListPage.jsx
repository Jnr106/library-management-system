
import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { ReadingListContext } from '../context/ReadingListContext.jsx'
import Navbar from '../components/Navbar.jsx'
import '../App.css'

const API_URL = import.meta.env.VITE_API_URL

function ReadingListPage() {
  const { readingList, removeBook, clearList } =
    useContext(ReadingListContext)

  const [loadingBookId, setLoadingBookId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleBorrowRequest = async (bookId) => {
    setLoadingBookId(bookId)
    setMessage('')
    setError('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        setError('Please log in before requesting to borrow a book.')
        return
      }

      await axios.post(
        `${API_URL}/borrow-requests`,
        { bookId: Number(bookId) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setMessage('Borrow request submitted successfully!')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not submit borrow request. Please try again.'
      )
    } finally {
      setLoadingBookId(null)
    }
  }

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <section className="books-section">
          <h2>My Reading List</h2>

          {message && <p className="status-message">{message}</p>}
          {error && <p className="status-message">{error}</p>}

          {readingList.length === 0 ? (
            <p className="status-message">
              Your reading list is empty. Browse the catalogue to add books.
            </p>
          ) : (
            <>
              <div className="book-grid">
                {readingList.map((book) => (
                  <article className="book-card" key={book.id}>
                    <div className="book-info">
                      <span className="book-genre">
                        {book.genre?.name || 'Uncategorised'}
                      </span>

                      <h3>{book.title}</h3>
                      <p className="book-author">By {book.author}</p>

                      <Link
                        to={`/books/${book.id}`}
                        className="details-link"
                      >
                        View Details
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleBorrowRequest(book.id)}
                        disabled={loadingBookId === book.id}
                      >
                        {loadingBookId === book.id
                          ? 'Submitting...'
                          : 'Request to Borrow'}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeBook(book.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <button type="button" onClick={clearList}>
                Clear Reading List
              </button>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default ReadingListPage
