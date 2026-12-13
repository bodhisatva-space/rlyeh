import { Link, useParams } from 'react-router-dom'
import type { Order } from './domain'
import { Empty, Heading, money } from './shared'

function date(value: string) {
  return new Date(value).toLocaleString('ru-RU')
}

export function History({ orders }: { orders: Order[] }) {
  if (!orders.length) return <Empty text="Заказов пока нет" />
  return <>
    <Heading text="Мои заказы" />
    {orders.map(order => <Link className="row" key={order.id} to={'/order/' + order.id}>
      <b>Заказ №{order.id}</b>
      <span>{date(order.date)}</span>
      <span>Позиций · {order.items.length}</span>
      <b>{money(order.total)}</b>
    </Link>)}
  </>
}

export function OrderPage({ orders }: { orders: Order[] }) {
  const { id } = useParams()
  const order = orders.find(item => item.id === id)
  if (!order) return <Empty text="Заказ не найден" orders />
  const { customer } = order
  return <>
    <Link to="/orders">← К истории заказов</Link>
    <Heading text={'Заказ №' + id} />
    <p>{date(order.date)}</p>
    {order.items.map((item, index) => <section key={index} className="row">
      <div>{item.title}<p>{item.author}</p></div>
      <span>{money(item.unitPrice)} × {item.quantity}</span>
      <b>{money(item.unitPrice * item.quantity)}</b>
    </section>)}
    <h2>Итого {money(order.total)}</h2>
    <section className="panel">
      <h3>{customer.name}</h3>
      <p>{customer.email} · {customer.phone}</p>
      <p>{customer.method === 'pickup' ? 'Самовывоз' : 'Доставка · ' + customer.city + ', ' + customer.address}</p>
      {customer.comment && <p>{customer.comment}</p>}
    </section>
  </>
}
