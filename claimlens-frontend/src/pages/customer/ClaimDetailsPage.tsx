// Claim Details Page - View detailed information about a specific claim

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, RiskScore, Skeleton } from '@/components/ui';
import { ArrowLeft, FileText, Calendar, DollarSign, User, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { claimsService } from '@/services/claims.service';
import type { Claim } from '@/types';
import toast from 'react-hot-toast';

export const ClaimDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [claim, setClaim] = useState<Claim | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadClaim(id);
    }
  }, [id]);

  const loadClaim = async (claimId: string) => {
    try {
      const data = await claimsService.getClaimById(claimId);
      setClaim(data);
    } catch (error) {
      toast.error('Failed to load claim details');
      navigate('/customer/claims');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton height="40px" width="200px" />
          <Skeleton height="300px" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton height="400px" />
            <Skeleton height="400px" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!claim) {
    return null;
  }

  const statusConfig = {
    pending: { icon: Clock, color: 'text-warning', bg: 'bg-warning/10' },
    approved: { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
    rejected: { icon: AlertTriangle, color: 'text-error', bg: 'bg-error/10' },
    under_review: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
  };

  const config = statusConfig[claim.status as keyof typeof statusConfig];
  const StatusIcon = config?.icon || Clock;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/customer/claims')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Claims
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Claim Details</h1>
              <p className="text-sm text-gray-600 mt-1">
                Claim ID: {claim.claim_id}
              </p>
            </div>
            <Badge variant={claim.status as any} size="lg">
              {claim.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>

        {/* Status Card */}
        <Card className={config?.bg}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${config?.bg}`}>
              <StatusIcon className={`h-8 w-8 ${config?.color}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 capitalize">
                {claim.status.replace('_', ' ')}
              </h3>
              <p className="text-sm text-gray-600">
                {claim.status === 'approved' && 'Your claim has been approved'}
                {claim.status === 'rejected' && 'Your claim has been rejected'}
                {claim.status === 'pending' && 'Your claim is being reviewed'}
                {claim.status === 'under_review' && 'Additional review required'}
              </p>
            </div>
            {claim.status === 'approved' && claim.approved_amount && (
              <div className="text-right">
                <p className="text-sm text-gray-600">Approved Amount</p>
                <p className="text-2xl font-bold text-success">
                  ₹{claim.approved_amount.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column - Claim Info */}
          <div className="md:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Claim Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Policy Number</p>
                    <p className="font-medium text-gray-900">{claim.policy_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Claim Type</p>
                    <p className="font-medium text-gray-900">{claim.claim_type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Claim Amount</p>
                    <p className="font-medium text-gray-900">
                      ₹{claim.amount?.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Submitted On</p>
                    <p className="font-medium text-gray-900">
                      {new Date(claim.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-2">Description</p>
                  <p className="text-sm text-gray-900 bg-gray-50 p-4 rounded-lg border border-gray-200">
                    {claim.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* AI Analysis */}
            {claim.ai_analysis && claim.ai_analysis.processed && (
              <Card>
                <CardHeader>
                  <CardTitle>AI Analysis Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Fraud Score */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">Fraud Risk Score</h4>
                      <p className="text-sm text-gray-600">
                        AI-powered fraud detection analysis
                      </p>
                      {/* Model Used Indicator */}
                      {claim.ai_analysis.model_used && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs font-medium text-gray-500">Detected by:</span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold
                            ${claim.ai_analysis.model_used === 'xgboost' ? 'bg-purple-100 text-purple-800' : 
                              claim.ai_analysis.model_used === 'gemini-ai' ? 'bg-blue-100 text-blue-800' : 
                              'bg-gray-100 text-gray-800'}`}
                          >
                            {claim.ai_analysis.model_used === 'xgboost' && '🤖 XGBoost ML'}
                            {claim.ai_analysis.model_used === 'gemini-ai' && '✨ Gemini AI'}
                            {claim.ai_analysis.model_used === 'rule-based' && '📋 Rule-Based'}
                            {!['xgboost', 'gemini-ai', 'rule-based'].includes(claim.ai_analysis.model_used) && 
                              claim.ai_analysis.model_used}
                          </span>
                        </div>
                      )}
                    </div>
                    <RiskScore score={claim.ai_analysis.fraud_score} size="lg" />
                  </div>

                  {/* AI Analysis Summary (for Gemini) */}
                  {claim.ai_analysis.analysis_summary && (
                    <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                      <h4 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
                        <span>✨</span> AI Analysis Summary
                      </h4>
                      <p className="text-sm text-indigo-800">{claim.ai_analysis.analysis_summary}</p>
                    </div>
                  )}

                  {/* Risk Factors */}
                  {claim.ai_analysis.risk_factors && claim.ai_analysis.risk_factors.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Risk Factors Identified</h4>
                      <div className="space-y-2">
                        {claim.ai_analysis.risk_factors.map((factor, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                          >
                            <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-900">{factor}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommendation */}
                  {claim.ai_analysis.recommendation && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">AI Recommendation</h4>
                      <p className="text-sm text-blue-800">{claim.ai_analysis.recommendation}</p>
                    </div>
                  )}

                  {/* Extracted Data */}
                  {claim.ai_analysis.extracted_data && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Extracted Information</h4>
                      <div className="grid grid-cols-2 gap-4">
                        {claim.ai_analysis.extracted_data.document_type && (
                          <div>
                            <p className="text-sm text-gray-500">Document Type</p>
                            <p className="font-medium text-gray-900">
                              {claim.ai_analysis.extracted_data.document_type}
                            </p>
                          </div>
                        )}
                        {claim.ai_analysis.extracted_data.provider_name && (
                          <div>
                            <p className="text-sm text-gray-500">Provider</p>
                            <p className="font-medium text-gray-900">
                              {claim.ai_analysis.extracted_data.provider_name}
                            </p>
                          </div>
                        )}
                        {claim.ai_analysis.extracted_data.claim_amount && (
                          <div>
                            <p className="text-sm text-gray-500">Extracted Amount</p>
                            <p className="font-medium text-gray-900">
                              ₹{claim.ai_analysis.extracted_data.claim_amount.toLocaleString()}
                            </p>
                          </div>
                        )}
                        {claim.ai_analysis.extracted_data.date_of_service && (
                          <div>
                            <p className="text-sm text-gray-500">Service Date</p>
                            <p className="font-medium text-gray-900">
                              {claim.ai_analysis.extracted_data.date_of_service}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Admin Notes/Rejection Reason */}
            {(claim.admin_notes || claim.rejection_reason) && (
              <Card>
                <CardHeader>
                  <CardTitle>Admin Response</CardTitle>
                </CardHeader>
                <CardContent>
                  {claim.rejection_reason && (
                    <div className="p-4 bg-error/10 border border-error/20 rounded-lg mb-4">
                      <h4 className="font-semibold text-error mb-2">Rejection Reason</h4>
                      <p className="text-sm text-gray-900">{claim.rejection_reason}</p>
                    </div>
                  )}
                  {claim.admin_notes && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                      <p className="text-sm text-gray-900">{claim.admin_notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Documents & Timeline */}
          <div className="space-y-6">
            {/* Documents */}
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
              </CardHeader>
              <CardContent>
                {claim.documents && claim.documents.length > 0 ? (
                  <div className="space-y-2">
                    {claim.documents.map((doc, index) => (
                      <a
                        key={index}
                        href={`http://localhost:5000/uploads/${doc}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                      >
                        <FileText className="h-5 w-5 text-gray-400" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            Document {index + 1}
                          </p>
                          <p className="text-xs text-gray-500">Click to view</p>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No documents uploaded</p>
                )}
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                        <FileText className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1 w-px bg-gray-200 my-1"></div>
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="text-sm font-medium text-gray-900">Claim Submitted</p>
                      <p className="text-xs text-gray-500">
                        {new Date(claim.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {claim.updated_at && claim.updated_at !== claim.created_at && (
                    <div className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                          <Clock className="h-4 w-4 text-white" />
                        </div>
                        {claim.approved_at && <div className="flex-1 w-px bg-gray-200 my-1"></div>}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm font-medium text-gray-900">Status Updated</p>
                        <p className="text-xs text-gray-500">
                          {new Date(claim.updated_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}

                  {claim.approved_at && (
                    <div className="flex gap-3">
                      <div className="h-8 w-8 rounded-full bg-success flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Claim Approved</p>
                        <p className="text-xs text-gray-500">
                          {new Date(claim.approved_at).toLocaleString()}
                        </p>
                        {claim.approved_by && (
                          <p className="text-xs text-gray-500">By: {claim.approved_by}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
