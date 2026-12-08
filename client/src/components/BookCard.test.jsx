
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BookCard from './BookCard.jsx'
import { ReadingListContext } from '../context/ReadingListContext.jsx'

const sampleBook = {
  id: 1,
  title: 'Things Fall Apart',
  author: 'Chinua Achebe',
  publishedYear: 1958,
  genre: {
    name: 'Fiction',
  },
}

function renderBookCard(book = sampleBook, readingList = []) {
  const addBook = vi.fn()
  const removeBook = vi.fn()

  render(
    <MemoryRouter>
      <ReadingListContext.Provider
        value={{ readingList, addBook, removeBook }}
      >
        <BookCard book={book} />
      </ReadingListContext.Provider>
    </MemoryRouter>
  )

  return { addBook, removeBook }
}

describe('BookCard', () => {
  it('displays the book information', () => {
    renderBookCard()

    expect(screen.getByText('Things Fall Apart')).toBeInTheDocument()
    expect(screen.getByText('By Chinua Achebe')).toBeInTheDocument()
    expect(screen.getByText('Fiction')).toBeInTheDocument()
    expect(screen.getByText('Published: 1958')).toBeInTheDocument()
  })

  it('adds a book to the reading list when clicked', () => {
    const { addBook } = renderBookCard()

    fireEvent.click(
      screen.getByRole('button', { name: 'Add to Reading List' })
    )

    expect(addBook).toHaveBeenCalledWith(sampleBook)
  })

  it('removes a book if it is already in the reading list', () => {
    const { removeBook } = renderBookCard(sampleBook, [sampleBook])

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove from Reading List' })
    )

    expect(removeBook).toHaveBeenCalledWith(sampleBook.id)
  })

  it('links to the correct book details page', () => {
    renderBookCard()

    expect(screen.getByRole('link', { name: 'View Details' }))
      .toHaveAttribute('href', '/books/1')
  })
})
