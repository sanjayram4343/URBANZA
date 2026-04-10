const getDepartmentFromType = (type) => {
  const map = {
    'Water Supply Issues':    'water',
    'Garbage Collection':     'garbage',
    'Road Repair Needed':     'roads',
    'Street Light Problem':   'streetlights',
    'Drainage Issues':        'drainage',
    'Traffic Signal Problem': 'traffic',
    'Noise Pollution':        'noise',
    'Illegal Construction':   'construction',
  };
  return map[type] || 'other';
};

const getEstimatedResolution = (urgency) => {
  const days = { low: 15, medium: 10, high: 5, critical: 2 };
  const d = new Date();
  d.setDate(d.getDate() + (days[urgency?.toLowerCase()] || 10));
  return d;
};

const generateTags = (type, description) => {
  const tags = [];
  if (type.includes('Water'))        tags.push('water', 'utility');
  if (type.includes('Garbage'))      tags.push('waste', 'sanitation');
  if (type.includes('Road'))         tags.push('infrastructure', 'transport');
  if (type.includes('Light'))        tags.push('electricity', 'safety');
  if (type.includes('Drainage'))     tags.push('water', 'infrastructure');
  if (type.includes('Traffic'))      tags.push('transport', 'safety');
  if (type.includes('Noise'))        tags.push('pollution', 'environment');
  if (type.includes('Construction')) tags.push('building', 'illegal');
  const d = description.toLowerCase();
  if (d.includes('urgent') || d.includes('emergency')) tags.push('urgent');
  if (d.includes('leak'))   tags.push('leak');
  if (d.includes('broken')) tags.push('damaged');
  return [...new Set(tags)];
};

module.exports = { getDepartmentFromType, getEstimatedResolution, generateTags };
