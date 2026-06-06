import { Loader2, AlertCircle, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'

export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-8 h-8' }
  return <Loader2 className={`animate-spin text-blue-400 ${sizes[size]} ${className}`} />
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse bg-navy-600/60 rounded-lg ${className}`} />
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 p-4">
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton key={j} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <div className="p-4 bg-navy-700/50 rounded-2xl mb-4"><Icon className="w-8 h-8 text-slate-500" /></div>}
      <h3 className="text-sm font-semibold text-slate-300 mb-1">{title}</h3>
      {description && <p className="text-xs text-slate-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorDisplay({ message = 'Failed to load data.' }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-sm">
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      {message}
    </div>
  )
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} bg-navy-800 border border-slate-700/50 rounded-2xl shadow-2xl animate-fade-in`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/40">
          <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-navy-600 rounded-lg transition-colors">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Delete', loading }) {
  if (!isOpen) return null
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-slate-400 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button className="btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? <Spinner size="sm" /> : null}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export function Pagination({ currentPage, lastPage, onPageChange }) {
  if (lastPage <= 1) return null
  return (
    <div className="flex items-center gap-1">
      <button className="p-1.5 hover:bg-navy-600 rounded-lg transition-colors disabled:opacity-30" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        <ChevronLeft className="w-4 h-4 text-slate-400" />
      </button>
      {Array.from({ length: Math.min(lastPage, 5) }, (_, i) => {
        let page = i + 1
        return (
          <button key={page} onClick={() => onPageChange(page)} className={`w-8 h-8 text-xs font-mono rounded-lg transition-colors ${page === currentPage ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-navy-600'}`}>
            {page}
          </button>
        )
      })}
      <button className="p-1.5 hover:bg-navy-600 rounded-lg transition-colors disabled:opacity-30" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === lastPage}>
        <ChevronRight className="w-4 h-4 text-slate-400" />
      </button>
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input-field pl-9 w-64" />
      {value && <button onClick={() => onChange('')} className="absolute right-2.5 top-1/2 -translate-y-1/2"><X className="w-3.5 h-3.5 text-slate-500" /></button>}
    </div>
  )
}

export function Select({ value, onChange, options, placeholder = 'All', className = '' }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={`input-field ${className}`}>
      <option value="">{placeholder}</option>
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
  )
}

export function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
    green: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
    violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
  }
  const c = colors[color] || colors.blue
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`p-2.5 rounded-xl ${c.bg} border ${c.border}`}>
        <Icon className={`w-5 h-5 ${c.text}`} />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-semibold text-slate-100 font-mono">{value ?? '—'}</p>
      </div>
    </div>
  )
}

export function FormField({ label, error, required, children }) {
  return (
    <div>
      <label className="label">{label}{required && <span className="text-rose-400 ml-0.5">*</span>}</label>
      {children}
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}