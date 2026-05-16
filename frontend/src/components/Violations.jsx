import React, { useState, useEffect } from 'react';
import { AlertTriangle, Filter, Search, Eye, Edit, Trash2 } from 'lucide-react';
import { violationsAPI } from '../services/api';
import { 
  formatDate, 
  formatCategoryName, 
  formatStatusName,
  getSeverityColor,
  getStatusColor,
  getRiskScoreColor,
  formatCurrency,
  getUrgencyIndicator
} from '../utils/helpers';

const Violations = () => {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    category: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchViolations();
  }, [filters]);

  const fetchViolations = async () => {
    try {
      setLoading(true);
      const response = await violationsAPI.getAll(filters);
      setViolations(response.data);
    } catch (error) {
      console.error('Error fetching violations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredViolations = violations.filter(v => 
    v.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.system.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.violationId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStatusChange = async (id, newStatus) => {
    try {
      await violationsAPI.update(id, { status: newStatus });
      fetchViolations();
    } catch (error) {
      console.error('Error updating violation status:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Privacy Violations</h1>
          <p className="text-gray-600 mt-1">Monitor and manage privacy compliance violations</p>
        </div>
        <button className="btn btn-primary">
          Add Violation
        </button>
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search violations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="accepted_risk">Accepted Risk</option>
          </select>

          <select
            value={filters.severity}
            onChange={(e) => setFilters({...filters, severity: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Categories</option>
            <option value="consent_management">Consent Management</option>
            <option value="data_retention">Data Retention</option>
            <option value="privacy_notice">Privacy Notice</option>
            <option value="data_subject_rights">Data Subject Rights</option>
            <option value="data_security">Data Security</option>
            <option value="cross_border_transfer">Cross Border Transfer</option>
            <option value="purpose_limitation">Purpose Limitation</option>
            <option value="data_minimization">Data Minimization</option>
          </select>
        </div>
      </div>

      {/* Violations Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Violation
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  System
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredViolations.map((violation) => {
                const urgency = getUrgencyIndicator(violation.dueDate);
                
                return (
                  <tr key={violation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {violation.violationId}
                        </div>
                        <div className="text-sm text-gray-500 max-w-xs truncate">
                          {violation.description}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{violation.system}</div>
                      <div className="text-sm text-gray-500">{violation.department}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {formatCategoryName(violation.category)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge badge-${violation.severity}`}>
                        {violation.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`text-sm font-medium ${getRiskScoreColor(violation.riskScore)}`}>
                          {violation.riskScore?.toFixed(1) || 'N/A'}
                        </span>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              violation.riskScore >= 80 ? 'bg-danger-500' :
                              violation.riskScore >= 60 ? 'bg-warning-500' :
                              violation.riskScore >= 40 ? 'bg-primary-500' : 'bg-success-500'
                            }`}
                            style={{ width: `${Math.min(violation.riskScore || 0, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={violation.status}
                        onChange={(e) => handleStatusChange(violation.id, e.target.value)}
                        className={`text-sm rounded-full px-2 py-1 border-0 ${getStatusColor(violation.status)}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="accepted_risk">Accepted Risk</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(violation.dueDate)}
                      </div>
                      <div className={`text-xs ${urgency.color}`}>
                        {urgency.text}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button className="text-primary-600 hover:text-primary-900">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-danger-600 hover:text-danger-900">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredViolations.length === 0 && (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No violations found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Violations</p>
              <p className="text-2xl font-bold text-gray-900">{filteredViolations.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Critical Issues</p>
              <p className="text-2xl font-bold text-danger-600">
                {filteredViolations.filter(v => v.severity === 'critical').length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-danger-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Open Issues</p>
              <p className="text-2xl font-bold text-warning-600">
                {filteredViolations.filter(v => v.status === 'open').length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-warning-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Potential Fines</p>
              <p className="text-2xl font-bold text-primary-600">
                {formatCurrency(
                  filteredViolations.reduce((sum, v) => sum + (v.potentialFine || 0), 0)
                )}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-primary-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Violations;

// Made with Bob
