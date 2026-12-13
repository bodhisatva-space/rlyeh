import { Link } from 'react-router-dom'
import type { Book, Cart } from './domain'
import { Counter, Empty, Heading, money } from './shared'

type Props = { cart: Cart, change: (book: Book, count: number) => void }

export function CartPage({ cart, change }: Props) {
  if (!cart.count) return <Empty text="Корзина пуста" />
  return <>
    <Heading text="Корзина" />
    {cart.rows.map(({ book, quantity, sum }) => <section key={book.id} className="row">
      <div>
        <Link to={'/product/' + book.id}>{book.title}</Link>
        <p>{book.author} · {money(book.price)} за шт.</p>
        {!book.inStock && <p className="missing">Нет в наличии. Удалите книгу для оформления.</p>}
      </div>
      <Counter value={quantity} max={book.inStock ? 10 : quantity} change={n => change(book, n)} />
      <b>{money(sum)}</b>
      <button className="plain" onClick={() => change(book, 0)}>Удалить</button>
    </section>)}
    <section className="panel">
      <p>Количество · {cart.count} шт.</p>
      <p>Без скидки · {money(cart.subtotal)}</p>
      <p>Скидка · {money(cart.savings)}</p>
      <h2>К оплате {money(cart.total)}</h2>
      {cart.available && <Link className="button" to="/checkout">Оформить заказ</Link>}
    </section>
  </>
}
