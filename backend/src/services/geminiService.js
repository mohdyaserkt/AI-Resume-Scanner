import { OpenAI } from "openai";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey:
    process.env.HUGGINGFACE_API_KEY,
});

const CompleteAnalysisSchema = z.object({
  jobRole: z.string().describe("The job role being analyzed"),
  jobDescription: z.string().describe("Description of the job role"),

  matchScore: z.object({
    percentage: z.number().min(0).max(100).describe("Match percentage"),
    level: z
      .enum(["Excellent", "Very Good", "Good", "Fair", "Needs Improvement"])
      .describe("Match level based on percentage"),
    matchedCount: z.number().describe("Number of matched skills"),
    requiredCount: z.number().describe("Total number of required skills"),
    missingCount: z.number().describe("Number of missing skills"),
  }),

  skills: z.object({
    matched: z.array(z.string()).describe("Matched skills"),
    missing: z.array(z.string()).describe("Missing skills"),
    extra: z.array(z.string()).describe("Extra skills not in requirements"),
    all: z.array(z.string()).describe("All skills found in resume"),
    categories: z
      .array(
        z.object({
          category: z.enum([
            "programming-language",
            "framework-library",
            "database",
            "devops-cloud",
            "tool-methodology",
            "soft-skill",
          ]),
          count: z.number(),
          percentage: z.number(),
        })
      )
      .describe("Skill categories breakdown"),
  }),

  detailedAnalysis: z.object({
    experience: z.object({
      totalYears: z.number().min(0).max(50),
      highestRole: z.string(),
      companyCount: z.number().min(0),
    }),
    education: z.object({
      highestDegree: z.string(),
      fieldOfStudy: z.string(),
    }),
    summary: z.string().describe("Professional summary"),
    jobTitles: z.array(z.string()).describe("Job titles mentioned"),
    keywords: z.array(z.string()).describe("Important keywords"),
    technologies: z.array(z.string()).describe("Technologies mentioned"),
  }),

  suggestions: z.object({
    skillSuggestions: z.array(
      z.object({
        skill: z.string(),
        recommendation: z.string(),
        resources: z.array(z.string()),
        priority: z.enum(["high", "medium", "low"]),
      })
    ),
    improvementTips: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        priority: z.enum(["high", "medium", "low"]),
        estimatedTime: z.string(),
      })
    ),
    strengths: z.array(z.string()),
    careerRecommendations: z.object({
      immediateActions: z.array(z.string()),
      shortTermGoals: z.array(
        z.object({
          skill: z.string(),
          timeline: z.string(),
          resources: z.array(z.string()),
        })
      ),
    }),
  }),

  metadata: z.object({
    analysisTimestamp: z.string(),
    resumeLength: z.number(),
    skillsDetected: z.number(),
    processingModel: z.string(),
  }),
});

function getSchemaDescription() {
  return `
EXACT JSON SCHEMA YOU MUST FOLLOW:
{
  "jobRole": "string - The job role being analyzed",
  "jobDescription": "string - Description of the job role",
  "matchScore": {
    "percentage": "number 0-100 - Match percentage",
    "level": "string - One of: 'Excellent', 'Very Good', 'Good', 'Fair', 'Needs Improvement'",
    "matchedCount": "number - Number of matched skills",
    "requiredCount": "number - Total number of required skills",
    "missingCount": "number - Number of missing skills"
  },
  "skills": {
    "matched": ["string array - Matched skills"],
    "missing": ["string array - Missing skills"],
    "extra": ["string array - Extra skills not in requirements"],
    "all": ["string array - All skills found in resume"],
    "categories": [{
      "category": "string - One of: 'programming-language', 'framework-library', 'database', 'devops-cloud', 'tool-methodology', 'soft-skill'",
      "count": "number",
      "percentage": "number"
    }]
  },
  "detailedAnalysis": {
    "experience": {
      "totalYears": "number 0-50",
      "highestRole": "string",
      "companyCount": "number"
    },
    "education": {
      "highestDegree": "string",
      "fieldOfStudy": "string"
    },
    "summary": "string - Professional summary (2-3 sentences)",
    "jobTitles": ["string array - Job titles mentioned"],
    "keywords": ["string array - Important keywords"],
    "technologies": ["string array - Technologies mentioned"]
  },
  "suggestions": {
    "skillSuggestions": [{
      "skill": "string",
      "recommendation": "string",
      "resources": ["string array"],
      "priority": "string - 'high', 'medium', or 'low'"
    }],
    "improvementTips": [{
      "title": "string",
      "description": "string",
      "priority": "string - 'high', 'medium', or 'low'",
      "estimatedTime": "string"
    }],
    "strengths": ["string array"],
    "careerRecommendations": {
      "immediateActions": ["string array"],
      "shortTermGoals": [{
        "skill": "string",
        "timeline": "string",
        "resources": ["string array"]
      }]
    }
  },
  "metadata": {
    "analysisTimestamp": "string - ISO timestamp",
    "resumeLength": "number - Character count of resume",
    "skillsDetected": "number - Total skills detected",
    "processingModel": "string - Model name"
  }
}
`;
}

function extractJSON(str) {
  try {
    let cleaned = str
      .replace(/```json\s*/g, "")
      .replace(/```\s*/g, "")
      .replace(/^[\s\S]*?\{/, "{")
      .replace(/\}[\s\S]*$/, "}")
      .trim();

    const parsed = JSON.parse(cleaned);

    return parsed;
  } catch (e) {
    const jsonMatch = str.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);

        return parsed;
      } catch (parseError) {
        console.error("Fallback parse failed:", parseError.message);
      }
    }

    throw new Error(`Could not extract valid JSON: ${e.message}`);
  }
}

function transformResponseToSchema(
  partialResponse,
  jobRoleName,
  jobDescription,
  requiredSkills,
  resumeText
) {
  try {
    const resumeSkills =
      partialResponse.skills?.resumeSkills || partialResponse.skills || [];
    const experience = partialResponse.experience || {};
    const education = partialResponse.education || {};

    const matchedSkills = Array.isArray(resumeSkills)
      ? resumeSkills.filter((skill) => requiredSkills.includes(skill))
      : [];
    const missingSkills = Array.isArray(requiredSkills)
      ? requiredSkills.filter((skill) => !matchedSkills.includes(skill))
      : [];
    const extraSkills = Array.isArray(resumeSkills)
      ? resumeSkills.filter((skill) => !requiredSkills.includes(skill))
      : [];

    const matchedCount = matchedSkills.length;
    const requiredCount = requiredSkills.length;
    const missingCount = missingSkills.length;
    const percentage =
      requiredCount > 0 ? Math.round((matchedCount / requiredCount) * 100) : 0;

    let level = "Needs Improvement";
    if (percentage >= 85) level = "Excellent";
    else if (percentage >= 70) level = "Very Good";
    else if (percentage >= 55) level = "Good";
    else if (percentage >= 40) level = "Fair";

    const skillCategories = [
      { category: "programming-language", count: 0, percentage: 0 },
      { category: "framework-library", count: 0, percentage: 0 },
      { category: "database", count: 0, percentage: 0 },
      { category: "devops-cloud", count: 0, percentage: 0 },
      { category: "tool-methodology", count: 0, percentage: 0 },
      { category: "soft-skill", count: 0, percentage: 0 },
    ];

    const transformed = {
      jobRole: jobRoleName,
      jobDescription: jobDescription,

      matchScore: {
        percentage: percentage,
        level: level,
        matchedCount: matchedCount,
        requiredCount: requiredCount,
        missingCount: missingCount,
      },

      skills: {
        matched: matchedSkills,
        missing: missingSkills,
        extra: extraSkills,
        all: Array.isArray(resumeSkills) ? resumeSkills : [],
        categories: skillCategories,
      },

      detailedAnalysis: {
        experience: {
          totalYears: experience.totalYears || 0,
          highestRole: experience.highestRole || "Not specified",
          companyCount: experience.companyCount || 0,
        },
        education: {
          highestDegree: education.highestDegree || "Not specified",
          fieldOfStudy: education.fieldOfStudy || "Not specified",
        },
        summary: partialResponse.professionalSummary || "No summary available",
        jobTitles: partialResponse.jobTitles || [],
        keywords: partialResponse.keywords || [],
        technologies: partialResponse.technologies || [],
      },

      suggestions: {
        skillSuggestions: partialResponse.skillImprovementSuggestions || [],
        improvementTips: partialResponse.improvementTips || [],
        strengths: partialResponse.strengths || [],
        careerRecommendations: partialResponse.careerRecommendations || {
          immediateActions: [],
          shortTermGoals: [],
        },
      },

      metadata: {
        analysisTimestamp: new Date().toISOString(),
        resumeLength: resumeText.length,
        skillsDetected: Array.isArray(resumeSkills) ? resumeSkills.length : 0,
        processingModel: "deepseek-ai/DeepSeek-V3:novita",
      },
    };

    return transformed;
  } catch (error) {
    console.error("Transformation failed:", error.message);
    throw error;
  }
}

export const analyzeResumeComplete = async (
  resumeText,
  jobRoleName,
  jobDescription,
  requiredSkills
) => {
  try {
    if (
      !process.env.HUGGINGFACE_API_KEY 
    ) {
      throw new Error("HUGGINGFACE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert resume analyzer. Your task is to analyze a resume against a job description and return a COMPLETE analysis in the EXACT JSON format provided.

CRITICAL INSTRUCTIONS:
1. You MUST return ONLY valid JSON
2. The JSON MUST match the exact structure and field names provided in the schema
3. Do not include any explanations, markdown, or text outside the JSON
4. All fields in the schema must be included
5. Arrays should not be empty unless truly empty
6. Calculate all metrics accurately based on the data

${getSchemaDescription()}`;

    const userPrompt = `
ANALYSIS REQUEST:

JOB ROLE: ${jobRoleName}
JOB DESCRIPTION: ${jobDescription}
REQUIRED SKILLS: ${JSON.stringify(requiredSkills)}

RESUME TEXT (truncated to 6000 chars):
${resumeText.substring(0, 6000)}

PERFORM THIS ANALYSIS:
1. Extract all skills from the resume
2. Compare with required skills to find matches/missing/extra
3. Calculate match percentage (be realistic)
4. Analyze experience level (total years, highest role, companies)
5. Extract education details
6. Write a professional summary (2-3 sentences)
7. List job titles mentioned
8. Extract keywords and technologies
9. Categorize skills
10. Provide skill improvement suggestions
11. Give improvement tips with titles
12. List strengths
13. Provide career recommendations

CALCULATION RULES:
- matchedCount: Number of required skills found in resume
- requiredCount: Total required skills provided
- missingCount: requiredCount - matchedCount
- percentage: (matchedCount / requiredCount) * 100
- level: Excellent(85-100), Very Good(70-84), Good(55-69), Fair(40-54), Needs Improvement(0-39)

YOUR RESPONSE MUST BE THE SINGLE JSON OBJECT FOLLOWING THE EXACT SCHEMA ABOVE.
`;

    const startTime = Date.now();

    const response = await client.chat.completions.create({
      model: "deepseek-ai/DeepSeek-V3:novita",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      temperature: 0.1,
      max_tokens: 4000,
    });

    const endTime = Date.now();

    if (!response.choices || response.choices.length === 0) {
      throw new Error("No response from AI model");
    }

    const rawContent = response.choices[0].message.content;

    let parsedData;

    try {
      parsedData = extractJSON(rawContent);
    } catch (parseError) {
      console.error(" JSON extraction failed:", parseError.message);

      const textAnalysis = {
        skills: { resumeSkills: [] },
        experience: {},
        education: {},
        professionalSummary: "",
        jobTitles: [],
        keywords: [],
        skillCategories: [],
        skillImprovementSuggestions: [],
        improvementTips: [],
        strengths: [],
        careerRecommendations: {},
      };
      parsedData = textAnalysis;
    }

    console.log(" Parsed data keys:", Object.keys(parsedData));

    let validatedData;
    try {
      validatedData = CompleteAnalysisSchema.parse(parsedData);
    } catch (validationError) {
      validatedData = transformResponseToSchema(
        parsedData,
        jobRoleName,
        jobDescription,
        requiredSkills,
        resumeText
      );

      validatedData = CompleteAnalysisSchema.parse(validatedData);
    }

    validatedData.metadata = {
      analysisTimestamp: new Date().toISOString(),
      resumeLength: resumeText.length,
      skillsDetected: validatedData.skills.all.length,
      processingModel: "deepseek-ai/DeepSeek-V3:novita",
    };

    console.log(
      " Match percentage:",
      validatedData.matchScore.percentage +
        "% (" +
        validatedData.matchScore.level +
        ")"
    );

    return validatedData;
  } catch (error) {
    console.error("Error in DeepSeek analysis:", error.message);

    if (error.name === "ZodError") {
      console.error(" Zod Validation Errors:");
      if (error.errors && Array.isArray(error.errors)) {
        error.errors.forEach((err, i) => {
          console.error(
            `  ${i + 1}. ${err.path?.join(".") || "unknown"}: ${err.message}`
          );
        });
      }
    }

    const fallbackResponse = {
      jobRole: jobRoleName,
      jobDescription: jobDescription,
      matchScore: {
        percentage: 0,
        level: "Needs Improvement",
        matchedCount: 0,
        requiredCount: requiredSkills.length,
        missingCount: requiredSkills.length,
      },
      skills: {
        matched: [],
        missing: requiredSkills,
        extra: [],
        all: [],
        categories: [],
      },
      detailedAnalysis: {
        experience: {
          totalYears: 0,
          highestRole: "Not detected",
          companyCount: 0,
        },
        education: {
          highestDegree: "Not detected",
          fieldOfStudy: "Not detected",
        },
        summary: "Unable to analyze resume due to technical error.",
        jobTitles: [],
        keywords: [],
        technologies: [],
      },
      suggestions: {
        skillSuggestions: [],
        improvementTips: [],
        strengths: ["Resilient in technical challenges"],
        careerRecommendations: {
          immediateActions: ["Check the resume format and try again"],
          shortTermGoals: [],
        },
      },
      metadata: {
        analysisTimestamp: new Date().toISOString(),
        resumeLength: resumeText.length,
        skillsDetected: 0,
        processingModel: "deepseek-ai/DeepSeek-V3:novita (fallback)",
      },
    };

    return fallbackResponse;
  }
};

export default {
  analyzeResumeComplete,
};
