// New Claim Page - Multi-step form to create a new claim

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select, Textarea } from '@/components/ui';
import { FileUpload } from '@/components/forms/FileUpload';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { claimsService } from '@/services/claims.service';
import toast from 'react-hot-toast';

// Form validation schema
const claimSchema = z.object({
  policy_number: z.string().min(5, 'Policy number must be at least 5 characters'),
  claim_type: z.enum(['Health', 'Motor', 'Property']),
  description: z.string().min(20, 'Description must be at least 20 characters').optional().or(z.literal('')),
  amount: z.number().min(1, 'Amount must be greater than 0').optional(),
});

type ClaimFormData = z.infer<typeof claimSchema>;

export const NewClaimPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ClaimFormData>({
    resolver: zodResolver(claimSchema),
    defaultValues: {
      policy_number: '',
      claim_type: 'Health',
      description: '',
    },
  });

  const steps = [
    { number: 1, title: 'Basic Information', description: 'Policy and claim details' },
    { number: 2, title: 'Description', description: 'Describe your claim' },
    { number: 3, title: 'Documents', description: 'Upload supporting documents' },
    { number: 4, title: 'Review', description: 'Review and submit' },
  ];

  const claimType = watch('claim_type');

  const validateStep = async () => {
    const values = watch();
    
    // Step 1: Validate basic information
    if (currentStep === 1) {
      if (!values.policy_number || values.policy_number.length < 5) {
        toast.error('Please enter a valid policy number (min 5 characters)');
        return false;
      }
      if (!values.claim_type) {
        toast.error('Please select a claim type');
        return false;
      }
      return true;
    }
    
    // Step 2: Validate description
    if (currentStep === 2) {
      if (!values.description || values.description.length < 20) {
        toast.error('Please provide a description (min 20 characters)');
        return false;
      }
      return true;
    }
    
    // Step 3: Validate documents
    if (currentStep === 3) {
      if (files.length === 0) {
        toast.error('Please upload at least one document');
        return false;
      }
      return true;
    }
    
    return true;
  };

  const handleNext = async () => {
    const isValid = await validateStep();
    if (isValid) {
      setCurrentStep(currentStep + 1);
    }
  };

  const onSubmit = async (data: ClaimFormData) => {
    if (files.length === 0) {
      toast.error('Please upload at least one document');
      return;
    }

    setIsSubmitting(true);
    try {
      await claimsService.createClaim({
        policy_number: data.policy_number,
        claim_type: data.claim_type,
        description: data.description || '',
        amount: data.amount,
        documents: files,
      });
      toast.success('Claim submitted successfully!');
      // Navigate with state to force refresh
      navigate('/customer/claims', { state: { refresh: true }, replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to submit claim');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <Input
              {...register('policy_number')}
              label="Policy Number"
              placeholder="Enter your policy number"
              error={errors.policy_number?.message}
              required
            />

            <Select
              {...register('claim_type')}
              label="Claim Type"
              options={[
                { value: 'Health', label: 'Health Insurance' },
                { value: 'Motor', label: 'Motor Insurance' },
                { value: 'Property', label: 'Property Insurance' },
              ]}
              required
            />

            <Input
              {...register('amount', { valueAsNumber: true })}
              label="Claim Amount (Optional)"
              type="number"
              placeholder="0.00"
              helperText="Enter the amount you're claiming"
              error={errors.amount?.message}
            />
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <Textarea
              {...register('description')}
              label="Claim Description"
              placeholder="Provide a detailed description of your claim..."
              rows={8}
              error={errors.description?.message}
              helperText="Minimum 20 characters. Include relevant details like date, location, and circumstances."
              required
            />

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Tips for a good description:</h4>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Include specific dates and times</li>
                <li>Describe the incident clearly</li>
                <li>Mention any relevant parties involved</li>
                <li>Include location details</li>
              </ul>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Upload Documents</h3>
              <p className="text-sm text-gray-600 mb-4">
                Upload supporting documents for your claim. Accepted formats: Images (PNG, JPG) and PDF.
              </p>
            </div>

            <FileUpload
              onFilesChange={setFiles}
              maxFiles={5}
              maxSize={10 * 1024 * 1024}
            />

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-900 mb-2">Required Documents:</h4>
              <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                {claimType === 'Health' && (
                  <>
                    <li>Medical bills and receipts</li>
                    <li>Doctor's prescription</li>
                    <li>Medical reports</li>
                    <li>Hospital discharge summary (if applicable)</li>
                  </>
                )}
                {claimType === 'Motor' && (
                  <>
                    <li>Photos of vehicle damage</li>
                    <li>Police report (if applicable)</li>
                    <li>Repair estimates</li>
                    <li>Driver's license copy</li>
                  </>
                )}
                {claimType === 'Property' && (
                  <>
                    <li>Photos of property damage</li>
                    <li>Repair/replacement estimates</li>
                    <li>Police report (if theft/vandalism)</li>
                    <li>Proof of ownership</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <h3 className="font-semibold text-gray-900 mb-4">Review Your Claim</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Policy Number</p>
                  <p className="font-medium text-gray-900">{watch('policy_number')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Claim Type</p>
                  <p className="font-medium text-gray-900">{watch('claim_type')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Claim Amount</p>
                  <p className="font-medium text-gray-900">
                    ₹{watch('amount')?.toLocaleString() || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Documents</p>
                  <p className="font-medium text-gray-900">{files.length} files uploaded</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">Description</p>
                <p className="text-sm text-gray-900 bg-white p-4 rounded border border-gray-200">
                  {watch('description')}
                </p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                By submitting this claim, you confirm that all information provided is accurate and truthful.
                Our AI system will analyze your claim for fraud detection and processing.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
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
          <h1 className="text-2xl font-bold text-gray-900">File New Claim</h1>
          <p className="text-sm text-gray-600 mt-1">
            Complete the form below to submit your insurance claim
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                    currentStep > step.number
                      ? 'bg-success text-white'
                      : currentStep === step.number
                      ? 'bg-primary text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {currentStep > step.number ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    step.number
                  )}
                </div>
                <div className="text-center mt-2">
                  <p className="text-xs font-medium text-gray-900">{step.title}</p>
                  <p className="text-xs text-gray-500 hidden sm:block">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-2 transition-colors ${
                    currentStep > step.number ? 'bg-success' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <CardTitle>Step {currentStep}: {steps[currentStep - 1].title}</CardTitle>
            </CardHeader>
            <CardContent>{renderStepContent()}</CardContent>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1 || isSubmitting}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="success"
                isLoading={isSubmitting}
                disabled={files.length === 0}
              >
                Submit Claim
                <Check className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </form>
      </div>
    </AppLayout>
  );
};
