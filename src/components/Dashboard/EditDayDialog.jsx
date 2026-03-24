import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const EditDayDialog = ({ isEditDialogOpen, setIsEditDialogOpen, editingDay, setEditingDay, handleUpdateDay, isUserAdmin }) => {
    if (!editingDay) return null;

    return (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Editar Día {editingDay.day}</DialogTitle>
                    <DialogDescription>
                        Modifica los valores para este día. Haz clic en guardar cuando termines.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-sales" className="text-right">Venta</Label>
                        <Input
                            id="edit-sales"
                            type="number"
                            value={editingDay.sales ?? ''}
                            onChange={(e) => setEditingDay({ ...editingDay, sales: e.target.value })}
                            className="col-span-3"
                            disabled={isUserAdmin}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-pax" className="text-right">Pax</Label>
                        <Input
                            id="edit-pax"
                            type="number"
                            value={editingDay.pax ?? ''}
                            onChange={(e) => setEditingDay({ ...editingDay, pax: e.target.value })}
                            className="col-span-3"
                            disabled={isUserAdmin}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-gm-courtesy" className="text-right">Cortesía GG</Label>
                        <Input
                            id="edit-gm-courtesy"
                            type="number"
                            value={editingDay.general_manager_courtesy ?? ''}
                            onChange={(e) => setEditingDay({ ...editingDay, general_manager_courtesy: e.target.value })}
                            className="col-span-3"
                            disabled={isUserAdmin}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-do-courtesy" className="text-right">Cortesía DO</Label>
                        <Input
                            id="edit-do-courtesy"
                            type="number"
                            value={editingDay.operations_director_courtesy ?? ''}
                            onChange={(e) => setEditingDay({ ...editingDay, operations_director_courtesy: e.target.value })}
                            className="col-span-3"
                            disabled={isUserAdmin}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-president-courtesy" className="text-right">Cortesía Pres.</Label>
                        <Input
                            id="edit-president-courtesy"
                            type="number"
                            value={editingDay.president_courtesy ?? ''}
                            onChange={(e) => setEditingDay({ ...editingDay, president_courtesy: e.target.value })}
                            className="col-span-3"
                            disabled={isUserAdmin}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-rm-courtesy" className="text-right">Cortesía GR</Label>
                        <Input
                            id="edit-rm-courtesy"
                            type="number"
                            value={editingDay.regional_manager_courtesy ?? ''}
                            onChange={(e) => setEditingDay({ ...editingDay, regional_manager_courtesy: e.target.value })}
                            className="col-span-3"
                            disabled={isUserAdmin}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleUpdateDay} disabled={isUserAdmin}>Guardar Cambios</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default EditDayDialog;