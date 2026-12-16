export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <section
      className={`ff-card rounded-2xl ${hover ? 'ff-card-hover' : ''} ${className}`}
      {...props}
    >
      {children}
    </section>
  )
}
