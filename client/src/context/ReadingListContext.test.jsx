
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useContext } from 'react'
import {
  ReadingListContext,
  ReadingListProvider,
} from './ReadingListContext.jsx'

const STORAGE_KEY = 'library-reading-list'

const sampleBook = {
  id: 1,
  title: 'Things Fall Apart',
  author: 'Chinua Achebe',
}

function TestComponent() {
  const { readingList, addBook, removeBook, clearList } =
    useContext(ReadingListContext)

  return (
    <div>
      <p data-testid="book-count">{readingList.length}</p>

      {readingList.map((book) => (
        <p key={book.id}>{book.title}</p>
      ))}

      <button onClick={() => addBook(sampleBook)}>Add Book</button>
      <button onClick={() => removeBook(1)}>Remove Book</button>
      <button onClick={clearList}>Clear List</button>
    </div>
  )
}

function renderProvider() {
  return render(
    <ReadingListProvider>
      <TestComponent />
    </ReadingListProvider>
  )
}

describe('ReadingListContext', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('starts with an empty reading list', () => {
    renderProvider()

    expect(screen.getByTestId('book-count')).toHaveTextContent('0')
  })

  it('adds a book to the reading list', async () => {
    renderProvider()

    fireEvent.click(screen.getByRole('button', { name: 'Add Book' }))

    expect(await screen.findByText('Things Fall Apart')).toBeInTheDocument()
    expect(screen.getByTestId('book-count')).toHaveTextContent('1')
  })

  it('prevents duplicate books from being added', async () => {
    renderProvider()

    const addButton = screen.getByRole('button', { name: 'Add Book' })

    fireEvent.click(addButton)
    fireEvent.click(addButton)

    await waitFor(() => {
      expect(screen.getByTestId('book-count')).toHaveTextContent('1')
    })
  })

  it('removes a book from the reading list', async () => {
    renderProvider()

    fireEvent.click(screen.getByRole('button', { name: 'Add Book' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove Book' }))

    await waitFor(() => {
      expect(screen.getByTestId('book-count')).toHaveTextContent('0')
    })
  })

  it('clears the entire reading list', async () => {
    renderProvider()

    fireEvent.click(screen.getByRole('button', { name: 'Add Book' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clear List' }))

    await waitFor(() => {
      expect(screen.getByTestId('book-count')).toHaveTextContent('0')
    })
  })

  it('saves reading list changes to localStorage', async () => {
    renderProvider()

    fireEvent.click(screen.getByRole('button', { name: 'Add Book' }))

    await waitFor(() => {
      const savedBooks = JSON.parse(localStorage.getItem(STORAGE_KEY))
      expect(savedBooks).toHaveLength(1)
      expect(savedBooks[0].title).toBe('Things Fall Apart')
    })
  })

  it('loads previously saved books from localStorage', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([sampleBook]))

    renderProvider()

    expect(screen.getByText('Things Fall Apart')).toBeInTheDocument()
    expect(screen.getByTestId('book-count')).toHaveTextContent('1')
  })
})
