import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { customerSchema, type Cart, type Customer } from './domain'
import { Heading, money } from './shared'

type Props = { cart: Cart, submit: (customer: Customer) => void }

export function Checkout({ cart, submit }: Props) {
  const [delivery, setDelivery] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const result = customerSchema.safeParse(fields)
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map(issue => [issue.path[0], issue.message])))
      return
    }
    if (cart.available) submit(result.data)
  }

  function field(name: string, label: string, type = 'text') {
    const attributes = {
      name, id: name,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? name + '-error' : undefined
    }
    return <div>
      <label htmlFor={name}>{label}</label>
      {type === 'textarea' ? <textarea {...attributes} /> : <input {...attributes} type={type} />}
      {errors[name] && <span className="missing" role="alert" id={name + '-error'}>{errors[name]}</span>}
    </div>
  }

  return <>
    <Heading text="Оформление заказа" />
    <form className="panel" noValidate onSubmit={validate}>
      {field('name', 'Имя')}
      {field('email', 'Электронная почта', 'email')}
      {field('phone', 'Телефон', 'tel')}
      <fieldset>
        <legend>Способ получения</legend>
        <label><input type="radio" name="method" value="pickup" checked={!delivery}
          onChange={() => setDelivery(false)} /> Самовывоз</label>
        <label><input type="radio" name="method" value="delivery" checked={delivery}
          onChange={() => setDelivery(true)} /> Доставка</label>
      </fieldset>
      {delivery && <>{field('city', 'Город')}{field('address', 'Адрес')}</>}
      {field('comment', 'Комментарий (необязательно, до 300 символов)', 'textarea')}
      {!cart.available && <Link to="/cart">{cart.count ? 'Удалите недоступные книги' : 'Корзина пуста'}</Link>}
      <button disabled={!cart.available}>Подтвердить заказ · {money(cart.total)}</button>
    </form>
  </>
}
