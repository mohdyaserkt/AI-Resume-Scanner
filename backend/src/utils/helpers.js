import { JOB_ROLES } from './constants.js';

export const calculateMatchPercentage = (extractedSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) return 0;
  
  const normalizedExtracted = extractedSkills.map(skill => skill.toLowerCase().trim());
  const normalizedRequired = requiredSkills.map(skill => skill.toLowerCase().trim());
  
  const matchedCount = normalizedRequired.filter(reqSkill =>
    normalizedExtracted.some(extractedSkill =>
      extractedSkill.includes(reqSkill) || reqSkill.includes(extractedSkill)
    )
  ).length;
  
  return parseFloat(((matchedCount / requiredSkills.length) * 100).toFixed(2));
};

export const normalizeSkills = (skills) => {
  return skills.map(skill => skill.toLowerCase().trim()).filter(Boolean);
};

export const getJobRoleSkills = (roleId) => {
  const role = JOB_ROLES[roleId];
  return role ? role.skills : [];
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};