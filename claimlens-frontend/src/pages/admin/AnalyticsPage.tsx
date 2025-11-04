// Analytics Page with Charts

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardContent, Skeleton } from '@/components/ui';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { adminService } from '@/services/admin.service';
import type { Analytics } from '@/types';
import toast from 'react-hot-toast';

export const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await adminService.getAnalytics();
      setAnalytics(data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton height="40px" width="300px" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton height="400px" />
            <Skeleton height="400px" />
            <Skeleton height="400px" />
            <Skeleton height="400px" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!analytics) return null;

  // Prepare data for charts
  const statusData = [
    { name: 'Pending', value: analytics.pending_claims, color: '#F59E0B' },
    { name: 'Approved', value: analytics.approved_claims, color: '#10B981' },
    { name: 'Rejected', value: analytics.rejected_claims, color: '#EF4444' },
  ];

  const fraudData = [
    { name: 'Low Risk', value: analytics.fraud_distribution.low, color: '#10B981' },
    { name: 'Medium Risk', value: analytics.fraud_distribution.medium, color: '#F59E0B' },
    { name: 'High Risk', value: analytics.fraud_distribution.high, color: '#EF4444' },
  ];

  const claimsByType = [
    { name: 'Health', value: analytics.claims_by_type.Health },
    { name: 'Motor', value: analytics.claims_by_type.Motor },
    { name: 'Property', value: analytics.claims_by_type.Property },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-600 mt-1">
            Comprehensive insights and statistics
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600 mb-1">Total Claims</p>
              <p className="text-3xl font-bold text-gray-900">{analytics.total_claims}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600 mb-1">Avg Processing Time</p>
              <p className="text-3xl font-bold text-gray-900">
                {analytics.average_processing_time_hours.toFixed(1)}h
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600 mb-1">Total Amount</p>
              <p className="text-3xl font-bold text-gray-900">
                ₹{(analytics.total_claims_amount / 1000).toFixed(0)}K
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600 mb-1">Avg Fraud Score</p>
              <p className="text-3xl font-bold text-warning">
                {analytics.average_fraud_score.toFixed(1)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Claims by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Fraud Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Fraud Risk Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={fraudData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {fraudData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Claims by Type */}
          <Card>
            <CardHeader>
              <CardTitle>Claims by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={claimsByType}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Claims Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Claims Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.claims_over_time || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="#3B82F6" name="Claims" />
                  <Line type="monotone" dataKey="total_amount" stroke="#10B981" name="Amount" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Processing Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Processed</span>
                <span className="font-semibold">{analytics.claims_processed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Approval Rate</span>
                <span className="font-semibold text-success">
                  {((analytics.approved_claims / analytics.total_claims) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Rejection Rate</span>
                <span className="font-semibold text-error">
                  {((analytics.rejected_claims / analytics.total_claims) * 100).toFixed(1)}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Risk Assessment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">High Risk Claims</span>
                <span className="font-semibold text-error">{analytics.high_risk_claims}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Average Score</span>
                <span className="font-semibold text-warning">
                  {analytics.average_fraud_score.toFixed(1)}/100
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Requires Review</span>
                <span className="font-semibold text-warning">
                  {analytics.pending_claims}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Financial Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Amount</span>
                <span className="font-semibold">
                  ₹{analytics.total_claims_amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Average Claim</span>
                <span className="font-semibold">
                  ₹{(analytics.total_claims_amount / analytics.total_claims).toFixed(0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Users</span>
                <span className="font-semibold">{analytics.total_users}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};
