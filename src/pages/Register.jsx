import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  BookOpen, Eye, EyeOff, Mail, Lock, User, Phone, Key, AlertCircle, 
  Sparkles, GraduationCap, Shield, CheckCircle 
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'

const registerSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  password_confirmation: z.string(),
  invitation_code: z.string().min(1, 'Le code d\'invitation est requis'),
}).refine((data) => data.password === data.password_confirmation, {
  message: "Les mots de passe ne correspondent pas",
  path: ["password_confirmation"],
})

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [apiError, setApiError] = useState('')
  const [validatingCode, setValidatingCode] = useState(false)
  const [codeValid, setCodeValid] = useState(false)
  const [codeRole, setCodeRole] = useState(null)

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { invitation_code: '' },
  })

  const invitationCode = watch('invitation_code')

  const validateCode = async () => {
    if (!invitationCode || invitationCode.length < 6) return
    setValidatingCode(true)
    try {
      const response = await api.get(`/auth/invitation-codes/validate/${invitationCode}`)
      if (response.data.valid) {
        setCodeValid(true)
        setCodeRole(response.data.role)
        toast.success(`Code valide pour le rôle : ${response.data.role}`)
      } else {
        setCodeValid(false)
        toast.error('Code d\'invitation invalide ou expiré')
      }
    } catch (error) {
      console.error('Erreur validation:', error)
      setCodeValid(false)
      toast.error('Code d\'invitation invalide')
    } finally {
      setValidatingCode(false)
    }
  }

  const onSubmit = async (data) => {
    setApiError('')
    try {
      const user = await registerUser(data)
      toast.success('Inscription réussie ! Bienvenue !')
      if (user?.role?.name === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/login', { replace: true })
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Erreur lors de l\'inscription'
      setApiError(message)
      toast.error(message)
    }
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background gradient rose/mauve */}
      <div className="absolute inset-0 bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50" />
      
      {/* Decorative circles */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

      {/* Floating elements */}
      <div className="absolute top-20 right-20 animate-float">
        <GraduationCap className="w-8 h-8 text-rose-300/50" />
      </div>
      <div className="absolute bottom-20 left-20 animate-float-delayed">
        <Shield className="w-8 h-8 text-purple-300/50" />
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl mb-3">
            <BookOpen className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-rose-600 to-purple-600 bg-clip-text text-transparent">
            MySchool Connect
          </h1>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-rose-400" />
            Créez votre compte
            <Sparkles className="w-3 h-3 text-purple-400" />
          </p>
        </div>

        {/* Features badges */}
        <div className="flex flex-wrap justify-center gap-2 mb-5">
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-rose-50 text-rose-600 rounded-full text-xs">
            <CheckCircle className="w-3 h-3" />
            Sécurisé
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-600 rounded-full text-xs">
            <Key className="w-3 h-3" />
            Code d'invitation
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-pink-50 text-pink-600 rounded-full text-xs">
            <User className="w-3 h-3" />
            Rôles dédiés
          </span>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-gradient-to-b from-rose-500 to-purple-600 rounded-full" />
            <h2 className="text-base font-semibold text-gray-800">Inscription</h2>
          </div>

          {apiError && (
            <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-600 text-xs mb-4">
              <AlertCircle className="w-3.5 h-3.5" />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code d'invitation</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    {...register('invitation_code')}
                    type="text"
                    placeholder="XXXX-XXXX-XXXX"
                    className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white text-gray-800 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={validateCode}
                  disabled={validatingCode || !invitationCode}
                  className="px-3 py-2 bg-gradient-to-r from-rose-500 to-purple-600 hover:scale-105 text-white text-xs font-medium rounded-xl transition-all disabled:opacity-50"
                >
                  {validatingCode ? '...' : 'Vérifier'}
                </button>
              </div>
              {errors.invitation_code && <p className="text-xs text-rose-500 mt-1">{errors.invitation_code.message}</p>}
              {codeValid && (
                <p className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  ✓ Code valide pour : {codeRole}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  {...register('name')} 
                  type="text" 
                  placeholder="Jean Dupont" 
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white text-gray-800 text-sm" 
                />
              </div>
              {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  {...register('email')} 
                  type="email" 
                  placeholder="jean@example.com" 
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white text-gray-800 text-sm" 
                />
              </div>
              {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (optionnel)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  {...register('phone')} 
                  type="tel" 
                  placeholder="+212 6XX XXX XXX" 
                  className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white text-gray-800 text-sm" 
                />
              </div>
              {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white text-gray-800 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-rose-500 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('password_confirmation')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition bg-white text-gray-800 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-rose-500 transition"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password_confirmation && <p className="text-xs text-rose-500 mt-1">{errors.password_confirmation.message}</p>}
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || !codeValid} 
              className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-purple-600 text-white rounded-xl font-medium hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 mt-2"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Inscription...
                </div>
              ) : (
                "S'inscrire"
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-xs text-gray-500">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-rose-500 hover:text-rose-600 font-medium transition-colors">
                Se connecter
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-5">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} MySchool Connect - Application de suivi scolaire
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}