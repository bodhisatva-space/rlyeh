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
