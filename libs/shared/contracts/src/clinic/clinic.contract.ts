export enum StaffRole {
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  CONSULTANT = 'consultant',
  TECHNICIAN = 'technician',
  RECEPTIONIST = 'receptionist',
  MANAGER = 'manager',
  ADMIN = 'admin',
}

export interface ClinicAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ClinicContact {
  phone: string;
  email: string;
  website?: string;
}

export interface OperatingHours {
  [key: string]: {
    open: string;
    close: string;
    closed?: boolean;
  };
}

export interface RegisterClinicRequest {
  name: string;
  address: ClinicAddress;
  contact: ClinicContact;
  description?: string;
  services?: string[];
  specializations?: string[];
  capacity?: number;
  operatingHours?: OperatingHours;
}

export interface UpdateClinicRequest {
  id: string;
  name?: string;
  description?: string;
  address?: ClinicAddress;
  contact?: ClinicContact;
  services?: string[];
  specializations?: string[];
  capacity?: number;
  operatingHours?: OperatingHours;
}

export interface ClinicResponse {
  id: string;
  name: string;
  description?: string;
  address: ClinicAddress;
  contact: ClinicContact;
  status: string;
  operatingHours?: OperatingHours;
  services: string[];
  specializations: string[];
  capacity: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssignStaffRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: StaffRole;
  clinicId: string;
  specializations?: string[];
  certifications?: string[];
  hireDate?: string;
  hourlyRate?: number;
  schedule?: any;
}

export interface UpdateStaffRequest {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  specializations?: string[];
  certifications?: string[];
  hourlyRate?: number;
  schedule?: any;
}

export interface StaffResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: StaffRole;
  status: string;
  specializations: string[];
  certifications: string[];
  hireDate?: string;
  hourlyRate?: number;
  schedule?: any;
  clinicId: string;
  createdAt: string;
  updatedAt: string;
}
