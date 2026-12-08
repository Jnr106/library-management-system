
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import Navbar from '../components/Navbar.jsx'
import SearchBar from '../components/SearchBar.jsx'
import BookGrid from '../components/BookGrid.jsx'
import '../App.css'

const API_URL = import.meta.env.VITE_API_URL

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [recommendationsError, setRecommendationsError] = useState('')
  const [recommendationsLoading, setRecommendationsLoading] = useState(false)

  const handleSearch = useCallback((value) => {
    setSearch(value)
  }, [])

  useEffect(() => {
    async function fetchGenres() {
      try {
        const response = await axios.get(`${API_URL}/genres`)

        const genreList = Array.isArray(response.data)
          ? response.data
          : response.data.value || response.data.data || []

        setGenres(genreList)
      } catch (error) {
        console.error('Failed to load genres:', error)
      }
    }

    fetchGenres()
  }, [])

  useEffect(() => {
    async function fetchRecommendations() {
      const token = localStorage.getItem('token')

      if (!token) {
        setRecommendations([])
        return
      }

      setRecommendationsLoading(true)
      setRecommendationsError('')

      try {
        const response = await axios.get(
          `${API_URL}/books/recommendations`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )

        setRecommendations(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.error('Failed to load recommendations:', error)
        setRecommendationsError('Recommendations are currently unavailable.')
      } finally {
        setRecommendationsLoading(false)
      }
    }

    fetchRecommendations()
  }, [])

  return (
    <div className="app">
      <Navbar />

      <main className="main-content">
        <section className="welcome">
          <h2>Welcome to the Library</h2>
          <p>Discover, explore and manage your book collection.</p>
        </section>

        {localStorage.getItem('token') && (
          <section className="books-section">
            <h2>Recommended for You</h2>
            <p>Books selected based on your borrowing history.</p>

            {recommendationsLoading && <p>Loading recommendations...</p>}

            {recommendationsError && <p>{recommendationsError}</p>}

            {!recommendationsLoading &&
              !recommendationsError &&
              recommendations.length === 0 && (
                <p>
                  No recommendations available yet. Borrow books to receive
                  personalised suggestions.
                </p>
              )}

            {!recommendationsLoading && recommendations.length > 0 && (
              <BookGrid search="" genreId="" books={recommendations} />
            )}
          </section>
        )}

        <section className="books-section">
          <h2>Our Books</h2>

          <div className="catalogue-controls">
            <SearchBar onSearch={handleSearch} />

            <select
              className="genre-select"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
            >
              <option value="">All Genres</option>

              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </div>

          <BookGrid search={search} genreId={genreId} />
        </section>
      </main>
    </div>
  )
}

export default HomePage
