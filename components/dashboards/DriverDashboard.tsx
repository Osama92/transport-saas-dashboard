// This is a new file: components/dashboards/DriverDashboard.tsx

import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../DashboardLayout';
import StatCard from '../StatCard';
import { WalletIcon, CheckCircleIcon, MapIcon, BellIcon, CameraIcon, DocumentTextIcon } from '../Icons';
import type { Driver, Route, Notification, WalletTransaction, DeliveryStop } from '../../types';
import { getRoutes, getDrivers, getNotifications } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import ConfirmActionModal from '../modals/ConfirmActionModal';
import AllNotificationsScreen from '../screens/AllNotificationsScreen';

// --- MOCK MODALS & SCREENS ---
const UploadPodModal: React.FC<{ onClose: () => void, onUpload: () => void }> = ({ onClose, onUpload }) => {
    const { t } = useTranslation();
    return (
        <ModalBase title={t('driverDashboard.uploadPOD')} onClose={onClose}>
            <div className="flex flex-col items-center justify-center gap-4 text-center">
                <div className="w-full h-48 bg-gray-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                    <CameraIcon className="w-16 h-16 text-gray-400 dark:text-slate-500" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Simulating camera access. Click below to 'take' and upload the photo.</p>
                <div className="flex justify-end gap-3 pt-4 border-t w-full mt-4 dark:border-slate-700">
                    <button type="button" onClick={onClose} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-gray-300">{t('common.cancel')}</button>
                    <button type="button" onClick={onUpload} className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg">{t('driverDashboard.upload')}</button>
                </div>
            </div>
        </ModalBase>
    );
};

const ModalBase: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; }> = ({ title, onClose, children }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <header className="flex justify-between items-center p-5 border-b dark:border-slate-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{title}</h3>
                <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-700"><XMarkIcon className="w-6 h-6" /></button>
            </header>
            <main className="p-6">{children}</main>
        </div>
    </div>
);

const XMarkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);


// --- DRIVER DASHBOARD ---

interface DriverDashboardProps {
  onLogout: () => void;
  role: string;
}

type DriverView = 'Dashboard' | 'My Routes' | 'Wallet' | 'Notifications';
type DriverModal = 'acceptRoute' | 'uploadPod' | null;

const DriverDashboard: React.FC<DriverDashboardProps> = ({ onLogout, role }) => {
    const { t } = useTranslation();
    const { currentUser } = useAuth();
    const [activeNav, setActiveNav] = useState<DriverView>('Dashboard');
    const [routes, setRoutes] = useState<Route[]>([]);
    const [driver, setDriver] = useState<Driver | null>(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [activeModal, setActiveModal] = useState<DriverModal>(null);
    const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
    const [selectedStop, setSelectedStop] = useState<DeliveryStop | null>(null);

    // FIX: Add formatCurrency helper function.
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
    };

    // Mock current driver's ID - in a real app this would come from the auth context
    const MOCK_DRIVER_ID = 1; 

    useEffect(() => {
        const fetchData = async () => {
            const allRoutes = await getRoutes() as Route[];
            const allDrivers = await getDrivers() as Driver[];
            const allNotifications = await getNotifications() as Notification[];
            
            setRoutes(allRoutes);
            setDriver(allDrivers.find(d => d.id === MOCK_DRIVER_ID) || null);
            
            const driverNotifications = allNotifications.filter(
                n => !n.recipientId || n.recipientId === MOCK_DRIVER_ID
            );
            setNotifications(driverNotifications);
        };
        fetchData();
    }, []);

    const myRoutes = useMemo(() => routes.filter(r => r.driverId === MOCK_DRIVER_ID), [routes]);
    const pendingRoutes = useMemo(() => myRoutes.filter(r => r.status === 'Pending Acceptance'), [myRoutes]);
    const activeRoute = useMemo(() => myRoutes.find(r => r.status === 'In Progress'), [myRoutes]);
    const completedRoutes = useMemo(() => myRoutes.filter(r => r.status === 'Completed'), [myRoutes]);

    const handleAcceptRoute = () => {
        if (selectedRoute) {
            setRoutes(prev => prev.map(r => r.id === selectedRoute.id ? { ...r, status: 'In Progress' } : r));
            setDriver(prev => prev ? { ...prev, status: 'On-route' } : null);
        }
        setActiveModal(null);
        setSelectedRoute(null);
    };

    const handleCompleteStop = (stopId: string) => {
        if (activeRoute) {
            const stop = activeRoute.stops.find(s => s.id === stopId);
            if (stop) {
                setSelectedStop(stop);
                setActiveModal('uploadPod');
            }
        }
    };
    
    const handleUploadPod = () => {
        if(activeRoute && selectedStop) {
            const updatedStops = activeRoute.stops.map(s => s.id === selectedStop.id ? { ...s, status: 'Delivered' as const, podUrl: `https://picsum.photos/seed/pod${Math.random()}/400/300` } : s);
            const allStopsDelivered = updatedStops.every(s => s.status === 'Delivered');

            const updatedRoute: Route = {
                ...activeRoute,
                stops: updatedStops,
                progress: Math.round((updatedStops.filter(s => s.status === 'Delivered').length / updatedStops.length) * 100),
                status: allStopsDelivered ? ('Completed' as const) : ('In Progress' as const),
                completionDate: allStopsDelivered ? new Date().toISOString() : undefined,
            };
            setRoutes(prev => prev.map(r => r.id === activeRoute.id ? updatedRoute : r));

            if (allStopsDelivered) {
                setDriver(prev => prev ? { ...prev, status: 'Idle' } : null);
            }
        }
        setActiveModal(null);
        setSelectedStop(null);
    };

    const renderModal = () => {
        switch (activeModal) {
            case 'acceptRoute':
                return <ConfirmActionModal 
                    onClose={() => setActiveModal(null)}
                    onConfirm={handleAcceptRoute}
                    title={t('driverDashboard.confirmAccept')}
                    message={t('driverDashboard.confirmAcceptMessage')}
                    confirmButtonText={t('driverDashboard.acceptJob')}
                />
            case 'uploadPod':
                return <UploadPodModal onClose={() => setActiveModal(null)} onUpload={handleUploadPod} />
            default:
                return null;
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return t('driverDashboard.goodMorning');
        if (hour < 18) return t('driverDashboard.goodAfternoon');
        return t('driverDashboard.goodEvening');
    };

    const userName = currentUser?.displayName?.split(' ')[0] || 'there';

    const renderContent = () => {
        switch(activeNav) {
            case 'My Routes':
                return (
                     <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t('driverDashboard.routesTitle')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('driverDashboard.routesSubtitle')}</p>
                        
                        {/* New Assignments */}
                        <div className="mb-8">
                            <h3 className="text-lg font-bold mb-4">{t('driverDashboard.newAssignments')} ({pendingRoutes.length})</h3>
                            <div className="space-y-4">
                                {pendingRoutes.map(r => (
                                    <div key={r.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                        <div>
                                            <p className="font-bold text-gray-800 dark:text-gray-100">Route {r.id}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{r.stops.length} stops, ~{r.distanceKm} km</p>
                                            <p className="text-sm font-semibold text-green-600 dark:text-green-400">Payout: {formatCurrency(r.rate)}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => { setSelectedRoute(r); setActiveModal('acceptRoute'); }} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg text-sm">{t('driverDashboard.acceptJob')}</button>
                                            <button className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg text-sm dark:bg-slate-700 dark:text-gray-200 dark:hover:bg-slate-600">{t('driverDashboard.decline')}</button>
                                        </div>
                                    </div>
                                ))}
                                {pendingRoutes.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">No new assignments.</p>}
                            </div>
                        </div>

                        {/* Active Route */}
                        <div className="mb-8">
                            <h3 className="text-lg font-bold mb-4">{t('driverDashboard.activeRoute')}</h3>
                            {activeRoute ? (
                                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                                    <p className="font-bold text-gray-800 dark:text-gray-100">Route {activeRoute.id}</p>
                                    <div className="my-2">
                                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-slate-700">
                                            <div className="bg-indigo-600 h-2.5 rounded-full" style={{width: `${activeRoute.progress}%`}}></div>
                                        </div>
                                        <p className="text-xs text-right mt-1 text-gray-500">{activeRoute.progress}% complete</p>
                                    </div>
                                    <div className="space-y-2 mt-4">
                                        {activeRoute.stops.map(stop => (
                                            <div key={stop.id} className="flex justify-between items-center bg-gray-50 dark:bg-slate-700/50 p-2 rounded">
                                                <div>
                                                    <p className="text-sm font-medium">{stop.destination}</p>
                                                    <p className="text-xs text-gray-500">{stop.status}</p>
                                                </div>
                                                <button onClick={() => handleCompleteStop(stop.id)} disabled={stop.status === 'Delivered'} className="text-xs bg-white border dark:border-slate-600 hover:bg-gray-100 text-gray-700 font-semibold px-3 py-1.5 rounded-lg dark:bg-slate-700 dark:text-gray-300 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed">
                                                    {stop.status === 'Delivered' ? 'Completed' : t('driverDashboard.stopDelivered')}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('driverDashboard.noActiveRoute')}</p>
                            )}
                        </div>

                         {/* Completed Routes */}
                        <div>
                            <h3 className="text-lg font-bold mb-4">{t('driverDashboard.completed')}</h3>
                            <div className="space-y-2">
                                {completedRoutes.map(r => (
                                     <div key={r.id} className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm flex justify-between items-center opacity-70">
                                        <div>
                                            <p className="font-semibold text-gray-700 dark:text-gray-300">Route {r.id}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Completed on {new Date(r.completionDate!).toLocaleDateString()}</p>
                                        </div>
                                        <p className="text-sm font-semibold text-green-600 dark:text-green-400">{formatCurrency(r.rate)}</p>
                                     </div>
                                ))}
                            </div>
                        </div>

                    </div>
                );
            case 'Wallet':
                return (
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t('driverDashboard.walletTitle')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{t('driverDashboard.walletSubtitle')}</p>

                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm mb-6 flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('driverDashboard.currentBalance')}</p>
                                <p className="text-4xl font-bold text-gray-800 dark:text-gray-100">{formatCurrency(driver?.walletBalance || 0)}</p>
                            </div>
                            <button className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-5 rounded-lg">{t('driverDashboard.withdraw')}</button>
                        </div>

                        <h3 className="text-lg font-bold mb-4">{t('driverDashboard.recentTransactions')}</h3>
                        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                            <div className="divide-y divide-gray-100 dark:divide-slate-700">
                                {driver?.transactions.map(tx => (
                                     <div key={tx.id} className="p-4 flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-gray-100">{tx.description}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(tx.date).toLocaleString()}</p>
                                        </div>
                                        <p className={`font-semibold ${tx.type === 'credit' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                            {tx.type === 'credit' ? '+' : '-'} {formatCurrency(tx.amount)}
                                        </p>
                                     </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 'Notifications':
                 return (
                    <AllNotificationsScreen
                      notifications={notifications}
                      onUpdateNotification={(id, u) => setNotifications(p => p.map(n => n.id === id ? {...n, ...u} : n))}
                      onDeleteNotification={(id) => setNotifications(p => p.filter(n => n.id !== id))}
                      onReadAll={() => setNotifications(p => p.map(n => ({...n, read: true})))}
                    />
                );
            case 'Dashboard':
            default:
                return (
                     <div className="flex flex-col gap-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{getGreeting()}, {userName}! 👋</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t('driverDashboard.summary')}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard
                              title={t('driverDashboard.currentStatus')}
                              value={driver?.status || 'Offline'}
                              description={driver?.status === 'On-route' ? `On Route ${activeRoute?.id}` : 'Available for routes'}
                              icon={<MapIcon className="w-8 h-8 text-indigo-500" />}
                              iconBg="bg-indigo-100"
                            />
                            <StatCard
                              title={t('driverDashboard.weeklyEarnings')}
                              value={formatCurrency(driver?.transactions.filter(tx => tx.type === 'credit' && new Date(tx.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).reduce((sum, tx) => sum + tx.amount, 0) || 0)}
                              description="Past 7 days"
                              icon={<WalletIcon className="w-8 h-8 text-green-500" />}
                              iconBg="bg-green-100"
                            />
                             <StatCard
                              title={t('driverDashboard.completedRoutes')}
                              value={completedRoutes.length.toString()}
                              description="This month"
                              icon={<CheckCircleIcon className="w-8 h-8 text-blue-500" />}
                              iconBg="bg-blue-100"
                            />
                        </div>
                        
                        {/* New Assignment Card */}
                        {pendingRoutes.length > 0 && (
                            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border-2 border-indigo-500">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg"><BellIcon className="w-6 h-6 text-indigo-500" /></div>
                                            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{t('driverDashboard.newAssignment')}</h3>
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">A new route with {pendingRoutes[0].stops.length} stops is available. Payout: <span className="font-bold">{formatCurrency(pendingRoutes[0].rate)}</span></p>
                                    </div>
                                    <button onClick={() => setActiveNav('My Routes')} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg whitespace-nowrap">
                                        {t('driverDashboard.viewRoutes')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Active Route Card */}
                        {activeRoute ? (
                             <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm">
                                <h3 className="text-lg font-bold mb-4">{t('driverDashboard.activeRoute')}: {activeRoute.id}</h3>
                                <div className="space-y-2">
                                     {activeRoute.stops.filter(s => s.status !== 'Delivered').slice(0, 2).map(stop => (
                                        <div key={stop.id} className="flex justify-between items-center bg-gray-50 dark:bg-slate-700/50 p-3 rounded">
                                            <div>
                                                <p className="text-sm font-medium">Next Stop: {stop.destination}</p>
                                                <p className="text-xs text-gray-500">{stop.itemName}</p>
                                            </div>
                                            <button onClick={() => setActiveNav('My Routes')} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Manage</button>
                                        </div>
                                    ))}
                                </div>
                             </div>
                        ) : (
                            <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                                <MapIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
                                <h3 className="mt-2 font-semibold text-gray-800 dark:text-gray-100">{t('driverDashboard.noActiveRoute')}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('driverDashboard.noActiveRouteDesc')}</p>
                            </div>
                        )}
                    </div>
                );
        }
    }

    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

    return (
        <DashboardLayout 
            onLogout={onLogout} 
            role={role} 
            activeNav={activeNav} 
            onNavChange={(nav) => setActiveNav(nav as DriverView)}
            dateRange={{ start: lastMonth, end: today }}
            onDateRangeChange={() => {}}
            onOpenProfileSettings={() => {}}
            notifications={notifications}
        >
            {renderModal()}
            {renderContent()}
        </DashboardLayout>
    );
};

export default DriverDashboard;