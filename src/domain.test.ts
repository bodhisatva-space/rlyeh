import test from 'node:test'
import assert from 'node:assert/strict'
import data from './books.json' with { type: 'json' }
import { bookSchema, calculateCart, customerSchema, discount, makeOrder, selectBooks, setQuantity } from './domain.ts'

const books = bookSchema.array().parse(data)
const book = { ...books[0], price: 600, oldPrice: 800, inStock: true }
const buyer = { name: 'Ира', email: 'i@example.org', phone: '8 (999) 111-22-33', method: 'pickup', comment: '' }

test('Фильтры и сортировка применяются вместе', () => {
  const params = new URLSearchParams('genre=Готика&genre=Мистика&stock=1&min=300&max=900&sort=cheap&q=ЛАВКРАФТ')
  assert.deepEqual(selectBooks(books, params).map(b => b.id), ['cthulhu', 'innsmouth'])
})

test('Ограничения количества и пересчёт скидки', () => {
  const lines = setQuantity([], book, 2)
  assert.deepEqual(setQuantity(lines, book, 11), lines)
  assert.deepEqual(setQuantity(lines, book, 0), [])
  assert.equal(discount(book), 25)
  const cart = calculateCart(lines, [book])
  assert.deepEqual([cart.count, cart.subtotal, cart.savings, cart.total], [2, 1600, 400, 1200])
  const missing = { ...book, inStock: false }
  assert.deepEqual(setQuantity(lines, missing, 3), lines)
  assert.equal(calculateCart(lines, [missing]).available, false)
  assert.equal(calculateCart([], books).available, false)
})

test('Адрес обязателен только для доставки', () => {
  assert.equal(customerSchema.safeParse({ ...buyer, method: 'delivery' }).success, false)
  const customer = customerSchema.parse({ ...buyer, city: 'Москва' })
  assert.equal('city' in customer, false)
  assert.equal(customer.phone, '+79991112233')
})

test('Цена в заказе не зависит от дальнейших изменений книги', () => {
  const copy = { ...book }
  const cart = calculateCart(setQuantity([], copy, 2), [copy])
  const order = makeOrder(cart, customerSchema.parse(buyer), '1', new Date().toISOString())
  copy.price = 1
  assert.equal(order.items[0].unitPrice, 600)
  assert.equal(order.total, 1200)
})
