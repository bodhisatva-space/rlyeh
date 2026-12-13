import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { calculateCart, setQuantity, type Book } from './domain'
import { books, loadCart, saveCart } from './storage'
import { Catalog, Product } from './Catalog'
import { Empty } from './shared'

function App() {
  const [lines, setLines] = useState(loadCart)
  const cart = calculateCart(lines, books)

  function change(book: Book, count: number) {
    const next = setQuantity(lines, book, count)
    saveCart(next)
    setLines(next)
  }

  return <>
    <header>
      <Link to="/">Р’льех</Link>
      <Link to="/orders">Заказы</Link>
      <Link to="/cart">Корзина · {cart.count}</Link>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<Catalog cart={cart} change={change} />} />
        <Route path="/product/:id" element={<Product cart={cart} change={change} />} />
        <Route path="*" element={<Empty text="404 · Страница не найдена" />} />
      </Routes>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)
