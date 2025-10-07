
import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { Vehicle } from '../../types';
import ShowTrackingModal from '../modals/ShowTrackingModal';
import { 
    MagnifyingGlassIcon, AdjustmentsHorizontalIcon, ChevronUpIcon, ClockIcon, ArrowLeftIcon, 
    Cog8ToothIcon, XMarkIcon, MapPinIcon, Square2StackIcon, ArrowsPointingOutIcon, TruckIcon
} from '../Icons';

interface FleetTrackingScreenProps {
    vehicles: Vehicle[];
}

// Left sidebar item
const VehicleListItem: React.FC<{vehicle: Vehicle, onSelect: (vehicle: Vehicle) => void, isSelected: boolean}> = ({ vehicle, onSelect, isSelected }) => {
    const statusColors: { [key: string]: string } = {
        'On the Move': 'bg-green-500',
        'Parked': 'bg-yellow-500',
        'Idle': 'bg-gray-500',
        'Inactive': 'bg-red-500',
        'In-Shop': 'bg-purple-500',
    };
    
    return (
        <div 
            onClick={() => onSelect(vehicle)}
            className={`p-3 border-l-4 cursor-pointer transition-colors ${isSelected ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-700' : 'border-transparent hover:bg-gray-100 dark:hover:bg-slate-600/50'}`}
        >
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <TruckIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                    <div>
                        <p className="font-bold text-sm text-gray-800 dark:text-gray-100">{vehicle.make}</p>
                         <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mt-1">
                            <span className={`w-2 h-2 rounded-full ${statusColors[vehicle.status] || 'bg-red-500'}`}></span>
                            <span>{vehicle.status}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <ClockIcon className="w-3 h-3" />
                    <span>{vehicle.lastUpdated}</span>
                </div>
            </div>
        </div>
    );
};

// Right sidebar
const VehicleDetailsPanel: React.FC<{vehicle: Vehicle, onClose: () => void, onShowTracking: () => void}> = ({ vehicle, onClose, onShowTracking }) => {
    
    const DetailCard: React.FC<{title: string, value: string, subValue?: string, unit?: string, icon?: React.ReactNode}> = ({title, value, subValue, unit, icon}) => (
        <div className="bg-gray-100 dark:bg-slate-700/50 p-3 rounded-lg">
            <div className="flex justify-between items-start">
                <p className="text-xs text-gray-500 dark:text-gray-400">{title}</p>
                {icon && <div className="text-gray-400">{icon}</div>}
            </div>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value} <span className="text-lg font-medium">{unit}</span></p>
            {subValue && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subValue}</p>}
        </div>
    );
    
    const statusColor = vehicle.status === 'On the Move' ? 'text-green-500' : 'text-yellow-500';
    const statusBg = vehicle.status === 'On the Move' ? 'bg-green-500' : 'bg-yellow-500';


    return (
        <div className="absolute top-4 right-4 bg-white dark:bg-slate-800 w-80 rounded-lg shadow-lg flex flex-col p-4 gap-4 z-[1000] max-h-[calc(100vh-2rem)] overflow-y-auto">
            <header className="flex justify-between items-center">
                <h3 className="font-bold text-gray-800 dark:text-gray-100">{vehicle.make}</h3>
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${statusBg}`}></span>
                    <button className="text-gray-400 hover:text-gray-600"><Cog8ToothIcon className="w-5 h-5"/></button>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="w-5 h-5"/></button>
                </div>
            </header>
            <div>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Group {vehicle.group}</p>
                 <p className={`font-semibold ${statusColor}`}>{vehicle.status}</p>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Last Updated: {vehicle.lastUpdated}</p>
            </div>
            <div className="flex gap-2">
                <button onClick={onShowTracking} className="flex-1 bg-indigo-500 text-white text-sm font-semibold py-2 rounded-lg hover:bg-indigo-600">Show Tracking</button>
                <button className="flex-1 bg-gray-200 text-gray-700 text-sm font-semibold py-2 rounded-lg hover:bg-gray-300 dark:bg-slate-700 dark:text-gray-200 dark:hover:bg-slate-600">Show Events</button>
            </div>
            <div className="space-y-3">
                <DetailCard title="Current Speed" value={vehicle.currentSpeed?.toFixed(2) || '0.00'} unit="Kmph" />
                <DetailCard title="Engine Hours" value={vehicle.engineHours?.total.toString() || '0'} unit="H" subValue={`Today: ${vehicle.engineHours?.today || 0} hrs | Yesterday: ${vehicle.engineHours?.yesterday || 0} hrs`} />
                <DetailCard title="Odometer" value={vehicle.odometer?.toLocaleString() || '0'} unit="Km" subValue={`Today: ${vehicle.odometerHistory?.today || 0} Km | Yesterday: ${vehicle.odometerHistory?.yesterday || 0} Km`} />
                <DetailCard title="Vehicle Battery" value={vehicle.batteryLevel?.toString() || 'N/A'} unit="%" />
            </div>
        </div>
    );
};


const FleetTrackingScreen: React.FC<FleetTrackingScreenProps> = ({ vehicles }) => {
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(vehicles.find(v => v.lat && v.lng) || null);
    const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredVehicles = useMemo(() => {
        return vehicles.filter(v => 
            v.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
            v.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
            v.status.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [vehicles, searchQuery]);
    
    const center: [number, number] = useMemo(() => {
        if (selectedVehicle && selectedVehicle.lat && selectedVehicle.lng) {
            return [selectedVehicle.lat, selectedVehicle.lng];
        }
        const firstLocatedVehicle = vehicles.find(v => v.lat && v.lng);
        if (firstLocatedVehicle) {
            return [firstLocatedVehicle.lat!, firstLocatedVehicle.lng!];
        }
        return [6.5244, 3.3792]; // Default to Lagos
    }, [selectedVehicle, vehicles]);

    const handleSelectVehicle = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
    };

    return (
        <div className="h-[calc(100vh-10rem)] w-full flex relative rounded-xl overflow-hidden shadow-lg">
            {isTrackingModalOpen && <ShowTrackingModal onClose={() => setIsTrackingModalOpen(false)} />}
            
            {/* Left Sidebar */}
            <div className="w-80 bg-white dark:bg-slate-800 flex flex-col z-10">
                <header className="p-4 border-b dark:border-slate-700">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Fleet Tracking</h2>
                    <div className="mt-4 flex items-center justify-between">
                        <button className="font-semibold text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500 pb-1">All ({vehicles.length})</button>
                        <button className="font-semibold text-gray-500 dark:text-gray-400">Vehicles</button>
                        <button className="font-semibold text-gray-500 dark:text-gray-400">Driver</button>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <div className="relative flex-grow">
                             <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="text" placeholder="Search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-gray-100 dark:bg-slate-700 pl-10 pr-4 py-2 rounded-lg text-sm focus:outline-none"/>
                        </div>
                        <button className="p-2 bg-gray-100 dark:bg-slate-700 rounded-lg">
                            <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-500 dark:text-gray-400"/>
                        </button>
                    </div>
                </header>
                <div className="flex-grow overflow-y-auto">
                    <div className="p-2 text-gray-600 dark:text-gray-400 font-bold flex justify-between items-center">
                        <span>Group 001</span>
                        <ChevronUpIcon className="w-5 h-5"/>
                    </div>
                    {filteredVehicles.map(v => (
                        <VehicleListItem 
                            key={v.id} 
                            vehicle={v} 
                            onSelect={handleSelectVehicle}
                            isSelected={selectedVehicle?.id === v.id}
                        />
                    ))}
                </div>
            </div>
            
            {/* Map Area */}
            <div className="flex-grow relative">
                <MapContainer key={center.toString()} center={center} zoom={14} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }} className="z-0">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {vehicles.filter(v => v.lat && v.lng).map(v => (
                         <Marker key={v.id} position={[v.lat!, v.lng!]}>
                            <Popup>{v.make}</Popup>
                        </Marker>
                    ))}
                </MapContainer>
                
                {/* Map Overlays */}
                <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
                    <div className="flex gap-2 items-center bg-white dark:bg-slate-800 p-2 rounded-lg shadow-lg">
                        <button className="p-2 rounded hover:bg-gray-100 dark:hover:bg-slate-700">
                            <ArrowLeftIcon className="w-5 h-5 text-gray-600 dark:text-gray-300"/>
                        </button>
                        <div className="relative flex-grow">
                            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="text" placeholder="Search place in google maps" className="bg-gray-100 dark:bg-slate-700 pl-10 pr-4 py-2 rounded-lg text-sm w-72 focus:outline-none"/>
                        </div>
                         <div className="flex items-center gap-2 pr-2">
                            <label htmlFor="live-traffic" className="text-sm text-gray-600 dark:text-gray-300">Live Traffic</label>
                            <div className="w-10 h-5 bg-gray-200 dark:bg-slate-600 rounded-full flex items-center p-0.5 cursor-pointer">
                                <div className="w-4 h-4 bg-white rounded-full shadow-md transform"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute top-4 right-96 z-[1000] flex flex-col gap-2">
                     <button className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg"><MapPinIcon className="w-5 h-5 text-gray-600 dark:text-gray-300"/></button>
                     <button className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg"><Square2StackIcon className="w-5 h-5 text-gray-600 dark:text-gray-300"/></button>
                     <button className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg"><ArrowsPointingOutIcon className="w-5 h-5 text-gray-600 dark:text-gray-300"/></button>
                </div>

                {/* Right Sidebar */}
                {selectedVehicle && <VehicleDetailsPanel vehicle={selectedVehicle} onClose={() => setSelectedVehicle(null)} onShowTracking={() => setIsTrackingModalOpen(true)} />}

            </div>
        </div>
    );
};

export default FleetTrackingScreen;
