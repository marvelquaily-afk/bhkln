export const ROLE_COLORS = {
  student: {
    primary: '#1976D2',
    light: '#E3F2FD', 
    dark: '#1565C0'
  },
  admin: {
    primary: '#F57C00',
    light: '#FFF8E1',
    dark: '#EF6C00'
  },
  highadmin: {
    primary: '#7B1FA2',
    light: '#F3E5F5',
    dark: '#6A1B9A'
  }
} as const;

export const ROLE_LABELS = {
  student: 'Élève',
  admin: 'Admin',
  highadmin: 'Haut Admin'
} as const;

export const ORDER_STATUS = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  ready: 'Prête',
  completed: 'Terminée',
  cancelled: 'Annulée'
} as const;

export const USER_STATUS = {
  pending: 'En attente',
  active: 'Actif',
  suspended: 'Suspendu'
} as const;

export const SUPPORT_EMAIL = 'support@cantine-scolaire.fr';
export const SUPPORT_PHONE = '+33123456789';

export const APP_CONFIG = {
  name: 'Cantine Scolaire',
  version: '1.0.0',
  description: 'Application de gestion de cantine scolaire',
  author: 'École'
} as const;
