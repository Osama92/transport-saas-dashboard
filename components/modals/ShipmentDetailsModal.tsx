import React from 'react';
import { useTranslation } from 'react-i18next';
import type { Shipment, DeliveryStop } from '../../types';
import ModalBase from './ModalBase';
import { DocumentTextIcon, ClipboardDocumentCheckIcon } from '../Icons';

const InfoRow: React.FC<{label: string, value: string | React.ReactNode}> = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
        <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
        <span className="text-sm font-semibold text-gray-800 dark:text-gray-100 text-right">{value}</span>
    </div>
);

const ShipmentDetailsModal: React.FC<{
    shipment: Shipment | null, 
    onClose: () => void,
    onUpdateStopStatus: (shipmentId: string, stopId: string, newStatus: DeliveryStop['status']) => void,
    onSharePod: (shipmentId: string) => void,
    onGenerateWaybill: (shipment: Shipment, stop: DeliveryStop) => void,
}> = ({ shipment, onClose, onUpdateStopStatus, onSharePod, onGenerateWaybill }) => {
    const { t } = useTranslation();
    if (!shipment) return null;

    const hasSharedPod = shipment.trackingHistory?.some(e => e.title === 'POD Shared');

    return (
        <ModalBase title={t('modals.shipmentDetails.title', {id: shipment.id})} onClose={onClose}>
            <div className="space-y-4">
                <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                    <InfoRow label={t('modals.shipmentDetails.origin')} value={shipment.origin} />
                    <InfoRow label={t('modals.shipmentDetails.dateCreated')} value={shipment.date} />
                    <InfoRow label={t('modals.shipmentDetails.status')} value={shipment.status} />
                    <InfoRow label={t('modals.shipmentDetails.transporter')} value={shipment.transporterId ? t('modals.shipmentDetails.assignedTo', {id: shipment.transporterId}) : t('modals.shipmentDetails.notAssigned')} />
                </div>
                <div>
                    <h4 className="text-md font-bold text-gray-800 dark:text-gray-100 mb-2">{t('modals.shipmentDetails.stopsTitle', {count: shipment.stops.length})}</h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                        {shipment.stops.map(stop => (
                            <div key={stop.id} className="p-3 bg-gray-100 dark:bg-slate-700 rounded-md">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold text-gray-800 dark:text-gray-100">{stop.itemName}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">To: {stop.recipientName} at {stop.destination}</p>
                                    </div>
                                    <button 
                                        onClick={() => onGenerateWaybill(shipment, stop)}
                                        className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                                    >
                                        <DocumentTextIcon className="w-4 h-4"/> Waybill
                                    </button>
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Qty: {stop.quantity} {stop.uom}</p>
                                    <select 
                                        value={stop.status} 
                                        onChange={(e) => onUpdateStopStatus(shipment.id, stop.id, e.target.value as DeliveryStop['status'])}
                                        disabled={shipment.status === 'Completed' || shipment.status === 'Pending' || shipment.status === 'Assigned to Transporter'}
                                        className="text-xs rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-slate-800 dark:border-slate-600 dark:text-gray-300 disabled:opacity-50"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Out for Delivery">Out for Delivery</option>
                                        <option value="Delivered">Delivered</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex justify-between items-center pt-4">
                    {shipment.status === 'Completed' && (
                        <button 
                            type="button" 
                            onClick={() => onSharePod(shipment.id)} 
                            disabled={hasSharedPod}
                            className="flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-700 font-semibold py-2 px-4 rounded-lg text-sm dark:bg-green-900/50 dark:text-green-300 dark:hover:bg-green-900 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ClipboardDocumentCheckIcon className="w-4 h-4"/>
                            {hasSharedPod ? 'POD Shared' : 'Share POD'}
                        </button>
                    )}
                    <button type="button" onClick={onClose} className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg ml-auto">{t('common.close')}</button>
                </div>
            </div>
        </ModalBase>
    );
};

export default ShipmentDetailsModal;
