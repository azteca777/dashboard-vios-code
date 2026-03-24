import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    const { signIn, signUp } = useAuth();
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [activeTab, setActiveTab] = useState("login");
    const [resetCooldown, setResetCooldown] = useState(0);
    const [showResendConfirmation, setShowResendConfirmation] = useState(false);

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
        setShowResendConfirmation(false);
        const { emailNotConfirmed } = await signIn(email, password);
        if (emailNotConfirmed) {
            setShowResendConfirmation(true);
        }
        setLoading(false);
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast({ title: "Error", description: "Las contraseñas no coinciden", variant: "destructive" });
            return;
        }
        setLoading(true);
        const { error } = await signUp(email, password);
        if (!error) {
            toast({ title: "¡Revisa tu correo!", description: "Hemos enviado un enlace de confirmación a tu correo electrónico." });
            setActiveTab("login");
            setPassword('');
            setConfirmPassword('');
        }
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
            if (error.code === 'rate_limit_exceeded' || error.message.includes('rate limit')) {
                 toast({ title: "Límite de intentos alcanzado", description: "Por favor, espera un momento antes de volver a intentarlo.", variant: "destructive" });
                 setResetCooldown(60);
            } else {
                toast({ title: "Error al enviar correo", description: "Asegúrate de que el correo sea correcto y esté registrado.", variant: "destructive" });
            }
        } else {
            toast({ title: "¡Correo enviado!", description: "Revisa tu bandeja de entrada para restablecer tu contraseña." });
            setResetCooldown(60);
        }
    };

    const handleResendConfirmation = async () => {
        if (!email) {
            toast({ title: "Error", description: "Introduce tu correo electrónico para reenviar la confirmación.", variant: "destructive" });
            return;
        }
        setLoading(true);
        const { error } = await supabase.auth.resend({
            type: 'signup',
            email: email,
        });
        setLoading(false);
        if (error) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } else {
            toast({ title: "¡Correo de confirmación reenviado!", description: "Revisa tu bandeja de entrada." });
            setShowResendConfirmation(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-[400px]">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="login">Iniciar Sesión</TabsTrigger>
                        <TabsTrigger value="signup">Registrarse</TabsTrigger>
                    </TabsList>
                    <TabsContent value="login">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-2xl">Bienvenido de Nuevo</CardTitle>
                                <CardDescription>Introduce tus credenciales para acceder al dashboard.</CardDescription>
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
                                    <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Iniciando...' : 'Iniciar Sesión'}</Button>
                                    
                                    {/* BOTÓN DE ACCESO DIRECTO (DEMO) */}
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
                                {showResendConfirmation && (
                                    <div className="mt-4 text-center">
                                        <p className="text-sm text-slate-600">Tu correo no está confirmado.</p>
                                        <Button variant="link" onClick={handleResendConfirmation} disabled={loading}>
                                            {loading ? 'Enviando...' : 'Reenviar correo de confirmación'}
                                        </Button>
                                    </div>
                                )}
                                <details className="mt-4">
                                    <summary className="text-sm text-slate-600 cursor-pointer hover:underline">¿Olvidaste tu contraseña?</summary>
                                    <form onSubmit={handlePasswordReset} className="mt-2 space-y-2 p-4 bg-slate-50 rounded-lg border">
                                        <Label htmlFor="reset-email">Correo electrónico para recuperación</Label>
                                        <Input id="reset-email" type="email" placeholder="tu@correo.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required />
                                        <Button type="submit" variant="secondary" className="w-full" disabled={loading || resetCooldown > 0}>
                                            {loading ? 'Enviando...' : resetCooldown > 0 ? `Reintentar en ${resetCooldown}s` : 'Enviar enlace'}
                                        </Button>
                                    </form>
                                </details>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="signup">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-2xl">Crear una Cuenta</CardTitle>
                                <CardDescription>Regístrate para obtener acceso instantáneo a tu dashboard.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSignUp} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="signup-email">Correo Electrónico</Label>
                                        <Input id="signup-email" type="email" placeholder="gerente@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="signup-password">Contraseña</Label>
                                        <PasswordInput 
                                            id="signup-password" 
                                            value={password} 
                                            onChange={(e) => setPassword(e.target.value)}
                                            showPassword={showPassword}
                                            onToggleShowPassword={() => setShowPassword(!showPassword)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="confirm-password">Confirmar Contraseña</Label>
                                        <PasswordInput 
                                            id="confirm-password" 
                                            value={confirmPassword} 
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            showPassword={showConfirmPassword}
                                            onToggleShowPassword={() => setShowConfirmPassword(!showConfirmPassword)}
                                        />
                                    </div>
                                    <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Registrando...' : 'Registrarse'}</Button>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </motion.div>
        </div>
    );
};

export default Login;