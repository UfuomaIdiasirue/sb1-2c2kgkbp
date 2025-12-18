import React, { useState } from 'react';
import { UserCheck, Calendar, Globe, Users, Clock, Mail, CheckCircle, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

export const TherapistBooking: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    sessionType: 'individual',
    preferredDuration: '50',
    preferredTime: '',
    concerns: '',
    previousTherapy: '',
    emergencyContact: '',
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { user } = useAuth();

  const countries = [
    'United States', 'Canada', 'United Kingdom', 'Australia', 'Germany', 'France', 
    'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Switzerland', 'Austria', 
    'Belgium', 'Ireland', 'New Zealand', 'Singapore', 'Japan', 'South Korea',
    'Other'
  ];

  const sessionTypes = [
    { value: 'individual', label: 'Individual Therapy', description: 'One-on-one sessions with a licensed therapist' },
    { value: 'couple', label: 'Couples Therapy', description: 'Joint sessions for partners working on their relationship' },
    { value: 'family', label: 'Family Therapy', description: 'Sessions involving family members to improve dynamics' }
  ];

  const durations = [
    { value: '30', label: '30 minutes' },
    { value: '50', label: '50 minutes' },
    { value: '90', label: '90 minutes' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('therapist_bookings')
        .insert({
          user_id: user?.id || null,
          full_name: formData.fullName,
          email: formData.email,
          country: formData.country,
          session_type: formData.sessionType,
          preferred_duration: parseInt(formData.preferredDuration),
          preferred_time: formData.preferredTime,
          concerns: formData.concerns,
          previous_therapy: formData.previousTherapy,
          emergency_contact: formData.emergencyContact,
          additional_notes: formData.additionalNotes
        });

      if (error) throw error;
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting booking:', error);
      alert('There was an error submitting your request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <div className="bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 rounded-2xl p-12 border border-emerald-200 shadow-2xl">
          <div className="text-8xl mb-6 animate-bounce">🌟</div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Your Therapy Request Has Been Received!
          </h2>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto leading-relaxed">
            Thank you for taking this important step towards your mental wellness. Our team of licensed therapists will review your request and reach out to you within 24 hours to schedule your session.
          </p>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 border border-emerald-100 shadow-lg">
            <div className="flex items-center justify-center space-x-4 text-emerald-700">
              <CheckCircle size={24} />
              <p className="font-semibold">
                We'll contact you at <strong>{formData.email}</strong> to confirm your appointment
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 via-purple-50 to-indigo-50 border-purple-200 shadow-xl">
        <CardContent className="text-center py-12">
          <div className="text-5xl mb-6">🧠</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Professional Therapy Services
          </h1>
          <p className="text-xl text-gray-700 mb-6 max-w-3xl mx-auto">
            Connect with licensed therapists who specialize in mental wellness. Our BestieTherapists are here to support your journey to better mental health.
          </p>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-purple-100 shadow-lg">
            <p className="text-purple-700 font-medium">
              After submitting this form, you'll be assigned a dedicated wellness program officer who will coordinate your therapy sessions and provide ongoing support throughout your mental health journey.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Session Information */}
      <Card className="bg-gradient-to-br from-white to-purple-50/30">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Session Options</CardTitle>
          <p className="text-center text-gray-600">Pricing will be provided after form submission based on your location, session type, and duration</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {durations.map((duration) => (
              <div key={duration.value} className="text-center p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-purple-200">
                <Clock className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{duration.label}</h3>
                <p className="text-purple-600 font-medium">Custom pricing available</p>
                <p className="text-sm text-gray-600 mt-2">Pricing provided after consultation</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Booking Form */}
      <Card className="shadow-xl border-purple-200">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Book Your Therapy Session</CardTitle>
          <p className="text-center text-purple-600">Fill out the form below and we'll reach out to schedule your appointment</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Globe size={18} className="inline mr-2" />
                  Country *
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                >
                  <option value="">Select your country</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
            </div>

            {/* Session Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                <Users size={18} className="inline mr-2" />
                Session Type *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {sessionTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, sessionType: type.value })}
                    className={`p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                      formData.sessionType === type.value
                        ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700'
                        : 'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
                    }`}
                  >
                    <div className="font-semibold">{type.label}</div>
                    <div className="text-sm opacity-75 mt-1">{type.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Session Duration */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                <Clock size={18} className="inline mr-2" />
                Preferred Session Duration *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {durations.map((duration) => (
                  <button
                    key={duration.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, preferredDuration: duration.value })}
                    className={`p-4 text-center rounded-lg border-2 transition-all duration-200 ${
                      formData.preferredDuration === duration.value
                        ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700'
                        : 'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
                    }`}
                  >
                    <div className="font-semibold">{duration.label}</div>
                    <div className="text-sm opacity-75">Custom pricing</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Preferred Time */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar size={18} className="inline mr-2" />
                Preferred Time of Day
              </label>
              <select
                value={formData.preferredTime}
                onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">No preference</option>
                <option value="morning">Morning (9 AM - 12 PM)</option>
                <option value="afternoon">Afternoon (12 PM - 5 PM)</option>
                <option value="evening">Evening (5 PM - 8 PM)</option>
                <option value="weekend">Weekends</option>
              </select>
            </div>

            {/* Concerns */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                What would you like to work on? *
              </label>
              <textarea
                value={formData.concerns}
                onChange={(e) => setFormData({ ...formData, concerns: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={4}
                placeholder="Please describe what you'd like to focus on in therapy (e.g., anxiety, depression, relationship issues, stress management, etc.)"
                required
              />
            </div>

            {/* Previous Therapy */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Previous Therapy Experience
              </label>
              <textarea
                value={formData.previousTherapy}
                onChange={(e) => setFormData({ ...formData, previousTherapy: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={3}
                placeholder="Have you been in therapy before? What worked or didn't work for you?"
              />
            </div>

            {/* Emergency Contact */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Emergency Contact Information *
              </label>
              <input
                type="text"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Name and phone number of someone we can contact in case of emergency"
                required
              />
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={formData.additionalNotes}
                onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={3}
                placeholder="Any other information you'd like us to know..."
              />
            </div>

            {/* Submit Button */}
            <div className="text-center pt-6">
              <Button
                type="submit"
                disabled={loading || !formData.fullName || !formData.email || !formData.country || !formData.concerns || !formData.emergencyContact}
                size="lg"
                className="px-12 py-4 text-lg flex items-center space-x-3 mx-auto shadow-2xl"
              >
                {loading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>}
                <span>{loading ? 'Submitting Request...' : 'Submit Therapy Request'}</span>
                {!loading && <ArrowRight size={20} />}
              </Button>
              <p className="text-sm text-gray-600 mt-4">
                We'll contact you within 24 hours to schedule your session
              </p>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="py-6">
            <div className="flex items-center space-x-3 mb-4">
              <UserCheck className="text-blue-600" size={24} />
              <h3 className="text-lg font-semibold text-gray-900">Licensed BestieTherapists</h3>
            </div>
            <p className="text-gray-700">
              Our therapists are licensed professionals with specialized training in mental health and wellness. 
              They're committed to providing compassionate, evidence-based care.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
          <CardContent className="py-6">
            <div className="flex items-center space-x-3 mb-4">
              <Mail className="text-purple-600" size={24} />
              <h3 className="text-lg font-semibold text-gray-900">Personalized Support</h3>
            </div>
            <p className="text-gray-700">
              Each client is assigned a wellness program officer who coordinates care, 
              tracks progress, and ensures you receive the support you need throughout your journey.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};