import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { transportService } from '../../services/auth';
import { MapPin, Bus, Loader2, Clock } from 'lucide-react';

export default function DriverRoutePage() {
  const { token } = useAuth();
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        const response = await transportService.getMyRoute();
        setRoute(response?.data || null);
      } catch (error) {
        console.error('Erreur chargement itinéraire:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (token) {
      fetchRoute();
    }
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    );
  }

  if (!route) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 text-center shadow-sm border border-pink-100">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Aucun itinéraire actif</h3>
            <p className="text-gray-500 text-sm">Vous n'avez pas d'itinéraire assigné pour aujourd'hui.</p>
            <p className="text-xs text-gray-400 mt-2">Un itinéraire sera disponible lorsque vous commencerez votre trajet.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <MapPin className="w-6 h-6 text-pink-500" />
            Mon Itinéraire
          </h1>
          <p className="text-gray-500 mt-1">Trajet et arrêts programmés</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-pink-100 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-4">
            <h2 className="text-xl font-bold text-white">{route.name}</h2>
            {route.description && (
              <p className="text-pink-100 text-sm mt-1">{route.description}</p>
            )}
          </div>
          
          <div className="p-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Bus className="w-4 h-4 text-pink-500" />
              Arrêts ({route.stops?.length || 0})
            </h3>
            
            {route.stops && route.stops.length > 0 ? (
              <div className="space-y-0">
                {route.stops.map((stop, index) => (
                  <div key={stop.id} className="relative">
                    <div className="flex items-start gap-4 p-3 hover:bg-pink-50 rounded-lg transition">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-semibold text-sm">
                          {index + 1}
                        </div>
                        {index < route.stops.length - 1 && (
                          <div className="w-px h-8 bg-pink-200 my-1"></div>
                        )}
                      </div>
                      <div className="flex-1 pb-3">
                        <p className="font-medium text-gray-800">{stop.name}</p>
                        {stop.latitude && stop.longitude && (
                          <p className="text-xs text-gray-400 font-mono mt-0.5">
                            📍 {stop.latitude}, {stop.longitude}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aucun arrêt défini pour cet itinéraire</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
          <p className="text-sm text-pink-700 flex items-start gap-2">
            <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" />
            Suivez cet itinéraire pendant votre trajet. Les parents seront notifiés à chaque arrêt.
          </p>
        </div>
      </div>
    </div>
  );
}