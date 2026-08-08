import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, FileText, Calendar } from 'lucide-react';
import { API_URL } from '../config';

const MyFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/feedback/my-feedback`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setFeedbacks(data);
      } catch (error) {
        console.error('Error fetching feedback', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, [user]);

  // Format data for recharts
  const chartData = feedbacks.map(fb => ({
    name: fb.reviewCycleId.name,
    Ownership: fb.metrics.ownership.score,
    Communication: fb.metrics.communication.score,
    'Quality of Work': fb.metrics.qualityOfWork.score,
    Teamwork: fb.metrics.teamwork.score,
    Reliability: fb.metrics.reliability.score,
  })).reverse(); // Oldest to newest for the chart

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500 flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium">Loading feedback data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">My Performance History</h1>
          <p className="mt-1 text-sm text-slate-500">Historical performance data and detailed review feedback.</p>
        </div>
      </div>
      
      {feedbacks.length > 0 ? (
        <>
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center mb-6 space-x-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              <h2 className="text-lg font-medium text-slate-900">Performance Trends</h2>
            </div>
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                  <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dx={-10} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="Ownership" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Communication" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Quality of Work" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Teamwork" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Reliability" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-2 pb-2">
              <FileText className="h-5 w-5 text-slate-500" />
              <h2 className="text-xl font-medium text-slate-900">Detailed Reviews</h2>
            </div>
            
            {feedbacks.map(fb => (
              <div key={fb._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-slate-400" />
                  <h3 className="text-lg font-medium text-slate-900">{fb.reviewCycleId.name}</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(fb.metrics).map(([key, value]) => (
                    <div key={key} className="bg-white border border-slate-100 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <span className="font-semibold text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        <div className="flex items-center justify-center px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-full">
                          <span className="text-sm font-bold text-indigo-700">{value.score}</span>
                          <span className="text-xs text-indigo-400 ml-0.5">/5</span>
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">{value.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 text-center flex flex-col items-center">
          <FileText className="h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No Feedback Yet</h3>
          <p className="mt-2 text-slate-500">You do not have any performance feedback records available at this time.</p>
        </div>
      )}
    </div>
  );
};

export default MyFeedback;
