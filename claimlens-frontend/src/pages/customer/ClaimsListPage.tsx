// Claims List Page - View all user's claims with filters

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, Badge, Button, Input, Select, EmptyState, Skeleton } from '@/components/ui';
import { Plus, Search, Filter, FileText } from 'lucide-react';
import { claimsService } from '@/services/claims.service';
import type { Claim, ClaimStatus, ClaimType } from '@/types';
import toast from 'react-hot-toast';

export const ClaimsListPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [filteredClaims, setFilteredClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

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

  useEffect(() => {
    filterClaims();
  }, [claims, searchQuery, statusFilter, typeFilter]);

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

  const filterClaims = () => {
    let filtered = [...claims];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (claim) =>
          claim.claim_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.policy_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((claim) => claim.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter((claim) => claim.claim_type === typeFilter);
    }

    setFilteredClaims(filtered);
  };

  const getRiskBadge = (score?: number) => {
    if (!score) return null;
    if (score < 30) return <Badge variant="success">Low Risk</Badge>;
    if (score < 70) return <Badge variant="warning">Medium Risk</Badge>;
    return <Badge variant="error">High Risk</Badge>;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Claims</h1>
            <p className="text-sm text-gray-600 mt-1">
              View and manage all your insurance claims
            </p>
          </div>
          <Button onClick={() => navigate('/customer/claims/new')} size="lg">
            <Plus className="h-5 w-5 mr-2" />
            New Claim
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search claims..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Status Filter */}
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'pending', label: 'Pending' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
                { value: 'under_review', label: 'Under Review' },
              ]}
            />

            {/* Type Filter */}
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'Health', label: 'Health' },
                { value: 'Motor', label: 'Motor' },
                { value: 'Property', label: 'Property' },
              ]}
            />
          </div>
        </Card>

        {/* Claims List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} height="120px" />
            ))}
          </div>
        ) : filteredClaims.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FileText className="h-16 w-16" />}
              title={searchQuery || statusFilter !== 'all' || typeFilter !== 'all' 
                ? 'No claims found' 
                : 'No claims yet'}
              description={
                searchQuery || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Get started by filing your first insurance claim'
              }
              action={
                searchQuery || statusFilter !== 'all' || typeFilter !== 'all'
                  ? undefined
                  : {
                      label: 'File New Claim',
                      onClick: () => navigate('/customer/claims/new'),
                    }
              }
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredClaims.map((claim) => (
              <Card
                key={claim._id}
                className="hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(`/customer/claims/${claim._id}`)}
              >
                <div className="flex items-start justify-between">
                  {/* Left Section */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {claim.claim_type} Claim
                      </h3>
                      <Badge variant={claim.status as any}>
                        {claim.status.replace('_', ' ')}
                      </Badge>
                      {getRiskBadge(claim.fraud_score)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Claim ID</p>
                        <p className="font-medium text-gray-900">{claim.claim_id}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Policy Number</p>
                        <p className="font-medium text-gray-900">{claim.policy_number}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Amount</p>
                        <p className="font-medium text-gray-900">
                          ₹{claim.amount?.toLocaleString() || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Submitted</p>
                        <p className="font-medium text-gray-900">
                          {new Date(claim.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                      {claim.description}
                    </p>
                  </div>

                  {/* Right Section - Fraud Score */}
                  {claim.fraud_score !== undefined && (
                    <div className="ml-6 text-center">
                      <p className="text-xs text-gray-500 mb-1">Risk Score</p>
                      <div
                        className={`text-3xl font-bold ${
                          claim.fraud_score < 30
                            ? 'text-success'
                            : claim.fraud_score < 70
                            ? 'text-warning'
                            : 'text-error'
                        }`}
                      >
                        {claim.fraud_score}
                      </div>
                      <p className="text-xs text-gray-500">/100</p>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Results Summary */}
        {!isLoading && filteredClaims.length > 0 && (
          <div className="text-center text-sm text-gray-600">
            Showing {filteredClaims.length} of {claims.length} claims
          </div>
        )}
      </div>
    </AppLayout>
  );
};
