import React from 'react';
import { CivicTopic } from '../types';
import { civicTopics } from '../data/topics';
import * as Icons from 'lucide-react';
import { IndianEmblem } from './IndianEmblem';

interface SidebarProps {
  onTopicSelect: (topic: CivicTopic) => void;
  onNewChat: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ onTopicSelect, onNewChat, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-80 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 lg:relative lg:transform-none ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <IndianEmblem className="text-white" size={16} variant="official" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">Urbanza</h1>
                  <p className="text-xs text-orange-600 font-medium">Government of India</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Icons.X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-2">AI-powered Civic Assistance Portal</p>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <button
              onClick={onNewChat}
              className="w-full flex items-center space-x-3 p-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-sm"
            >
              <Icons.Plus className="w-5 h-5" />
              <span className="font-medium">New Conversation</span>
            </button>
          </div>

          {/* Topics */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3 px-2">Quick Topics</h2>
            <div className="space-y-2">
              {civicTopics.map((topic) => {
                const IconComponent = Icons[topic.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
                return (
                  <button
                    key={topic.id}
                    onClick={() => onTopicSelect(topic)}
                    className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                        <IconComponent className="w-4 h-4 text-orange-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 text-sm">{topic.title}</h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{topic.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100">
            <div className="text-xs text-gray-500 text-center">
              <p className="text-orange-600 font-semibold">Government of India</p>
              <p className="mt-1">🇮🇳 Serving the Nation</p>
              <p className="mt-1 text-orange-600 font-medium">सत्यमेव जयते</p>
              <p className="mt-1 text-[10px] text-gray-400">Truth Alone Triumphs</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}