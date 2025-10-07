import React from 'react';

// New User type
export interface User {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL?: string | null;
    phone?: string;
    whatsappOptIn?: boolean;
    role?: string | null; // Added role
    partnerId?: string; // Added for drivers
}

export interface Visit {
    // FIX: Add id property to conform to the seedAndGetData function's type constraint.
    id: number;
    name: string;
    role: string;
    avatar: string;
    time: string;
    date: string;
}

export interface Product {
    id: string;
    name: string;
    company: string;
    date: string;
    price: number;
    sellPrice: number;
    stock: number;
    status: 'Process' | 'Out Stock' | 'Inactive' | 'Draft List';
    image: string;
}

export interface DeliveryContact {
  id: string;
  name: string; // Nickname for the contact, e.g., "Home Office"
  recipientName: string; // Actual recipient's name
  address: string;
  phone: string;
}

export interface DeliveryStop {
  id: string;
  recipientName: string;
  destination: string;
  contactPhone: string;
  itemName: string;
  quantity: number;
  uom: string;
  status: 'Pending' | 'Out for Delivery' | 'Delivered' | 'Failed';
  imageUrl?: string;
  podUrl?: string; // Proof of Delivery image URL
}

export interface Transporter {
    id: string;
    name: string;
    rating: number;
    status: 'Active' | 'Inactive';
    contactEmail: string;
    contactPhone: string;
    lat?: number;
    lng?: number;
}

export interface TrackingEvent {
  title: string;
  subtitle: string;
  timestamp: string;
  status: 'completed' | 'active' | 'pending';
}

export interface Shipment {
    id: string;
    origin: string;
    date: string;
    status: 'Pending' | 'Assigned to Transporter' | 'In Transit' | 'Partially Delivered' | 'Completed';
    stops: DeliveryStop[];
    transporterId?: string;
    trackingHistory?: TrackingEvent[];
    imageUrl?: string;
    cost: number;
    estimatedDeliveryTimestamp?: string;
    completedTimestamp?: string;
}

export interface WalletTransaction {
    id: string;
    type: 'credit' | 'debit';
    amount: number;
    description: string;
    date: string;
}

export interface Driver {
    id: number;
    name: string;
    location: string;
    status: 'On-route' | 'Idle' | 'Offline';
    avatar: string;
    licenseNumber: string;
    phone: string;
    nin?: string;
    licensePhotoUrl?: string;
    lat?: number;
    lng?: number;
    safetyScore?: number;
    baseSalary: number; // Annual base salary
    pensionContributionRate: number; // Employee's contribution percentage, e.g., 8 for 8%
    nhfContributionRate: number; // National Housing Fund contribution, e.g., 2.5 for 2.5%
    walletBalance: number;
    transactions: WalletTransaction[];
    partnerId?: string;
}

export interface Expense {
  id: string;
  type: 'Fuel' | 'Tolls' | 'Maintenance' | 'Other';
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export interface Route {
    id: string;
    driverName: string;
    driverAvatar: string;
    vehicle: string;
    stops: DeliveryStop[];
    progress: number;
    status: 'In Progress' | 'Completed' | 'Pending' | 'Pending Acceptance';
    podUrl?: string;
    distanceKm: number;
    rate: number;
    expenses?: Expense[];
    completionDate?: string;
    driverId?: number; // Added to link route to a driver
}

export interface MaintenanceLog {
  id: string;
  date: string;
  type: 'Service' | 'Repair' | 'Tires' | 'Fuel' | 'Other';
  odometer: number;
  description: string;
  cost: number;
}

export interface VehicleDocument {
  id: string;
  name: string;
  type: 'Registration' | 'Insurance' | 'License Renewal';
  expiryDate: string;
  fileUrl: string; // a mock URL
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  vin: string;
  status: 'On the Move' | 'Parked' | 'Idle' | 'Inactive' | 'In-Shop';
  odometer: number;
  odometerHistory?: { today: number; yesterday: number };
  lastServiceDate: string;
  nextServiceDate: string;
  maintenanceLogs: MaintenanceLog[];
  documents: VehicleDocument[];
  lat?: number;
  lng?: number;
  lastUpdated?: string;
  currentSpeed?: number;
  engineHours?: { total: number; today: number; yesterday: number };
  batteryLevel?: number;
  group?: string;
}

export interface Client {
    id: string;
    name:string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    tin?: string;
    cacNumber?: string;
    status: 'Active' | 'Inactive';
}

export interface DriverPerformanceData {
    driverId: number;
    date: string; // YYYY-MM-DD
    completedRoutes: number;
    totalDeliveries: number;
    onTimeDeliveries: number;
    distanceKm: number;
}

// Invoice Feature Types
export interface InvoiceItem {
    id: number;
    description: string;
    units: number;
    price: number;
}

export interface CompanyDetails {
    name: string;
    address: string;
    email: string;
    phone: string;
    abn?: string;
    website?: string;
    logoUrl?: string;
}

export interface PaymentDetails {
    method: string;
    accountName: string;
    accountNumber: string;
    code?: string; // BSB or Sort Code
}

export interface Invoice {
    id: string;
    project: string;
    issuedDate: string;
    dueDate: string;
    from: CompanyDetails;
    to: CompanyDetails;
    items: InvoiceItem[];
    notes: string;
    paymentDetails: PaymentDetails;
    signatureUrl?: string;
    status: 'Draft' | 'Sent' | 'Paid';
}

export type NotificationType = 'Order' | 'Driver' | 'Vehicle' | 'System' | 'Wallet';

export interface Notification {
    id: number;
    icon: string; // Changed from React.ReactNode to string
    iconBg: string;
    title: string;
    description: string;
    timestamp: string; // ISO string for proper sorting
    type: NotificationType;
    read: boolean;
    recipientId?: number | string; // To target a specific user/driver
}

export interface SubscriptionPlan {
    key: string;
    price: number;
    isPopular: boolean;
}

export interface Material {
    id: string;
    name: string;
    description: string;
    defaultUom: string;
}

export interface Payslip {
    id: string;
    driverId: number;
    driverName: string;
    payPeriod: string;
    payDate: string;
    basePay: number; // Monthly base pay
    bonuses: number;
    grossPay: number; // base + bonuses
    tax: number; // PAYE tax
    pension: number; // Employee pension contribution
    nhf: number; // National Housing Fund
    netPay: number; // gross - tax - pension - nhf
    status: 'Draft' | 'Paid';
}

export interface PayrollRun {
    id: string;
    periodStart: string;
    periodEnd: string;
    payDate: string;
    status: 'Draft' | 'Processed' | 'Paid';
    payslips: Payslip[];
}