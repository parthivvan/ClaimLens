// TypeScript interfaces for ClaimLens API

// ==================== USER TYPES ====================

export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: 'customer' | 'admin';
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ==================== CLAIM TYPES ====================

export type ClaimType = 'Health' | 'Motor' | 'Property';
export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'under_review';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type DocumentQuality = 'clear' | 'blurry' | 'damaged' | 'unclear';
export type VerificationStatus = 'consistent' | 'inconsistent' | 'needs_review';

export interface Claim {
  _id: string;
  claim_id: string;
  user_id: string;
  policy_number: string;
  claim_type: ClaimType;
  description: string;
  amount: number;
  status: ClaimStatus;
  documents: string[];
  ai_analysis: AIAnalysis;
  fraud_score?: number; // Add this field
  admin_notes?: string;
  rejection_reason?: string;
  approved_amount?: number;
  created_at: string;
  updated_at: string;
  approved_at?: string;
  approved_by?: string;
}

export interface CreateClaimRequest {
  policy_number: string;
  claim_type: ClaimType;
  description: string;
  amount?: number;
  documents: File[];
}

export interface UpdateClaimStatusRequest {
  status: ClaimStatus;
  admin_notes?: string;
  rejection_reason?: string;
  approved_amount?: number;
}

// ==================== AI ANALYSIS TYPES ====================

export interface AIAnalysis {
  fraud_score: number;
  risk_level: RiskLevel;
  risk_factors: string[];
  extracted_data: ExtractedData;
  narrative_validation?: NarrativeValidation;
  tampering_check?: TamperingCheck;
  recommendation: string;
  requires_manual_review: boolean;
  processed: boolean;
  analysis_timestamp?: string;
  model_used?: string; // 'xgboost', 'gemini_ai', or 'rule_based'
  analysis_summary?: string; // AI-generated insights (from Gemini fallback)
}

export interface ExtractedData {
  document_type: string;
  policy_number?: string;
  claim_amount: number;
  date_of_service?: string;
  provider_name: string;
  patient_name?: string;
  diagnosis?: string;
  items: string[];
  total_amount: number;
  currency: string;
  red_flags: string[];
  missing_information: string[];
  document_quality: DocumentQuality;
  confidence_score: number;
}

export interface NarrativeValidation {
  consistency_score: number;
  inconsistencies: string[];
  verification_status: VerificationStatus;
  concerns: string[];
}

export interface TamperingCheck {
  tampering_detected: boolean;
  confidence: number;
  suspicious_areas: string[];
  authenticity_score: number;
}

// ==================== ANALYTICS TYPES ====================

export interface Analytics {
  total_users: number;
  total_claims: number;
  pending_claims: number;
  approved_claims: number;
  rejected_claims: number;
  high_risk_claims: number;
  average_fraud_score: number;
  claims_over_time: ClaimTrend[];
  fraud_distribution: FraudDistribution;
  average_processing_time_hours: number;
  total_claims_amount: number;
  claims_processed: number;
  status_breakdown: StatusBreakdown;
  claims_by_type: ClaimsByType;
}

export interface ClaimTrend {
  _id: string; // date in format YYYY-MM-DD
  count: number;
  total_amount: number;
}

export interface FraudDistribution {
  low: number;
  medium: number;
  high: number;
}

export interface StatusBreakdown {
  pending: number;
  approved: number;
  rejected: number;
  under_review: number;
}

export interface ClaimsByType {
  Health: number;
  Motor: number;
  Property: number;
}

// ==================== API RESPONSE TYPES ====================

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ErrorResponse {
  error: string;
  message?: string;
  statusCode?: number;
}

// ==================== FILTER & SEARCH TYPES ====================

export interface ClaimFilters {
  status?: ClaimStatus;
  claim_type?: ClaimType;
  risk_level?: RiskLevel;
  date_from?: string;
  date_to?: string;
  search?: string; // search by claim_id or policy_number
  user_id?: string;
}

export interface UserFilters {
  role?: 'customer' | 'admin';
  is_active?: boolean;
  search?: string; // search by name or email
}

// ==================== UI STATE TYPES ====================

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
}

export interface SortState {
  field: string;
  order: 'asc' | 'desc';
}

// ==================== FORM TYPES ====================

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
}

export interface ClaimFormData {
  policy_number: string;
  claim_type: ClaimType;
  description: string;
  amount?: number;
  documents: File[];
}

// ==================== UTILITY TYPES ====================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
