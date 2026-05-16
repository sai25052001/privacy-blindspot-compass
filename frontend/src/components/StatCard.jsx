import React from 'react';
import { formatCurrency, formatNumber } from '../utils/helpers';

const StatCard = ({ title, value, icon, trend, trendValue, type = 'number', color = 'primary' }) => {
  const colorClasses = {
    primary: 'bg-primary-50 text-primary-600',
    danger: 'bg-danger-50 text-danger-600',
    warning: 'bg-warning-50 text-warning-600',
    success: 'bg-success-50 text-success-600',
  };

  const formatValue = () => {
    if (type === 'currency') return formatCurrency(value);
    if (type === 'number') return formatNumber(value);
    return value;
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">{formatValue()}</p>
          {trend && (
            <div className="flex items-center gap-1">
              <span className={`text-sm font-medium ${trend === 'up' ? 'text-danger-600' : 'text-success-600'}`}>
                {trend === 'up' ? '↑' : '↓'} {trendValue}
              </span>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;

// Made with Bob
