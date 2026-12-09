import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import "./landingpage.scss";

export default function LandingPage() {
  const { user, loading, handleLogout } = useAuth();
  const navigate = useNavigate();

  const startAssessment = () => navigate(user ? "/home" : "/register");

  return (
    <div className="landing-page bg-surface font-body-md text-on-surface">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-7xl mx-auto px-gutter flex items-center justify-between">
          <Link to="/" className="flex items-center gap-space-md" style={{ textDecoration: 'none' }}>
            <div style={{
              width: '36px',
              height: '36px',
              background: '#b34118',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: '700',
              fontSize: '1rem'
            }}>
              SG
            </div>
            <span className="font-headline-md text-on-surface tracking-tight" style={{ fontSize: '1.25rem', fontWeight: '700' }}>
              SkillGap AI
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-space-xl">
            <a className="text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="#features">
              Features
            </a>
            <a className="text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="#methodology">
              How It Works
            </a>
            <a className="text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="#roadmap">
              Roadmap
            </a>
          </nav>
          
          <div className="header-actions">
            {!loading && user ? (
              <div className="user-nav-group">
                <Link className="nav-dashboard-link" to="/home">
                  Dashboard
                </Link>
                <div 
                  onClick={() => navigate('/home')}
                  title={`Signed in as ${user.username || user.email}`}
                  className="user-avatar-pill"
                >
                  <span className="user-avatar-circle">
                    {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
                  </span>
                  <span className="user-avatar-name">
                    {user?.username || 'Profile'}
                  </span>
                </div>
                <button
                  onClick={async () => {
                    await handleLogout();
                    navigate('/');
                  }}
                  className="nav-signout-btn"
                >
                  Sign Out
                </button>
              </div>
            ) : !loading && !user ? (
              <div className="guest-nav-group">
                <Link className="nav-signin-link" to="/login">
                  Sign In
                </Link>
                <Link className="nav-getstarted-btn" to="/register">
                  Get Started
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main className="w-full pt-20 bg-surface min-h-screen">
        <div className="flex flex-col w-full bg-surface">
          
          {/* Hero Section */}
          <section className="landing-hero relative overflow-hidden pt-12 pb-20 px-gutter max-w-7xl mx-auto w-full">
            <div className="hero-layout grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="hero-copy lg:col-span-8 flex flex-col items-start gap-space-lg">
                <span className="hero-eyebrow">
                  <span className="material-symbols-outlined" aria-hidden="true">auto_awesome</span>
                  A smarter way to prepare
                </span>
                <h1 className="font-headline-xl text-on-surface tracking-tight text-4xl sm:text-5xl lg:text-6xl">
                  Bridge Your Skill Gaps. <br /><span className="text-primary">Ace Every Interview.</span>
                </h1>
                <p className="font-body-lg text-on-surface-variant max-w-2xl" style={{ fontSize: '1.15rem', lineHeight: '1.6' }}>
                  An AI-driven intelligence platform designed to analyze target job descriptions against your background, reveal blind spots, generate curated technical &amp; behavioral question sets, and provide a customized prep roadmap.
                </p>
                <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                  <button onClick={startAssessment} className="px-space-xl py-space-md bg-primary text-on-primary font-label-md rounded-lg hover:bg-primary-container transition-colors shadow-sm flex items-center gap-space-sm" style={{ cursor: 'pointer' }}>
                    <span>{user ? "Go to Dashboard" : "Create Your Interview Strategy"}</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                  <a className="px-space-xl py-space-md bg-surface-container-high text-on-surface font-label-md rounded-lg hover:bg-surface-variant transition-colors flex items-center gap-space-sm" href="#features">
                    <span>Explore Features</span>
                  </a>
                </div>
              </div>

              <aside className="hero-preview" aria-label="Illustrative preview of a SkillGap AI readiness dashboard">
                <div className="preview-orbit preview-orbit--one" aria-hidden="true" />
                <div className="preview-orbit preview-orbit--two" aria-hidden="true" />
                <div className="preview-window">
                  <div className="preview-topbar">
                    <div className="preview-brand-mark" aria-hidden="true">SG</div>
                    <span>SKILLGAP <span>AI</span></span>
                    <span className="preview-menu-dots" aria-hidden="true">•••</span>
                  </div>

                  <div className="preview-heading">
                    <span className="preview-overline">SAMPLE READINESS SNAPSHOT</span>
                    <h2>Product Designer</h2>
                    <p>A focused plan for your next opportunity</p>
                  </div>

                  <div className="preview-score-card">
                    <div className="readiness-ring" aria-label="78 percent role match">
                      <span>78<small>%</small></span>
                    </div>
                    <div className="preview-score-copy">
                      <strong>Strong foundation</strong>
                      <span>Role match</span>
                      <span className="preview-score-status">
                        <span className="material-symbols-outlined" aria-hidden="true">trending_up</span>
                        Ready to improve
                      </span>
                    </div>
                  </div>

                  <div className="preview-skills">
                    <div className="preview-section-title">
                      <strong>Focus areas</strong>
                      <span>3 skills</span>
                    </div>
                    <div className="preview-skill-row">
                      <span>Design systems</span>
                      <div><i style={{ width: "72%" }} /></div>
                      <b>72%</b>
                    </div>
                    <div className="preview-skill-row">
                      <span>Prototyping</span>
                      <div><i style={{ width: "54%" }} /></div>
                      <b>54%</b>
                    </div>
                    <div className="preview-skill-row">
                      <span>Research</span>
                      <div><i style={{ width: "86%" }} /></div>
                      <b>86%</b>
                    </div>
                  </div>
                </div>

                <div className="preview-float-card preview-float-card--gaps">
                  <span className="preview-float-icon material-symbols-outlined" aria-hidden="true">track_changes</span>
                  <span><strong>3 skill gaps</strong><small>Prioritized for you</small></span>
                </div>
                <div className="preview-float-card preview-float-card--plan">
                  <span className="preview-float-icon material-symbols-outlined" aria-hidden="true">check_circle</span>
                  <span><strong>Your plan is ready</strong><small>Built around your goals</small></span>
                </div>
              </aside>
            </div>

            {/* Stats Banner */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-space-lg bg-surface-container p-8 rounded-2xl">
              <div className="flex flex-col items-center md:items-start text-center md:text-left">
                <span className="font-headline-xl text-primary" style={{ fontSize: '2.5rem', fontWeight: '700' }}>AI-Powered</span>
                <span className="font-body-md text-on-surface-variant mt-space-xs">Tailored Role Match &amp; Gap Analysis</span>
              </div>
              <div className="flex flex-col items-center md:items-start text-center md:text-left">
                <span className="font-headline-xl text-on-surface" style={{ fontSize: '2.5rem', fontWeight: '700' }}>Targeted</span>
                <span className="font-body-md text-on-surface-variant mt-space-xs">Technical &amp; Behavioral Scenarios</span>
              </div>
              <div className="flex flex-col items-center md:items-start text-center md:text-left">
                <span className="font-headline-xl text-primary" style={{ fontSize: '2.5rem', fontWeight: '700' }}>Day-by-Day</span>
                <span className="font-body-md text-on-surface-variant mt-space-xs">Personalized Study Roadmap</span>
              </div>
            </div>
          </section>

          {/* Core Features Section */}
          <section id="features" className="py-20 bg-surface-container px-gutter">
            <div className="max-w-7xl mx-auto w-full">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-label-md font-bold text-primary uppercase tracking-wider">Core Capabilities</span>
                <h2 className="font-headline-lg text-on-surface mt-space-xs text-3xl sm:text-4xl">Everything you need to land the offer</h2>
                <p className="font-body-md text-on-surface-variant mt-space-md">Targeted modules built to isolate weaknesses and systematically transform them into core strengths before your interview loop.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-xl">
                {/* Feature 1 */}
                <div className="bg-surface p-8 rounded-2xl shadow-sm flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary mb-space-lg">
                      <span className="material-symbols-outlined text-[24px]">chat_bubble_outline</span>
                    </div>
                    <h3 className="font-headline-md text-on-surface mb-space-sm">Behavioral Questions</h3>
                    <p className="font-body-md text-on-surface-variant">Master STAR method responses, leadership principles, and cultural fit with clear interviewer intentions and model answers.</p>
                  </div>
                  <div onClick={startAssessment} className="mt-space-xl pt-space-md flex items-center text-primary font-label-md gap-space-xs cursor-pointer">
                    <span>Practice behavioral prep</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="bg-surface p-8 rounded-2xl shadow-sm flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary mb-space-lg">
                      <span className="material-symbols-outlined text-[24px]">terminal</span>
                    </div>
                    <h3 className="font-headline-md text-on-surface mb-space-sm">Technical Questions</h3>
                    <p className="font-body-md text-on-surface-variant">Review role-specific architecture scenarios, coding problems, and system design questions tailored to the position.</p>
                  </div>
                  <div onClick={startAssessment} className="mt-space-xl pt-space-md flex items-center text-primary font-label-md gap-space-xs cursor-pointer">
                    <span>Explore technical tracks</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="bg-surface p-8 rounded-2xl shadow-sm flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary mb-space-lg">
                      <span className="material-symbols-outlined text-[24px]">map</span>
                    </div>
                    <h3 className="font-headline-md text-on-surface mb-space-sm">Personalized Roadmap</h3>
                    <p className="font-body-md text-on-surface-variant">Dynamic gap analysis that creates a structured, day-by-day preparation timeline focused on your exact blind spots.</p>
                  </div>
                  <div onClick={startAssessment} className="mt-space-xl pt-space-md flex items-center text-primary font-label-md gap-space-xs cursor-pointer">
                    <span>Build your roadmap</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works Section */}
          <section id="methodology" className="py-20 px-gutter max-w-7xl mx-auto w-full">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-label-md font-bold text-primary uppercase tracking-wider">Methodology</span>
              <h2 className="font-headline-lg text-on-surface mt-space-xs text-3xl sm:text-4xl">How It Works</h2>
              <p className="font-body-md text-on-surface-variant mt-space-md">Four simple steps from job specification to complete interview readiness.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-space-lg relative">
              <div className="flex flex-col items-center text-center p-space-lg">
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center font-headline-md text-primary mb-space-md shadow-sm">01</div>
                <h3 className="font-headline-sm text-on-surface mb-space-xs">Upload &amp; Describe</h3>
                <p className="font-body-sm text-on-surface-variant">Paste the target job description and upload your PDF resume with a brief summary.</p>
              </div>

              <div className="flex flex-col items-center text-center p-space-lg">
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center font-headline-md text-primary mb-space-md shadow-sm">02</div>
                <h3 className="font-headline-sm text-on-surface mb-space-xs">AI Match &amp; Gap Analysis</h3>
                <p className="font-body-sm text-on-surface-variant">Our Gemini AI calculates a match score and pinpoints your technical &amp; experience gaps.</p>
              </div>

              <div className="flex flex-col items-center text-center p-space-lg">
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center font-headline-md text-primary mb-space-md shadow-sm">03</div>
                <h3 className="font-headline-sm text-on-surface mb-space-xs">Curated Questions</h3>
                <p className="font-body-sm text-on-surface-variant">Study targeted technical and behavioral interview questions complete with intentions &amp; model answers.</p>
              </div>

              <div className="flex flex-col items-center text-center p-space-lg">
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center font-headline-md text-primary mb-space-md shadow-sm">04</div>
                <h3 className="font-headline-sm text-on-surface mb-space-xs">Tailored Resume &amp; Plan</h3>
                <p className="font-body-sm text-on-surface-variant">Follow a day-by-day roadmap and export an ATS-friendly, tailored PDF resume for the role.</p>
              </div>
            </div>
          </section>

          {/* Call-to-Action Footer Banner */}
          <section id="roadmap" className="py-20 bg-surface-container-high px-gutter">
            <div className="max-w-5xl mx-auto bg-surface p-12 rounded-3xl shadow-sm text-center flex flex-col items-center gap-space-lg">
              <h2 className="font-headline-lg text-on-surface text-3xl sm:text-4xl max-w-xl">
                Ready to close your skill gap and secure your next role?
              </h2>
              <p className="font-body-lg text-on-surface-variant max-w-lg">
                Generate your personalized interview strategy and study roadmap in seconds.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-space-md pt-space-sm">
                <button onClick={startAssessment} className="px-space-xl py-space-md bg-primary text-on-primary font-label-md rounded-lg hover:bg-primary-container transition-colors shadow-sm" style={{ cursor: 'pointer' }}>
                  {user ? "Go to Dashboard" : "Get Started Free"}
                </button>
                {!user && (
                  <Link to="/login" className="px-space-xl py-space-md bg-surface-container text-on-surface font-label-md rounded-lg hover:bg-surface-variant transition-colors">
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
      
      <footer className="w-full bg-surface-container-low py-space-xl">
        <div className="max-w-7xl mx-auto px-gutter text-center text-on-surface-variant text-body-sm">
          &copy; {new Date().getFullYear()} SkillGap AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}