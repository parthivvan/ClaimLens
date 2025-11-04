// Admin Claim Details - View claim details with admin context

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Skeleton, RiskScore } from '@/components/ui';
import { Calendar, FileText, User, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import type { Claim } from '@/types';
import toast from 'react-hot-toast';

export const AdminClaimDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const [claim, setClaim] = useState<Claim | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadClaim(id);
    }
  }, [id]);

  const loadClaim = async (claimId: string) => {
    try {
      const data = await adminService.getClaimById(claimId);
      setClaim(data);
    } catch (error) {
      toast.error('Failed to load claim details');
      console.error('Error loading claim:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!claim) {
    return (
      <AppLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Claim Not Found</h3>
            <p className="text-gray-600">The claim you're looking for doesn't exist.</p>
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      case 'under_review':
        return 'under-review';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-success" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-error" />;
      case 'under_review':
        return <AlertTriangle className="h-5 w-5 text-warning" />;
      default:
        return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold text-gray-900">{claim.claim_id}</h1>
                  <Badge variant={getStatusColor(claim.status)}>
                    {claim.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {new Date(claim.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    <span>User ID: {claim.user_id}</span>
                  </div>
                </div>
              </div>
              {getStatusIcon(claim.status)}
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Policy Number</label>
                <p className="mt-1 text-lg text-gray-900">{claim.policy_number}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Claim Type</label>
                <p className="mt-1 text-lg text-gray-900">{claim.claim_type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Claimed Amount</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  ₹{claim.amount?.toLocaleString() || '0'}
                </p>
              </div>
              {claim.approved_amount && claim.approved_amount > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Approved Amount</label>
                  <p className="mt-1 text-lg font-semibold text-success">
                    ₹{claim.approved_amount.toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <p className="mt-2 text-gray-900">{claim.description}</p>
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
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <label className="text-xs text-gray-600">Document Type</label>
                        <p className="mt-1 font-medium">
                          {claim.ai_analysis.extracted_data.document_type}
                        </p>
                      </div>
                    )}
                    {claim.ai_analysis.extracted_data.provider_name && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <label className="text-xs text-gray-600">Provider</label>
                        <p className="mt-1 font-medium">
                          {claim.ai_analysis.extracted_data.provider_name}
                        </p>
                      </div>
                    )}
                    {claim.ai_analysis.extracted_data.claim_amount && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <label className="text-xs text-gray-600">Extracted Amount</label>
                        <p className="mt-1 font-medium">
                          ₹{claim.ai_analysis.extracted_data.claim_amount.toLocaleString()}
                        </p>
                      </div>
                    )}
                    {claim.ai_analysis.extracted_data.date_of_service && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <label className="text-xs text-gray-600">Service Date</label>
                        <p className="mt-1 font-medium">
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

        {/* Documents */}
        {claim.documents && claim.documents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Uploaded Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {claim.documents.map((doc, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-gray-500" />
                      <span className="text-sm font-medium text-gray-900">
                        Document {index + 1}
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <a href={`http://localhost:5000/uploads/${doc}`} target="_blank" rel="noopener noreferrer">
                        View
                      </a>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Admin Notes */}
        {(claim.admin_notes || claim.rejection_reason) && (
          <Card>
            <CardHeader>
              <CardTitle>Admin Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {claim.admin_notes && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Notes</label>
                  <p className="mt-2 text-gray-900">{claim.admin_notes}</p>
                </div>
              )}
              {claim.rejection_reason && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <label className="text-sm font-medium text-red-900">Rejection Reason</label>
                  <p className="mt-2 text-red-800">{claim.rejection_reason}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};
