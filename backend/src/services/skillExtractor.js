import { analyzeResumeComplete } from './geminiService.js';
import { JOB_ROLES } from '../utils/constants.js';


export const compareSkills = async (resumeText, jobRoleId) => {
  try {
    const roleData = JOB_ROLES[jobRoleId];
    
    if (!roleData) {
      throw new Error(`Invalid job role: ${jobRoleId}`);
    }

    const requiredSkills = roleData.skills || [];
    
     
    const geminiAnalysis = await analyzeResumeComplete(
      resumeText, 
      roleData.name,
      roleData.description,
      requiredSkills
    );

     
    return {
      jobRole: geminiAnalysis.jobRole,
      jobDescription: geminiAnalysis.jobDescription,
      matchScore: geminiAnalysis.matchScore,
      skills: geminiAnalysis.skills,
      detailedAnalysis: geminiAnalysis.detailedAnalysis,
      suggestions: geminiAnalysis.suggestions,
      metadata: {
        ...geminiAnalysis.metadata,
        jobRoleId: jobRoleId,
        requiredSkills: requiredSkills
      }
    };
  } catch (error) {
    console.error('Error in resume analysis:', error);
    throw error;
  }
};

export default {
  compareSkills
};