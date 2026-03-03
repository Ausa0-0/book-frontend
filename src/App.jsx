import './App.css'
import { useState, useEffect } from 'react'
 
function App() {
 
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [cartItems, setCartItems] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState(null)
 
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("https://psychic-disco-wrgw5v6g55v92g764-5000.app.github.dev/books")
        const result = await response.json()
        setBooks(result.books)
      } catch (err) {
        console.log(err.message)
      } finally {
        setLoading(false)
      }
    }
 
    fetchData()
  }, [])
 
  // Filter Search
  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(search.toLowerCase())
  )
 
  // Add to cart (store items with qty)
  const handleAddToCart = (book) => {
    setCartItems(prev => {
      const found = prev.find(i => i.id === book.id)
      if (found) return prev.map(i => i.id === book.id ? {...i, qty: i.qty + 1} : i)
      return [{ id: book.id, title: book.title, price: book.price, qty: 1 }, ...prev]
    })
    alert(`${book.title} added to cart!`)
  }

  // Remove one quantity from cart (or remove item if qty becomes 0)
  const handleRemoveFromCart = (id) => {
    setCartItems(prev => {
      const found = prev.find(i => i.id === id)
      if (!found) return prev
      if (found.qty > 1) return prev.map(i => i.id === id ? { ...i, qty: i.qty - 1 } : i)
      return prev.filter(i => i.id !== id)
    })
  }

  // Remove item entirely from cart
  const handleRemoveItemCompletely = (id) => {
    setCartItems(prev => prev.filter(i => i.id !== id))
  }

  // derived cart count
  const derivedCartCount = cartItems.reduce((s, it) => s + it.qty, 0)

  // View detail in modal
  const handleViewDetail = (book) => {
    setSelectedBook(book)
  }

  const handleCloseDetail = () => setSelectedBook(null)

  
 
  return (
    <div>
 
      {/* Navbar */}
      <header className="navbar">
        <h1>Anime Ebook</h1>
 
        <div className="nav-right">
          <div className="cart" onClick={() => setIsCartOpen(true)} style={{cursor:'pointer'}}>
            🛒 Cart: {derivedCartCount}
          </div>
        </div>
      </header>
 
      {/* Content */}
      {/* Search Section (visible) */}
      <section className="search-section">
        <input
          className="search-input"
          type="text"
          placeholder="Search books by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')}>Clear</button>
        )}
      </section>
      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <div className="book-container">
          {filteredBooks.map(b => (
            <div className="book-card" key={b.id}>
              <img src={b.image_url} alt={b.title} />
              <h3>{b.title}</h3>
              <p>{b.author}</p>
              <p className="price">${b.price}</p>
 
              <div className="button-group">
                <button
                  className="detail-btn"
                  onClick={() => handleViewDetail(b)}
                >
                  View Detail
                </button>
 
                <button
                  className="cart-btn"
                  onClick={() => handleAddToCart(b)}
                >
                  Add to Cart
                </button>
                {cartItems.some(i => i.id === b.id) && (
                  <button
                    className="delete-btn"
                    onClick={() => handleRemoveFromCart(b.id)}
                  >
                    Remove from Cart
                  </button>
                )}
              </div>
 
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedBook && (
        <div className="modal-overlay" onClick={handleCloseDetail}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseDetail}>×</button>
            <img src={selectedBook.image_url} alt={selectedBook.title} style={{width:200, height:250, objectFit:'cover', borderRadius:8}} />
            <h2>{selectedBook.title}</h2>
            <p><strong>Author:</strong> {selectedBook.author}</p>
            <p><strong>Price:</strong> ${selectedBook.price}</p>
            <p style={{marginTop:10}}>{selectedBook.description}</p>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsCartOpen(false)}>×</button>
            <h2>Your Cart</h2>
            {cartItems.length === 0 ? (
              <p className="cart-empty">Your cart is empty.</p>
            ) : (
              <div className="cart-list">
                {cartItems.map(item => (
                  <div className="cart-item" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <div>Qty: {item.qty}</div>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div>${item.price}</div>
                      <div className="cart-actions">
                        <button className="detail-btn" onClick={() => handleAddToCart({id: item.id, title: item.title, price: item.price})}>+</button>
                        <button className="delete-btn" onClick={() => handleRemoveFromCart(item.id)}>-</button>
                        <button className="delete-btn" onClick={() => handleRemoveItemCompletely(item.id)}>Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
                <div style={{marginTop:12, textAlign:'right'}}>
                  <strong className="cart-total">
                    Total: ${cartItems.reduce((s,i) => s + (parseFloat(i.price)||0) * i.qty, 0).toFixed(2)}
                  </strong>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
 
    </div>
  )
}
 
export default App