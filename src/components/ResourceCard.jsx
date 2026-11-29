import { Star, Copy, ExternalLink, Pencil, Trash2, Globe, Lock, Check } from 'lucide-react'
import { useState } from 'react'
import { timeAgo } from '../utils/formatDate'

/**
 * Generic card for a snippet, bookmark or note.
 * type: 'snippet' | 'bookmark' | 'note'
 */
export default function ResourceCard({ type, resource, onEdit, onDelete, onToggleFavorite, onToggleVisibility, readOnly = false }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const text = type === 'snippet' ? resource.code : (type === 'bookmark' ? resource.url : resource.content)
    try {
      await navigator.clipboard.writeText(text || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard may be unavailable; fail silently
    }
  }

  const category = resource.categories

  return (
    <div className="card p-4 flex flex-col gap-3 hover:border-accent-primary/40 transition-colors duration-150">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-text-primary truncate">{resource.title}</h3>
          {resource.description && (
            <p className="text-sm text-text-secondary line-clamp-2 mt-0.5">{resource.description}</p>
          )}
        </div>
        {onToggleFavorite && (
          <button onClick={() => onToggleFavorite?.(resource)} className="shrink-0">
            <Star
              size={18}
              className={resource.is_favorite ? 'fill-status-warning text-status-warning' : 'text-text-secondary'}
            />
          </button>
        )}
      </div>

      {type === 'snippet' && (
        <pre className="bg-bg-primary border border-border rounded-xl p-3 text-xs text-text-secondary overflow-x-auto max-h-28">
          <code>{resource.code?.slice(0, 300)}</code>
        </pre>
      )}

      {type === 'bookmark' && (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm text-accent-primary hover:underline truncate"
        >
          <ExternalLink size={14} className="shrink-0" />
          <span className="truncate">{resource.url}</span>
        </a>
      )}

      {type === 'note' && (
        <p className="text-sm text-text-secondary whitespace-pre-wrap line-clamp-3">{resource.content}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {type === 'snippet' && resource.language && (
          <span className="badge bg-accent-primary/10 border-accent-primary/30 text-accent-primary">
            {resource.language}
          </span>
        )}
        {category && (
          <span
            className="badge"
            style={{ backgroundColor: `${category.color}1A`, borderColor: `${category.color}4D`, color: category.color }}
          >
            {category.name}
          </span>
        )}
        {(resource.tags || []).slice(0, 3).map((tag) => (
          <span key={tag} className="badge bg-bg-secondary border-border text-text-secondary">#{tag}</span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <span>{timeAgo(resource.updated_at || resource.created_at)}</span>
          {resource.visibility && (
            <span className="flex items-center gap-1">
              {resource.visibility === 'public' ? <Globe size={12} /> : <Lock size={12} />}
              {resource.visibility}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={handleCopy} title="Copy" className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-text-primary">
            {copied ? <Check size={15} className="text-status-success" /> : <Copy size={15} />}
          </button>
          {!readOnly && onEdit && (
            <>
              <button
                onClick={() => onToggleVisibility?.(resource)}
                title="Toggle visibility"
                className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-text-primary"
              >
                {resource.visibility === 'public' ? <Globe size={15} /> : <Lock size={15} />}
              </button>
              <button onClick={() => onEdit?.(resource)} title="Edit" className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-text-primary">
                <Pencil size={15} />
              </button>
              <button onClick={() => onDelete?.(resource)} title="Delete" className="p-1.5 rounded-lg hover:bg-status-danger/10 text-text-secondary hover:text-status-danger">
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
