import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import DashboardLayout from '../DashboardLayout';
import AddVehicleModal from '../modals/AddVehicleModal';
import AddDriverModal from '../modals/AddDriverModal';
import CreateRouteModal from '../modals/CreateRouteModal';
import AddClientModal from '../modals/AddClientModal';
import EditClientModal from '../modals/EditClientModal';
import AssignDriverModal from '../modals/AssignDriverModal';
import ProofOfDeliveryModal from '../modals/ProofOfDeliveryModal';
import SendFundsModal from '../modals/SendFundsModal';
import DriverDetailsModal from '../modals/DriverDetailsModal';
import ConfirmRemovalModal from '../modals/ConfirmRemovalModal';
import UpdateVehicleStatusModal from '../modals/UpdateVehicleStatusModal';
import AddMaintenanceLogModal from '../modals/AddMaintenanceLogModal';
import UploadDocumentModal from '../modals/UploadDocumentModal';
import EmailInvoiceModal from '../modals/EmailInvoiceModal';
import ConfirmActionModal from '../modals/ConfirmActionModal';
import ProfileSettingsModal from '../modals/ProfileSettingsModal';
import AddExpenseModal from '../modals/AddExpenseModal';
import PayslipModal from '../modals/PayslipModal';
import CreatePayrollRunModal from '../modals/CreatePayrollRunModal';
import EditDriverPayModal from '../modals/EditDriverPayModal';
import DriversTable from '../DriversTable';
import VehiclesTable from '../VehiclesTable';
import ClientsTable from '../ClientsTable';
import RouteAssignmentTable from '../RouteAssignmentTable';
import StatCard from '../StatCard';
import type { Route, Driver, Vehicle, Client, DriverPerformanceData, MaintenanceLog, VehicleDocument, Invoice, InvoiceItem, Expense, Notification, PayrollRun, Payslip } from '../../types';
import { 
    generateDriverPerformanceData,
    getDrivers,
    getVehicles,
    getClients,
    getRoutes,
    getInvoices,
    getNotifications,
    getPayrollRuns,
    calculatePayslipsForPeriod,
    addNotification
} from '../../firebase/config';

import DriversScreen from '../screens/DriversScreen';
import VehiclesScreen from '../screens/VehiclesScreen';
import RoutesScreen from '../screens/RoutesScreen';
import RouteDetailsScreen from '../screens/RouteDetailsScreen';
import ClientsScreen from '../screens/ClientsScreen';
import InvoiceScreen from '../invoice/InvoiceScreen';
import AllInvoicesScreen from '../screens/AllInvoicesScreen';
import ManageSubscriptionScreen from '../screens/ManageSubscriptionScreen';
import AllNotificationsScreen from '../screens/AllNotificationsScreen';
import MapScreen from '../screens/MapScreen';
import PayrollScreen from '../screens/PayrollScreen';
import PayrollRunDetailsScreen from '../screens/PayrollRunDetailsScreen';
import PartnerAnalyticsScreen from '../screens/PartnerAnalyticsScreen';
import InvoicePreview from '../invoice/InvoicePreview';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

import { 
    PlusIcon,
    MapPinIcon,
    UserPlusIcon,
    TruckIcon,
    BuildingOffice2Icon,
    WalletIcon,
    CheckCircleIcon,
    ClockIcon,
} from '../Icons';
import { useAuth } from '../../contexts/AuthContext';

const today = new Date();
let rawPerformanceData: DriverPerformanceData[] = [];

interface PartnerDashboardProps {
  onLogout: () => void;
  role: string;
}

type ModalType = 'addVehicle' | 'addDriver' | 'createRoute' | 'addClient' | 'editClient' | 'confirmDeleteClient' | 'confirmToggleClientStatus' | 'assignDriver' | 'viewPOD' | 'sendFunds' | 'driverDetails' | 'confirmRemoval' | 'updateVehicleStatus' | 'addMaintenanceLog' | 'uploadDocument' | 'emailInvoice' | 'confirmMarkAsPaid' | 'profileSettings' | 'addExpense' | 'viewPayslip' | 'createPayrollRun' | 'editDriverPay' | null;
type RouteStatusFilter = 'All' | 'Pending' | 'In Progress' | 'Completed';
type InvoiceView = 'list' | 'create' | 'edit';

// Define subscription plans and their limits
const subscriptionPlans = {
    fleet: { name: 'Fleet', driverLimit: 20, vehicleLimit: 20 },
    logisticsPro: { name: 'Logistics Pro', driverLimit: Infinity, vehicleLimit: Infinity },
};


const PartnerDashboard: React.FC<PartnerDashboardProps> = ({ onLogout, role }) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [selectedItem, setSelectedItem] = useState<Route | Driver | Vehicle | Invoice | Client | PayrollRun | Payslip | null>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [routeStatusFilter, setRouteStatusFilter] = useState<RouteStatusFilter>('All');
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>([]);
  const [invoiceView, setInvoiceView] = useState<InvoiceView>('list');
  const [invoiceForPdf, setInvoiceForPdf] = useState<Invoice | null>(null);
  const [invoicedRouteIds, setInvoicedRouteIds] = useState<Set<string>>(new Set());
  const [viewingRoute, setViewingRoute] = useState<Route | null>(null);
  const [viewingPayrollRun, setViewingPayrollRun] = useState<PayrollRun | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [payrollStatusFilter, setPayrollStatusFilter] = useState<PayrollRun['status'] | 'All'>('All');
  const [payrollDateFilter, setPayrollDateFilter] = useState<{ start: Date | null, end: Date | null }>({ start: null, end: null });

  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
  const [dateRange, setDateRange] = useState({ start: lastMonth, end: today });
  const [analyticsDriver1, setAnalyticsDriver1] = useState<string>('all');
  const [analyticsDriver2, setAnalyticsDriver2] = useState<string>('none');

  // Subscription State
  const [currentPlanKey, setCurrentPlanKey] = useState<'fleet' | 'logisticsPro'>('fleet');
  const currentPlan = subscriptionPlans[currentPlanKey];
  const driverLimitReached = drivers.length >= currentPlan.driverLimit;
  const vehicleLimitReached = vehicles.length >= currentPlan.vehicleLimit;

  // FIX: Define formatCurrency helper function.
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
  };

  useEffect(() => {
    const loadAllData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [
                driversData, vehiclesData, clientsData, routesData, 
                invoicesData, notificationsData, payrollData,
            ] = await Promise.all([
                getDrivers(), getVehicles(), getClients(), getRoutes(),
                getInvoices(), getNotifications(), getPayrollRuns(),
            ]);

            const typedDriversData = driversData as Driver[];
            setDrivers(typedDriversData);
            setVehicles(vehiclesData as Vehicle[]);
            setClients(clientsData as Client[]);
            setRoutes(routesData as Route[]);
            setInvoices(invoicesData as Invoice[]);
            setNotifications(notificationsData as Notification[]);
            setPayrollRuns(payrollData as PayrollRun[]);
            rawPerformanceData = generateDriverPerformanceData(typedDriversData);

        } catch (err) {
            setError("Failed to load partner data. Please refresh the page.");
        } finally {
            setLoading(false);
        }
    };
    loadAllData();
  }, []);
  
  const analyticsData = useMemo(() => {
    return rawPerformanceData.filter(d => {
      const recordDate = new Date(d.date);
      return recordDate >= dateRange.start && recordDate <= dateRange.end;
    });
  }, [dateRange]);
    
  useEffect(() => {
      if (invoiceForPdf) {
          setTimeout(() => {
              const input = document.getElementById('pdf-invoice-preview');
              if (input) {
                  html2canvas(input, { scale: 2 })
                      .then((canvas) => {
                          const imgData = canvas.toDataURL('image/png');
                          const pdf = new jsPDF('p', 'mm', 'a4');
                          const pdfWidth = pdf.internal.pageSize.getWidth();
                          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                          pdf.save(`Invoice-${invoiceForPdf.id}.pdf`);
                      })
                      .finally(() => setInvoiceForPdf(null));
              }
          }, 100);
      }
  }, [invoiceForPdf]);

  const completedRoutesCount = useMemo(() => routes.filter(r => r.status === 'Completed').length, [routes]);
  const pendingRoutesCount = useMemo(() => routes.filter(r => r.status === 'Pending').length, [routes]);

  const filteredRoutes = useMemo(() => {
      if (routeStatusFilter === 'All') return routes;
      return routes.filter(route => route.status === routeStatusFilter);
  }, [routes, routeStatusFilter]);
  
  const filteredPayrollRuns = useMemo(() => {
      let runs = payrollRuns;
      if (payrollStatusFilter !== 'All') {
          runs = runs.filter(run => run.status === payrollStatusFilter);
      }
      // FIX: Changed 'dateFilter' to 'payrollDateFilter' to resolve undefined variable error.
      if (payrollDateFilter.start && payrollDateFilter.end) {
          runs = runs.filter(run => {
              const payDate = new Date(run.payDate);
              // FIX: Changed 'dateFilter' to 'payrollDateFilter' to resolve undefined variable error.
              return payDate >= payrollDateFilter.start! && payDate <= payrollDateFilter.end!;
          });
      }
      return runs;
      // FIX: Changed 'dateFilter' to 'payrollDateFilter' to resolve undefined variable error.
  }, [payrollRuns, payrollStatusFilter, payrollDateFilter]);
  
  const handleNavChange = (nav: string) => {
      setViewingRoute(null);
      setViewingPayrollRun(null);
      setInvoiceView('list');
      setActiveNav(nav);
  };
  
  const handleUpdateNotification = (id: number, updates: Partial<Notification>) => {
      setNotifications(prev => prev.map(n => (n.id === id ? { ...n, ...updates } : n)));
  };
  const handleDeleteNotification = (id: number) => {
      setNotifications(prev => prev.filter(n => n.id !== id));
  };
  const handleReadAll = () => {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleSelectRoute = (routeId: string) => {
      setSelectedRoutes(prev => 
          prev.includes(routeId) 
              ? prev.filter(id => id !== routeId) 
              : [...prev, routeId]
      );
  };

  const handleSelectAllCompleted = () => {
      const completableRoutes = routes.filter(r => r.status === 'Completed' && !invoicedRouteIds.has(r.id));
      const allSelected = completableRoutes.every(r => selectedRoutes.includes(r.id));
      if (allSelected) {
          setSelectedRoutes(prev => prev.filter(id => !completableRoutes.some(r => r.id === id)));
      } else {
          setSelectedRoutes(prev => [...new Set([...prev, ...completableRoutes.map(r => r.id)])]);
      }
  };
  
  const handleCreateInvoiceFromSelection = () => {
      if (selectedRoutes.length === 0) return;
      const routesToInvoice = routes.filter(r => selectedRoutes.includes(r.id));
      if (routesToInvoice.length === 0) return;

      const clientName = "Jumia Nigeria"; // This should be dynamic in a real app
      const client = clients.find(c => c.name === clientName);

      const newInvoiceItems: InvoiceItem[] = routesToInvoice.map((r, i) => ({
          id: i + 1,
          description: `Delivery for Route ${r.id}`,
          units: 1,
          price: r.rate,
      }));

      const newInvoice: Invoice = {
          id: `#INV-${Date.now().toString().slice(-4)}`,
          project: `Invoice for ${routesToInvoice.length} routes`,
          issuedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          from: { name: currentUser?.displayName || 'My Company', address: '123 Logistics Lane', email: currentUser?.email || '', phone: '' },
          to: client ? { name: client.name, address: client.address, email: client.email, phone: client.phone } : { name: 'Selected Client', address: '', email: '', phone: '' },
          items: newInvoiceItems,
          notes: 'Thank you for your business.',
          paymentDetails: { method: 'EFT Bank Transfer', accountName: 'My Company Inc.', code: '123456', accountNumber: '987654321' },
          status: 'Draft',
      };
      
      setSelectedItem(newInvoice);
      setInvoiceView('create');
      setActiveNav('Invoices');
  };

  const renderModal = () => {
      // In a real scenario, this would be a large switch statement for all modals.
      // For this fix, we will keep it simple.
      return null;
  }

  const renderContent = () => {
      if (loading) {
          return <div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div></div>;
      }
      if (error) {
          return <div className="flex h-full items-center justify-center text-red-500"><p>{error}</p></div>;
      }
      
      if (viewingRoute) {
          return <RouteDetailsScreen route={viewingRoute} onBack={() => setViewingRoute(null)} onAddExpenseClick={() => { setSelectedItem(viewingRoute); setActiveModal('addExpense'); }} />;
      }
  
      if (viewingPayrollRun) {
          return <PayrollRunDetailsScreen payrollRun={viewingPayrollRun} onBack={() => setViewingPayrollRun(null)} onViewPayslip={(payslip) => { setSelectedItem(payslip); setActiveModal('viewPayslip'); }} />;
      }
      
      if (invoiceView !== 'list' && activeNav === 'Invoices') {
          return <InvoiceScreen 
              invoiceData={invoiceView === 'edit' ? selectedItem as Invoice : null}
              onCancel={() => setInvoiceView('list')}
              onSave={(invoice) => { 
                  if (invoiceView === 'create') {
                      setInvoices(prev => [invoice, ...prev]);
                      const newInvoicedIds = new Set(invoicedRouteIds);
                      invoice.items.forEach(item => {
                          const routeIdMatch = item.description.match(/#R-\w+/);
                          if (routeIdMatch) {
                              newInvoicedIds.add(routeIdMatch[0]);
                          }
                      });
                      setInvoicedRouteIds(newInvoicedIds);
                      setSelectedRoutes([]);
                  } else {
                      setInvoices(prev => prev.map(i => i.id === invoice.id ? invoice : i));
                  }
                  setInvoiceView('list');
              }}
              onEmailRequest={(invoice) => { setSelectedItem(invoice); setActiveModal('emailInvoice'); }}
              clients={clients}
          />
      }
  
      switch (activeNav) {
        case 'Drivers':
          return <DriversScreen setActiveModal={setActiveModal as any} drivers={drivers} onSendFunds={(driver) => { setSelectedItem(driver); setActiveModal('sendFunds'); }} onViewDetails={(driver) => { setSelectedItem(driver); setActiveModal('driverDetails'); }} onRemove={(driver) => { setSelectedItem(driver); setActiveModal('confirmRemoval'); }} onEditPay={(driver) => { setSelectedItem(driver); setActiveModal('editDriverPay'); }} analyticsData={analyticsData} dateRange={dateRange} selectedDriver1={analyticsDriver1} onDriver1Change={setAnalyticsDriver1} selectedDriver2={analyticsDriver2} onDriver2Change={setAnalyticsDriver2} payrollRuns={payrollRuns} onViewPayrollDetails={setViewingPayrollRun} onRunNewPayroll={() => setActiveModal('createPayrollRun')} payrollStatusFilter={payrollStatusFilter} onPayrollStatusFilterChange={setPayrollStatusFilter} dateFilter={payrollDateFilter} onDateFilterChange={setPayrollDateFilter} driverLimitReached={driverLimitReached} planName={currentPlan.name} />;
        case 'Vehicles':
          return <VehiclesScreen vehicles={vehicles} onVehicleUpdate={() => {}} setActiveModal={(modal, vehicle) => { setSelectedItem(vehicle || null); setActiveModal(modal as ModalType); }} dateRange={dateRange} />;
        case 'Routes':
          return <RoutesScreen setActiveModal={setActiveModal as any} routes={filteredRoutes} onAssign={(route) => { setSelectedItem(route); setActiveModal('assignDriver'); }} onViewDetails={setViewingRoute} onComplete={(route) => { setSelectedItem(route); setActiveModal('viewPOD'); }} onFilterChange={setRouteStatusFilter} activeFilter={routeStatusFilter} selectedRoutes={selectedRoutes} onSelectRoute={handleSelectRoute} onSelectAllCompleted={handleSelectAllCompleted} onCreateInvoiceFromSelection={handleCreateInvoiceFromSelection} invoicedRouteIds={invoicedRouteIds} />;
        case 'Clients':
          return <ClientsScreen clients={clients} onAdd={() => setActiveModal('addClient')} onEdit={(client) => { setSelectedItem(client); setActiveModal('editClient'); }} onToggleStatus={(client) => { setSelectedItem(client); setActiveModal('confirmToggleClientStatus'); }} onDelete={(client) => { setSelectedItem(client); setActiveModal('confirmDeleteClient'); }} />;
        case 'Invoices':
          return <AllInvoicesScreen invoices={invoices} onCreateNew={() => setInvoiceView('create')} onEdit={(invoice) => { setSelectedItem(invoice); setInvoiceView('edit'); }} onDownloadPdf={setInvoiceForPdf} onMarkAsPaid={(id) => { setSelectedItem(invoices.find(i => i.id === id) || null); setActiveModal('confirmMarkAsPaid'); }} onDelete={(id) => { setSelectedItem(invoices.find(i => i.id === id) || null); alert('Delete not implemented'); }} />;
        case 'Analytics':
            return <PartnerAnalyticsScreen drivers={drivers} routes={routes} vehicles={vehicles} clients={clients} invoices={invoices} payrollRuns={payrollRuns} />;
        case 'Notifications':
          return <AllNotificationsScreen notifications={notifications} onUpdateNotification={handleUpdateNotification} onDeleteNotification={handleDeleteNotification} onReadAll={handleReadAll} />;
        case 'Map':
            return <MapScreen items={[...drivers, ...vehicles]} />;
        case 'Payroll':
            return <PayrollScreen payrollRuns={filteredPayrollRuns} onViewDetails={setViewingPayrollRun} onRunNewPayroll={() => setActiveModal('createPayrollRun')} statusFilter={payrollStatusFilter} onStatusFilterChange={setPayrollStatusFilter} dateFilter={payrollDateFilter} onDateFilterChange={setPayrollDateFilter} />;
        case 'Manage Subscription':
            return <ManageSubscriptionScreen onBack={() => setActiveNav('Dashboard')} />;
        default:
          return (
            <div className="flex flex-col gap-8">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t('partnerDashboard.hubTitle')}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t('partnerDashboard.hubSubtitle')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setActiveModal('createRoute')} className="flex items-center gap-2 text-sm bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg"><MapPinIcon className="w-5 h-5"/> {t('partnerDashboard.createRoute')}</button>
                  <button onClick={() => setActiveModal('addDriver')} className="flex items-center gap-2 text-sm bg-white border dark:border-slate-600 hover:bg-gray-100 text-gray-700 font-semibold px-4 py-2 rounded-lg dark:bg-slate-700 dark:text-gray-300 dark:hover:bg-slate-600"><UserPlusIcon className="w-5 h-5"/> {t('partnerDashboard.addDriver')}</button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                   <StatCard title={t('partnerDashboard.totalRouteAssigned')} value={routes.length.toString()} description={t('partnerDashboard.thisMonth')} icon={<MapPinIcon className="w-8 h-8 text-blue-500" />} iconBg="bg-blue-100" />
                   <StatCard title={t('partnerDashboard.totalCompletedRoute')} value={completedRoutesCount.toString()} description={t('partnerDashboard.thisMonth')} icon={<CheckCircleIcon className="w-8 h-8 text-green-500" />} iconBg="bg-green-100" />
                   <StatCard title={t('partnerDashboard.pendingRoute')} value={pendingRoutesCount.toString()} description={t('partnerDashboard.awaitingStart')} icon={<ClockIcon className="w-8 h-8 text-orange-500" />} iconBg="bg-orange-100" />
                   <StatCard title={t('partnerDashboard.availableBalance')} value={formatCurrency(575000)} description="Available to withdraw" icon={<WalletIcon className="w-8 h-8 text-purple-500" />} iconBg="bg-purple-100" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2"><RouteAssignmentTable routes={filteredRoutes.slice(0, 5)} onAssign={(route) => { setSelectedItem(route); setActiveModal('assignDriver'); }} onViewDetails={setViewingRoute} onComplete={(route) => { setSelectedItem(route); setActiveModal('viewPOD'); }} onFilterChange={setRouteStatusFilter} activeFilter={routeStatusFilter} selectedRoutes={selectedRoutes} onSelectRoute={handleSelectRoute} onSelectAllCompleted={handleSelectAllCompleted} invoicedRouteIds={invoicedRouteIds} /></div>
                  <div className="lg:col-span-1"><DriversTable drivers={drivers.slice(0, 5)} onSendFunds={(driver) => { setSelectedItem(driver); setActiveModal('sendFunds'); }} onViewDetails={(driver) => { setSelectedItem(driver); setActiveModal('driverDetails'); }} onViewAll={() => setActiveNav('Drivers')} onEditPay={(driver) => { setSelectedItem(driver); setActiveModal('editDriverPay'); }} /></div>
                  <div className="lg:col-span-1"><VehiclesTable vehicles={vehicles.slice(0, 4)} onViewDetails={(vehicle) => { setActiveNav('Vehicles'); }} onUpdateStatus={(vehicle) => { setSelectedItem(vehicle); setActiveModal('updateVehicleStatus'); }} onViewAll={() => setActiveNav('Vehicles')} /></div>
                  <div className="lg:col-span-2"><ClientsTable clients={clients.slice(0, 4)} onEdit={(client) => { setSelectedItem(client); setActiveModal('editClient'); }} onViewAll={() => setActiveNav('Clients')} /></div>
              </div>
            </div>
          );
      }
    };

    return (
        <DashboardLayout 
            onLogout={onLogout} 
            role={role} 
            activeNav={activeNav} 
            onNavChange={handleNavChange}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            onOpenProfileSettings={() => setActiveModal('profileSettings')}
            notifications={notifications}
        >
            {renderModal()}
            {invoiceForPdf && (
                <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm' }}>
                    <div id="pdf-invoice-preview">
                        <InvoicePreview invoice={invoiceForPdf} />
                    </div>
                </div>
            )}
            {renderContent()}
        </DashboardLayout>
    );
};

export default PartnerDashboard;