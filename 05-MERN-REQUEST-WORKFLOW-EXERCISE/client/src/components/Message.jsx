// type is "success" or "error"; errors is the list sent with a 400
export default function Message({ type, text, errors = [] }) {
  if (!text) return null
  return (
    <div>
      <p className={type}>{text}</p>
      {errors.map((item) => (
        <p className={type} key={item}>
          {item}
        </p>
      ))}
    </div>
  )
}
