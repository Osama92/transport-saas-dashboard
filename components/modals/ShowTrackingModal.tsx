
import React from 'react';
import ModalBase from './ModalBase';

interface ShowTrackingModalProps {
    onClose: () => void;
}

const ShowTrackingModal: React.FC<ShowTrackingModalProps> = ({ onClose }) => {
    return (
        <ModalBase title="Show Tracking" onClose={onClose}>
            <div className="space-y-6">
                <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100">Personal Tracker</h4>
                </div>
                <div>
                    <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Pick Date Range</h5>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="start-date" className="text-xs text-gray-500 dark:text-gray-400">Start Date</label>
                            <input type="text" id="start-date" defaultValue="03/02/2023  (00:00)" className="w-full mt-1 p-2 text-sm bg-gray-100 dark:bg-slate-700 rounded-md border border-gray-200 dark:border-slate-600"/>
                        </div>
                         <div>
                            <label htmlFor="end-date" className="text-xs text-gray-500 dark:text-gray-400">End Date</label>
                            <input type="text" id="end-date" defaultValue="03/02/2023  (23:59)" className="w-full mt-1 p-2 text-sm bg-gray-100 dark:bg-slate-700 rounded-md border border-gray-200 dark:border-slate-600"/>
                        </div>
                    </div>
                </div>

                <div>
                    <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Filters</h5>
                    <div className="space-y-2">
                        <label className="flex items-center gap-2">
                            <input type="checkbox" className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-600"/>
                            <span className="text-sm text-gray-700 dark:text-gray-300">Exclude parking</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="checkbox" className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-600"/>
                            <span className="text-sm text-gray-700 dark:text-gray-300">Show trip events</span>
                        </label>
                         <label className="flex items-center gap-2">
                            <input type="checkbox" className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-600"/>
                            <span className="text-sm text-gray-700 dark:text-gray-300">Ignore interactions with less than 1Km</span>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t mt-6 dark:border-slate-700">
                    <button type="button" onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-gray-200">Cancel</button>
                    <button type="button" onClick={onClose} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg">Show Tracks</button>
                </div>
            </div>
        </ModalBase>
    );
};

export default ShowTrackingModal;
