import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Shield, TrendingUp, Users, FileText, Activity } from 'lucide-react';
import StatCard from './StatCard';
import { violationsAPI, enforcementAPI } from '../services/api';
import { formatCurrency, formatNumber, getSeverityColor, formatCategoryName } from '../utils/helpers';

const COLORS = {
  critical: '#ef4444',
  high: '#f59e0b',
  medium: '#0ea5e9',
  low: '#22c55e'
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [enforcementStats, setEnforcementStats] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [violationData, enforcementData] = await Promise.all([
        violationsAPI.getStats(),
        enforcementAPI.getStats()
      ]);
      setStats(violationData.data);
      setEnforcementStats(enforcementData.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const severityData = stats?.bySeverity?.map(item => ({
    name: item.severity.charAt(0).toUpperCase() + item.severity.slice(1),
    value: item.count,
    color: COLORS[item.severity]
  })) || [];

  const categoryData = stats?.byCategory?.map(item => ({
    name: formatCategoryName(item.category),
    count: item.count
  })) || [];

  const systemData = stats?.bySystem?.slice(0, 5).map(item => ({
    name: item.system,
    violations: item.count,
    avgRisk: item.avgRisk
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Privacy Compliance Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time privacy violation monitoring and risk assessment</p>
        </div>
        <button 
          onClick={fetchData}
          className="btn btn-primary flex items-center gap-2"
        >
          <Activity className="w-4 h-4" />
          Refresh Data
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Violations"
          value={stats?.summary?.totalViolations || 0}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="danger"
          type="number"
        />
        <StatCard
          title="Open Violations"
          value={stats?.summary?.openViolations || 0}
          icon={<FileText className="w-6 h-6" />}
          color="warning"
          type="number"
        />
        <StatCard
          title="Critical Issues"
          value={stats?.summary?.criticalViolations || 0}
          icon={<Shield className="w-6 h-6" />}
          color="danger"
          type="number"
        />
        <StatCard
          title="Potential Fines"
          value={stats?.summary?.totalPotentialFines || 0}
          icon={<TrendingUp className="w-6 h-6" />}
          color="primary"
          type="currency"
        />
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Affected Records</h3>
          <p className="text-3xl font-bold text-primary-600">
            {formatNumber(stats?.summary?.totalAffectedRecords || 0)}
          </p>
          <p className="text-sm text-gray-600 mt-1">Individuals impacted</p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Average Risk Score</h3>
          <p className="text-3xl font-bold text-warning-600">
            {stats?.summary?.avgRiskScore?.toFixed(1) || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">Out of 100</p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Enforcement Cases</h3>
          <p className="text-3xl font-bold text-danger-600">
            {enforcementStats?.summary?.totalCases || 0}
          </p>
          <p className="text-sm text-gray-600 mt-1">Global regulatory actions</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Severity Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Violations by Severity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {severityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Violations by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={12} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Systems */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Systems by Violations</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={systemData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} fontSize={12} />
              <Tooltip />
              <Bar dataKey="violations" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Violation Status</h3>
          <div className="space-y-4">
            {stats?.byStatus?.map((item, index) => {
              const total = stats.summary.totalViolations;
              const percentage = ((item.count / total) * 100).toFixed(1);
              const statusColors = {
                open: 'bg-danger-500',
                in_progress: 'bg-warning-500',
                resolved: 'bg-success-500',
                accepted_risk: 'bg-gray-500'
              };
              
              return (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {item.status.replace('_', ' ')}
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {item.count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${statusColors[item.status]}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Enforcement Intelligence */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Enforcement Intelligence</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-danger-50 rounded-lg">
            <p className="text-sm text-danger-600 font-medium mb-1">Total Fines Issued</p>
            <p className="text-2xl font-bold text-danger-700">
              {formatCurrency(enforcementStats?.summary?.totalFines || 0)}
            </p>
          </div>
          <div className="p-4 bg-warning-50 rounded-lg">
            <p className="text-sm text-warning-600 font-medium mb-1">Average Fine</p>
            <p className="text-2xl font-bold text-warning-700">
              {formatCurrency(enforcementStats?.summary?.avgFine || 0)}
            </p>
          </div>
          <div className="p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-primary-600 font-medium mb-1">Affected Individuals</p>
            <p className="text-2xl font-bold text-primary-700">
              {formatNumber(enforcementStats?.summary?.totalAffectedIndividuals || 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

// Made with Bob
