import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { transportService } from '../../services/auth';
import { 
  Bus, Users, Play, CheckCircle, Clock, RefreshCw, 
  User, AlertCircle, Calendar, Sun, Moon 
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DriverDashboard() {
  const { user, token } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tripType, setTripType] = useState('morning');
  const [showTripForm, setShowTripForm] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [students, setStudents] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Charger les étudiants assignés
  const fetchStudents = async () => {
    try {
      const response = await transportService.getAssignedStudentsByClass();
      // ✅ CORRECTION : les étudiants sont dans response.data
      const studentsData = response?.data || [];
      setStudents(studentsData);
    } catch (error) {
      console.error('Erreur chargement étudiants:', error);
      toast.error('Erreur de chargement des étudiants');
    }
  };

  // Charger les trajets
  const fetchTrips = async () => {
    try {
      const response = await transportService.getDriverTrips({ date: selectedDate, per_page: 100 });
      const tripsData = response?.data?.data || response?.data || [];
      setTrips(tripsData);
    } catch (error) {
      console.error('Erreur chargement trajets:', error);
    }
  };

  useEffect(() => {
    if (token) {
      const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchStudents(), fetchTrips()]);
        setLoading(false);
      };
      loadData();
    }
  }, [token, selectedDate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchStudents(), fetchTrips()]);
    setRefreshing(false);
    toast.success('Données rafraîchies');
  };

  const handleStartTrip = async (studentId) => {
    setSelectedStudentId(studentId);
    setShowTripForm(true);
  };

  const confirmStartTrip = async () => {
    if (!selectedStudentId) return;
    
    setSubmitting(true);
    try {
      const response = await transportService.startStudentTripWithDetails(selectedStudentId, { 
        date: selectedDate, 
        type: tripType 
      });
      
      if (response?.success) {
        toast.success('Trajet commencé ! Parents notifiés.');
        await Promise.all([fetchStudents(), fetchTrips()]);
        setShowTripForm(false);
        setSelectedStudentId(null);
      } else {
        toast.error(response?.message || 'Erreur');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du démarrage du trajet');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndTrip = async (studentId) => {
    if (window.confirm('Terminer le trajet pour cet étudiant ? Les parents seront notifiés.')) {
      try {
        const response = await transportService.endStudentTrip(studentId);
        if (response?.success) {
          toast.success('Trajet terminé ! Parents notifiés.');
          await Promise.all([fetchStudents(), fetchTrips()]);
        } else {
          toast.error(response?.message || 'Erreur');
        }
      } catch (error) {
        console.error('Erreur:', error);
        toast.error('Erreur lors de la fin du trajet');
      }
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'in_progress':
        return { color: 'bg-green-100 text-green-700', text: 'En route', icon: Play };
      case 'completed':
        return { color: 'bg-blue-100 text-blue-700', text: 'Arrivé', icon: CheckCircle };
      default:
        return { color: 'bg-gray-100 text-gray-600', text: 'En attente', icon: Clock };
    }
  };

  const getTripStatusForStudent = (studentId) => {
    const trip = trips.find(t => t.student_id === studentId);
    return trip?.status || 'not_started';
  };

  const totalStudents = students.length;
  const inProgressCount = students.filter(s => getTripStatusForStudent(s.id) === 'in_progress').length;
  const completedCount = students.filter(s => getTripStatusForStudent(s.id) === 'completed').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des étudiants...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 pb-20">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-pink-100 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                <Bus className="w-7 h-7 text-pink-500" />
                Gestion des Trajets
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Bienvenue, {user?.name} • {totalStudents} étudiant(s) assigné(s)
              </p>
            </div>
            <button 
              onClick={handleRefresh} 
              disabled={refreshing}
              className="p-2 bg-pink-100 rounded-full hover:bg-pink-200 transition"
            >
              <RefreshCw className={`w-5 h-5 text-pink-600 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Date and Trip Type Selector */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-pink-100 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-pink-500" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTripType('morning')}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                  tripType === 'morning' 
                    ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Sun className="w-4 h-4" />
                Matin
              </button>
              <button
                onClick={() => setTripType('afternoon')}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                  tripType === 'afternoon' 
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Moon className="w-4 h-4" />
                Après-midi
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-pink-100 text-center">
            <Users className="w-6 h-6 text-pink-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-800">{totalStudents}</p>
            <p className="text-xs text-gray-500">Total étudiants</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-pink-100 text-center">
            <Play className="w-6 h-6 text-green-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-600">{inProgressCount}</p>
            <p className="text-xs text-gray-500">En route</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-pink-100 text-center">
            <CheckCircle className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-600">{completedCount}</p>
            <p className="text-xs text-gray-500">Arrivés</p>
          </div>
        </div>

        {/* Students List */}
        {students.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm border border-pink-100">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Aucun étudiant assigné</h3>
            <p className="text-gray-500 text-sm">Aucune classe n'est assignée à votre compte chauffeur.</p>
            <p className="text-xs text-gray-400 mt-2">Contactez l'administration pour assigner une classe.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {students.map((student) => {
              const tripStatus = getTripStatusForStudent(student.id);
              const statusBadge = getStatusBadge(tripStatus);
              const StatusIcon = statusBadge.icon;
              const isInProgress = tripStatus === 'in_progress';
              const isCompleted = tripStatus === 'completed';
              
              return (
                <div key={student.id} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-pink-100 overflow-hidden hover:shadow-md transition-all">
                  <div className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-xl font-bold shadow-md">
                        {student.first_name?.[0]?.toUpperCase()}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-bold text-gray-800">
                            {student.first_name} {student.last_name}
                          </h3>
                          <span className="text-xs px-2 py-1 bg-pink-50 text-pink-600 rounded-full">
                            {student.class?.name || 'Classe'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            Code: {student.student_code}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusBadge.color} mb-2`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusBadge.text}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-3 mt-4 pt-3 border-t border-pink-100">
                      {!isCompleted && (
                        <>
                          {!isInProgress ? (
                            <button
                              onClick={() => handleStartTrip(student.id)}
                              disabled={submitting}
                              className="flex-1 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium hover:scale-105 transition flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              <Play className="w-4 h-4" />
                              Démarrer le trajet
                            </button>
                          ) : (
                            <button
                              onClick={() => handleEndTrip(student.id)}
                              className="flex-1 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:scale-105 transition flex items-center justify-center gap-2"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Terminer le trajet
                            </button>
                          )}
                        </>
                      )}
                      {isCompleted && (
                        <div className="flex-1 py-2.5 bg-gray-100 text-gray-500 rounded-xl font-medium flex items-center justify-center gap-2">
                          <CheckCircle className="w-4 h-4" />
                          Trajet terminé
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal for Trip Details */}
        {showTripForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <div className="text-center mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <Bus className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Démarrer le trajet</h3>
                <p className="text-gray-500 text-sm mt-1">
                  Confirmez les détails du trajet
                </p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <div className="flex items-center gap-2 p-3 bg-pink-50 rounded-xl">
                    <Calendar className="w-5 h-5 text-pink-500" />
                    <span className="text-gray-800">{new Date(selectedDate).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type de trajet</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setTripType('morning')}
                      className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition ${
                        tripType === 'morning' 
                          ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <Sun className="w-4 h-4" />
                      Matin
                    </button>
                    <button
                      onClick={() => setTripType('afternoon')}
                      className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition ${
                        tripType === 'afternoon' 
                          ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <Moon className="w-4 h-4" />
                      Après-midi
                    </button>
                  </div>
                </div>
                
                <div className="bg-pink-50 rounded-xl p-3">
                  <p className="text-sm text-pink-700">
                    📢 Les parents seront automatiquement notifiés lorsque vous démarrerez le trajet.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowTripForm(false);
                    setSelectedStudentId(null);
                  }}
                  className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmStartTrip}
                  disabled={submitting}
                  className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-medium hover:scale-105 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Démarrage...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Confirmer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 bg-pink-50 rounded-xl p-4 border border-pink-200">
          <p className="text-sm text-pink-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            Les parents seront automatiquement notifiés lorsque vous démarrez ou terminez le trajet de leur enfant.
          </p>
        </div>
      </div>
    </div>
  );
}