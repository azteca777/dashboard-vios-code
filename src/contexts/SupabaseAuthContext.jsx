import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const AuthContext = createContext(undefined);

// 👇 AQUÍ AGREGAMOS TU CORREO A LA LISTA DE ADMINISTRADORES
const ADMIN_EMAILS = ['xkriptos@gmail.com', 'eruiz@gruporosanegra.com.mx', 'lsolis@gruporosanegra.com.mx', 'dinovalencia0323@gmail.com'];
const DIRECTIVO_EMAILS = ['directivo@example.com', 'xkript@hotmail.com', 'eduardo@rosanegra.com.mx'];

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  
  const isAdmin = useMemo(() => user && ADMIN_EMAILS.includes(user.email), [user]);
  const isDirectivo = useMemo(() => user && DIRECTIVO_EMAILS.includes(user.email), [user]);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        } else {
          setIsPasswordRecovery(false);
        }
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = useCallback(async (email, password) => {
    try {
      const { data: allowedRestaurants, error: fetchError } = await supabase
        .from('restaurants')
        .select('manager_email');

      if (fetchError) {
        throw new Error("No se pudo verificar la lista de correos autorizados.");
      }

      const allowedManagerEmails = allowedRestaurants.map(r => r.manager_email);
      const allAllowedEmails = [...allowedManagerEmails, ...ADMIN_EMAILS, ...DIRECTIVO_EMAILS];

      if (!allAllowedEmails.includes(email)) {
        throw new Error("Este correo electrónico no está autorizado para registrarse.");
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
         if (signUpError.message.includes("User already registered") || (signUpError.status === 400 && signUpError.message.includes("already exists"))) {
            throw new Error("Correo ya registrado");
        }
        throw signUpError;
      }
      
      if (data.user && data.user.identities && data.user.identities.length === 0) {
         await supabase.auth.signOut();
         throw new Error("Correo ya registrado");
      }

      return { user: data.user, error: null };
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registro Fallido",
        description: error.message || "Algo salió mal",
      });
      return { user: null, error };
    }
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message === 'Email not confirmed') {
        toast({
          variant: "destructive",
          title: "Inicio de Sesión Fallido",
          description: "El correo electrónico no ha sido confirmado.",
        });
        return { error, emailNotConfirmed: true };
      } else {
        toast({
          variant: "destructive",
          title: "Inicio de Sesión Fallido",
          description: "Correo o contraseña incorrectos.",
        });
      }
    }

    return { error, emailNotConfirmed: false };
  }, [toast]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    
    if (error && error.message !== 'Session from session_id claim in JWT does not exist') {
      toast({
        variant: "destructive",
        title: "Error al cerrar sesión",
        description: error.message || "Algo salió mal",
      });
    }

    return { error };
  }, [toast]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    isPasswordRecovery,
    isAdmin,
    isDirectivo
  }), [user, session, loading, signUp, signIn, signOut, isPasswordRecovery, isAdmin, isDirectivo]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};