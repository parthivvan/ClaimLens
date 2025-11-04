// Admin service - handles admin-specific API calls

import apiClient, { getErrorMessage } from './api.client';
import { ENDPOINTS } from '@/config/constants';
import type {
  Claim,
  UpdateClaimStatusRequest,
  Analytics,
  User,
  ClaimFilters,
} from '@/types';

class AdminService {
  /**
   * Get all claims (admin only)
   */
  async getAllClaims(filters?: ClaimFilters): Promise<Claim[]> {
    try {
      // Add timestamp to prevent caching
      const params = { ...filters, _t: Date.now() };
      const response = await apiClient.get<Claim[]>(
        ENDPOINTS.admin.claims.list,
        { params }
      );
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Get a specific claim by ID (admin only)
   */
  async getClaimById(claimId: string): Promise<Claim> {
    try {
      const response = await apiClient.get<Claim>(
        ENDPOINTS.admin.claims.getById(claimId)
      );
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Update claim status (approve/reject/review)
   */
  async updateClaimStatus(
    claimId: string,
    data: UpdateClaimStatusRequest
  ): Promise<{ claim: Claim; message: string }> {
    try {
      const response = await apiClient.put<{ claim: Claim; message: string }>(
        ENDPOINTS.admin.claims.updateStatus(claimId),
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Approve a claim
   */
  async approveClaim(
    claimId: string,
    approvedAmount?: number,
    adminNotes?: string
  ): Promise<{ claim: Claim; message: string }> {
    return this.updateClaimStatus(claimId, {
      status: 'approved',
      approved_amount: approvedAmount,
      admin_notes: adminNotes,
    });
  }

  /**
   * Reject a claim
   */
  async rejectClaim(
    claimId: string,
    rejectionReason: string,
    adminNotes?: string
  ): Promise<{ claim: Claim; message: string }> {
    return this.updateClaimStatus(claimId, {
      status: 'rejected',
      rejection_reason: rejectionReason,
      admin_notes: adminNotes,
    });
  }

  /**
   * Mark claim for review
   */
  async markForReview(
    claimId: string,
    adminNotes?: string
  ): Promise<{ claim: Claim; message: string }> {
    return this.updateClaimStatus(claimId, {
      status: 'under_review',
      admin_notes: adminNotes,
    });
  }

  /**
   * Get analytics data
   */
  async getAnalytics(): Promise<Analytics> {
    try {
      // Add timestamp to prevent caching
      const response = await apiClient.get<Analytics>(
        `${ENDPOINTS.admin.analytics}?_t=${Date.now()}`
      );
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Get all users (admin only)
   */
  async getAllUsers(): Promise<User[]> {
    try {
      const response = await apiClient.get<User[]>(ENDPOINTS.admin.users);
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Toggle user active status
   */
  async toggleUserStatus(userId: string, isActive: boolean): Promise<User> {
    try {
      const response = await apiClient.patch<User>(
        `${ENDPOINTS.admin.users}/${userId}`,
        { is_active: isActive }
      );
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }
}

// Export singleton instance
export const adminService = new AdminService();

// Export class for testing
export { AdminService };
