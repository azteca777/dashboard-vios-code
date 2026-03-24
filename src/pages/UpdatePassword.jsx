import React, { useState, useEffect } from 'react';
    import { useNavigate } from 'react-router-dom';
    import { motion } from 'framer-motion';
    import { supabase } from '@/lib/customSupabaseClient';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
    import { useToast } from '@/components/ui/use-toast';
    import { Eye, EyeOff } from 'lucide-react';
    import { useAuth } from '@/contexts/SupabaseAuthContext';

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

    const UpdatePassword = () => {
        const [password, setPassword] = useState('');
        const [confirmPassword, setConfirmPassword] = useState('');
        const [loading, setLoading] = useState(false);
        const [showPassword, setShowPassword] = useState(false);
        const [showConfirmPassword, setShowConfirmPassword] = useState(false);
        const { toast } = useToast();
        const navigate = useNavigate();
        const { session } = useAuth();

        useEffect(() => {
            if (!session) {
                const subscription = supabase.auth.onAuthStateChange((event, session) => {
                    if (event === 'PASSWORD_RECOVERY') {
                        // Session is now set, no need to do anything else here
                    } else if (!session) {
                        toast({ title: "Sesión no válida", description: "El enlace de recuperación puede haber expirado. Por favor, solicita uno nuevo.", variant: "destructive" });
                        navigate('/login');
                    }
                });

                return () => subscription.data.subscription.unsubscribe();
            }
        }, [session, navigate, toast]);

        const handleUpdatePassword = async (e) => {
            e.preventDefault();
            if (password !== confirmPassword) {
                toast({ title: "Error", description: "Las contraseñas no coinciden", variant: "destructive" });
                return;
            }
            if (password.length < 6) {
                toast({ title: "Error", description: "La contraseña debe tener al menos 6 caracteres.", variant: "destructive" });
                return;
            }

            setLoading(true);
            const { error } = await supabase.auth.updateUser({ password });
            setLoading(false);

            if (error) {
                toast({ title: "Error al actualizar", description: error.message, variant: "destructive" });
            } else {
                toast({ title: "¡Contraseña actualizada!", description: "Tu contraseña ha sido cambiada. Serás redirigido para iniciar sesión." });
                await supabase.auth.signOut();
                navigate('/login');
            }
        };

        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-[400px]"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl">Restablecer Contraseña</CardTitle>
                            <CardDescription>Introduce tu nueva contraseña a continuación.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleUpdatePassword} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">Nueva Contraseña</Label>
                                    <PasswordInput
                                        id="new-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        showPassword={showPassword}
                                        onToggleShowPassword={() => setShowPassword(!showPassword)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-new-password">Confirmar Nueva Contraseña</Label>
                                    <PasswordInput
                                        id="confirm-new-password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        showPassword={showConfirmPassword}
                                        onToggleShowPassword={() => setShowConfirmPassword(!showConfirmPassword)}
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        );
    };

    export default UpdatePassword;