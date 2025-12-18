import React, { useState, useEffect } from 'react';
import { CheckCircle, X, Building2, Mail } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface Invitation {
  id: string;
  company_id: string;
  email: string;
  department: string;
  position: string;
  status: string;
  created_at: string;
  company: {
    name: string;
    plan_type: string;
  };
}

export const EmployeeInvitationAcceptance: React.FC = () => {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchInvitations();
    }
  }, [user]);

  const fetchInvitations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('employee_invitations')
        .select(`
          *,
          company:companies(name, plan_type)
        `)
        .eq('email', user.email?.toLowerCase())
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvitations(data || []);
    } catch (error) {
      console.error('Error fetching invitations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvitation = async (invitation: Invitation, action: 'accept' | 'decline') => {
    if (!user) return;

    try {
      if (action === 'accept') {
        // Add user as employee
        const { error: employeeError } = await supabase
          .from('company_employees')
          .insert({
            company_id: invitation.company_id,
            user_id: user.id,
            department: invitation.department,
            position: invitation.position,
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

        // Update invitation status
        await supabase
          .from('employee_invitations')
          .update({ status: 'accepted' })
          .eq('id', invitation.id);

        alert(`You've successfully joined ${invitation.company.name}!`);
      } else {
        // Update invitation status to declined
        await supabase
          .from('employee_invitations')
          .update({ status: 'expired' })
          .eq('id', invitation.id);

        alert('Invitation declined.');
      }

      // Remove from list
      setInvitations(prev => prev.filter(inv => inv.id !== invitation.id));
    } catch (error: any) {
      console.error('Error handling invitation:', error);
      alert(`Failed to ${action} invitation: ${error?.message || 'Please try again.'}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading invitations...</p>
        </div>
      </div>
    );
  }

  if (invitations.length === 0) {
    return null;
  }

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200 shadow-lg mb-6">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Mail className="text-blue-600" size={24} />
          <span>Company Invitations</span>
        </CardTitle>
        <p className="text-gray-700">
          You have {invitations.length} pending company invitation{invitations.length !== 1 ? 's' : ''}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {invitations.map((invitation) => (
            <Card key={invitation.id} className="bg-white shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 className="text-white" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">{invitation.company.name}</h3>
                    <p className="text-sm text-gray-600">
                      Invited you to join as {invitation.position || 'Team Member'}
                      {invitation.department && ` in ${invitation.department}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Received {new Date(invitation.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    onClick={() => handleInvitation(invitation, 'accept')}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-green-600 flex items-center justify-center space-x-2"
                  >
                    <CheckCircle size={16} />
                    <span>Accept & Join Company</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleInvitation(invitation, 'decline')}
                    className="flex-1 flex items-center justify-center space-x-2"
                  >
                    <X size={16} />
                    <span>Decline</span>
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
