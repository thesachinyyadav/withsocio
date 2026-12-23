-- SOCIO internship openings and application visibility controls.
-- Run once against the Supabase project before deploying the application changes.

BEGIN;

CREATE TABLE IF NOT EXISTS public.internship_openings (
    role_name TEXT PRIMARY KEY,
    objective TEXT NOT NULL DEFAULT '',
    responsibilities TEXT[] NOT NULL DEFAULT '{}',
    preferred_skills TEXT[] NOT NULL DEFAULT '{}',
    work_sample_label TEXT NOT NULL DEFAULT 'Work Sample / Portfolio Link',
    work_sample_placeholder TEXT NOT NULL DEFAULT 'https://your-work-sample-link.com',
    work_sample_help TEXT NOT NULL DEFAULT 'Share a link to relevant work or a portfolio.',
    is_open BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 100,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.internship_openings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internship_openings TO service_role;

DROP TRIGGER IF EXISTS update_internship_openings_updated_at ON public.internship_openings;
CREATE TRIGGER update_internship_openings_updated_at
    BEFORE UPDATE ON public.internship_openings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.internship_applications
    DROP CONSTRAINT IF EXISTS internship_applications_role_interest_check;

INSERT INTO public.internship_openings (
    role_name,
    objective,
    responsibilities,
    preferred_skills,
    work_sample_label,
    work_sample_placeholder,
    work_sample_help,
    is_open,
    display_order
) VALUES
(
    'Institutional Business Development Intern',
    'Acquire potential institutional clients for SOCIO by pitching its products to colleges and universities.',
    ARRAY[
        'Identify potential colleges, universities and educational institutions.',
        'Pitch SOCIO products to institutional decision makers.',
        'Connect with principals, HODs, administrators and IT departments.',
        'Generate leads and schedule product demonstrations.',
        'Maintain client relationships and follow up on opportunities.',
        'Research institutional requirements and potential partnerships.'
    ],
    ARRAY['Communication', 'Sales', 'Negotiation', 'Presentation', 'Lead generation'],
    'Sales, outreach, or presentation sample (optional)',
    'https://your-work-sample-link.com',
    'Share a relevant presentation, outreach sample, or portfolio link if available.',
    TRUE,
    10
),
(
    'Marketing Intern',
    'Build SOCIO brand presence, generate awareness and attract potential institutional clients.',
    ARRAY[
        'Develop and execute marketing campaigns.',
        'Manage LinkedIn and Instagram presence.',
        'Create promotional content, posters, reels and product creatives.',
        'Develop marketing strategies for SOCIO products.',
        'Research competitors and market trends.',
        'Support email marketing and institutional outreach campaigns.',
        'Create case studies and promotional material showcasing SOCIO deployments.'
    ],
    ARRAY['Canva', 'Figma', 'Social media marketing', 'Content writing', 'SEO', 'Digital marketing'],
    'Marketing or creative work sample (optional)',
    'https://your-work-sample-link.com',
    'Share campaign work, creatives, writing, or a portfolio link if available.',
    TRUE,
    20
),
(
    'Full Stack Developer Intern',
    'Develop, maintain and improve SOCIO web applications and institutional automation platforms.',
    ARRAY[
        'Develop frontend interfaces and backend functionalities.',
        'Build and integrate APIs.',
        'Work with databases and authentication systems.',
        'Fix bugs and improve application performance.',
        'Implement new product features.',
        'Collaborate with the product team on technical requirements.',
        'Participate in code reviews and Git-based development workflows.'
    ],
    ARRAY['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Supabase', 'REST APIs', 'Git and GitHub'],
    'GitHub Repository Link',
    'https://github.com/yourusername/project',
    'Paste a GitHub repository link showcasing your code or projects.',
    TRUE,
    30
),
(
    'Software Testing and QA Intern',
    'Ensure SOCIO applications are reliable, functional and ready for institutional deployment.',
    ARRAY[
        'Perform manual testing of web applications.',
        'Identify, document and report bugs.',
        'Conduct functional, regression and usability testing.',
        'Test registration, authentication, QR scanning and event workflows.',
        'Perform cross-browser and responsive testing.',
        'Verify bug fixes and conduct User Acceptance Testing (UAT).',
        'Prepare test cases and test reports.'
    ],
    ARRAY['Manual testing', 'Test case writing', 'Postman', 'Browser developer tools', 'Jira', 'Basic SQL'],
    'Testing or QA work sample (optional)',
    'https://your-work-sample-link.com',
    'Share test cases, bug reports, or a relevant sample if available.',
    TRUE,
    40
),
(
    'UI/UX Design Intern',
    'Improve the usability, accessibility and visual consistency of SOCIO applications.',
    ARRAY[
        'Design web application interfaces and user journeys.',
        'Create wireframes, prototypes and interactive mockups.',
        'Improve existing dashboards and workflows.',
        'Conduct basic usability research.',
        'Collaborate with developers to ensure design implementation.',
        'Maintain SOCIO design system and component consistency.'
    ],
    ARRAY['Figma', 'Wireframing', 'Prototyping', 'UI design principles', 'Responsive design'],
    'Figma or UI/UX Portfolio Link',
    'https://www.figma.com/',
    'Share a Figma prototype or portfolio link showing your design work.',
    TRUE,
    50
),
(
    'Product Research and Strategy Intern',
    'Identify, research and validate software products SOCIO can develop and commercialise for institutions and other markets.',
    ARRAY[
        'Identify operational problems faced by colleges, universities and other institutions.',
        'Research SaaS opportunities in EdTech, campus automation and institutional technology.',
        'Analyse competing products, features, pricing models and revenue opportunities.',
        'Identify target customers and validate market demand through stakeholder interviews and surveys.',
        'Evaluate willingness to pay, technical feasibility, development complexity, costs, integrations and dependencies.',
        'Prepare Product Requirement Documents (PRDs), feature comparison matrices, product proposals and market opportunity reports.',
        'Present validated product opportunities to SOCIO leadership.'
    ],
    ARRAY['Market and competitor research', 'Business analysis', 'Product management fundamentals', 'SaaS business models', 'Excel and Google Sheets', 'Figma', 'Notion', 'Analytical and documentation skills'],
    'Research, analysis, or product document sample (optional)',
    'https://your-work-sample-link.com',
    'Share a research report, product document, or relevant analytical sample if available.',
    TRUE,
    60
),
(
    'Frontend Development', '', '{}',
    ARRAY['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Other'],
    'GitHub Repository Link', 'https://github.com/yourusername/project',
    'Paste a GitHub repository link showcasing your code or projects.', TRUE, 70
),
(
    'Database Handling', '', '{}',
    ARRAY['SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Other'],
    'GitHub Repository Link', 'https://github.com/yourusername/project',
    'Paste a GitHub repository or project link if available.', TRUE, 80
),
(
    'Operations', '', '{}',
    ARRAY['Excel/Sheets', 'Process Ops', 'Project Management', 'Documentation', 'Other'],
    'Work Sample / Portfolio Link', 'https://your-work-sample-link.com',
    'Share a link to relevant work or a portfolio.', TRUE, 90
),
(
    'Content Writing', '', '{}',
    ARRAY['Blog Writing', 'Copywriting', 'SEO Writing', 'Social Media Content', 'Other'],
    'Work Sample / Portfolio Link', 'https://your-work-sample-link.com',
    'Share a link to relevant writing or a portfolio.', TRUE, 100
),
(
    'Digital Marketing', '', '{}',
    ARRAY['SEO', 'SEM', 'Social Media', 'Email Marketing', 'Analytics', 'Other'],
    'Work Sample / Portfolio Link', 'https://your-work-sample-link.com',
    'Share a link to relevant work or a portfolio.', TRUE, 110
),
(
    'Legal Intern', '', '{}',
    ARRAY['Legal Research', 'Contract Review', 'Compliance', 'Documentation', 'Other'],
    'Work Sample / Portfolio Link', 'https://your-work-sample-link.com',
    'Share a link to relevant work or a portfolio.', TRUE, 120
),
(
    'Video Editing / Videographer', '', '{}',
    ARRAY['Adobe Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro', 'CapCut', 'Other'],
    'Work Sample (Google Drive Link)', 'https://drive.google.com/...',
    'Paste a Google Drive link to your video editing work samples.', TRUE, 130
),
(
    'Marketing', '', '{}',
    ARRAY['SEO', 'SEM', 'Social Media', 'Email Marketing', 'Analytics', 'Other'],
    'Work Sample / Portfolio Link', 'https://your-work-sample-link.com',
    'Share a link to relevant work or a portfolio.', FALSE, 140
)
ON CONFLICT (role_name) DO NOTHING;

COMMIT;
