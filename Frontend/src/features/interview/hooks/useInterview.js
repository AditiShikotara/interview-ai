
import { useCallback, useContext } from "react";
import { InterviewContext } from "../interview.context.js";

import {
    generateInterviewReport,
    generateResumePdf,
    getAllInterviewReports,
    getInterviewReportById,
} from "../services/interview.api";

const getErrorMessage = (error) => {
    if (error.response) {
        return (
            error.response.data?.message ||
            "Something went wrong. Please try again."
        );
    }

    if (error.request) {
        return "Server is not responding. Please check your connection.";
    }

    return error.message || "An unexpected error occurred.";
};

export const useInterview = () => {
    const context = useContext(InterviewContext);

    if (!context) {
        throw new Error(
            "useInterview must be used within an InterviewProvider"
        );
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports,
    } = context;

    const generateReport = useCallback(async ({
        jobDescription,
        selfDescription,
        resumeFile,
    }) => {
        setLoading(true);

        try {
            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile,
            });

            if (!response?.interviewReport?._id) {
                throw new Error("Invalid interview report received.");
            }

            setReport(response.interviewReport);

            return {
                success: true,
                data: response.interviewReport,
            };
        } catch (error) {
            console.error("Generate Report Error:", error);

            return {
                success: false,
                message: getErrorMessage(error),
            };
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReport]);

    const getReportById = useCallback(async (interviewId) => {
        if (!interviewId) {
            return {
                success: false,
                message: "Interview ID is required.",
            };
        }

        setLoading(true);
        setReport(null);

        try {
            const response = await getInterviewReportById(interviewId);

            if (!response?.interviewReport) {
                throw new Error("Interview report not found.");
            }

            setReport(response.interviewReport);

            return {
                success: true,
                data: response.interviewReport,
            };
        } catch (error) {
            console.error("Get Report Error:", error);

            return {
                success: false,
                message: getErrorMessage(error),
            };
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReport]);

    const getReports = useCallback(async () => {
        setLoading(true);

        try {
            const response = await getAllInterviewReports();

            if (!Array.isArray(response?.interviewReports)) {
                throw new Error("Invalid reports response received.");
            }

            setReports(response.interviewReports);

            return {
                success: true,
                data: response.interviewReports,
            };
        } catch (error) {
            console.error("Get Reports Error:", error);

            return {
                success: false,
                message: getErrorMessage(error),
            };
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReports]);

    const getResumePdf = useCallback(async (interviewReportId) => {
        if (!interviewReportId) {
            return {
                success: false,
                message: "Interview report ID is required.",
            };
        }

        setLoading(true);

        let url;

        try {
            const response = await generateResumePdf({
                interviewReportId,
            });

            const blob = new Blob([response], {
                type: "application/pdf",
            });

            url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `resume_${interviewReportId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            return {
                success: true,
            };
        } catch (error) {
            console.error("PDF Download Error:", error);

            return {
                success: false,
                message: getErrorMessage(error),
            };
        } finally {
            if (url) {
                window.URL.revokeObjectURL(url);
            }

            setLoading(false);
        }
    }, [setLoading]);

    return {
        loading,
        report,
        reports,
        generateReport,
        getReportById,
        getReports,
        getResumePdf,
    };
};
