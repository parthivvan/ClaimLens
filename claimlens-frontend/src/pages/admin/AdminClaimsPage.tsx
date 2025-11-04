// Admin Claims Management Page - View and manage all claims

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, Badge, Button, Input, Select, EmptyState, Skeleton, Modal } from '@/components/ui';
import { Search, Filter, Eye, Check, X, AlertTriangle } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import type { Claim } from '@/types';
import toast from 'react-hot-toast';

export const AdminClaimsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [filteredClaims, setFilteredClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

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
  }, [claims, searchQuery, statusFilter, riskFilter]);

  const loadClaims = async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getAllClaims();
      setClaims(data);
    } catch (error) {
      toast.error('Failed to load claims');
    } finally {
      setIsLoading(false);
    }
  };

  const filterClaims = () => {
    let filtered = [...claims];

    if (searchQuery) {
      filtered = filtered.filter(
        (claim) =>
          claim.claim_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.policy_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
          claim.user_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((claim) => claim.status === statusFilter);
    }

    if (riskFilter !== 'all') {
      filtered = filtered.filter((claim) => {
        // Get fraud score from ai_analysis object
        const score = claim.ai_analysis?.fraud_score || claim.fraud_score || 0;
        if (riskFilter === 'low') return score < 30;
        if (riskFilter === 'medium') return score >= 30 && score < 70;
        if (riskFilter === 'high') return score >= 70;
        return true;
      });
    }

    // Sort by created_at descending (backend already sorts, but sort again for safety)
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    setFilteredClaims(filtered);
  };

  const handleApprove = async () => {
    if (!selectedClaim) return;
    setActionLoading(true);
    try {
      await adminService.approveClaim(
        selectedClaim._id,
        undefined,
        'Claim approved after review'
      );
      toast.success('Claim approved successfully');
      setShowApproveModal(false);
      setSelectedClaim(null);
      // Refresh local claims list
      await loadClaims();
      // Notify other parts of the app (dashboard) to refresh
      try {
        window.dispatchEvent(new CustomEvent('claimsUpdated', { detail: { id: selectedClaim._id, action: 'approved' } }));
      } catch (e) {
        // ignore in non-browser environments
      }
    } catch (error) {
      toast.error('Failed to approve claim');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedClaim || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setActionLoading(true);
    try {
      await adminService.rejectClaim(
        selectedClaim._id,
        rejectionReason,
        undefined
      );
      toast.success('Claim rejected');
      setShowRejectModal(false);
      setSelectedClaim(null);
      setRejectionReason('');
      // Refresh local claims list
      await loadClaims();
      // Notify other parts of the app (dashboard) to refresh
      try {
        window.dispatchEvent(new CustomEvent('claimsUpdated', { detail: { id: selectedClaim._id, action: 'rejected' } }));
      } catch (e) {
        // ignore in non-browser environments
      }
    } catch (error) {
      toast.error('Failed to reject claim');
    } finally {
      setActionLoading(false);
    }
  };

  const getRiskBadge = (score?: number) => {
    if (!score && score !== 0) return null;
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
            <h1 className="text-2xl font-bold text-gray-900">Claims Management</h1>
            <p className="text-sm text-gray-600 mt-1">
              Review and manage all insurance claims
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-600">Total Claims:</span>
            <span className="font-bold text-gray-900">{claims.length}</span>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search by claim ID, policy, or user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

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

            <Select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Risk Levels' },
                { value: 'low', label: 'Low Risk (0-29)' },
                { value: 'medium', label: 'Medium Risk (30-69)' },
                { value: 'high', label: 'High Risk (70-100)' },
              ]}
            />
          </div>
        </Card>

        {/* Claims Table */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} height="100px" />
            ))}
          </div>
        ) : filteredClaims.length === 0 ? (
          <Card>
            <EmptyState
              icon={<AlertTriangle className="h-16 w-16" />}
              title="No claims found"
              description="No claims match your current filters. Try adjusting your search criteria."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredClaims.map((claim) => (
              <Card
                key={claim._id}
                className="hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-6 gap-4">
                    {/* Claim ID & Type */}
                    <div className="md:col-span-2">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-gray-900">{claim.claim_id}</p>
                        <Badge variant={claim.status as any}>{claim.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{claim.claim_type} Insurance</p>
                    </div>

                    {/* Customer */}
                    <div>
                      <p className="text-xs text-gray-500">Customer</p>
                      <p className="text-sm font-medium text-gray-900 truncate">{claim.user_id}</p>
                    </div>

                    {/* Policy */}
                    <div>
                      <p className="text-xs text-gray-500">Policy</p>
                      <p className="text-sm font-medium text-gray-900">{claim.policy_number}</p>
                    </div>

                    {/* Amount */}
                    <div>
                      <p className="text-xs text-gray-500">Amount</p>
                      <p className="text-sm font-medium text-gray-900">
                        ₹{claim.amount?.toLocaleString() || 'N/A'}
                      </p>
                    </div>

                    {/* Risk Score */}
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Risk Score</p>
                      {/* Get fraud score from ai_analysis object */}
                      {getRiskBadge(claim.ai_analysis?.fraud_score || claim.fraud_score)}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="ml-4 flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/admin/claims/${claim._id}`)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    {claim.status === 'pending' && (
                      <>
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => {
                            setSelectedClaim(claim);
                            setShowApproveModal(true);
                          }}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setSelectedClaim(claim);
                            setShowRejectModal(true);
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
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

      {/* Approve Modal */}
      <Modal
        isOpen={showApproveModal}
        onClose={() => {
          setShowApproveModal(false);
          setSelectedClaim(null);
        }}
        title="Approve Claim"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setShowApproveModal(false);
                setSelectedClaim(null);
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant="success"
              onClick={handleApprove}
              isLoading={actionLoading}
            >
              Approve Claim
            </Button>
          </>
        }
      >
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10 mb-4">
            <Check className="h-6 w-6 text-success" />
          </div>
          <p className="text-gray-900 mb-2">
            Are you sure you want to approve this claim?
          </p>
          {selectedClaim && (
            <div className="text-sm text-gray-600 space-y-1">
              <p>Claim ID: <span className="font-medium">{selectedClaim.claim_id}</span></p>
              <p>Amount: <span className="font-medium">₹{selectedClaim.amount?.toLocaleString()}</span></p>
            </div>
          )}
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setSelectedClaim(null);
          setRejectionReason('');
        }}
        title="Reject Claim"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectModal(false);
                setSelectedClaim(null);
                setRejectionReason('');
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleReject}
              isLoading={actionLoading}
            >
              Reject Claim
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-error/10 mb-4">
              <X className="h-6 w-6 text-error" />
            </div>
            <p className="text-gray-900 mb-2">
              Please provide a reason for rejecting this claim
            </p>
          </div>
          {selectedClaim && (
            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <p>Claim ID: <span className="font-medium">{selectedClaim.claim_id}</span></p>
              <p>Customer: <span className="font-medium">{selectedClaim.user_id}</span></p>
            </div>
          )}
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Enter rejection reason..."
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-error focus:border-transparent"
            required
          />
        </div>
      </Modal>
    </AppLayout>
  );
};
