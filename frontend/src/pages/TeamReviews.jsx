import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App';
import { ClipboardList, CheckCircle, User, ChevronRight, AlertCircle } from 'lucide-react';
import { API_URL } from '../config';

const DEFAULT_METRICS = {
  ownership: { score: 3, comment: '' },
  communication: { score: 3, comment: '' },
  qualityOfWork: { score: 3, comment: '' },
  teamwork: { score: 3, comment: '' },
  reliability: { score: 3, comment: '' }
};

const TeamReviews = () => {
  const [pendingReviews, setPendingReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchPendingReviews();
  }, [user]);

  const fetchPendingReviews = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/feedback/team-reviews`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setPendingReviews(data);
    } catch (error) {
      console.error('Error fetching pending reviews', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = (parameter, score) => {
    setMetrics(prev => ({
      ...prev,
      [parameter]: { ...prev[parameter], score: Number(score) }
    }));
  };

  const handleCommentChange = (parameter, comment) => {
    setMetrics(prev => ({
      ...prev,
      [parameter]: { ...prev[parameter], comment }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.put(`${API_URL}/api/feedback/${selectedReview._id}/submit`, 
        { metrics },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      
      setSelectedReview(null);
      setMetrics(DEFAULT_METRICS);
      await fetchPendingReviews();
    } catch (error) {
      console.error('Error submitting feedback', error);
      alert('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500 flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium">Loading pending reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Team Reviews</h1>
          <p className="mt-1 text-sm text-slate-500">Provide performance feedback for your direct reports.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${pendingReviews.length > 0 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
            {pendingReviews.length} Action Required
          </span>
        </div>
      </div>
      
      {pendingReviews.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 text-center flex flex-col items-center">
          <CheckCircle className="h-12 w-12 text-emerald-400 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">All caught up!</h3>
          <p className="mt-2 text-slate-500">You have no pending reviews for the current cycle.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Sidebar */}
          <div className="md:col-span-4 lg:col-span-3 space-y-4">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Pending List</h2>
            <nav className="space-y-2">
              {pendingReviews.map(review => {
                const isSelected = selectedReview?._id === review._id;
                return (
                  <button
                    key={review._id}
                    onClick={() => {
                      setSelectedReview(review);
                      setMetrics(DEFAULT_METRICS);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-all duration-200 ${
                      isSelected 
                        ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${isSelected ? 'bg-indigo-200 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                        <User className="h-4 w-4" />
                      </div>
                      <div className="text-left truncate">
                        <div className={`font-medium text-sm truncate ${isSelected ? 'text-indigo-900' : 'text-slate-900'}`}>{review.revieweeId.name}</div>
                        <div className={`text-xs truncate ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`}>{review.revieweeId.email}</div>
                      </div>
                    </div>
                    {isSelected && <ChevronRight className="h-4 w-4 text-indigo-500 flex-shrink-0" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="md:col-span-8 lg:col-span-9">
            {selectedReview ? (
              <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50 flex items-center space-x-3">
                  <ClipboardList className="h-6 w-6 text-indigo-600" />
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Reviewing: {selectedReview.revieweeId.name}
                    </h2>
                    <p className="text-sm text-slate-500">Please provide a score and justification for each metric.</p>
                  </div>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-8">
                  {Object.keys(DEFAULT_METRICS).map(param => (
                    <div key={param} className="p-5 rounded-lg border border-slate-100 bg-slate-50/30">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 space-y-3 sm:space-y-0">
                        <label className="block text-base font-medium text-slate-900 capitalize">
                          {param.replace(/([A-Z])/g, ' $1').trim()}
                        </label>
                        <div className="flex items-center space-x-4 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
                          <span className="text-sm font-medium text-slate-700 w-16">Score: {metrics[param].score}</span>
                          <input
                            type="range"
                            min="1"
                            max="5"
                            value={metrics[param].score}
                            onChange={(e) => handleScoreChange(param, e.target.value)}
                            className="w-32 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                          />
                          <span className="text-xs text-slate-400 font-medium">/5</span>
                        </div>
                      </div>
                      <div className="relative">
                        <textarea
                          required
                          placeholder={`Provide justification for ${param.replace(/([A-Z])/g, ' $1').toLowerCase().trim()}...`}
                          rows="3"
                          className="block w-full border border-slate-300 rounded-lg shadow-sm py-3 px-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors resize-y"
                          value={metrics[param].comment}
                          onChange={(e) => handleCommentChange(param, e.target.value)}
                        />
                        {metrics[param].comment.length === 0 && (
                          <div className="absolute right-3 bottom-3 text-red-500">
                            <AlertCircle className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  <div className="pt-6 flex justify-end space-x-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setSelectedReview(null)}
                      disabled={submitting}
                      className="bg-white border border-slate-300 rounded-lg shadow-sm py-2.5 px-5 inline-flex justify-center text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-indigo-600 border border-transparent rounded-lg shadow-sm py-2.5 px-5 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-16 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                <ClipboardList className="h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900">Select a Team Member</h3>
                <p className="mt-1 text-slate-500">Choose a team member from the list to begin their performance review.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamReviews;
