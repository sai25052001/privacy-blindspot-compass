import { format } from 'date-fns';

/**
 * Format currency values
 */
export const formatCurrency = (amount, currency = 'EUR') => {
  if (!amount) return '€0';
  
  const currencySymbols = {
    EUR: '€',
    USD: '$',
    GBP: '£',
    INR: '₹',
    PLN: 'zł',
    HUF: 'Ft'
  };
  
  const symbol = currencySymbols[currency] || currency;
  
  if (amount >= 1000000000) {
    return `${symbol}${(amount / 1000000000).toFixed(1)}B`;
  } else if (amount >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(1)}K`;
  }
  
  return `${symbol}${amount.toLocaleString()}`;
};

/**
 * Format large numbers
 */
export const formatNumber = (num) => {
  if (!num) return '0';
  
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(1)}B`;
  } else if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  
  return num.toLocaleString();
};

/**
 * Format dates
 */
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return 'N/A';
  return format(new Date(date), formatStr);
};

/**
 * Get severity color class
 */
export const getSeverityColor = (severity) => {
  const colors = {
    critical: 'text-danger-600 bg-danger-50',
    high: 'text-warning-600 bg-warning-50',
    medium: 'text-primary-600 bg-primary-50',
    low: 'text-success-600 bg-success-50'
  };
  return colors[severity] || colors.medium;
};

/**
 * Get status color class
 */
export const getStatusColor = (status) => {
  const colors = {
    open: 'text-danger-600 bg-danger-50',
    in_progress: 'text-warning-600 bg-warning-50',
    resolved: 'text-success-600 bg-success-50',
    accepted_risk: 'text-gray-600 bg-gray-50'
  };
  return colors[status] || colors.open;
};

/**
 * Get risk score color
 */
export const getRiskScoreColor = (score) => {
  if (score >= 80) return 'text-danger-600';
  if (score >= 60) return 'text-warning-600';
  if (score >= 40) return 'text-primary-600';
  return 'text-success-600';
};

/**
 * Get risk score background color
 */
export const getRiskScoreBgColor = (score) => {
  if (score >= 80) return 'bg-danger-100';
  if (score >= 60) return 'bg-warning-100';
  if (score >= 40) return 'bg-primary-100';
  return 'bg-success-100';
};

/**
 * Format category name
 */
export const formatCategoryName = (category) => {
  if (!category) return '';
  return category
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Format status name
 */
export const formatStatusName = (status) => {
  if (!status) return '';
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Calculate days until due
 */
export const getDaysUntilDue = (dueDate) => {
  if (!dueDate) return null;
  
  const now = new Date();
  const due = new Date(dueDate);
  const diffTime = due - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

/**
 * Get urgency indicator
 */
export const getUrgencyIndicator = (dueDate) => {
  const days = getDaysUntilDue(dueDate);
  
  if (days === null) return { text: 'No deadline', color: 'text-gray-500' };
  if (days < 0) return { text: `${Math.abs(days)} days overdue`, color: 'text-danger-600' };
  if (days === 0) return { text: 'Due today', color: 'text-danger-600' };
  if (days <= 7) return { text: `${days} days left`, color: 'text-warning-600' };
  if (days <= 30) return { text: `${days} days left`, color: 'text-primary-600' };
  return { text: `${days} days left`, color: 'text-success-600' };
};

/**
 * Category icons mapping
 */
export const getCategoryIcon = (category) => {
  const icons = {
    consent_management: '✓',
    data_retention: '⏱',
    privacy_notice: '📄',
    data_subject_rights: '👤',
    data_security: '🔒',
    cross_border_transfer: '🌍',
    purpose_limitation: '🎯',
    data_minimization: '📊'
  };
  return icons[category] || '📋';
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100);
};

/**
 * Truncate text
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Made with Bob
