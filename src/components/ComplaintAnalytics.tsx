import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, Calendar, MapPin, Clock, Star } from 'lucide-react';
import { searchManager } from '../utils/dataManager';

interface ComplaintAnalyticsProps {
  department?: string;
  isAdmin?: boolean;
}

export function ComplaintAnalytics({ department, isAdmin = false }: ComplaintAnalyticsProps) {
  const [stats, setStats] = useState<any>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadAnalytics, 30000);
    return () => clearInterval(interval);
  }, [department, selectedPeriod]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const analytics = searchManager.getComplaintStats(department);
      setStats(analytics);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusPercentage = (status: string) => {
    if (!stats || stats.total === 0) return 0;
    return Math.round(((stats.byStatus[status] || 0) / stats.total) * 100);
  };

  const getTopComplaintTypes = () => {
    if (!stats) return [];
    return Object.entries(stats.byType)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 5)
      .map(([type, count]) => ({ type, count: count as number }));
  };

  const getResolutionTimeColor = (days: number) => {
    if (days <= 3) return 'text-green-600';
    if (days <= 7) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-sm border">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No analytics data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Complaint Analytics</h1>
            <p className="text-gray-600 mt-1">
              {department ? `${department} Department Insights` : 'System-wide Analytics'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Complaints</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">All time</p>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolution Rate</p>
              <p className="text-3xl font-bold text-green-600">
                {getStatusPercentage('Resolved')}%
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.byStatus['Resolved'] || 0} resolved
              </p>
            </div>
            <PieChart className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Resolution Time</p>
              <p className={`text-3xl font-bold ${getResolutionTimeColor(stats.avgResolutionTime)}`}>
                {Math.round(stats.avgResolutionTime)}d
              </p>
              <p className="text-xs text-gray-500 mt-1">Working days</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Satisfaction Score</p>
              <p className="text-3xl font-bold text-purple-600">
                {stats.satisfactionAvg ? stats.satisfactionAvg.toFixed(1) : 'N/A'}
              </p>
              <p className="text-xs text-gray-500 mt-1">Out of 5.0</p>
            </div>
            <Star className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <div className="space-y-4">
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    status === 'Resolved' ? 'bg-green-500' :
                    status === 'In Progress' ? 'bg-blue-500' :
                    status === 'Under Review' ? 'bg-yellow-500' :
                    'bg-gray-500'
                  }`}></div>
                  <span className="text-gray-700">{status}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-900 font-medium">{count as number}</span>
                  <span className="text-gray-500 text-sm">
                    ({getStatusPercentage(status)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Complaint Types */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Complaint Types</h3>
          <div className="space-y-4">
            {getTopComplaintTypes().map(({ type, count }, index) => (
              <div key={type} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">
                    {index + 1}
                  </div>
                  <span className="text-gray-700 text-sm">{type}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-gray-900 font-medium text-sm">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trends Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">30-Day Trend</h3>
        <div className="h-64 flex items-end justify-between space-x-1">
          {stats.trendsLast30Days.map((day: any, index: number) => {
            const maxCount = Math.max(...stats.trendsLast30Days.map((d: any) => d.count));
            const height = maxCount > 0 ? (day.count / maxCount) * 100 : 0;
            
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-colors cursor-pointer"
                  style={{ height: `${height}%`, minHeight: day.count > 0 ? '4px' : '0px' }}
                  title={`${day.date}: ${day.count} complaints`}
                ></div>
                {index % 5 === 0 && (
                  <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Urgency Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Urgency Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(stats.byUrgency).map(([urgency, count]) => (
            <div key={urgency} className="text-center p-4 rounded-lg bg-gray-50">
              <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white font-bold text-lg mb-2 ${
                urgency.toLowerCase() === 'high' || urgency.toLowerCase() === 'critical' ? 'bg-red-500' :
                urgency.toLowerCase() === 'medium' ? 'bg-yellow-500' :
                'bg-green-500'
              }`}>
                {count as number}
              </div>
              <p className="text-sm font-medium text-gray-900 capitalize">{urgency}</p>
              <p className="text-xs text-gray-500">
                {Math.round(((count as number) / stats.total) * 100)}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
