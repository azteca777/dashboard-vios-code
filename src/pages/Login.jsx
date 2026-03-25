import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Eye, EyeOff } from 'lucide-react';

const PasswordInput = ({ id, value, onChange, showPassword, onToggleShowPassword }) => (
    <div className="relative">
        <Input id={id} type={showPassword ? "text" : "password"} value={value} onChange={onChange} required />
        <button
            type="button"
            className="absolute inset-y-0 right-0 flex items-center pr-3"
            onClick={onToggleShowPassword}
        >
            {showPassword ? <EyeOff className="h-4 w-4 text-slate-500" /> : <Eye className="h-4 w-4 text-slate-500" />}
        </button>
    </div>
);

const Login = () => {
    const { signIn } = useAuth();
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [resetCooldown, setResetCooldown] = useState(0);

    useEffect(() => {
        let timer;
        if (resetCooldown > 0) {
            timer = setTimeout(() => setResetCooldown(resetCooldown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [resetCooldown]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        await signIn(email, password);
        setLoading(false);
    };

    const handlePasswordReset = async (e) => {
        e.preventDefault();
        if (!resetEmail) {
            toast({ title: "Error", description: "Por favor, introduce tu correo electrónico.", variant: "destructive" });
            return;
        }
        
        if (resetCooldown > 0) return;

        setLoading(true);
        const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
            redirectTo: `${window.location.origin}/update-password`,
        });
        setLoading(false);

        if (error) {
            toast({ title: "Error", description: "No se pudo enviar el enlace.", variant: "destructive" });
        } else {
            toast({ title: "¡Correo enviado!", description: "Revisa tu bandeja de entrada para restablecer tu contraseña." });
            setResetCooldown(60);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-[400px]"
            >
                <Card className="shadow-lg border-0">
                    <CardHeader className="space-y-1 pb-4">
                        <CardTitle className="text-2xl text-center font-bold text-slate-800">Acceso al Sistema</CardTitle>
                        <CardDescription className="text-center">
                            Introduce tus credenciales para acceder al dashboard.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="login-email">Correo Electrónico</Label>
                                <Input id="login-email" type="email" placeholder="gerente@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="login-password">Contraseña</Label>
                                <PasswordInput 
                                    id="login-password" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)}
                                    showPassword={showPassword}
                                    onToggleShowPassword={() => setShowPassword(!showPassword)}
                                />
                            </div>
                            <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800" disabled={loading}>
                                {loading ? 'Iniciando...' : 'Iniciar Sesión'}
                            </Button>
                            
                            <Button 
                                type="button" 
                                variant="outline" 
                                className="w-full mt-2 border-blue-600 text-blue-600 hover:bg-blue-50" 
                                onClick={(e) => {
                                    e.preventDefault();
                                    signIn('osorioalejandro21777@gmail.com', '123456'); 
                                }}
                                disabled={loading}
                            >
                                Acceso Directo (Demo)
                            </Button>

                        </form>
                        
                        <details className="mt-6">
                            <summary className="text-sm text-slate-500 cursor-pointer hover:text-slate-800 text-center transition-colors">¿Olvidaste tu contraseña?</summary>
                            <form onSubmit={handlePasswordReset} className="mt-4 space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                                <div className="space-y-2">
                                    <Label htmlFor="reset-email" className="text-xs">Correo para recuperación</Label>
                                    <Input id="reset-email" type="email" placeholder="tu@correo.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required className="h-8 text-sm" />
                                </div>
                                <Button type="submit" variant="secondary" className="w-full h-8 text-xs" disabled={loading || resetCooldown > 0}>
                                    {loading ? 'Enviando...' : resetCooldown > 0 ? `Reintentar en ${resetCooldown}s` : 'Enviar enlace'}
                                </Button>
                            </form>
                        </details>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
};

export default Login;