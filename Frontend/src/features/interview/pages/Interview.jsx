
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useInterview } from "../hooks/useInterview.js";
import "../style/interview.scss";

const NAV_ITEMS = [
    {
        id: "technical",
        label: "Technical Questions",
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        ),
    },
    {
        id: "behavioral",
        label: "Behavioral Questions",
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        ),
    },
    {
        id: "roadmap",
        label: "Road Map",
        icon: (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        ),
    },
];

const QuestionCard = ({ item, index }) => {
    const [open, setOpen] = useState(false);

    return (
        <div className="q-card">
            <button
                type="button"
                className="q-card__header"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
            >
                <span className="q-card__index">Q{index + 1}</span>

                <p className="q-card__question">
                    {item?.question || "Question not available"}
                </p>

                <span
                    className={`q-card__chevron ${
                        open ? "q-card__chevron--open" : ""
                    }`}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </span>
            </button>

            {open && (
                <div className="q-card__body">
                    <div className="q-card__section">
                        <span className="q-card__tag q-card__tag--intention">
                            Intention
                        </span>

                        <p>
                            {item?.intention || "No intention available."}
                        </p>
                    </div>

                    <div className="q-card__section">
                        <span className="q-card__tag q-card__tag--answer">
                            Model Answer
                        </span>

                        <p>
                            {item?.answer || "No model answer available."}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

const RoadMapDay = ({ day }) => (
    <div className="roadmap-day">
        <div className="roadmap-day__header">
            <span className="roadmap-day__badge">
                Day {day?.day ?? "-"}
            </span>

            <h3 className="roadmap-day__focus">
                {day?.focus || "Focus not available"}
            </h3>
        </div>

        <ul className="roadmap-day__tasks">
            {Array.isArray(day?.tasks) && day.tasks.length > 0 ? (
                day.tasks.map((task, i) => (
                    <li key={i}>
                        <span className="roadmap-day__bullet" />
                        {task}
                    </li>
                ))
            ) : (
                <li>No tasks available for this day.</li>
            )}
        </ul>
    </div>
);

const Interview = () => {
    const [activeNav, setActiveNav] = useState("technical");
    const [error, setError] = useState("");
    const [downloadError, setDownloadError] = useState("");
    const [reportLoading, setReportLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    const {
        report,
        getReportById,
        getResumePdf,
    } = useInterview();

    const { interviewId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const fetchReport = async () => {
            setReportLoading(true);
            setError("");

            if (!interviewId) {
                setError("Invalid interview ID.");
                setReportLoading(false);
                return;
            }

            try {
                const result = await getReportById(interviewId);

                if (!isMounted) return;

                if (!result?.success) {
                    setError(
                        result?.message ||
                        "Unable to fetch interview report."
                    );
                }
            } catch (err) {
                console.error("Interview fetch error:", err);

                if (isMounted) {
                    setError(
                        err?.message ||
                        "Something went wrong while loading the report."
                    );
                }
            } finally {
                if (isMounted) {
                    setReportLoading(false);
                }
            }
        };

        fetchReport();

        return () => {
            isMounted = false;
        };
    }, [interviewId, getReportById]);

    const handleDownloadResume = async () => {
        setDownloadError("");

        if (!interviewId) {
            setDownloadError("Invalid interview ID.");
            return;
        }

        setDownloading(true);

        try {
            const result = await getResumePdf(interviewId);

            if (!result?.success) {
                setDownloadError(
                    result?.message || "Unable to download resume."
                );
            }
        } catch (err) {
            console.error("Resume download error:", err);

            setDownloadError(
                err?.message ||
                "Something went wrong while downloading the PDF."
            );
        } finally {
            setDownloading(false);
        }
    };

    if (reportLoading) {
        return (
            <main className="loading-screen">
                <h1>Loading your interview plan...</h1>
            </main>
        );
    }

    if (error || !report) {
        return (
            <main className="loading-screen">
                <h1>Unable to load interview plan</h1>

                <p role="alert">
                    {error || "Interview report not found."}
                </p>

                <button
                    type="button"
                    className="button primary-button"
                    onClick={() => navigate("/", { replace: true })}
                >
                    Go to Home
                </button>
            </main>
        );
    }

    const technicalQuestions = Array.isArray(report.technicalQuestions)
        ? report.technicalQuestions
        : [];

    const behavioralQuestions = Array.isArray(report.behavioralQuestions)
        ? report.behavioralQuestions
        : [];

    const preparationPlan = Array.isArray(report.preparationPlan)
        ? report.preparationPlan
        : [];

    const skillGaps = Array.isArray(report.skillGaps)
        ? report.skillGaps
        : [];

    const matchScore = Number(report.matchScore);

    const safeMatchScore = Number.isFinite(matchScore)
        ? Math.min(100, Math.max(0, matchScore))
        : 0;

    const scoreColor =
        safeMatchScore >= 80
            ? "score--high"
            : safeMatchScore >= 60
                ? "score--mid"
                : "score--low";

    return (
        <div className="interview-page">
            <div className="interview-layout">
                <nav className="interview-nav">
                    <div className="nav-content">
                        <p className="interview-nav__label">
                            Sections
                        </p>

                        {NAV_ITEMS.map((item) => (
                            <button
                                type="button"
                                key={item.id}
                                className={`interview-nav__item ${
                                    activeNav === item.id
                                        ? "interview-nav__item--active"
                                        : ""
                                }`}
                                onClick={() => setActiveNav(item.id)}
                            >
                                <span className="interview-nav__icon">
                                    {item.icon}
                                </span>

                                {item.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={handleDownloadResume}
                        disabled={downloading}
                        className="button primary-button"
                    >
                        {downloading
                            ? "Downloading..."
                            : "Download Resume"}
                    </button>

                    {downloadError && (
                        <p role="alert" style={{ color: "red" }}>
                            {downloadError}
                        </p>
                    )}
                </nav>

                <div className="interview-divider" />

                <main className="interview-content">
                    {activeNav === "technical" && (
                        <section>
                            <div className="content-header">
                                <h2>Technical Questions</h2>

                                <span className="content-header__count">
                                    {technicalQuestions.length} questions
                                </span>
                            </div>

                            <div className="q-list">
                                {technicalQuestions.length > 0 ? (
                                    technicalQuestions.map((q, i) => (
                                        <QuestionCard
                                            key={q?._id || i}
                                            item={q}
                                            index={i}
                                        />
                                    ))
                                ) : (
                                    <p>
                                        No technical questions available.
                                    </p>
                                )}
                            </div>
                        </section>
                    )}

                    {activeNav === "behavioral" && (
                        <section>
                            <div className="content-header">
                                <h2>Behavioral Questions</h2>

                                <span className="content-header__count">
                                    {behavioralQuestions.length} questions
                                </span>
                            </div>

                            <div className="q-list">
                                {behavioralQuestions.length > 0 ? (
                                    behavioralQuestions.map((q, i) => (
                                        <QuestionCard
                                            key={q?._id || i}
                                            item={q}
                                            index={i}
                                        />
                                    ))
                                ) : (
                                    <p>
                                        No behavioral questions available.
                                    </p>
                                )}
                            </div>
                        </section>
                    )}

                    {activeNav === "roadmap" && (
                        <section>
                            <div className="content-header">
                                <h2>Preparation Road Map</h2>

                                <span className="content-header__count">
                                    {preparationPlan.length}-day plan
                                </span>
                            </div>

                            <div className="roadmap-list">
                                {preparationPlan.length > 0 ? (
                                    preparationPlan.map((day, i) => (
                                        <RoadMapDay
                                            key={day?.day ?? i}
                                            day={day}
                                        />
                                    ))
                                ) : (
                                    <p>
                                        No preparation plan available.
                                    </p>
                                )}
                            </div>
                        </section>
                    )}
                </main>

                <div className="interview-divider" />

                <aside className="interview-sidebar">
                    <div className="match-score">
                        <p className="match-score__label">
                            Match Score
                        </p>

                        <div className={`match-score__ring ${scoreColor}`}>
                            <span className="match-score__value">
                                {safeMatchScore}
                            </span>

                            <span className="match-score__pct">%</span>
                        </div>

                        <p className="match-score__sub">
                            {safeMatchScore >= 80
                                ? "Strong match for this role"
                                : safeMatchScore >= 60
                                    ? "Good match for this role"
                                    : "More preparation recommended"}
                        </p>
                    </div>

                    <div className="sidebar-divider" />

                    <div className="skill-gaps">
                        <p className="skill-gaps__label">
                            Skill Gaps
                        </p>

                        <div className="skill-gaps__list">
                            {skillGaps.length > 0 ? (
                                skillGaps.map((gap, i) => (
                                    <span
                                        key={gap?._id || i}
                                        className={`skill-tag skill-tag--${
                                            ["high", "medium", "low"].includes(
                                                gap?.severity
                                            )
                                                ? gap.severity
                                                : "medium"
                                        }`}
                                    >
                                        {gap?.skill || "Unknown skill"}
                                    </span>
                                ))
                            ) : (
                                <p>No skill gaps available.</p>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Interview;
