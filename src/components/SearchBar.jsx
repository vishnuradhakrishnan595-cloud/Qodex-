import { useState } from 'react'
import { Search, X } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search snippets, notes, bookmarks...' }) {
  const [internal, setInternal] = useState('')
  const isControlled = value !== undefined
  const current = isControlled ? value : internal

  const handleChange = (e) => {
    const v = e.target.value
    if (isControlled) onChange?.(v)
    else setInternal(v)
  }

  const handleClear = () => {
    if (isControlled) onChange?.('')
    else setInternal('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onSubmit?.(current)
  }

  return (
    <div className="relative">
      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
      <input
        type="text"
        value={current}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="input-field pl-10 pr-9 py-2"
      />
      {current && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}
