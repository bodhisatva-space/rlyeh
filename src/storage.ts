import type { ZodType } from 'zod'
import data from './books.json'
import { bookSchema, cartSchema, ordersSchema, type CartLine, type Order } from './domain'

export const books = bookSchema.array().parse(data)
const cartKey = 'rlyeh.cart'
const ordersKey = 'rlyeh.orders'

function read<T>(key: string, schema: ZodType<T[]>): T[] {
  try {
    return schema.parse(JSON.parse(localStorage.getItem(key) ?? '[]'))
  } catch {
    return []
  }
}

export function loadCart() {
  return read(cartKey, cartSchema).filter(line => books.some(book => book.id === line.productId))
}

export function loadOrders() {
  return read(ordersKey, ordersSchema)
}

export function saveCart(cart: CartLine[]) {
  localStorage.setItem(cartKey, JSON.stringify(cart))
}

export function saveOrders(orders: Order[]) {
  localStorage.setItem(ordersKey, JSON.stringify(orders))
}
