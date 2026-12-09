import React, { useEffect, useState, useRef } from 'react'
import "./home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useAuth } from '../../auth/hooks/useAuth.js'
import { useNavigate } from 'react-router-dom'

const Home = () => {
    const { loading, generateReport, reports, getReports } = useInterview()
    const { user, handleLogout } = useAuth()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ error, setError ] = useState("")
    const [ logoutError, setLogoutError ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const resumeInputRef = useRef()

    const navigate = useNavigate()

    useEffect(() => {
        const controller = new AbortController()
        getReports({ signal: controller.signal })
        return () => controller.abort()
    }, [getReports])

    const handleResumeChange = (event) => {
        const file = event.target.files?.[0] || null
        if (!file) return setResumeFile(null)
        if (file.type !== "application/pdf") {
            setResumeFile(null)
            event.target.value = ""
            // CHANGED: Clearer feedback explaining PDF format requirement
            setError("Please upload your resume in PDF format.")
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            setResumeFile(null)
            event.target.value = ""
            // CHANGED: Clear size constraint notice
            setError("Resume PDF must be 5 MB or smaller.")
            return
        }
        setError("")
        setResumeFile(file)
    }

    const handleGenerateReport = async () => {
        if (!jobDescription.trim()) {
            setError("Please paste the job description you are targeting.")
            return
        }
        if (!resumeFile) {
            setError("Please upload your resume in PDF format.")
            return
        }
        if (!selfDescription.trim()) {
            setError("Please provide a brief self-description to help our AI personalize your plan.")
            return
        }

        try {
            setError("")
            const data = await generateReport({ jobDescription, selfDescription, resumeFile })
            if (!data?._id) {
                throw new Error("The generated report did not include an ID.")
            }
            navigate(`/interview/${data._id}`)
        } catch (generationError) {
            setError(generationError.response?.data?.message || generationError.message || "Unable to generate your interview strategy. Please try again.")
        }
    }

    const onLogout = async () => {
        try {
            await handleLogout()
            navigate("/login")
        } catch {
            setLogoutError("Unable to sign out. Check your connection and try again.")
        }
    }

    if (loading) {
        return (
            <main className='loading-screen'>
                <div className='loading-card'>
                    <div className='loading-dots'>
                        <span className='dot'></span>
                        <span className='dot'></span>
                        <span className='dot'></span>
                        <span className='dot'></span>
                    </div>
                    <h1>Building Your Strategy...</h1>
                    <p>Analyzing target role requirements against your candidate profile</p>
                </div>
            </main>
        )
    }

    return (
        <div className='home-page'>
            {/* Top Navigation Bar with User Info and Logout */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 0',
                borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
                marginBottom: '0.5rem'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button
                        onClick={() => navigate(-1)}
                        title="Go back to previous page"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.45rem 0.85rem',
                            fontSize: '0.85rem',
                            fontWeight: '500',
                            borderRadius: '8px',
                            background: '#ffffff',
                            border: '1px solid rgba(0, 0, 0, 0.12)',
                            color: '#475569',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                        <span>Back</span>
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => navigate('/')} title="Return to Landing Page">
                        {/* CHANGED: Brand header with subtle icon badge */}
                        <span style={{
                            background: '#b34118',
                            color: '#fff',
                            fontWeight: 'bold',
                            padding: '0.35rem 0.65rem',
                            borderRadius: '8px',
                            fontSize: '0.9rem'
                        }}>SG</span>
                        <strong style={{ fontSize: '1.25rem', color: '#1e293b' }}>SkillGap AI</strong>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {user && (
                        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>
                            Signed in as <strong style={{ color: '#1e293b' }}>{user.username || user.email}</strong>
                        </span>
                    )}
                    {logoutError && <span role="alert">{logoutError}</span>}
                    <button
                        onClick={onLogout}
                        className='button'
                        style={{
                            padding: '0.45rem 1rem',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            borderRadius: '8px',
                            background: '#ffffff',
                            border: '1px solid rgba(0,0,0,0.15)',
                            color: '#1e293b',
                            fontWeight: '500',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Page Header */}
            <header className='page-header'>
                <h1>Create Your Custom <span className='highlight'>Interview Strategy</span></h1>
                <p>Let our AI evaluate the job requirements against your unique background to build a tailored roadmap.</p>
            </header>

            {error && <p className='form-error' role='alert'>{error}</p>}

            {/* Main Card */}
            <div className='interview-card'>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            className='panel__textarea'
                            placeholder={`Paste the job description here...\ne.g. 'Senior Frontend Engineer requires proficiency in React, TypeScript, state management, and large-scale architecture...'`}
                            maxLength={5000}
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 characters</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </span>
                            <h2>Candidate Profile</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <label className='section-label'>
                                Upload Resume (PDF)
                                <span className='badge badge--best'>Best Results</span>
                            </label>
                            <label className='dropzone' htmlFor='resume'>
                                <span className='dropzone__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                </span>
                                <p className='dropzone__title'>{resumeFile ? resumeFile.name : 'Click to select or drag & drop PDF resume'}</p>
                                <p className='dropzone__subtitle'>{resumeFile ? `${(resumeFile.size / 1024 / 1024).toFixed(2)} MB PDF ready` : 'PDF format only (Max 5MB)'}</p>
                                <input ref={resumeInputRef} onChange={handleResumeChange} hidden type='file' id='resume' name='resume' accept='.pdf,application/pdf' />
                            </label>
                        </div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Profile Summary</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Highlight your years of experience, primary tech stack, key projects, and career focus..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#ffffff" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#ffffff" strokeWidth="2" /></svg>
                            </span>
                            <p>Providing both your <strong>resume</strong> and <strong>profile summary</strong> produces the most accurate match score and comprehensive roadmap.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    <span className='footer-info'>AI-Powered Analysis &bull; Generates in ~20-30 seconds</span>
                    <button
                        onClick={handleGenerateReport}
                        className='generate-btn'
                        disabled={loading}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                        {loading ? 'Analyzing Profile...' : 'Generate My Interview Strategy'}
                    </button>
                </div>
            </div>

            {/* Recent Reports List */}
            {reports.length > 0 && (
                <section className='recent-reports'>
                    <h2>Recent Interview Strategies</h2>
                    <ul className='reports-list'>
                        {reports.map(report => (
                            <li key={report._id} className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                <h3>{report.title || 'Target Position Strategy'}</h3>
                                <p className='report-meta'>Created on {new Date(report.createdAt).toLocaleDateString()}</p>
                                <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>Role Match: {report.matchScore}%</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Page Footer */}
            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>Terms of Service</a>
                <a href='#'>SkillGap AI Help</a>
            </footer>
        </div>
    )
}

export default Home
