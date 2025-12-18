import React from 'react';
import { Mail, MessageCircle, Linkedin, Instagram, Phone, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';

export const Contact: React.FC = () => {
  const contactMethods = [
    {
      icon: Mail,
      title: 'General Information',
      description: 'Questions about our services, partnerships, or general inquiries',
      contact: 'info@bestieconnect.com',
      action: 'mailto:info@bestieconnect.com'
    },
    {
      icon: MessageCircle,
      title: 'Customer Support',
      description: 'Technical support, account issues, or help using the platform',
      contact: 'support@bestieconnect.com',
      action: 'mailto:support@bestieconnect.com'
    }
  ];

  const socialLinks = [
    {
      icon: Linkedin,
      name: 'LinkedIn',
      description: 'Connect with us professionally',
      url: 'https://www.linkedin.com/company/bestie-connect/',
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      icon: Instagram,
      name: 'Instagram',
      description: 'Follow our wellness journey',
      url: 'https://www.instagram.com/bestieconnect247?igsh=OTAwc3VheHI5bmky&utm_source=qr',
      color: 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
    },
    {
      icon: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.024-.105-.949-.199-2.403.041-3.439.219-.937 1.219-5.160 1.219-5.160s-.312-.623-.312-1.544c0-1.448.839-2.529 1.884-2.529.888 0 1.317.664 1.317 1.460 0 .889-.566 2.219-.858 3.449-.244 1.013.508 1.839 1.507 1.839 1.809 0 3.200-1.906 3.200-4.656 0-2.433-1.749-4.133-4.244-4.133-2.893 0-4.590 2.170-4.590 4.412 0 .874.335 1.810.753 2.317.083.099.094.186.070.287-.077.315-.249 1.011-.283 1.152-.043.181-.141.219-.325.133-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.190 6.22-1.013 0-1.966-.527-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.290 1.931.446 2.962.446 6.624 0 11.990-5.367 11.990-11.987C24.007 5.367 18.641.001.017 0z"/>
        </svg>
      ),
      name: 'TikTok',
      description: 'Watch our wellness content',
      url: 'https://www.tiktok.com/@bestieconnect.com?_t=ZM-8xWU9kEwxui&_r=1',
      color: 'bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600'
    },
    {
      icon: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      name: 'X',
      description: 'Follow us for updates',
      url: 'https://x.com/bestieeconnect?s=21',
      color: 'bg-black hover:bg-gray-800'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Section */}
      <div className="text-center bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 rounded-xl p-8 shadow-lg">
        <div className="text-4xl mb-4">💬</div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent mb-4">
          Get in Touch
        </h1>
        <p className="text-xl text-purple-700 mb-6 max-w-2xl mx-auto">
          We're here to support you on your mental wellness journey. 
          Reach out to us anytime - we'd love to hear from you!
        </p>
      </div>

      {/* Contact Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contactMethods.map((method, index) => {
          const IconComponent = method.icon;
          return (
            <Card key={index} hover className="bg-gradient-to-br from-white to-purple-50/30">
              <CardContent className="py-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <IconComponent size={24} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">{method.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{method.description}</p>
                    <a
                      href={method.action}
                      className="inline-flex items-center space-x-2 text-purple-600 hover:text-purple-700 font-medium transition-colors"
                    >
                      <span>{method.contact}</span>
                      <Mail size={16} />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Social Media */}
      <Card className="shadow-lg border-purple-200">
        <CardHeader>
          <CardTitle className="text-center">
            Connect With Us
          </CardTitle>
          <p className="text-center text-purple-600">
            Follow our journey and join our community
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {socialLinks.map((social, index) => {
              const IconComponent = typeof social.icon === 'function' ? social.icon : social.icon;
              return (
                <a
                  key={index}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <div className="flex items-center space-x-4 p-4 rounded-lg border-2 border-purple-200 hover:border-purple-300 transition-all duration-200 hover:shadow-md bg-gradient-to-r from-white to-purple-50/30">
                    <div className={`w-12 h-12 ${social.color} rounded-lg flex items-center justify-center transition-all duration-200 group-hover:scale-110`}>
                      {typeof social.icon === 'function' ? (
                        <social.icon />
                      ) : (
                        <IconComponent size={24} className="text-white" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{social.name}</h4>
                      <p className="text-sm text-gray-600">{social.description}</p>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Additional Info */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="py-6 text-center">
          <div className="text-3xl mb-3">🌸</div>
          <h3 className="text-lg font-semibold bg-gradient-to-r from-purple-700 to-blue-700 bg-clip-text text-transparent mb-2">
            We're Here for You
          </h3>
          <p className="text-purple-700 mb-4">
            Your mental wellness matters to us. Whether you have questions, need support, 
            or want to share feedback, we're committed to responding promptly and thoughtfully.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="flex items-center space-x-2 bg-white/80 px-3 py-1 rounded-full border border-purple-200">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Usually respond within 24 hours</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/80 px-3 py-1 rounded-full border border-purple-200">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Available Monday - Sunday</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};