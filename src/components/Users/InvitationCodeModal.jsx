import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Copy, Check, Key } from 'lucide-react'
import { useApiMutation } from '../../hooks/useApi'
import { userService } from '../../services/auth'
import { Modal, FormField, Spinner } from '../UI'
import { formatDate } from '../../utils/format'
import toast from 'react-hot-toast'

const schema = z.object({
  role_id: z.string().min(1, 'Sélectionnez un rôle'),
  count: z.coerce.number().min(1).max(50),
  expires_in_hours: z.coerce.number().min(1).max(720),
})

const roleOptions = [
  { value: '1', label: 'Admin' },
  { value: '2', label: 'Enseignant' },
  { value: '3', label: 'Parent' },
  { value: '4', label: 'Chauffeur' },
]

export default function InvitationCodeModal({ isOpen, onClose }) {
  const [generatedCodes, setGeneratedCodes] = useState([])
  const [copiedId, setCopiedId] = useState(null)

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role_id: '', count: 1, expires_in_hours: 72 },
  })

  const mutation = useApiMutation(
    (data) => userService.generateCodes(data),
    {
      successMessage: 'Codes générés !',
      onSuccess: (data) => {
        const codes = Array.isArray(data.data) ? data.data : [data.data]
        setGeneratedCodes(codes)
        reset()
      },
    }
  )

  const handleCopy = (code, id) => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    toast.success('Code copié')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleCopyAll = () => {
    const text = generatedCodes.map(c => c.code).join('\n')
    navigator.clipboard.writeText(text)
    toast.success(`${generatedCodes.length} codes copiés`)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Codes d'invitation" size="lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Générateur */}
        <div>
          <p className="text-xs text-slate-400 mb-4 font-medium uppercase tracking-wider">Générer des codes</p>
          <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
            <FormField label="Rôle" error={errors.role_id?.message} required>
              <select {...register('role_id')} className="input-field">
                <option value="">Sélectionner</option>
                {roleOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>

            <FormField label="Nombre de codes" error={errors.count?.message} required>
              <input type="number" min={1} max={50} {...register('count')} className="input-field" />
            </FormField>

            <FormField label="Expiration (heures)" error={errors.expires_in_hours?.message} required>
              <input type="number" min={1} max={720} {...register('expires_in_hours')} className="input-field" />
              <p className="text-[10px] text-slate-500 mt-1">Max 720 heures (30 jours)</p>
            </FormField>

            <button type="submit" className="btn-primary w-full" disabled={mutation.isPending}>
              {mutation.isPending ? <Spinner size="sm" /> : <Key className="w-3.5 h-3.5" />}
              Générer
            </button>
          </form>
        </div>

        {/* Codes générés */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Codes générés</p>
            {generatedCodes.length > 1 && (
              <button className="btn-secondary text-[10px] py-1 px-2" onClick={handleCopyAll}>Tout copier</button>
            )}
          </div>

          {generatedCodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 bg-navy-700/30 rounded-xl border border-dashed border-slate-700/50">
              <Key className="w-6 h-6 text-slate-600 mb-2" />
              <p className="text-xs text-slate-500">Les codes apparaîtront ici</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {generatedCodes.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-navy-700/40 rounded-lg border border-slate-700/30 group">
                  <div>
                    <p className="font-mono text-sm text-blue-300 tracking-widest">{c.code}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Expire: {formatDate(c.expires_at)}</p>
                  </div>
                  <button onClick={() => handleCopy(c.code, c.id)} className="p-1.5 hover:bg-blue-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                    {copiedId === c.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}