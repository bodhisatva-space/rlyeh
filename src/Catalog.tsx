import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { discount, genre, selectBooks, type Book, type Cart } from './domain'
import { books } from './storage'
import { Counter, Empty, Heading, money } from './shared'

type ShopProps = {
  cart: Cart
  change: (book: Book, count: number) => void
}

function Cover({ book }: { book: Book }) {
  return <div className="cover" style={{ backgroundColor: book.cover }} aria-hidden="true">
    <small>{book.author}</small>
    <strong>{book.title}</strong>
    <span>{book.genres.includes('Ужасы') ? '☾' : '☀'}</span>
  </div>
}

function Price({ book }: { book: Book }) {
  return <div className="price">
    <b>{money(book.price)}</b>
    {book.oldPrice && <><del>{money(book.oldPrice)}</del><small>−{discount(book)}%</small></>}
  </div>
}

function Buy({ book, cart, change, details = false }: ShopProps & { book: Book, details?: boolean }) {
  const [amount, setAmount] = useState(1)
  if (!book.inStock) return <p className="missing">Нет в наличии</p>
  const count = cart.rows.find(row => row.book.id === book.id)?.quantity ?? 0
  if (!details && count > 0) {
    return <Counter value={count} min={0} max={10} change={n => change(book, n)} />
  }
  const remaining = 10 - count
  const value = Math.min(amount, remaining)
  return <div className="buy">
    {details && remaining > 0 && <Counter value={value} max={remaining} change={setAmount} />}
    <button disabled={!remaining} onClick={() => {
      change(book, count + value)
      setAmount(1)
    }}>{count === 0 ? 'В корзину' : remaining ? 'Добавить ещё · уже ' + count : 'В корзине 10 из 10'}</button>
  </div>
}

function useFilters() {
  const [params, setParams] = useSearchParams()
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: ['q', 'min', 'max'].includes(key) })
  }

  return { params, setParams, update }
}

function Filters() {
  const { params, setParams, update } = useFilters()
  return <aside>
    <fieldset>
      <legend>Жанры</legend>
      {genre.options.map(g => <label key={g}>
        <input type="checkbox" checked={params.getAll('genre').includes(g)} onChange={event => {
          const next = new URLSearchParams(params)
          if (event.target.checked) next.append('genre', g)
          else next.delete('genre', g)
          setParams(next)
        }} /> {g}
      </label>)}
    </fieldset>
    <fieldset>
      <legend>Цена, ₽</legend>
      <div className="range">
        <input aria-label="Цена от" type="number" min="0" placeholder="От" value={params.get('min') ?? ''}
          onChange={event => update('min', event.target.value)} />
        <input aria-label="Цена до" type="number" min="0" placeholder="До" value={params.get('max') ?? ''}
          onChange={event => update('max', event.target.value)} />
      </div>
    </fieldset>
    <label><input type="checkbox" checked={params.has('stock')}
      onChange={event => update('stock', event.target.checked ? '1' : '')} /> Только в наличии</label>
    <button className="plain" onClick={() => setParams({})}>Сбросить фильтры</button>
  </aside>
}

export function Catalog(props: ShopProps) {
  const { params, update } = useFilters()
  const results = selectBooks(books, params)
  return <>
    <section className="sea">
      <small>Книжный магазин</small>
      <title>Каталог · Р’льех</title>
      <h1>Р’льех</h1>
      <p>Книги, дарованные Древними</p>
    </section>
    <div className="toolbar">
      <h2>Каталог <small>{results.length}</small></h2>
      <input type="search" aria-label="Поиск" placeholder="Название или автор" value={params.get('q') ?? ''}
        onChange={event => update('q', event.target.value)} />
      <select aria-label="Сортировка" value={params.get('sort') ?? ''} onChange={event => update('sort', event.target.value)}>
        <option value="">По умолчанию</option>
        <option value="title">По названию</option>
        <option value="cheap">Сначала дешевле</option>
        <option value="expensive">Сначала дороже</option>
        <option value="rating">По рейтингу</option>
        <option value="year">Сначала новые</option>
      </select>
    </div>
    <div className="layout">
      <Filters />
      <div className="grid">
        {!results.length && <h2>Ничего не найдено</h2>}
        {results.map(book => <article key={book.id}>
          <Link to={'/product/' + book.id + location.search}>
            <Cover book={book} />
            <small>★ {book.rating.toFixed(1)}</small>
            <h3>{book.title}</h3>
            <p>{book.author}</p>
          </Link>
          <Price book={book} />
          <Buy book={book} {...props} />
        </article>)}
      </div>
    </div>
  </>
}

export function Product(props: ShopProps) {
  const { id } = useParams()
  const book = books.find(b => b.id === id)
  if (!book) return <Empty text="Товар не найден" />
  return <>
    <Link to={'/' + location.search}>← В каталог</Link>
    <section className="product">
      <Cover book={book} />
      <div>
        <small>★ {book.rating.toFixed(1)} · {book.genres.join(' · ')}</small>
        <Heading text={book.title} />
        <h2>{book.author}</h2>
        <p>{book.description}</p>
        <p>{book.year} г. · {book.pages} стр. · Артикул {book.id}</p>
        <Price book={book} />
        <Buy book={book} details {...props} />
      </div>
    </section>
  </>
}
