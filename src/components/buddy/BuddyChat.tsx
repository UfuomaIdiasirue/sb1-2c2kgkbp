import React, { useState, useEffect, useRef } from 'react';
import { Send, Heart, Target, MoreVertical } from 'lucide-react';
import { Button } from '../ui/Button';
import { supabase } from '../../lib/supabase'; 
import { useAuth } from '../../hooks/useAuth';

interface BuddyChatProps {
  connection: any;
}

interface Message {
  id: string;
  connection_id: string;
  sender_id: string;
  message_text: string;
  message_type: string;
  is_read: boolean;
  created_at: string;
}

export const BuddyChat: React.FC<BuddyChatProps> = ({ connection }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState<'online' | 'offline' | 'away'>('online');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  // Early return if connection is not available
  if (!connection || !connection.id) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg border border-purple-200">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-gray-600">No active connection found</p>
            <p className="text-sm text-gray-500 mt-2">Please establish a buddy connection first</p>
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (connection?.id && user) {
      fetchMessages();
      
      // Set up real-time subscription
      const channel = supabase
        .channel(`buddy_chat_${connection.id}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'buddy_messages',
          filter: `connection_id=eq.${connection.id}`
        }, (payload) => {
          const newMessage = payload.new as Message;
          setMessages(prev => [...prev, newMessage]);
          
          // Mark message as read if it's not from current user
          if (newMessage.sender_id !== user?.id) {
            markMessageAsRead(newMessage.id);
          }
        })
        .subscribe();
        
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [connection?.id, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-focus input on desktop
  useEffect(() => {
    if (window.innerWidth >= 768) {
      inputRef.current?.focus();
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    if (!connection?.id) return;
    
    try {
      setError(null);
      const { data, error } = await supabase
        .from('buddy_messages')
        .select('*')
        .eq('connection_id', connection.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Failed to load messages');
    }
  };

  const markMessageAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('buddy_messages')
        .update({ is_read: true })
        .eq('id', messageId);
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const sendMessage = async (messageType: string = 'text') => {
    if (!newMessage.trim() || !user || loading || !connection?.id) return;

    const messageToSend = newMessage.trim();
    // Clear input immediately for better UX
    setNewMessage('');
    
    try {
      setLoading(true);
      setError(null);
      
      // Create the message object
      const messageData = {
        connection_id: connection.id,
        sender_id: user.id,
        message_text: messageToSend,
        message_type: messageType
      };
      
      // Insert the message
      const { error } = await supabase
        .from('buddy_messages')
        .insert(messageData);

      if (error) throw error;
      
      inputRef.current?.focus();
    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const sendEncouragement = async () => {
    const encouragements = [ 
      "You're doing amazing! Keep up the great work! 💪",
      "I believe in you and your wellness journey! 🌟",
      "Every small step counts. You've got this! 🚀",
      "Your commitment to wellness inspires me! ✨",
      "Proud of the progress you're making! 🎉"
    ];

    const randomEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
    setNewMessage(randomEncouragement);
    setTimeout(() => sendMessage(), 100);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !loading) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  if (error) {
    return (
      <div className="flex flex-col h-full bg-white rounded-lg border border-red-200">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <p className="text-red-600">{error}</p>
            <Button 
              onClick={fetchMessages} 
              className="mt-4"
              size="sm"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border border-purple-200 overflow-hidden">
      {/* Chat Header - Responsive */}
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">
              B
            </div>
            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
              onlineStatus === 'online' ? 'bg-green-500' : 
              onlineStatus === 'away' ? 'bg-yellow-500' : 'bg-gray-400'
            }`}></div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Your Wellness Buddy</h3>
            <p className="text-xs sm:text-sm text-gray-600">
              {onlineStatus === 'online' ? 'Online' : 
               onlineStatus === 'away' ? 'Away' : 'Last seen recently'}
            </p>
          </div>
        </div>
        
        {/* Menu Button */}
        <Button variant="ghost" size="sm" className="p-2">
          <MoreVertical size={16} />
        </Button>
        {/* Mobile Actions */}
        <div className="sm:hidden">
          <Button variant="ghost" size="sm" className="p-2">
            <MoreVertical size={16} />
          </Button>
        </div>
      </div>

      {/* Messages Area - Responsive */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 min-h-0">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-gray-600 mb-4">Start your conversation with your wellness buddy!</p>
            <Button
              onClick={sendEncouragement} 
              variant="outline" 
              size="sm"
              className="px-4"
            >
              Send Encouragement
            </Button>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.sender_id === user?.id;

            return (
              <div
                key={message.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] sm:max-w-xs lg:max-w-md`}>
                  <div
                    className={`px-3 sm:px-4 py-2 sm:py-3 rounded-2xl ${
                      isOwnMessage
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-br-md'
                        : 'bg-gray-100 text-gray-900 rounded-bl-md'
                    }`}
                  >
                    <p className="text-sm sm:text-base whitespace-pre-line break-words">{message.message_text}</p>
                  </div>
                  <div className={`flex items-center mt-1 space-x-1 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                    <p className={`text-xs text-gray-500`}>
                      {formatTime(message.created_at)}
                    </p>
                    {isOwnMessage && (
                      <div className="flex space-x-1">
                        <div className={`w-1 h-1 rounded-full ${message.is_read ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                        <div className={`w-1 h-1 rounded-full ${message.is_read ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions - Mobile Optimized */}
      <div className="border-t border-gray-200 p-2 sm:p-3">
        <div className="flex space-x-2 mb-2 sm:mb-3 overflow-x-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={sendEncouragement}
            className="flex items-center space-x-1 whitespace-nowrap text-xs sm:text-sm"
          >
            <Heart size={12} sm:size={14} />
            <span>Encourage</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setNewMessage("How's your wellness journey going today? 🌟")}
            className="flex items-center space-x-1 whitespace-nowrap text-xs sm:text-sm"
          >
            <Target size={12} sm:size={14} />
            <span>Check-in</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setNewMessage("I'm grateful for your support on this wellness journey! 🙏")}
            className="flex items-center space-x-1 whitespace-nowrap text-xs sm:text-sm"
          >
            <Heart size={12} sm:size={14} />
            <span>Gratitude</span>
          </Button>
        </div>
      </div>

      {/* Input Area - Responsive */}
      <div className="border-t border-gray-200 p-3 sm:p-4 bg-gray-50">
        <div className="flex items-end space-x-2 sm:space-x-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              name="message"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full p-3 sm:p-4 pr-12 border border-purple-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              disabled={loading}
              maxLength={500}
            />
            <div className="absolute bottom-2 right-2 text-xs text-gray-400">
              {newMessage.length}/1000
            </div>
          </div>
          <Button
            onClick={() => sendMessage()}
            disabled={!newMessage.trim() || loading}
            className="p-3 sm:p-4 rounded-2xl flex items-center justify-center min-w-[48px] sm:min-w-[56px] bg-gradient-to-r from-purple-600 to-blue-600"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
            ) : (
              <Send size={16} className="sm:w-5 sm:h-5 transform -rotate-45" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};