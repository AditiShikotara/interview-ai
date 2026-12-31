import { useState } from "react";
import { InterviewContext } from "./interview.context.js";

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState(null);
    const [reports, setReports] = useState([]);

    const value = {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports,
    };

    return (
        <InterviewContext.Provider value={value}>
            {children}
        </InterviewContext.Provider>
    );
};
