import './style.css'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom'
import { calculateCart, makeOrder, setQuantity, type Book, type Customer } from './domain'
import { books, loadCart, loadOrders, saveCart, saveOrders } from './storage'
import { Catalog, Product } from './Catalog'
import { Empty } from './shared'
import { CartPage } from './CartPage'
import { Checkout } from './Checkout'
import { History, OrderPage } from './Orders'

function App() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState(loadOrders)
  const [lines, setLines] = useState(loadCart)
  const cart = calculateCart(lines, books)

  function change(book: Book, count: number) {
    const next = setQuantity(lines, book, count)
    saveCart(next)
    setLines(next)
  }

  function submit(customer: Customer) {
    const id = String(orders.length + 1)
    const order = makeOrder(cart, customer, id, new Date().toISOString())
    const next = [order, ...orders]
    saveOrders(next)
    setOrders(next)
    saveCart([])
    setLines([])
    navigate('/order/' + id, { replace: true })
  }

  return <>
    <header>
      <Link to="/">Р’льех</Link>
      <Link to="/">Каталог</Link>
      <Link to="/orders">Заказы</Link>
      <Link to="/cart">Корзина · {cart.count}</Link>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<Catalog cart={cart} change={change} />} />
        <Route path="/product/:id" element={<Product cart={cart} change={change} />} />
        <Route path="/cart" element={<CartPage cart={cart} change={change} />} />
        <Route path="/checkout" element={<Checkout cart={cart} submit={submit} />} />
        <Route path="/orders" element={<History orders={orders} />} />
        <Route path="/order/:id" element={<OrderPage orders={orders} />} />
        <Route path="*" element={<Empty text="404 · Страница не найдена" />} />
      </Routes>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<BrowserRouter useTransitions={false}><App /></BrowserRouter>)
