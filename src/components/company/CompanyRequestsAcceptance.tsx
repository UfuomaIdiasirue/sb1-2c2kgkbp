import React, { useState, useEffect } from 'react';
import { CheckCircle, X, Building2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface CompanyRequest {
  id: string;
  company_id: string;
  employee_name: string;
  employee_email: string;
  position: string;
  department: string;
  status: string;
  created_at: string;
  company: {
    name: string;
    plan_type: string;
  };
}

export const CompanyRequestsAcceptance: React.FC = () => {
  const [requests, setRequests] = useState<CompanyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchRequests();
      const unsubscribe = subscribeToRequests();
      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [user]);

  const subscribeToRequests = () => {
    if (!user?.email) return;

    const subscription = supabase
      .channel(`user_requests_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'company_employee_requests',
          filter: `employee_email=eq.${user.email?.toLowerCase()}`
        },
        () => {
          fetchRequests();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const fetchRequests = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('company_employee_requests')
        .select(`
          *,
          company:companies(name, plan_type)
        `)
        .eq('employee_email', user.email?.toLowerCase())
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (request: CompanyRequest, action: 'accept' | 'decline') => {
    if (!user) return;

    setProcessingId(request.id);
    try {
      if (action === 'accept') {
        const { error: employeeError } = await supabase
          .from('company_employees')
          .insert({
            company_id: request.company_id,
            user_id: user.id,
            department: request.department,
            position: request.position,
            status: 'active'
          });

        if (employeeError) {
          if (employeeError.code === '23505') {
            alert('You are already an employee of this company.');
          } else {
            throw employeeError;
          }
          return;
        }

        await supabase
          .from('company_employee_requests')
          .update({ status: 'accepted', accepted_by_user_id: user.id })
          .eq('id', request.id);

        alert(`You've successfully joined ${request.company.name}!`);
      } else {
        await supabase
          .from('company_employee_requests')
          .update({ status: 'declined' })
          .eq('id', request.id);

        alert('Request declined.');
      }

      setRequests(prev => prev.filter(req => req.id !== request.id));
    } catch (error: any) {
      console.error('Error handling request:', error);
      alert(`Failed to ${action} request: ${error?.message || 'Please try again.'}`);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading company requests...</p>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return null;
  }

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-lg mb-6">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Building2 className="text-blue-600" size={24} />
          <span>Company Requests</span>
        </CardTitle>
        <p className="text-gray-700">
          You have {requests.length} pending company request{requests.length !== 1 ? 's' : ''}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request.id} className="bg-white shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="text-white" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">{request.company.name}</h3>
                    <p className="text-sm text-gray-600">
                      Invited you to join as {request.position || 'Team Member'}
                      {request.department && ` in ${request.department}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Invited {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded mb-3 text-sm text-gray-700">
                  <p><strong>Name on file:</strong> {request.employee_name}</p>
                  <p><strong>Email:</strong> {request.employee_email}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={() => handleRequest(request, 'accept')}
                    disabled={processingId !== null}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center space-x-2"
                  >
                    {processingId === request.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle size={16} />
                        <span>Accept & Join Company</span>
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleRequest(request, 'decline')}
                    disabled={processingId !== null}
                    className="flex-1 flex items-center justify-center space-x-2"
                  >
                    {processingId === request.id ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <X size={16} />
                        <span>Decline</span>
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
