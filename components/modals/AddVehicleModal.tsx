import React, { useState } from 'react';
import ModalBase from './ModalBase';
import type { Vehicle } from '../../types';

interface AddVehicleModalProps {
    onClose: () => void;
    onAddVehicle: (vehicleData: Omit<Vehicle, 'id'>) => void;
}

const InputField: React.FC<{label: string, id: string, name: keyof Omit<Vehicle, 'id'>, type?: string, placeholder: string, required?: boolean, value: string | number, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({ label, id, name, type = 'text', placeholder, required = false, value, onChange }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <input type={type} id={id} name={name} placeholder={placeholder} required={required} value={value} onChange={onChange} className="w-full px-3 py-2 rounded-lg bg-gray-100 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200" />
    </div>
);

const AddVehicleModal: React.FC<AddVehicleModalProps> = ({ onClose, onAddVehicle }) => {
    const [formData, setFormData] = useState({
        make: '', model: '', year: new Date().getFullYear(), plateNumber: '', vin: '',
        status: 'Idle' as Vehicle['status'], odometer: 0, lastServiceDate: new Date().toISOString().split('T')[0],
        nextServiceDate: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString().split('T')[0],
        maintenanceLogs: [], documents: [],
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseInt(value) || 0 : value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAddVehicle(formData);
    };

    return (
        <ModalBase title="Add New Vehicle" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField label="Make" id="make" name="make" placeholder="e.g., Ford" required value={formData.make} onChange={handleChange} />
                    <InputField label="Model" id="model" name="model" placeholder="e.g., Transit" required value={formData.model} onChange={handleChange} />
                    <InputField label="Year" id="year" name="year" type="number" placeholder="e.g., 2023" required value={formData.year} onChange={handleChange} />
                    <InputField label="License Plate" id="plateNumber" name="plateNumber" placeholder="e.g., ABC-1234" required value={formData.plateNumber} onChange={handleChange} />
                </div>
                <InputField label="VIN (Vehicle Identification Number)" id="vin" name="vin" placeholder="Enter 17-digit VIN" required value={formData.vin} onChange={handleChange} />
                <InputField label="Initial Odometer (km)" id="odometer" name="odometer" type="number" placeholder="e.g., 50000" required value={formData.odometer} onChange={handleChange} />
                
                <div className="flex justify-end gap-3 pt-4 border-t mt-6 dark:border-slate-700">
                    <button type="button" onClick={onClose} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-gray-300">Cancel</button>
                    <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg dark:bg-indigo-600 dark:hover:bg-indigo-700">Save Vehicle</button>
                </div>
            </form>
        </ModalBase>
    );
};

export default AddVehicleModal;
