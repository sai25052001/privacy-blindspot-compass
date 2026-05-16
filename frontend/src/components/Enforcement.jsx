import React, { useState, useEffect } from 'react';
import { Globe, TrendingUp, Building2, Scale } from 'lucide-react';
import { enforcementAPI } from '../services/api';
import { formatDate, formatCurrency, formatCategoryName, formatNumber } from '../utils/helpers';

const Enforcement = () => {
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    regulation: '',
    country: ''
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [casesData, statsData] = await Promise.all([
        enforcementAPI.getAll(filters),
        enforcementAPI.getStats()
      ]);
      setCases(casesData.data);
      setStats(statsData.data);
    } catch (error) {
      console.error('Error fetching enforcement data:', error);
    } finally {
      setLoading(false);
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Regulatory Enforcement Intelligence</h1>
        <p className="text-gray-600 mt-1">Global privacy enforcement actions and penalties</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Cases</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.summary?.totalCases || 0}</p>
            </div>
            <Scale className="w-8 h-8 text-primary-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Fines</p>
              <p className="text-3xl font-bold text-danger-600">
                {formatCurrency(stats?.summary?.totalFines || 0)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-danger-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Fine</p>
              <p className="text-3xl font-bold text-warning-600">
                {formatCurrency(stats?.summary?.avgFine || 0)}
              </p>
            </div>
            <Building2 className="w-8 h-8 text-warning-400" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Affected People</p>
              <p className="text-3xl font-bold text-primary-600">
                {formatNumber(stats?.summary?.totalAffectedIndividuals || 0)}
              </p>
            </div>
            <Globe className="w-8 h-8 text-primary-400" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <select
            value={filters.regulation}
            onChange={(e) => setFilters({...filters, regulation: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Regulations</option>
            <option value="GDPR">GDPR</option>
            <option value="DPDPA">DPDPA</option>
            <option value="CCPA">CCPA</option>
            <option value="LGPD">LGPD</option>
            <option value="PIPEDA">PIPEDA</option>
          </select>

          <input
            type="text"
            placeholder="Filter by country..."
            value={filters.country}
            onChange={(e) => setFilters({...filters, country: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Top 10 Largest Fines */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 10 Largest Fines</h3>
        <div className="space-y-3">
          {stats?.topFines?.slice(0, 10).map((fine, index) => (
            <div key={fine.caseId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-600 font-bold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{fine.company}</p>
                  <p className="text-sm text-gray-600">
                    {formatCategoryName(fine.violationCategory)} • {fine.regulation}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-danger-600">{formatCurrency(fine.fineAmount)}</p>
                <p className="text-sm text-gray-500">{formatDate(fine.enforcementDate)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cases by Regulation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cases by Regulation</h3>
          <div className="space-y-3">
            {stats?.byRegulation?.map((item) => (
              <div key={item.regulation} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center">
                    <span className="text-lg font-bold text-primary-600">{item.regulation}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{item.regulation}</p>
                    <p className="text-sm text-gray-600">{item.count} cases</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-danger-600">{formatCurrency(item.totalFines)}</p>
                  <p className="text-sm text-gray-500">Total fines</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cases by Category</h3>
          <div className="space-y-3">
            {stats?.byCategory?.map((item) => (
              <div key={item.category} className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{formatCategoryName(item.category)}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{ width: `${(item.count / stats.summary.totalCases) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{item.count}</span>
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <p className="text-sm font-medium text-gray-900">{formatCurrency(item.avgFine)}</p>
                  <p className="text-xs text-gray-500">Avg fine</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All Cases Table */}
      <div className="card overflow-hidden">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 px-6 pt-6">All Enforcement Cases</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Case ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Regulator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Violation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fine Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {cases.map((enfCase) => (
                <tr key={enfCase.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{enfCase.caseId}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{enfCase.company}</div>
                      <div className="text-sm text-gray-500">{enfCase.industry}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{enfCase.regulator}</div>
                      <div className="text-sm text-gray-500">{enfCase.country}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs">
                      {formatCategoryName(enfCase.violationCategory)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      <span className="badge badge-medium">{enfCase.regulation}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-danger-600">
                      {formatCurrency(enfCase.fineAmount, enfCase.currency)}
                    </div>
                    {enfCase.affectedIndividuals && (
                      <div className="text-xs text-gray-500">
                        {formatNumber(enfCase.affectedIndividuals)} affected
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(enfCase.enforcementDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Enforcement;

// Made with Bob
