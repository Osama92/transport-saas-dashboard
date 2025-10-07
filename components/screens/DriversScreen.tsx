import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import DriversTable from '../DriversTable';
import { UserPlusIcon, UserGroupIcon, ChartPieIcon, WalletIcon } from '../Icons';
import type { Driver, DriverPerformanceData, PayrollRun } from '../../types';
import DriverAnalytics from '../analytics/DriverAnalytics';
import PayrollScreen from './PayrollScreen';

interface DriversScreenProps {
    setActiveModal: (modal: 'addDriver' | 'createPayrollRun') => void;
    drivers: Driver[];
    onSendFunds: (driver: Driver) => void;
    onViewDetails: (driver: Driver) => void;
    onRemove: (driver: Driver) => void;
    onEditPay: (driver: Driver) => void;
    analyticsData: DriverPerformanceData[];
    dateRange: { start: Date, end: Date };
    selectedDriver1: string;
    onDriver1Change: (id: string) => void;
    selectedDriver2: string;
    onDriver2Change: (id: string) => void;
    // Payroll props
    payrollRuns: PayrollRun[];
    onViewPayrollDetails: (run: PayrollRun) => void;
    onRunNewPayroll: () => void;
    payrollStatusFilter: PayrollRun['status'] | 'All';
    onPayrollStatusFilterChange: (status: PayrollRun['status'] | 'All') => void;
    dateFilter: { start: Date | null, end: Date | null };
    onDateFilterChange: (range: { start: Date | null, end: Date | null }) => void;
    // Subscription limits
    driverLimitReached: boolean;
    planName: string;
}

const DriversScreen: React.FC<DriversScreenProps> = (props) => {
    const { 
        setActiveModal, drivers, onSendFunds, onViewDetails, onRemove, onEditPay,
        analyticsData, dateRange, selectedDriver1, onDriver1Change, selectedDriver2, onDriver2Change,
        payrollRuns, onViewPayrollDetails, onRunNewPayroll, payrollStatusFilter, onPayrollStatusFilterChange, dateFilter, onDateFilterChange,
        driverLimitReached, planName
    } = props;
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'all' | 'analytics' | 'payroll'>('all');

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t('screens.drivers.title')}</h2>
                    <div className="flex items-center gap-4">
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('screens.drivers.subtitle')}</p>
                        <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full dark:bg-indigo-900/50 dark:text-indigo-300">
                            {drivers.length} / {driverLimitReached && planName === 'Fleet' ? '20' : ''} Drivers ({planName} Plan)
                        </span>
                    </div>
                </div>
                <div className="relative group">
                    <button 
                        onClick={() => setActiveModal('addDriver')} 
                        disabled={driverLimitReached}
                        className="flex items-center gap-2 text-sm bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <UserPlusIcon className="w-5 h-5"/> {t('partnerDashboard.addDriver')}
                    </button>
                    {driverLimitReached && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                            {t('partnerDashboard.limitReached')} <span className="font-semibold text-indigo-300 underline cursor-pointer">{t('partnerDashboard.upgradePrompt')}</span>
                        </div>
                    )}
                </div>
            </div>
            
            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`flex items-center gap-2 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'all'
                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-slate-600'
                        }`}
                    >
                        <UserGroupIcon className="w-5 h-5" />
                        {t('screens.drivers.allDrivers')}
                    </button>
                    <button
                        onClick={() => setActiveTab('analytics')}
                        className={`flex items-center gap-2 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'analytics'
                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-slate-600'
                        }`}
                    >
                        <ChartPieIcon className="w-5 h-5" />
                        {t('common.analytics')}
                    </button>
                    <button
                        onClick={() => setActiveTab('payroll')}
                        className={`flex items-center gap-2 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'payroll'
                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-slate-600'
                        }`}
                    >
                        <WalletIcon className="w-5 h-5" />
                        {t('sidebar.payroll')}
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            <div>
                {activeTab === 'all' && (
                    <DriversTable 
                        drivers={drivers}
                        showViewAllButton={false} 
                        onSendFunds={onSendFunds}
                        onViewDetails={onViewDetails}
                        onRemove={onRemove}
                        onEditPay={onEditPay}
                    />
                )}
                {activeTab === 'analytics' && (
                    <DriverAnalytics 
                        drivers={drivers}
                        performanceData={analyticsData}
                        dateRange={dateRange}
                        selectedDriver1={selectedDriver1}
                        onDriver1Change={onDriver1Change}
                        selectedDriver2={selectedDriver2}
                        onDriver2Change={onDriver2Change}
                    />
                )}
                {activeTab === 'payroll' && (
                    <PayrollScreen
                        payrollRuns={payrollRuns}
                        onViewDetails={onViewPayrollDetails}
                        onRunNewPayroll={onRunNewPayroll}
                        statusFilter={payrollStatusFilter}
                        onStatusFilterChange={onPayrollStatusFilterChange}
                        dateFilter={dateFilter}
                        onDateFilterChange={onDateFilterChange}
                    />
                )}
            </div>
        </div>
    );
};

export default DriversScreen;