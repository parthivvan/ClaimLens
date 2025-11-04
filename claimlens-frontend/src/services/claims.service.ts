// Claims service - handles claim-related API calls

import apiClient, { getErrorMessage } from './api.client';
import { ENDPOINTS } from '@/config/constants';
import type { Claim, CreateClaimRequest } from '@/types';

class ClaimsService {
  /**
   * Create a new claim with documents
   */
  async createClaim(data: CreateClaimRequest): Promise<{ claim: Claim }> {
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('policy_number', data.policy_number);
      formData.append('claim_type', data.claim_type);
      formData.append('description', data.description);
      
      if (data.amount) {
        formData.append('amount', data.amount.toString());
      }
      
      // Append all documents
      data.documents.forEach((file) => {
        formData.append('documents', file);
      });
      
      const response = await apiClient.post<{ claim: Claim }>(
        ENDPOINTS.claims.create,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Get claims for the current user (customer view)
   */
  async getUserClaims(): Promise<Claim[]> {
    try {
      // Add timestamp to prevent caching
      const response = await apiClient.get<Claim[]>(
        `${ENDPOINTS.claims.list}?_t=${Date.now()}`
      );
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }

  /**
   * Get a single claim by ID (customer view)
   */
  async getClaimById(claimId: string): Promise<Claim> {
    try {
      // Customer can only access their own claims
      const claims = await this.getUserClaims();
      const claim = claims.find((c) => c._id === claimId || c.claim_id === claimId);
      
      if (!claim) {
        throw new Error('Claim not found');
      }
      
      return claim;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }
}

// Export singleton instance
export const claimsService = new ClaimsService();

// Export class for testing
export { ClaimsService };
