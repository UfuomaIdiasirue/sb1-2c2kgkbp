import React, { useState, useEffect } from 'react';
import { Mail, Building2, CheckCircle, Clock, X, Archive } from 'lucide-react';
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

export const CompanyRequestsHistory: React.FC = () => {
  const [requests, setRequests] = useState<CompanyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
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
      .channel(`user_requests_history_${user.id}`)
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
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter(req => {
    if (statusFilter === 'all') return true;
    return req.status === statusFilter;
  });

  const stats = {
    pending: requests.filter(r => r.status === 'pending').length,
    accepted: requests.filter(r => r.status === 'accepted').length,
    declined: requests.filter(r => r.status === 'declined').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading company requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Company Requests</h2>
        <p className="text-gray-600">View and manage all your company invitation requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="text-center bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </CardContent>
        </Card>
        <Card className="text-center bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-green-600">{stats.accepted}</div>
            <div className="text-sm text-gray-600">Accepted</div>
          </CardContent>
        </Card>
        <Card className="text-center bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
          <CardContent className="py-4">
            <div className="text-2xl font-bold text-red-600">{stats.declined}</div>
            <div className="text-sm text-gray-600">Declined</div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Buttons */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-2">
            {['pending', 'accepted', 'declined', 'all'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  statusFilter === status
                    ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Mail size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {requests.length === 0 ? 'No requests yet' : 'No matching requests'}
            </h3>
            <p className="text-gray-600">
              {requests.length === 0
                ? 'Company invitations will appear here when you receive them.'
                : 'Try selecting a different filter.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredRequests.map((request) => (
            <Card key={request.id} className="hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  {/* Company Logo */}
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="text-white" size={24} />
                  </div>

                  {/* Main Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900">{request.company.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Position: {request.position || 'Team Member'}
                      {request.department && ` • Department: ${request.department}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(request.created_at).toLocaleDateString()} at{' '}
                      {new Date(request.created_at).toLocaleTimeString()}
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center space-x-3">
                    <div className="text-center">
                      {request.status === 'pending' && (
                        <div className="flex flex-col items-center space-y-1">
                          <Clock className="text-orange-600" size={24} />
                          <span className="text-xs font-medium text-orange-600">Pending</span>
                        </div>
                      )}
                      {request.status === 'accepted' && (
                        <div className="flex flex-col items-center space-y-1">
                          <CheckCircle className="text-green-600" size={24} />
                          <span className="text-xs font-medium text-green-600">Accepted</span>
                        </div>
                      )}
                      {request.status === 'declined' && (
                        <div className="flex flex-col items-center space-y-1">
                          <X className="text-red-600" size={24} />
                          <span className="text-xs font-medium text-red-600">Declined</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Name on file:</span>
                      <p className="font-medium text-gray-900">{request.employee_name}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Email:</span>
                      <p className="font-medium text-gray-900">{request.employee_email}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
