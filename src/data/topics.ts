import { CivicTopic } from '../types';

export const civicTopics: CivicTopic[] = [
  {
    id: 'complaint-status',
    title: 'Check Complaint Status',
    description: 'Track the progress of your submitted complaints',
    icon: 'Search',
    examples: [
      'What is the status of my complaint?',
      'When will my complaint be resolved?',
      'Has my complaint been assigned to a department?'
    ]
  },
  {
    id: 'new-complaint',
    title: 'File New Complaint',
    description: 'Report civic issues in Coimbatore',
    icon: 'AlertTriangle',
    examples: [
      'Water supply problems in my area',
      'Garbage not collected for days',
      'Street lights not working'
    ]
  },
  {
    id: 'complaint-types',
    title: 'Types of Complaints',
    description: 'Learn about different civic issues you can report',
    icon: 'List',
    examples: [
      'What types of complaints can I file?',
      'Which department handles water issues?',
      'How to report road damage?'
    ]
  },
  {
    id: 'resolution-time',
    title: 'Resolution Timeline',
    description: 'Expected timeframes for different complaint types',
    icon: 'Clock',
    examples: [
      'How long does it take to fix water issues?',
      'What is the timeline for road repairs?',
      'When will garbage collection resume?'
    ]
  },
  {
    id: 'contact-department',
    title: 'Contact Departments',
    description: 'Direct communication with government departments',
    icon: 'MessageCircle',
    examples: [
      'How to contact Water Department?',
      'Speak with Waste Management team',
      'Connect with Road Maintenance department'
    ]
  },
  {
    id: 'emergency-services',
    title: 'Emergency Services',
    description: 'Urgent civic issues and emergency contacts',
    icon: 'Phone',
    examples: [
      'Water supply completely stopped',
      'Major road blockage or damage',
      'Emergency helpline numbers'
    ]
  }
];