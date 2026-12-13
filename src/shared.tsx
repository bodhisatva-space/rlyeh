import { Link } from 'react-router-dom'

export function money(value: number) {
  return value.toLocaleString('ru-RU') + ' ₽'
}

export function Heading({ text }: { text: string }) {
  return <>
    <title>{text + ' · Р’льех'}</title>
    <h1>{text}</h1>
  </>
}

export function Empty({ text, orders = false }: { text: string, orders?: boolean }) {
  return <>
    <Heading text={text} />
    {orders ? <Link to="/orders">К истории заказов</Link> : <Link to="/">В каталог</Link>}
  </>
}

type CounterProps = {
  value: number
  min?: number
  max: number
  change: (value: number) => void
}

export function Counter({ value, min = 1, max, change }: CounterProps) {
  return <div className="counter">
    <button aria-label="Уменьшить количество" disabled={value <= min} onClick={() => change(value - 1)}>−</button>
    <span>{value}</span>
    <button aria-label="Увеличить количество" disabled={value >= max} onClick={() => change(value + 1)}>+</button>
  </div>
}
