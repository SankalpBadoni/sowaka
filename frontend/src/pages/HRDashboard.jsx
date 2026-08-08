import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App';
import { Users, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { API_URL } from '../config';

const HRDashboard = () => {
  const [dashboardData, setDashboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/feedback/hr-dashboard`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        // Filter out cases where there is a message but no data (e.g. no active cycle)
        if (Array.isArray(data)) {
          setDashboardData(data);
        } else {
          setDashboardData([]);
        }
      } catch (error) {
        console.error('Error fetching HR dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500 flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  const totalPendingManagers = dashboardData.length;
  const totalPendingReviews = dashboardData.reduce((acc, curr) => acc + curr.pendingCount, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">HR Completion Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Overview of the current active review cycle completion status.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
            Current Active Cycle
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Managers Pending</div>
            <div className="text-4xl font-bold text-slate-900">{totalPendingManagers}</div>
          </div>
          <div className="h-12 w-12 bg-amber-50 rounded-lg flex items-center justify-center border border-amber-100">
            <Users className="h-6 w-6 text-amber-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Pending Reviews</div>
            <div className="text-4xl font-bold text-slate-900">{totalPendingReviews}</div>
          </div>
          <div className="h-12 w-12 bg-red-50 rounded-lg flex items-center justify-center border border-red-100">
            <FileText className="h-6 w-6 text-red-600" />
          </div>
        </div>
      </div>

      {/* Data Table / List */}
      <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-slate-400" />
            <h3 className="text-lg font-medium text-slate-900">
              Managers Blocking Completion
            </h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Manager
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Pending Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Missing Reviews For
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {dashboardData.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-3" />
                      <p className="text-emerald-700 font-medium">All managers have completed their reviews!</p>
                      <p className="text-slate-500 text-sm mt-1">The active cycle is fully complete.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                dashboardData.map((item, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-900">{item.manager.name}</span>
                        <span className="text-sm text-slate-500">{item.manager.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        {item.pendingCount} Pending
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-600 flex flex-wrap gap-1">
                        {item.pendingReports.map((r, i) => (
                          <span key={i} className="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs border border-slate-200">
                            {r.name}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;
