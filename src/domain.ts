import { z } from 'zod'

export const genre = z.enum(['Ужасы', 'Готика', 'Мистика', 'Фантастика', 'Психология', 'Коучинг', 'Детские'])
const price = z.int().positive()
const quantity = z.int().min(1).max(10)

export const bookSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  author: z.string(),
  description: z.string(),
  price,
  oldPrice: price.nullable(),
  genres: genre.array().min(1),
  rating: z.number().min(0).max(5).multipleOf(0.1),
  inStock: z.boolean(),
  pages: z.int().positive(),
  year: z.int(),
  cover: z.string()
})

export type Book = z.infer<typeof bookSchema>

export function discount(book: Book) {
  return book.oldPrice ? Math.round(100 * (1 - book.price / book.oldPrice)) : 0
}

export function selectBooks(books: Book[], params: URLSearchParams) {
  const query = (params.get('q') ?? '').trim().toLowerCase()
  const genres = params.getAll('genre')
  const result = books.filter(book =>
    (book.title + ' ' + book.author).toLowerCase().includes(query)
    && (!genres.length || book.genres.some(g => genres.includes(g)))
    && book.price >= Number(params.get('min'))
    && book.price <= Number(params.get('max') || Infinity)
    && (!params.has('stock') || book.inStock)
  )
  switch (params.get('sort')) {
    case 'title': return result.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
    case 'cheap': return result.sort((a, b) => a.price - b.price)
    case 'expensive': return result.sort((a, b) => b.price - a.price)
    case 'rating': return result.sort((a, b) => b.rating - a.rating)
    case 'year': return result.sort((a, b) => b.year - a.year)
    default: return result
  }
}

export const cartSchema = z.array(z.object({ productId: z.string(), quantity }))
export type CartLine = z.infer<typeof cartSchema>[number]

export function setQuantity(cart: CartLine[], book: Book, count: number) {
  const line = cart.find(item => item.productId === book.id)
  if (count === 0) return cart.filter(item => item !== line)
  if (!quantity.safeParse(count).success || (!book.inStock && count > (line?.quantity ?? 0))) return cart
  if (!line) return [...cart, { productId: book.id, quantity: count }]
  return cart.map(item => item === line ? { ...item, quantity: count } : item)
}

export function calculateCart(cart: CartLine[], books: Book[]) {
  const rows = cart.flatMap(line => {
    const book = books.find(b => b.id === line.productId)
    return book ? [{ book, quantity: line.quantity, sum: book.price * line.quantity }] : []
  })
  const count = rows.reduce((n, row) => n + row.quantity, 0)
  const subtotal = rows.reduce((n, { book, quantity }) => n + (book.oldPrice ?? book.price) * quantity, 0)
  const total = rows.reduce((n, row) => n + row.sum, 0)
  const available = rows.length > 0 && rows.every(row => row.book.inStock)
  return { rows, count, subtotal, savings: subtotal - total, total, available }
}

export type Cart = ReturnType<typeof calculateCart>

const contacts = z.object({
  name: z.string().trim().min(2, 'Минимум 2 символа').max(60, 'Максимум 60 символов'),
  email: z.string().trim().email('Проверьте адрес почты'),
  phone: z.string().transform(value => value.replace(/[\s()-]/g, '')).pipe(z.string()
    .regex(/^(\+7|8)\d{10}$/, 'Введите номер в формате +7 (999) 123-45-67'))
    .transform(value => '+7' + value.slice(-10)),
  comment: z.string().max(300, 'Максимум 300 символов')
})

export const customerSchema = z.discriminatedUnion('method', [
  contacts.extend({ method: z.literal('pickup') }),
  contacts.extend({
    method: z.literal('delivery'),
    city: z.string().trim().min(1, 'Укажите город'),
    address: z.string().trim().min(1, 'Укажите адрес')
  })
])
export type Customer = z.infer<typeof customerSchema>

export const ordersSchema = z.array(z.object({
  id: z.string().min(1),
  date: z.iso.datetime(),
  customer: customerSchema,
  items: z.array(z.object({ title: z.string(), author: z.string(), unitPrice: price, quantity })).min(1),
  total: price
}))
export type Order = z.infer<typeof ordersSchema>[number]

export function makeOrder(cart: Cart, customer: Customer, id: string, date: string): Order {
  if (!cart.available) throw new Error('Проверьте корзину')
  const items = cart.rows.map(({ book, quantity }) => ({
    title: book.title, author: book.author, unitPrice: book.price, quantity
  }))
  return { id, date, items, customer: { ...customer }, total: cart.total }
}
