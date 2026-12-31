
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useInterview } from "../hooks/useInterview.js";
import "../style/home.scss";

const Home = () => {
    const {
        loading,
        generateReport,
        reports,
        getReports,
    } = useInterview();

    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [error, setError] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);

    const resumeInputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        getReports();
    }, [getReports]);

    const handleFileChange = (e) => {
        setError("");

        const file = e.target.files?.[0];

        if (!file) {
            setSelectedFile(null);
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        const allowedExtensions = [".pdf", ".docx"];

        const extension = file.name
            .toLowerCase()
            .slice(file.name.lastIndexOf("."));

        if (
            !allowedTypes.includes(file.type) ||
            !allowedExtensions.includes(extension)
        ) {
            setError("Only PDF and DOCX files are allowed.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Resume size must be less than 5MB.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
    };

    const handleGenerateReport = async () => {
        setError("");

        if (!jobDescription.trim()) {
            setError("Please enter the job description.");
            return;
        }

        if (!selectedFile && !selfDescription.trim()) {
            setError(
                "Please upload your resume or enter your self-description."
            );
            return;
        }

        const result = await generateReport({
            jobDescription: jobDescription.trim(),
            selfDescription: selfDescription.trim(),
            resumeFile: selectedFile,
        });

        if (!result.success) {
            setError(result.message);
            return;
        }

        navigate(`/interview/${result.data._id}`);
    };

    return (
        <div className="home-page">
            <header className="page-header">
                <h1>
                    Create Your Custom{" "}
                    <span className="highlight">Interview Plan</span>
                </h1>

                <p>
                    Let our AI analyze the job requirements and your unique
                    profile to build a winning strategy.
                </p>
            </header>

            <div className="interview-card">
                <div className="interview-card__body">
                    <div className="panel panel--left">
                        <div className="panel__header">
                            <span className="panel__icon">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect
                                        x="2"
                                        y="7"
                                        width="20"
                                        height="14"
                                        rx="2"
                                        ry="2"
                                    />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                            </span>

                            <h2>Target Job Description</h2>
                            <span className="badge badge--required">
                                Required
                            </span>
                        </div>

                        <textarea
                            value={jobDescription}
                            onChange={(e) =>
                                setJobDescription(e.target.value)
                            }
                            className="panel__textarea"
                            placeholder="Paste the full job description here..."
                            maxLength={5000}
                        />

                        <div className="char-counter">
                            {jobDescription.length} / 5000 chars
                        </div>
                    </div>

                    <div className="panel-divider" />

                    <div className="panel panel--right">
                        <div className="panel__header">
                            <span className="panel__icon">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </span>

                            <h2>Your Profile</h2>
                        </div>

                        <div className="upload-section">
                            <label className="section-label">
                                Upload Resume
                                <span className="badge badge--best">
                                    Best Results
                                </span>
                            </label>

                            <label className="dropzone" htmlFor="resume">
                                <span className="dropzone__icon">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="28"
                                        height="28"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polyline points="16 16 12 12 8 16" />
                                        <line x1="12" y1="12" x2="12" y2="21" />
                                        <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                    </svg>
                                </span>

                                <p className="dropzone__title">
                                    Click to upload or drag &amp; drop
                                </p>

                                <p className="dropzone__subtitle">
                                    PDF or DOCX (Max 5MB)
                                </p>

                                <input
                                    ref={resumeInputRef}
                                    hidden
                                    type="file"
                                    id="resume"
                                    name="resume"
                                    accept=".pdf,.docx"
                                    onChange={handleFileChange}
                                />

                                {selectedFile && (
                                    <p>
                                        Selected: {selectedFile.name}
                                    </p>
                                )}
                            </label>
                        </div>

                        <div className="or-divider">
                            <span>OR</span>
                        </div>

                        <div className="self-description">
                            <label
                                className="section-label"
                                htmlFor="selfDescription"
                            >
                                Quick Self-Description
                            </label>

                            <textarea
                                value={selfDescription}
                                onChange={(e) =>
                                    setSelfDescription(e.target.value)
                                }
                                id="selfDescription"
                                name="selfDescription"
                                className="panel__textarea panel__textarea--short"
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        <div className="info-box">
                            <span className="info-box__icon">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <line
                                        x1="12"
                                        y1="8"
                                        x2="12"
                                        y2="12"
                                        stroke="#1a1f27"
                                        strokeWidth="2"
                                    />
                                    <line
                                        x1="12"
                                        y1="16"
                                        x2="12.01"
                                        y2="16"
                                        stroke="#1a1f27"
                                        strokeWidth="2"
                                    />
                                </svg>
                            </span>

                            <p>
                                Either a <strong>Resume</strong> or a{" "}
                                <strong>Self Description</strong> is required
                                to generate a personalized plan.
                            </p>
                        </div>
                    </div>
                </div>

                {error && (
                    <p
                        role="alert"
                        style={{
                            color: "red",
                            padding: "10px",
                            textAlign: "center",
                        }}
                    >
                        {error}
                    </p>
                )}

                <div className="interview-card__footer">
                    <span className="footer-info">
                        AI-Powered Strategy Generation &bull; Approx 30s
                    </span>

                    <button
                        onClick={handleGenerateReport}
                        className="generate-btn"
                        disabled={loading}
                    >
                        {loading
                            ? "Generating your strategy..."
                            : "Generate My Interview Strategy"}
                    </button>
                </div>
            </div>

            {reports.length > 0 && (
                <section className="recent-reports">
                    <h2>My Recent Interview Plans</h2>

                    <ul className="reports-list">
                        {reports.map((report) => (
                            <li
                                key={report._id}
                                className="report-item"
                                onClick={() =>
                                    navigate(`/interview/${report._id}`)
                                }
                            >
                                <h3>
                                    {report.title || "Untitled Position"}
                                </h3>

                                <p className="report-meta">
                                    Generated on{" "}
                                    {new Date(
                                        report.createdAt
                                    ).toLocaleDateString()}
                                </p>

                                <p
                                    className={`match-score ${
                                        report.matchScore >= 80
                                            ? "score--high"
                                            : report.matchScore >= 60
                                              ? "score--mid"
                                              : "score--low"
                                    }`}
                                >
                                    Match Score: {report.matchScore}%
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <footer className="page-footer">
                <a href="#privacy">Privacy Policy</a>
                <a href="#terms">Terms of Service</a>
                <a href="#help">Help Center</a>
            </footer>
        </div>
    );
};

export default Home;
