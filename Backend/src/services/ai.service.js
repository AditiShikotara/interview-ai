
const { GoogleGenAI, Type } = require("@google/genai");
const { z } = require("zod");
const puppeteer = require("puppeteer");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});


// ==========================================
// RETRY HELPER
// ==========================================

async function generateContentWithRetry(config, maxRetries = 3) {

    for (let attempt = 1; attempt <= maxRetries; attempt++) {

        try {

            return await ai.models.generateContent(config);

        } catch (error) {

            const status = Number(error.status || error.code);

            const retryableErrors = [429, 500, 502, 503, 504];

            if (!retryableErrors.includes(status)) {
                throw error;
            }

            if (attempt === maxRetries) {
                throw error;
            }

            const delay = attempt * 3000;

            console.log(
                `Gemini API error ${status}. Retry ${attempt}/${maxRetries} after ${delay / 1000} seconds.`
            );

            await new Promise(resolve => setTimeout(resolve, delay));

        }
    }
}


// ==========================================
// INTERVIEW REPORT ZOD SCHEMA
// ==========================================

const interviewReportSchema = z.object({

    matchScore: z.number().min(0).max(100),

    technicalQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),

    behavioralQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),

    skillGaps: z.array(
        z.object({
            skill: z.string(),
            severity: z.enum(["low", "medium", "high"])
        })
    ),

    preparationPlan: z.array(
        z.object({
            day: z.number(),
            focus: z.string(),
            tasks: z.array(z.string())
        })
    ),

    title: z.string().min(1)

});


// ==========================================
// GEMINI INTERVIEW RESPONSE SCHEMA
// ==========================================

const interviewReportResponseSchema = {

    type: Type.OBJECT,

    properties: {

        matchScore: {
            type: Type.NUMBER
        },

        technicalQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    intention: { type: Type.STRING },
                    answer: { type: Type.STRING }
                },
                required: ["question", "intention", "answer"]
            }
        },

        behavioralQuestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    intention: { type: Type.STRING },
                    answer: { type: Type.STRING }
                },
                required: ["question", "intention", "answer"]
            }
        },

        skillGaps: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    skill: { type: Type.STRING },
                    severity: {
                        type: Type.STRING,
                        enum: ["low", "medium", "high"]
                    }
                },
                required: ["skill", "severity"]
            }
        },

        preparationPlan: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.NUMBER },
                    focus: { type: Type.STRING },
                    tasks: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        },

        title: {
            type: Type.STRING
        }

    },

    required: [
        "matchScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan",
        "title"
    ]

};


// ==========================================
// GENERATE INTERVIEW REPORT
// ==========================================

async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}) {

    const prompt = `
You are an expert technical interviewer and career advisor.

Analyze the candidate's resume, self-description and job description.

Generate a detailed interview preparation report.

IMPORTANT INSTRUCTIONS:

1. Match score must be between 0 and 100.
2. Generate 5 technical interview questions.
3. Every technical question must be an object with:
   question, intention and answer.
4. Generate 4 behavioral interview questions.
5. Every behavioral question must be an object with:
   question, intention and answer.
6. Generate skill gaps as an array of objects.
7. Every skill gap must contain skill and severity.
8. Severity must be low, medium or high.
9. Generate a 7-day preparation plan.
10. Every preparation plan item must contain day, focus and tasks.
11. Extract the exact job title from the job description.
12. Return the job title in the title field.
13. Do not return strings instead of objects.
14. Do not add any extra fields.
15. All required fields must be present.

CANDIDATE RESUME:
${resume}

SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}
`;

    const response = await generateContentWithRetry({

        model: "gemini-3.5-flash-lite",

        contents: prompt,

        config: {
            responseMimeType: "application/json",
            responseSchema: interviewReportResponseSchema
        }

    });

    if (!response.text) {
        throw new Error("Gemini returned an empty interview report.");
    }

    const result = JSON.parse(response.text);

    console.log(
        "Gemini Interview Report:",
        JSON.stringify(result, null, 2)
    );

    const validatedResult = interviewReportSchema.parse(result);

    return validatedResult;

}


// ==========================================
// GENERATE PDF FROM HTML
// ==========================================

async function generatePdfFromHtml(htmlContent) {

    const browser = await puppeteer.launch();

    try {

        const page = await browser.newPage();

        await page.setContent(htmlContent, {
            waitUntil: "networkidle0"
        });

        const pdfBuffer = await page.pdf({

            format: "A4",

            printBackground: true,

            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }

        });

        return pdfBuffer;

    } finally {

        await browser.close();

    }

}


// ==========================================
// RESUME PDF SCHEMA
// ==========================================

const resumePdfSchema = z.object({
    html: z.string().min(1)
});


const resumePdfResponseSchema = {

    type: Type.OBJECT,

    properties: {

        html: {
            type: Type.STRING,
            description: "Complete professional ATS-friendly HTML resume"
        }

    },

    required: ["html"]

};


// ==========================================
// GENERATE RESUME PDF
// ==========================================

async function generateResumePdf({
    resume,
    selfDescription,
    jobDescription
}) {

    const prompt = `
You are a professional resume writer.

Create a professional and ATS-friendly resume using the candidate details.

IMPORTANT INSTRUCTIONS:

1. Return complete HTML inside the html field.
2. Use proper HTML structure.
3. Keep the design simple and professional.
4. Tailor the resume according to the job description.
5. Highlight relevant skills, projects and experience.
6. Do not invent qualifications or achievements.
7. Use readable fonts.
8. Keep the resume approximately 1-2 pages.
9. Make the resume ATS-friendly.

CANDIDATE RESUME:
${resume}

SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}
`;

    const response = await generateContentWithRetry({

        model: "gemini-3.5-flash-lite",

        contents: prompt,

        config: {
            responseMimeType: "application/json",
            responseSchema: resumePdfResponseSchema
        }

    });

    if (!response.text) {
        throw new Error("Gemini returned an empty resume response.");
    }

    const result = JSON.parse(response.text);

    const validatedResult = resumePdfSchema.parse(result);

    const pdfBuffer = await generatePdfFromHtml(
        validatedResult.html
    );

    return pdfBuffer;

}


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    generateInterviewReport,
    generateResumePdf
};
