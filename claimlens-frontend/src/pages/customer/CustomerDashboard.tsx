// Customer Dashboard - Main dashboard page for customers

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatCard, Card, CardHeader, CardTitle, CardContent, Badge, Button, EmptyState, Skeleton } from '@/components/ui';
import { FileText, Clock, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { claimsService } from '@/services/claims.service';
import type { Claim } from '@/types';
import toast from 'react-hot-toast';

export const CustomerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadClaims();
  }, []);

  // Listen for refresh signal from navigation state
  useEffect(() => {
    if (location.state?.refresh) {
      loadClaims();
      // Clear the state to prevent repeated refreshes
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const loadClaims = async () => {
    setIsLoading(true);
    try {
      const data = await claimsService.getUserClaims();
      setClaims(data);
    } catch (error) {
      toast.error('Failed to load claims');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate stats
  const totalClaims = claims.length;
  const pendingClaims = claims.filter(c => c.status === 'pending').length;
  const approvedClaims = claims.filter(c => c.status === 'approved').length;
  const rejectedClaims = claims.filter(c => c.status === 'rejected').length;

  // Get recent claims (last 5)
  const recentClaims = claims.slice(0, 5);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">
              Welcome back! Here's an overview of your claims.
            </p>
          </div>
          <Button onClick={() => navigate('/customer/claims/new')} size="lg">
            <Plus className="h-5 w-5 mr-2" />
            New Claim
          </Button>
        </div>

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} height="140px" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Claims"
              value={totalClaims}
              icon={<FileText className="h-6 w-6" />}
              variant="primary"
            />
            <StatCard
              title="Pending"
              value={pendingClaims}
              icon={<Clock className="h-6 w-6" />}
              variant="warning"
            />
            <StatCard
              title="Approved"
              value={approvedClaims}
              icon={<CheckCircle className="h-6 w-6" />}
              variant="success"
            />
            <StatCard
              title="Rejected"
              value={rejectedClaims}
              icon={<AlertCircle className="h-6 w-6" />}
              variant="default"
            />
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
                onClick={() => navigate('/customer/claims')}
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} height="80px" />
                ))}
              </div>
            ) : recentClaims.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-16 w-16" />}
                title="No claims yet"
                description="Get started by filing your first insurance claim"
                action={{
                  label: 'File New Claim',
                  onClick: () => navigate('/customer/claims/new'),
                }}
              />
            ) : (
              <div className="space-y-4">
                {recentClaims.map((claim) => (
                  <div
                    key={claim._id}
                    onClick={() => navigate(`/customer/claims/${claim._id}`)}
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
                        </div>
                        <p className="text-sm text-gray-600">
                          {claim.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>Amount: ₹{claim.amount?.toLocaleString()}</span>
                          <span>
                            {new Date(claim.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {claim.fraud_score !== undefined && (
                        <div className="ml-4">
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Fraud Score</p>
                            <p className="text-lg font-bold text-gray-900">
                              {claim.fraud_score}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/customer/claims/new')}>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-3">
                <Plus className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">File New Claim</h3>
              <p className="text-sm text-gray-600">
                Submit a new insurance claim with documents
              </p>
            </div>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/customer/claims')}>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-50 text-blue-600 mb-3">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">View All Claims</h3>
              <p className="text-sm text-gray-600">
                Track and manage your submitted claims
              </p>
            </div>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/customer/settings')}>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 text-gray-600 mb-3">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Get Help</h3>
              <p className="text-sm text-gray-600">
                Contact support or view FAQs
              </p>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};
