import { useState, useCallback } from 'react'

export default function useFieldErrors() {
  const [errors, setErrors] = useState({})

  const validate = useCallback((entries) => {
    const next = {}
    let firstInvalid = null
    for (const [field, message] of entries) {
      if (message) {
        next[field] = message
        if (firstInvalid === null) firstInvalid = field
      }
    }
    setErrors(next)
    if (firstInvalid !== null) document.getElementById(firstInvalid)?.focus()
    return firstInvalid === null
  }, [])

  const clearError = useCallback((field) => {
    setErrors(prev => {
      if (!(field in prev)) return prev
      const { [field]: _removed, ...rest } = prev
      return rest
    })
  }, [])

  const resetErrors = useCallback(() => setErrors({}), [])

  return { errors, validate, clearError, resetErrors }
}
