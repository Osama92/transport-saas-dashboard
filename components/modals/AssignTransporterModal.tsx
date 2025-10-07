import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ModalBase from './ModalBase';
import type { Shipment, Transporter } from '../../types';

const AssignTransporterModal: React.FC<{shipment: Shipment | null, transporters: Transporter[], onClose: () => void, onAssign: (shipmentId: string, transporterId: string) => void}> = ({ shipment, transporters, onClose, onAssign }) => {
    const { t } = useTranslation();
    const [selectedTransporter, setSelectedTransporter] = useState('');
    if (!shipment) return null;
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedTransporter) {
            onAssign(shipment.id, selectedTransporter);
        } else {
            alert("Please select a transporter.");
        }
    };
    return (
        <ModalBase title={t('modals.assignTransporter.title', {id: shipment.id})} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">{t('modals.assignTransporter.subtitle')}</p>
                <div>
                    <label htmlFor="transporter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('modals.assignTransporter.label')}</label>
                    <select id="transporter" value={selectedTransporter} onChange={e => setSelectedTransporter(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-gray-100 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200">
                        <option value="">{t('modals.assignTransporter.placeholder')}</option>
                        {transporters.filter(t => t.status === 'Active').map(transporter => <option key={transporter.id} value={transporter.id}>{transporter.name} ({t('modals.assignTransporter.rating', {rating: transporter.rating})})</option>)}
                    </select>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t mt-6 dark:border-slate-700">
                    <button type="button" onClick={onClose} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-gray-300">{t('common.cancel')}</button>
                    <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg" disabled={!selectedTransporter}>{t('modals.assignTransporter.assignButton')}</button>
                </div>
            </form>
        </ModalBase>
    );
};

export default AssignTransporterModal;
