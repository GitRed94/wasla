import { Link } from 'react-router-dom'

const actionClass =
  'inline-flex items-center justify-center min-h-11 px-6 rounded-full bg-primary text-white font-medium hover:bg-primary-dark transition-colors'

export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center text-center px-6 py-12">
      {Icon && (
        <div className="flex items-center justify-center size-24 rounded-full bg-header mb-5">
          <Icon className="size-14 text-primary" aria-hidden="true" strokeWidth={1.5} />
        </div>
      )}
      <h2 className="font-display text-xl text-text">{title}</h2>
      {text && <p className="mt-2 text-muted max-w-sm">{text}</p>}
      {action && action.to && (
        <Link to={action.to} className={`${actionClass} mt-6`}>
          {action.label}
        </Link>
      )}
      {action && !action.to && (
        <button type="button" onClick={action.onClick} className={`${actionClass} mt-6`}>
          {action.label}
        </button>
      )}
    </div>
  )
}
