
import { useParams, Link } from 'react-router-dom';
import PageLayout from '../components/layout/PageLayout';
import './SolutionsPage.css';

const solutions = {
  freelancers: {
    eyebrow: 'FOR INDEPENDENT PROFESSIONALS',
    title: 'Your talent deserves a better way to work.',
    description:
      'Manage client relationships, organize projects and stay on top of deadlines with a workspace designed to keep independent work under control.',
    highlights: [
      {
        number: '01',
        category: 'CLIENT RELATIONSHIPS',
        title: 'Keep Every Client Organized',
        description:
          'Client information and project conversations can become scattered across different places.',
        benefit:
          'Keep important client details and project information organized in one workspace.',
        outcome: 'More organized client work',
        visual: 'clients',
      },
      {
        number: '02',
        category: 'PROJECT MANAGEMENT',
        title: 'Know What Needs Your Attention',
        description:
          'Managing several projects at once can make it difficult to know what to work on next.',
        benefit:
          'Break your work into clear tasks and keep project priorities easier to follow.',
        outcome: 'Clearer project priorities',
        visual: 'projects',
      },
      {
        number: '03',
        category: 'TIME & DEADLINES',
        title: 'Stay Ahead of Every Deadline',
        description:
          'Missed deadlines and unplanned work can affect your professional relationships.',
        benefit:
          'Keep upcoming work and important deadlines visible while planning your schedule.',
        outcome: 'Better time planning',
        visual: 'deadlines',
      },
    ],
    workflow: [
      'Organize your clients',
      'Plan your projects',
      'Deliver your work',
    ],
    closing: 'Spend more time creating. Less time managing scattered work.',
  },

  startups: {
    eyebrow: 'FOR GROWING STARTUPS',
    title: 'Turn ambitious ideas into organized progress.',
    description:
      'Bring your people, projects and priorities into one connected workspace so your startup can build momentum without losing direction.',
    highlights: [
      {
        number: '01',
        category: 'TEAM COLLABORATION',
        title: 'Keep Your Team Moving Together',
        description:
          'As a startup grows, responsibilities and project updates can become difficult to coordinate.',
        benefit:
          'Keep team tasks, ownership and project information organized for better coordination.',
        outcome: 'Clearer team ownership',
        visual: 'team',
      },
      {
        number: '02',
        category: 'GOALS & MILESTONES',
        title: 'Turn Plans Into Action',
        description:
          'Big goals are difficult to achieve when priorities and milestones are not clearly organized.',
        benefit:
          'Break larger objectives into manageable milestones and track the work behind them.',
        outcome: 'More focused execution',
        visual: 'goals',
      },
      {
        number: '03',
        category: 'PROJECT VISIBILITY',
        title: 'Understand Your Progress',
        description:
          'Without a clear overview, it becomes harder to identify delays and work that needs attention.',
        benefit:
          'Keep project activity and progress easier to review from one workspace.',
        outcome: 'Better project visibility',
        visual: 'progress',
      },
    ],
    workflow: [
      'Define your priorities',
      'Connect your team',
      'Review your progress',
    ],
    closing: 'Build a stronger foundation for your startup’s next stage.',
  },

  agencies: {
    eyebrow: 'FOR CREATIVE & DIGITAL AGENCIES',
    title: 'Every client. Every project. Better under control.',
    description:
      'Coordinate client work, organize team responsibilities and keep project delivery moving through a more connected agency workflow.',
    highlights: [
      {
        number: '01',
        category: 'CLIENT WORKSPACES',
        title: 'Give Every Client Clear Attention',
        description:
          'When multiple clients are involved, project details and updates can easily get mixed up.',
        benefit:
          'Organize client-related work separately so information stays easier to follow.',
        outcome: 'More organized client projects',
        visual: 'clients',
      },
      {
        number: '02',
        category: 'TEAM OPERATIONS',
        title: 'Make Responsibilities Clear',
        description:
          'Unclear task ownership can create delays and unnecessary back-and-forth between team members.',
        benefit:
          'Structure tasks and responsibilities so everyone understands their part in delivery.',
        outcome: 'Clearer team coordination',
        visual: 'team',
      },
      {
        number: '03',
        category: 'DELIVERY TRACKING',
        title: 'Keep Projects Moving Forward',
        description:
          'It can be difficult to understand which deliverables are progressing and which need attention.',
        benefit:
          'Review project stages and outstanding work to maintain better delivery visibility.',
        outcome: 'More predictable workflows',
        visual: 'progress',
      },
    ],
    workflow: [
      'Organize client projects',
      'Coordinate your team',
      'Review project delivery',
    ],
    closing: 'Create a smoother way to manage agency work and client delivery.',
  },

  businesses: {
    eyebrow: 'FOR MODERN BUSINESSES',
    title: 'Bring your everyday business work into focus.',
    description:
      'Create a more organized environment for business projects, team responsibilities and operational priorities.',
    highlights: [
      {
        number: '01',
        category: 'CENTRALIZED WORK',
        title: 'Bring Important Work Together',
        description:
          'When information and projects are spread across different places, it becomes harder to maintain an overview.',
        benefit:
          'Keep important work and project information more organized in one central workspace.',
        outcome: 'A clearer work overview',
        visual: 'projects',
      },
      {
        number: '02',
        category: 'OPERATIONAL WORKFLOW',
        title: 'Make Daily Work Easier to Follow',
        description:
          'Unclear processes and responsibilities can slow down everyday business operations.',
        benefit:
          'Organize tasks and responsibilities to make everyday workflows easier to understand.',
        outcome: 'More structured operations',
        visual: 'team',
      },
      {
        number: '03',
        category: 'PROGRESS & PLANNING',
        title: 'Make Better-Informed Plans',
        description:
          'Business planning becomes harder when project activity and progress are difficult to review.',
        benefit:
          'Use organized project information to review progress and identify what needs attention.',
        outcome: 'Clearer planning decisions',
        visual: 'progress',
      },
    ],
    workflow: [
      'Organize business work',
      'Coordinate responsibilities',
      'Review and plan ahead',
    ],
    closing: 'Give your business a more connected way to get work done.',
  },
};

function CardPreview({ type }) {
  if (type === 'clients') {
    return (
      <div className="solution-preview solution-preview-clients">
        <div className="preview-window-heading">
          <span>Client overview</span>
          <span className="preview-status">● Active</span>
        </div>
        <div className="preview-client-row">
          <span className="preview-avatar">A</span>
          <div>
            <strong>Client workspace</strong>
            <small>Project information</small>
          </div>
          <span className="preview-mini-check">✓</span>
        </div>
        <div className="preview-client-row">
          <span className="preview-avatar preview-avatar-two">B</span>
          <div>
            <strong>Project details</strong>
            <small>Updates and notes</small>
          </div>
          <span className="preview-mini-check">✓</span>
        </div>
      </div>
    );
  }

  if (type === 'team') {
    return (
      <div className="solution-preview solution-preview-team">
        <div className="preview-window-heading">
          <span>Team workspace</span>
          <span className="preview-mini-label">Tasks</span>
        </div>
        <div className="preview-task-row">
          <span className="preview-task-check">✓</span>
          <span>Plan project tasks</span>
          <span className="preview-task-tag">Done</span>
        </div>
        <div className="preview-task-row">
          <span className="preview-task-check">•</span>
          <span>Review team updates</span>
          <span className="preview-task-tag preview-task-active">Active</span>
        </div>
        <div className="preview-team-avatars">
          <span>A</span><span>M</span><span>J</span><small>Team activity</small>
        </div>
      </div>
    );
  }

  if (type === 'deadlines') {
    return (
      <div className="solution-preview solution-preview-deadlines">
        <div className="preview-window-heading">
          <span>Work schedule</span>
          <span className="preview-mini-label">Upcoming</span>
        </div>
        <div className="preview-date-row">
          <div><small>MON</small><strong>12</strong></div>
          <div><small>TUE</small><strong>13</strong></div>
          <div className="preview-date-selected"><small>WED</small><strong>14</strong></div>
          <div><small>THU</small><strong>15</strong></div>
        </div>
        <div className="preview-deadline-line">
          <span />
          <div><strong>Project deadline</strong><small>Scheduled work</small></div>
        </div>
      </div>
    );
  }

  if (type === 'goals') {
    return (
      <div className="solution-preview solution-preview-goals">
        <div className="preview-window-heading">
          <span>Milestone planning</span>
          <span className="preview-mini-label">Goals</span>
        </div>
        <div className="preview-goal-line">
          <span className="preview-goal-dot">✓</span>
          <div><strong>Define objectives</strong><small>Planning stage</small></div>
        </div>
        <div className="preview-goal-line">
          <span className="preview-goal-dot">02</span>
          <div><strong>Build the next milestone</strong><small>Work in progress</small></div>
        </div>
      </div>
    );
  }

  if (type === 'progress') {
    return (
      <div className="solution-preview solution-preview-progress">
        <div className="preview-window-heading">
          <span>Project overview</span>
          <span className="preview-mini-label">Progress</span>
        </div>
        <div className="preview-progress-info">
          <strong>Project activity</strong>
          <span>Overview</span>
        </div>
        <div className="preview-progress-track"><span /></div>
        <div className="preview-progress-bottom">
          <span>Work status</span>
          <strong>In progress</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="solution-preview solution-preview-projects">
      <div className="preview-window-heading">
        <span>Project workspace</span>
        <span className="preview-mini-label">Overview</span>
      </div>
      <div className="preview-project-block">
        <span className="preview-project-icon">▦</span>
        <div><strong>Current projects</strong><small>Organized work</small></div>
      </div>
      <div className="preview-project-lines">
        <span /><span /><span />
      </div>
    </div>
  );
}

function SolutionsPage() {
  const { type } = useParams();
  const solution = solutions[type];

  if (!solution) {
    return (
      <PageLayout>
        <main className="solution-page">
          <section className="solution-not-found">
            <span>404</span>
            <h1>Solution not found</h1>
            <p>This solution page does not exist.</p>
            <Link to="/">Back to Home</Link>
          </section>
        </main>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <main className="solution-page">
        <section className="solution-hero">
          <div className="solution-hero-content">
            <span className="solution-eyebrow">
              <span className="solution-eyebrow-dot" />
              {solution.eyebrow}
            </span>

            <h1>{solution.title}</h1>
            <p>{solution.description}</p>

            <div className="solution-hero-actions">
              <Link to="/signup" target="nexora-pages" className="solution-primary-btn">
                Get Started <span>↗</span>
              </Link>
              <Link to="/features" target="nexora-pages" className="solution-secondary-btn">
                Explore Features
              </Link>
            </div>

            <div className="solution-trust-line">
              <span>One workspace</span>
              <span>•</span>
              <span>Connected workflows</span>
              <span>•</span>
              <span>Built to grow</span>
            </div>
          </div>

          <div className="solution-hero-visual">
            <div className="solution-orbit orbit-one" />
            <div className="solution-orbit orbit-two" />

            <div className="solution-visual-card">
              <div className="solution-visual-top">
                <span className="solution-visual-mark">N.</span>
                <span>WORKSPACE OVERVIEW</span>
                <span className="solution-live-dot" />
              </div>

              <div className="solution-visual-heading">
                <small>YOUR WORKSPACE</small>
                <h3>Everything in sync.</h3>
                <p>One connected place for your work.</p>
              </div>

              <div className="solution-mini-stats">
                <div><small>Projects</small><strong>Organized</strong><span>Work overview</span></div>
                <div><small>Tasks</small><strong>In focus</strong><span>Daily priorities</span></div>
              </div>

              <div className="solution-visual-progress">
                <div><span>Work organization</span><strong>In progress</strong></div>
                <div className="solution-progress-track"><span /></div>
              </div>

              <div className="solution-visual-bottom">
                <span className="solution-avatar">N</span>
                <span>Connected workspace</span>
                <span className="solution-check">✓</span>
              </div>
            </div>

            <div className="solution-floating-tag">
              <span>✦</span> Work with clarity
            </div>
          </div>
        </section>

        <section className="solution-benefits">
          <div className="solution-section-heading">
            <span className="solution-section-eyebrow">BUILT AROUND YOUR WORK</span>
            <h2>More than features. A better way to work.</h2>
            <p>
              Understand the challenges behind everyday work and see how
              an organized workspace can help you handle them.
            </p>
          </div>

          <div className="solution-benefit-grid">
            {solution.highlights.map((item, index) => (
              <article className={`solution-benefit-card solution-card-${index + 1}`} key={item.number}>
                <div className="solution-card-top">
                  <span className="solution-card-number">{item.number}</span>
                  <span className="solution-card-category">{item.category}</span>
                  <span className="solution-card-arrow">↗</span>
                </div>

                <CardPreview type={item.visual} />

                <div className="solution-card-copy">
                  <h3>{item.title}</h3>
                  <p className="solution-card-problem">{item.description}</p>
                  <div className="solution-card-benefit">
                    <span className="solution-benefit-label">HOW NEXORA HELPS</span>
                    <p>{item.benefit}</p>
                  </div>
                </div>

                <div className="solution-card-footer">
                  <span className="solution-outcome-icon">✓</span>
                  <span>{item.outcome}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="solution-workflow">
          <div className="solution-section-heading">
            <span className="solution-section-eyebrow">A CLEARER WORKFLOW</span>
            <h2>Simple steps. More organized work.</h2>
            <p>
              A practical way to bring your work together, keep it moving
              and understand what needs attention.
            </p>
          </div>

        
<div className="solution-workflow-steps">
  {solution.workflow.map((step, index) => {
    const workflowInfo = [
      {
        label: "GET ORGANIZED",
        description:
          "Bring client details, conversations and important information together in one organized place.",
        preview: "clients",
        status: "Client workspace"
      },
      {
        label: "STAY ON TRACK",
        description:
          "Break projects into manageable tasks, set priorities and keep deadlines in sight.",
        preview: "projects",
        status: "Project planning"
      },
      {
        label: "MOVE FORWARD",
        description:
          "Track progress, review completed work and keep every delivery moving towards completion.",
        preview: "delivery",
        status: "Work delivery"
      }
    ][index];

    return (
      <div className="solution-workflow-step" key={step}>
        <div className="workflow-card-top">
          <span className="workflow-step-number">
            0{index + 1}
          </span>
          <span className="workflow-step-label">
            {workflowInfo.label}
          </span>
        </div>

        <div className={`workflow-preview workflow-preview-${workflowInfo.preview}`}>
          <div className="workflow-preview-heading">
            <span>{workflowInfo.status}</span>
            <span className="workflow-preview-dot"></span>
          </div>

          {index === 0 && (
            <div className="workflow-client-preview">
              <div className="workflow-avatar">C</div>
              <div>
                <strong>Client workspace</strong>
                <small>Details & communication</small>
              </div>
              <span className="workflow-check">✓</span>
            </div>
          )}

          {index === 1 && (
            <div className="workflow-project-preview">
              <div><span></span> Project planning</div>
              <div><span></span> Task management</div>
              <div><span></span> Deadlines</div>
            </div>
          )}

          {index === 2 && (
            <div className="workflow-delivery-preview">
              <div className="workflow-delivery-bar">
                <span></span>
              </div>
              <strong>Work completed</strong>
              <small>Ready for delivery</small>
            </div>
          )}
        </div>

        <div className="workflow-card-content">
          <h3>{step}</h3>
          <p>{workflowInfo.description}</p>
        </div>

        <div className="workflow-card-footer">
          <span>STEP 0{index + 1}</span>
          <span className="workflow-card-arrow">↗</span>
        </div>
      </div>
    );
  })}
</div>

        </section>

        <section className="solution-cta">
          <span className="solution-section-eyebrow">YOUR NEXT STEP</span>
          <h2>{solution.closing}</h2>
          <p>
            Explore NEXORA and discover a more connected approach
            to organizing your work.
          </p>

          <div className="solution-hero-actions">
            <Link to="/features" target="nexora-pages" className="solution-primary-btn">
              Explore NEXORA <span>↗</span>
            </Link>
            <Link to="/contact" target="nexora-pages" className="solution-secondary-btn">
              Contact Us
            </Link>
          </div>
        </section>
      </main>
    </PageLayout>
  );
}

export default SolutionsPage;
