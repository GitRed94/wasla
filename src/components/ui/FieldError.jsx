export function inputClass(invalid) {
  return `w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary ${invalid ? 'border-red-500' : 'border-gray-300'}`
}

export default function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={`${id}-error`} role="alert" className="text-red-600 text-xs mt-1">
      {message}
    </p>
  )
}
