import google.generativeai as genai
import os
import json
from PIL import Image
import time
from dotenv import load_dotenv
import logging

load_dotenv()
logger = logging.getLogger(__name__)

class AIService:
    def __init__(self):
        # CRITICAL FIX #5: Validate API key exists
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            logger.error("❌ GEMINI_API_KEY not found in environment!")
            raise ValueError("GEMINI_API_KEY is required but not set in .env")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-1.5-flash')
        logger.info("✅ Gemini AI Service initialized")
    
    def extract_document_data(self, image_path, max_retries=3):
        """
        Extract structured data from insurance documents with retry logic
        CRITICAL FIX #1: Added retry, timeout, and fallback
        """
        
        for attempt in range(max_retries):
            try:
                # Load image
                img = Image.open(image_path)
                
                # Prepare prompt
                prompt = """
                You are an expert insurance claim fraud investigator analyzing documents. 
                Analyze this document carefully and extract the following information in JSON format:
                
                {
                  "document_type": "hospital_bill/invoice/estimate/medical_report",
                  "policy_number": "extracted policy number or null",
                  "claim_amount": number (amount claimed),
                  "date_of_service": "YYYY-MM-DD or null",
                  "provider_name": "hospital/garage/service provider name",
                  "patient_name": "name if visible or null",
                  "diagnosis": "medical condition/damage description or null",
                  "items": ["list of services/items if itemized"],
                  "total_amount": number,
                  "currency": "INR/USD",
                  "red_flags": ["any suspicious patterns - BE SPECIFIC"],
                  "missing_information": ["list of critical missing fields"],
                  "document_quality": "clear/blurry/damaged",
                  "confidence_score": number (0-100)
                }
                
                CRITICAL: Check for these FRAUD INDICATORS and list in red_flags:
                - Altered or tampered text/numbers
                - Mismatched fonts or inconsistent formatting
                - Unprofessional document appearance
                - Missing official stamps, signatures, or letterhead
                - Unusually round or inflated amounts
                - Date inconsistencies or impossible dates
                - Poor image quality that hides details
                - Generic or fake provider names
                - Duplicate/copied text patterns
                - Handwritten amounts on printed bills
                - Missing critical information (registration numbers, license details)
                
                If the document looks suspicious in ANY way, list specific red flags.
                Be thorough and skeptical - fraud detection is the priority.
                """
                
                # CRITICAL FIX #1: Add timeout and retry
                logger.info(f"Calling Gemini API (attempt {attempt + 1}/{max_retries})")
                
                # Set generation config with timeout
                generation_config = {
                    'temperature': 0.3,
                    'top_p': 0.8,
                    'top_k': 40,
                    'max_output_tokens': 2048,
                }
                
                response = self.model.generate_content(
                    [prompt, img],
                    generation_config=generation_config,
                    request_options={'timeout': 30}  # 30 second timeout
                )
                
                # Check if response is empty
                if not response or not response.text:
                    logger.warning(f"Empty response from Gemini (attempt {attempt + 1})")
                    if attempt < max_retries - 1:
                        time.sleep(2 ** attempt)  # Exponential backoff
                        continue
                    else:
                        raise Exception("Gemini returned empty response after all retries")
                
                # Parse JSON response
                extracted_data = self._parse_json_response(response.text)
                
                # CRITICAL FIX: Validate extracted data structure
                extracted_data = self._validate_extracted_data(extracted_data)
                
                logger.info("✅ Gemini extraction successful")
                
                return {
                    'success': True,
                    'data': extracted_data,
                    'raw_response': response.text[:500]  # Truncate for logging
                }
                
            except Exception as e:
                logger.error(f"Gemini API error (attempt {attempt + 1}): {str(e)}")
                
                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt  # Exponential backoff: 1s, 2s, 4s
                    logger.info(f"Retrying in {wait_time} seconds...")
                    time.sleep(wait_time)
                else:
                    # All retries failed - return safe fallback
                    logger.error("All Gemini retries failed, using fallback")
                    return {
                        'success': False,
                        'error': str(e),
                        'data': self._get_fallback_data()
                    }
    
    def validate_claim_narrative(self, description, extracted_data, max_retries=2):
        """
        Check if claim description matches document data
        CRITICAL FIX #1: Added retry logic
        """
        for attempt in range(max_retries):
            try:
                prompt = f"""
                Compare this claim description with extracted document data.
                
                Claim Description: {description}
                
                Extracted Data: {json.dumps(extracted_data, indent=2)}
                
                Analyze and return JSON:
                {{
                  "consistency_score": number (0-100),
                  "inconsistencies": ["list of mismatches"],
                  "verification_status": "consistent/inconsistent/needs_review",
                  "concerns": ["list of concerns if any"]
                }}
                """
                
                response = self.model.generate_content(
                    prompt,
                    request_options={'timeout': 20}
                )
                
                if response and response.text:
                    return self._parse_json_response(response.text)
                    
            except Exception as e:
                logger.error(f"Narrative validation error (attempt {attempt + 1}): {e}")
                if attempt < max_retries - 1:
                    time.sleep(1)
                    continue
        
        # Fallback
        return {
            'consistency_score': 50,
            'inconsistencies': [],
            'verification_status': 'needs_review',
            'concerns': ['AI validation unavailable']
        }
    
    def detect_document_tampering(self, image_path, max_retries=2):
        """
        Detect if document has been altered/forged
        CRITICAL FIX #1: Added retry logic
        """
        for attempt in range(max_retries):
            try:
                img = Image.open(image_path)
                
                prompt = """
                Analyze this document for signs of tampering or forgery:
                - Inconsistent fonts
                - Misaligned text
                - Color variations
                - Digital artifacts
                
                Return JSON:
                {
                  "tampering_detected": boolean,
                  "confidence": number (0-100),
                  "suspicious_areas": ["description of areas"],
                  "authenticity_score": number (0-100)
                }
                """
                
                response = self.model.generate_content(
                    [prompt, img],
                    request_options={'timeout': 20}
                )
                
                if response and response.text:
                    return self._parse_json_response(response.text)
                    
            except Exception as e:
                logger.error(f"Tampering detection error (attempt {attempt + 1}): {e}")
                if attempt < max_retries - 1:
                    time.sleep(1)
                    continue
        
        # Safe fallback
        return {
            'tampering_detected': False,
            'confidence': 0,
            'suspicious_areas': [],
            'authenticity_score': 50
        }
    
    def _parse_json_response(self, text):
        """
        Extract JSON from Gemini response
        MAJOR FIX #3: More robust parsing
        """
        try:
            # Remove markdown code blocks
            text = text.strip()
            
            # Handle various markdown formats
            if '```json' in text:
                text = text.split('```json')[1].split('```')[0]
            elif '```' in text:
                text = text.split('```')[1].split('```')[0]
            
            # Remove any leading/trailing whitespace
            text = text.strip()
            
            # Try to parse
            parsed = json.loads(text)
            
            # Validate it's a dict
            if not isinstance(parsed, dict):
                raise ValueError("Parsed JSON is not a dictionary")
            
            return parsed
            
        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing failed: {e}")
            logger.error(f"Text was: {text[:200]}")
            
            # Try to extract JSON from anywhere in the text
            try:
                # Find first { and last }
                start = text.find('{')
                end = text.rfind('}') + 1
                if start != -1 and end > start:
                    extracted = text[start:end]
                    return json.loads(extracted)
            except:
                pass
            
            # Final fallback
            return self._get_fallback_data()
        
        except Exception as e:
            logger.error(f"Unexpected parsing error: {e}")
            return self._get_fallback_data()
    
    def _validate_extracted_data(self, data):
        """
        MAJOR FIX #3: Validate and sanitize extracted data
        """
        # Ensure required fields exist
        defaults = {
            'document_type': 'unknown',
            'policy_number': None,
            'claim_amount': 0,
            'date_of_service': None,
            'provider_name': 'Not extracted',
            'patient_name': None,
            'diagnosis': None,
            'items': [],
            'total_amount': 0,
            'currency': 'INR',
            'red_flags': [],
            'missing_information': [],
            'document_quality': 'unclear',
            'confidence_score': 50
        }
        
        # Merge defaults with extracted data
        validated = {**defaults, **data}
        
        # Type validation
        if not isinstance(validated['claim_amount'], (int, float)):
            validated['claim_amount'] = 0
        
        if not isinstance(validated['confidence_score'], (int, float)):
            validated['confidence_score'] = 50
        
        if not isinstance(validated['red_flags'], list):
            validated['red_flags'] = []
        
        return validated
    
    def _get_fallback_data(self):
        """
        Return safe fallback when AI fails
        CRITICAL FIX #1: Enhanced fallback
        """
        return {
            'document_type': 'unknown',
            'policy_number': None,
            'claim_amount': 0,
            'provider_name': 'Not extracted - AI unavailable',
            'red_flags': ['⚠️ AI extraction failed - manual review required'],
            'confidence_score': 0,
            'missing_information': ['All fields require manual verification'],
            'document_quality': 'unclear',
            'currency': 'INR',
            'items': [],
            'total_amount': 0
        }
    
    def analyze_fraud_with_ai(self, claim_data, user_history, extracted_data):
        """
        Advanced fraud detection using Gemini AI
        This is the fallback when XGBoost model fails
        """
        try:
            # Prepare context for AI
            prompt = f"""
            You are an expert insurance fraud detection analyst. Analyze the following claim for fraud risk.
            
            CLAIM DETAILS:
            - Claim Type: {claim_data.get('claim_type', 'Unknown')}
            - Amount: ₹{claim_data.get('amount', 0):,.2f}
            - Policy Number: {claim_data.get('policy_number', 'N/A')}
            - Description: {claim_data.get('description', 'N/A')}
            
            EXTRACTED DOCUMENT DATA (from OCR):
            - Document Type: {extracted_data.get('document_type', 'Unknown')}
            - Extracted Amount: ₹{extracted_data.get('claim_amount', 0):,.2f}
            - Document Quality: {extracted_data.get('document_quality', 'Unknown')}
            - Confidence Score: {extracted_data.get('confidence_score', 0)}/100
            - Red Flags from OCR: {', '.join(extracted_data.get('red_flags', ['None']))}
            - Missing Information: {', '.join(extracted_data.get('missing_information', ['None']))}
            
            USER HISTORY:
            - Total Previous Claims: {len(user_history)}
            - Rejected Claims: {len([c for c in user_history if c.get('status') == 'rejected'])}
            - Approved Claims: {len([c for c in user_history if c.get('status') == 'approved'])}
            
            Analyze this claim and provide a fraud risk assessment in JSON format:
            {{
              "fraud_score": number (0-100),
              "risk_level": "LOW/MEDIUM/HIGH",
              "risk_factors": ["list of specific fraud indicators found"],
              "recommendation": "APPROVE/REVIEW/REJECT with brief reasoning",
              "requires_manual_review": boolean,
              "confidence": number (0.0-1.0),
              "analysis_summary": "brief explanation of your assessment"
            }}
            
            Consider these fraud indicators:
            - Amount discrepancies between claim and document
            - Document quality and authenticity
            - Suspicious patterns in description
            - User claim history
            - Round amounts (ending in many zeros)
            - Missing critical information
            - Timing of the claim
            
            Be thorough and specific in identifying fraud indicators.
            """
            
            logger.info("Calling Gemini AI for fraud analysis...")
            
            response = self.model.generate_content(
                prompt,
                generation_config={
                    'temperature': 0.2,  # Lower temperature for more focused analysis
                    'top_p': 0.8,
                    'max_output_tokens': 1024,
                },
                request_options={'timeout': 20}
            )
            
            if not response or not response.text:
                raise Exception("Empty response from Gemini")
            
            # Parse JSON response
            analysis = self._parse_json_response(response.text)
            
            # Validate and normalize the analysis
            analysis = self._validate_fraud_analysis(analysis)
            
            # Add model identifier
            analysis['model_used'] = 'gemini-ai'
            
            logger.info(f"✅ Gemini fraud analysis complete: {analysis['risk_level']} risk ({analysis['fraud_score']}/100)")
            
            return {
                'success': True,
                'analysis': analysis
            }
            
        except Exception as e:
            logger.error(f"Gemini fraud analysis failed: {str(e)}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def _validate_fraud_analysis(self, analysis):
        """Validate and normalize Gemini fraud analysis response"""
        
        defaults = {
            'fraud_score': 50,
            'risk_level': 'MEDIUM',
            'risk_factors': ['Unable to complete full analysis'],
            'recommendation': 'REVIEW - Manual assessment required',
            'requires_manual_review': True,
            'confidence': 0.5,
            'analysis_summary': 'Analysis completed with limited confidence',
            'model_used': 'gemini-ai'
        }
        
        # Merge with defaults
        validated = {**defaults, **analysis}
        
        # Normalize values
        validated['fraud_score'] = max(0, min(100, int(validated.get('fraud_score', 50))))
        validated['risk_level'] = str(validated.get('risk_level', 'MEDIUM')).upper()
        
        if validated['risk_level'] not in ['LOW', 'MEDIUM', 'HIGH']:
            validated['risk_level'] = 'MEDIUM'
        
        if not isinstance(validated['risk_factors'], list):
            validated['risk_factors'] = [str(validated['risk_factors'])]
        
        validated['confidence'] = max(0.0, min(1.0, float(validated.get('confidence', 0.5))))
        validated['requires_manual_review'] = bool(validated.get('requires_manual_review', True))
        
        return validated

# Singleton instance
ai_service = AIService()

# Singleton instance
ai_service = AIService()