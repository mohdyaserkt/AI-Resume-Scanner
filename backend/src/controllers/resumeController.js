import { PDFParse } from "pdf-parse";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { ResumeScan } from "../models/index.js";
import { JOB_ROLES } from "../utils/constants.js";
import { compareSkills } from "../services/skillExtractor.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const filePath = path.join(__dirname, "../../uploads", req.file.filename);
    const dataBuffer = await fs.readFile(filePath);

    const parser = new PDFParse({ data: dataBuffer });

    const pdfTextResult = await parser.getText();
    const text = pdfTextResult.text || "";

    const pdfInfoResult = await parser.getInfo();
    const pageCount = pdfInfoResult.total || 1;

    await parser.destroy();

    await fs.unlink(filePath);

    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const charCount = text.length;

    return res.json({
      success: true,
      data: {
        fileName: req.file.originalname,
        extractedText: text,
        textPreview:
          text.substring(0, 1000) + (text.length > 1000 ? "..." : ""),
        wordCount,
        characterCount: charCount,
        pageCount,
        processedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Resume upload error:", error);

    if (req.file) {
      try {
        const filePath = path.join(
          __dirname,
          "../../uploads",
          req.file.filename
        );
        await fs.unlink(filePath);
      } catch (cleanupError) {
        console.error("File cleanup error:", cleanupError);
      }
    }

    if (error.message?.includes("PDF")) {
      return res.status(400).json({
        success: false,
        message: "Invalid PDF file. Please upload a valid PDF document.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error processing resume",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const getJobRoles = async (req, res) => {
  try {
    const roles = Object.entries(JOB_ROLES).map(([id, data]) => ({
      id,
      name: data.name,
      description: data.description,
      skillCount: data.skills?.length || 0,
      averageSalary: data.averageSalary,
      demandLevel: data.demandLevel || "High",
    }));

    res.json({
      success: true,
      data: {
        roles,
        total: roles.length,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Get job roles error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching job roles",
    });
  }
};



export const analyzeResume = async (req, res) => {
  try {
    const { extractedText, jobRole } = req.body;
    const userId = req.user.id;

    if (!extractedText || !jobRole) {
      return res.status(400).json({
        success: false,
        message: "Please provide extracted text and select a job role",
      });
    }

    if (!JOB_ROLES[jobRole]) {
      return res.status(400).json({
        success: false,
        message: "Invalid job role selected",
      });
    }

    const analysisResult = await compareSkills(extractedText, jobRole);

    const scan = await ResumeScan.create({
      userId,
      jobRole: analysisResult.jobRole,
      fileName: "uploaded_resume.pdf",
      extractedSkills: analysisResult.skills.all,
      requiredSkills: JOB_ROLES[jobRole].skills,
      matchedSkills: analysisResult.skills.matched,
      missingSkills: analysisResult.skills.missing,
      matchPercentage: analysisResult.matchScore.percentage,
      metadata: {
        analysis: analysisResult,
      },
    });

    res.json({
      success: true,
      message: "AI analysis completed successfully",
      data: {
        scanId: scan.id,
        analysis: analysisResult,
      },
    });
  } catch (error) {
    console.error("Resume analysis error:", error);

    if (error.message.includes("Gemini") || error.message.includes("AI")) {
      return res.status(503).json({
        success: false,
        message: "AI analysis service is temporarily unavailable",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }

    res.status(500).json({
      success: false,
      message: "Error analyzing resume",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
