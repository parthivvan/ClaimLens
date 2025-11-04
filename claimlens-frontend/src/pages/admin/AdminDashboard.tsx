// Admin Dashboard - Main dashboard page for admins

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatCard, Card, CardHeader, CardTitle, CardContent, Badge, Button, Skeleton } from '@/components/ui';
import { FileText, Users, AlertTriangle, TrendingUp } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import type { Analytics, Claim } from '@/types';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentClaims, setRecentClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Listen for refresh signal from navigation state (after approving/rejecting claims)
  useEffect(() => {
    if (location.state?.refresh) {
      loadDashboardData();
      // Clear the state to prevent repeated refreshes
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Listen for programmatic claims updates (approve/reject)
  useEffect(() => {
    const handler = () => {
      // Reload analytics when claims are updated elsewhere
      loadDashboardData();
    };
    window.addEventListener('claimsUpdated', handler as EventListener);
    return () => {
      window.removeEventListener('claimsUpdated', handler as EventListener);
    };
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [analyticsData, claimsData] = await Promise.all([
        adminService.getAnalytics(),
        adminService.getAllClaims(),
      ]);
      setAnalytics(analyticsData);
      // Claims are already sorted by created_at DESC from backend
      // Take first 5 most recent claims
      setRecentClaims(claimsData.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">
            Monitor and manage all claims and users
          </p>
        </div>

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} height="140px" />
            ))}
          </div>
        ) : analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Claims"
              value={analytics.total_claims || 0}
              icon={<FileText className="h-6 w-6" />}
              variant="primary"
              subtitle="All time"
            />
            <StatCard
              title="Pending Review"
              value={analytics.pending_claims || 0}
              icon={<AlertTriangle className="h-6 w-6" />}
              variant="warning"
              subtitle="Requires attention"
            />
            <StatCard
              title="High Risk Claims"
              value={analytics.high_risk_claims || 0}
              icon={<TrendingUp className="h-6 w-6" />}
              variant="error"
              subtitle="Fraud score > 70"
            />
            <StatCard
              title="Total Users"
              value={analytics.total_users || 0}
              icon={<Users className="h-6 w-6" />}
              variant="success"
              subtitle="Registered"
            />
          </div>
        )}

        {/* Status Breakdown */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Approved</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-success">{analytics.approved_claims || 0}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {analytics.total_claims > 0 
                    ? (((analytics.approved_claims || 0) / analytics.total_claims) * 100).toFixed(1)
                    : '0.0'}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rejected</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-error">{analytics.rejected_claims || 0}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {analytics.total_claims > 0
                    ? (((analytics.rejected_claims || 0) / analytics.total_claims) * 100).toFixed(1)
                    : '0.0'}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Avg Fraud Score</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-warning">
                  {(analytics.average_fraud_score || 0).toFixed(1)}
                </p>
                <p className="text-sm text-gray-600 mt-1">Out of 100</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Claims */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Claims</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/claims')}
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} height="80px" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recentClaims.map((claim) => (
                  <div
                    key={claim._id}
                    onClick={() => navigate(`/admin/claims/${claim._id}`)}
                    className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:shadow-sm transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">
                            {claim.claim_type}
                          </h3>
                          <Badge variant={claim.status as any}>
                            {claim.status}
                          </Badge>
                          {/* Check ai_analysis.fraud_score for high risk */}
                          {claim.ai_analysis?.fraud_score && claim.ai_analysis.fraud_score > 70 && (
                            <Badge variant="error">High Risk</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          Claim ID: {claim.claim_id}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>Amount: ₹{claim.amount?.toLocaleString() || '0'}</span>
                          <span>
                            {new Date(claim.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {/* Show fraud score from ai_analysis */}
                      {claim.ai_analysis?.fraud_score !== undefined && (
                        <div className="ml-4 text-right">
                          <p className="text-xs text-gray-500">Risk Score</p>
                          <p className={`text-lg font-bold ${
                            claim.ai_analysis.fraud_score < 30 ? 'text-success' :
                            claim.ai_analysis.fraud_score < 70 ? 'text-warning' :
                            'text-error'
                          }`}>
                            {claim.ai_analysis.fraud_score}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};
