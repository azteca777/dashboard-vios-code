import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Building, LogOut, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import Login from '@/pages/Login';
import UpdatePassword from '@/pages/UpdatePassword';
import MasterDashboard from '@/pages/MasterDashboard';
import Dashboard from '@/components/Dashboard/Dashboard';

const RestaurantSelector = ({ onSelectRestaurant, restaurants, onSignOut, zones }) => {
  const [selectedZone, setSelectedZone] = useState('all');

  const filteredRestaurants = useMemo(() => {
    if (selectedZone === 'all') {
      return restaurants;
    }
    return restaurants.filter(r => r.zone_id === parseInt(selectedZone));
  }, [restaurants, selectedZone]);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
        >
            <Card className="shadow-2xl rounded-2xl">
                <CardHeader className="text-center">
                    <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                      <img alt="Grupo Rosanegra Logo" className="mx-auto h-32 w-auto mb-4" src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/73089a3588573f19c77d92c3381f3afd.png" />
                      <CardTitle className="text-3xl font-bold text-slate-800">Bienvenido, Administrador</CardTitle>
                      <CardDescription className="text-slate-600 mt-2">Selecciona un restaurante para ver su dashboard.</CardDescription>
                    </motion.div>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                    <div className="space-y-2 z-10 relative">
                      <Label htmlFor="zone-filter" className="flex items-center text-slate-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        Filtrar por Zona
                      </Label>
                      <Select value={selectedZone} onValueChange={setSelectedZone}>
                        <SelectTrigger id="zone-filter" className="w-full bg-white rounded-lg">
                          <SelectValue placeholder="Seleccionar zona..." />
                        </SelectTrigger>
                        <SelectContent side="top">
                          <SelectItem value="all">Todas las Zonas</SelectItem>
                          {zones.map(zone => (
                            <SelectItem key={zone.id} value={zone.id.toString()}>
                              {zone.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {filteredRestaurants.map((restaurant, index) => (
                        <motion.div
                            key={restaurant.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
                        >
                            <Button
                                onClick={() => onSelectRestaurant(restaurant)}
                                className="w-full justify-center h-16 text-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-blue-500 transition-all duration-300 rounded-xl p-0 overflow-hidden"
                            >
                                {restaurant.name === "Rosa Negra Tulum" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/30d5663f7d186326d13c5e104577098c.jpg" alt="Rosa Negra Tulum Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Tora Tulum" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/e5bce0ab053a92df000c1be513c8b200.png" alt="Tora Tulum Logo" className="w-full h-full object-contain bg-black" />
                                ) : restaurant.name === "Rosa Beach" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/e8dbff459b692f114608b0f0aba095f9.png" alt="Rosa Beach Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Chambao Tulum" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/964ae9a679799e8701c5ee3facfbd3d7.jpg" alt="Chambao Tulum Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Confessions Tulum" ? (
                                    <img alt="Confessions Tulum Logo" className="w-full h-full object-cover" src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/76df09fad49e19e970e126f670515941.jpg" />
                                ) : restaurant.name === "Taboo Tulum" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/0c51403d417355dc05b86b643f4420bd.png" alt="Taboo Tulum Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Tantra Tulum" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/9d9e99d5be740c273a6e642098cf81c8.png" alt="Tantra Tulum Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Rosa Negra Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/1939f90752f1d3c3ddd0a3e973564eb1.png" alt="Rosa Negra Cancún Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Tora Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/7e8386515e5976eb4a0ba2fa329e8f3b.png" alt="Tora Cancún Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Chambao Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/3c71f3427437c637f920c1fa545ed4fd.png" alt="Chambao Cancún Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Confessions Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/bf79b58330f8b3d96614e47bf05044ec.png" alt="Confessions Cancún Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Taboo Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/99899167e81eee3ee91388f71717e2e6.png" alt="Taboo Cancún Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Funky Geisha Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/c3dea23e8e33324ba6b787c16936e09e.png" alt="Funky Geisha Cancún Logo" className="w-full h-full object-cover" />
                                ) : restaurant.name === "Parole Cancún" ? (
                                    <img src="https://horizons-cdn.hostinger.com/bdbd2de1-b134-4514-818d-c56c286572fe/b47d627d2bbc05045c620653075067c3.png" alt="Parole Cancún Logo" className="w-full h-full object-contain bg-black" />
                                ) : (
                                    <>
                                        <Building className="mr-4 h-6 w-6 text-blue-600" />
                                        {restaurant.name}
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    ))}
                     <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.8 }}>
                        <Button onClick={onSignOut} variant="ghost" className="w-full mt-4 text-slate-600 hover:text-red-600">
                            <LogOut className="mr-2 h-4 w-4" />
                            Cerrar Sesión
                        </Button>
                    </motion.div>
                </CardContent>
            </Card>
        </motion.div>
    </div>
  )
}

const MainApp = () => {
    const { user, isAdmin, isDirectivo, signOut } = useAuth();
    const { toast } = useToast();
    const [restaurants, setRestaurants] = useState([]);
    const [zones, setZones] = useState([]);
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const restaurantsPromise = supabase.from('restaurants').select('id, name, monthly_goal, avg_check_goal, manager_email, zone_id').order('id', { ascending: true });
            const zonesPromise = supabase.from('zones').select('id, name').order('name', { ascending: true });

            const [{ data: restaurantsData, error: restaurantsError }, { data: zonesData, error: zonesError }] = await Promise.all([restaurantsPromise, zonesPromise]);

            if (restaurantsError) throw restaurantsError;
            if (zonesError) throw zonesError;
            
            setRestaurants(restaurantsData || []);
            setZones(zonesData || []);

            if (!isAdmin && !isDirectivo) {
                const userRestaurant = restaurantsData.find(r => r.manager_email === user.email);
                if (userRestaurant) {
                    setSelectedRestaurant(userRestaurant);
                }
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error al cargar datos",
                description: error.message,
            });
        } finally {
            setLoading(false);
        }
    }, [user, isAdmin, isDirectivo, toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return (
          <div className="min-h-screen bg-slate-100 flex items-center justify-center">
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"
              ></motion.div>
              <p className="text-slate-600 mt-4 text-lg">Cargando datos maestros...</p>
            </div>
          </div>
        );
    }

    if (isDirectivo) {
        return <MasterDashboard />;
    }

    if (isAdmin && !selectedRestaurant) {
        return <RestaurantSelector restaurants={restaurants} zones={zones} onSelectRestaurant={setSelectedRestaurant} onSignOut={signOut} />;
    }

    if (selectedRestaurant) {
        return <Dashboard restaurant={selectedRestaurant} onBack={() => setSelectedRestaurant(null)} isUserAdmin={isAdmin} />;
    }
    
    if (!isAdmin && !isDirectivo && restaurants.length > 0 && !selectedRestaurant) {
         return (
          <div className="min-h-screen bg-slate-100 flex items-center justify-center text-center p-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Acceso no configurado</h1>
              <p className="text-slate-600 mt-2">Tu cuenta no está asociada a ningún restaurante.</p>
               <Button onClick={signOut} className="mt-4">Cerrar Sesión</Button>
            </div>
          </div>
        );
    }

    return null; 
}

const ProtectedRoute = ({ children }) => {
  const { session, loading, isPasswordRecovery } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
         <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"
          ></motion.div>
      </div>
    );
  }
  
  if (session && isPasswordRecovery && location.pathname !== '/update-password') {
      return <Navigate to="/update-password" replace />;
  }
  
  if (session && !isPasswordRecovery) {
    return children;
  }

  return <Navigate to="/login" replace />;
};

function App() {
  const { session, loading, isPasswordRecovery } = useAuth();

  if (loading) {
     return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"
          ></motion.div>
          <p className="text-slate-600 mt-4 text-lg">Iniciando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={session && !isPasswordRecovery ? <Navigate to="/" /> : <Login />} />
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route path="/" element={<ProtectedRoute><MainApp /></ProtectedRoute>} />
    </Routes>
  )
}

export default App;