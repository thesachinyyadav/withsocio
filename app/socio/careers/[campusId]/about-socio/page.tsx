import type { Metadata } from "next";
import BackToApplicationButton from "./BackToApplicationButton";

export const metadata: Metadata = {
  title: "SOCIO Careers | Open Internships",
  description: "Explore SOCIO internship opportunities across product, engineering, marketing, design, and more.",
};

interface RoleDescription {
  title: string;
  description: string;
  responsibilities?: string[];
  preferredSkills?: string[];
}

const roleDescriptions: RoleDescription[] = [
  {
    title: "Database Handling",
    description:
      "This role involves managing and maintaining structured organizational data using SQL-based systems. The individual will be responsible for handling data storage, updates, validation, and retrieval to ensure accuracy and consistency across records. The role supports internal teams by providing reliable data access and maintaining data integrity. Attention to detail, logical thinking, and responsible handling of information are essential for this role.",
  },
  {
    title: "Frontend Development",
    description:
      "This role focuses on developing and maintaining the user-facing components of Socio’s digital platforms. The individual will work on implementing functional and responsive interfaces while ensuring usability and visual consistency. The role requires collaboration with other teams to translate requirements into effective frontend solutions. A structured approach to development and basic technical proficiency are expected.",
  },
  {
    title: "Operations",
    description:
      "This role is responsible for ensuring smooth execution of internal processes and activities. The individual will coordinate tasks, manage timelines, and support workflow alignment across teams. The role plays a critical part in ensuring that plans are executed efficiently and operational gaps are addressed promptly. Strong organizational skills and accountability are key requirements.",
  },
  {
    title: "Content Writing",
    description:
      "This role focuses on developing clear, professional, and purpose-driven written communication. The individual will create and refine content for internal and external use while maintaining consistency in tone and messaging. The role requires strong language proficiency, clarity of thought, and the ability to communicate ideas effectively.",
  },
  {
    title: "Digital Marketing",
    description:
      "This role involves managing Socio’s digital presence and supporting outreach initiatives. The individual will work on executing digital campaigns, monitoring engagement, and improving visibility across platforms. The role requires an understanding of digital platforms, consistency in execution, and the ability to analyze basic performance metrics.",
  },
  {
    title: "Legal Intern",
    description:
      "This role supports compliance and legal documentation workflows within Socio. The individual will assist with legal research, drafting and reviewing basic agreements, maintaining records, and helping ensure policies and processes align with applicable guidelines. Strong attention to detail, confidentiality, and clear written communication are important for this role.",
  },
  {
    title: "Video Editing / Videographer",
    description:
      "This role creates and edits video content that tells SOCIO’s story and showcases its products and institutional work. The intern will help plan, shoot, and edit videos for social media, campaigns, and product demonstrations.",
    responsibilities: [
      "Plan and produce video content for SOCIO’s products and campaigns.",
      "Film, edit, and refine reels, product demonstrations, and other video assets.",
      "Collaborate with the marketing team on ideas, scripts, and publishing schedules.",
    ],
    preferredSkills: ["Adobe Premiere Pro", "After Effects", "DaVinci Resolve", "Final Cut Pro", "CapCut"],
  },
  {
    title: "Institutional Business Development Intern",
    description:
      "Acquire potential institutional clients for SOCIO by pitching its products to colleges, universities, and other educational institutions.",
    responsibilities: [
      "Identify potential colleges, universities, and educational institutions.",
      "Pitch SOCIO’s products to institutional decision makers.",
      "Connect with principals, HODs, administrators, and IT departments.",
      "Generate leads and schedule product demonstrations.",
      "Maintain client relationships and follow up on opportunities.",
      "Research institutional requirements and potential partnerships.",
    ],
    preferredSkills: ["Communication", "Sales", "Negotiation", "Presentation", "Lead generation"],
  },
  {
    title: "Marketing Intern",
    description:
      "Build SOCIO’s brand presence, generate awareness, and attract potential institutional clients through thoughtful marketing and outreach.",
    responsibilities: [
      "Develop and execute marketing campaigns.",
      "Manage LinkedIn and Instagram presence.",
      "Create promotional content, posters, reels, and product creatives.",
      "Develop marketing strategies for SOCIO’s products.",
      "Research competitors and market trends.",
      "Support email marketing and institutional outreach campaigns.",
      "Create case studies and promotional material showcasing SOCIO deployments.",
    ],
    preferredSkills: ["Canva", "Figma", "Social media marketing", "Content writing", "SEO", "Digital marketing"],
  },
  {
    title: "Full Stack Developer Intern",
    description:
      "Develop, maintain, and improve SOCIO’s web applications and institutional automation platforms across frontend, backend, APIs, and data systems.",
    responsibilities: [
      "Develop frontend interfaces and backend functionalities.",
      "Build and integrate APIs.",
      "Work with databases and authentication systems.",
      "Fix bugs and improve application performance.",
      "Implement new product features and collaborate on technical requirements.",
      "Participate in code reviews and Git-based development workflows.",
    ],
    preferredSkills: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Supabase", "REST APIs", "Git and GitHub"],
  },
  {
    title: "Software Testing and QA Intern",
    description:
      "Help ensure SOCIO applications are reliable, functional, and ready for institutional deployment through careful testing and clear bug reporting.",
    responsibilities: [
      "Perform manual testing of web applications.",
      "Identify, document, and report bugs.",
      "Conduct functional, regression, and usability testing.",
      "Test registration, authentication, QR scanning, and event workflows.",
      "Perform cross-browser and responsive testing.",
      "Verify bug fixes, conduct UAT, and prepare test cases and reports.",
    ],
    preferredSkills: ["Manual testing", "Test case writing", "Postman", "Browser developer tools", "Jira", "Basic SQL"],
  },
  {
    title: "UI/UX Design Intern",
    description:
      "Improve the usability, accessibility, and visual consistency of SOCIO’s applications, dashboards, and workflows.",
    responsibilities: [
      "Design web application interfaces and user journeys.",
      "Create wireframes, prototypes, and interactive mockups.",
      "Improve existing dashboards and workflows.",
      "Conduct basic usability research.",
      "Collaborate with developers and maintain SOCIO’s design system and component consistency.",
    ],
    preferredSkills: ["Figma", "Wireframing", "Prototyping", "UI design principles", "Responsive design"],
  },
  {
    title: "Product Research and Strategy Intern",
    description:
      "Identify, research, and validate software products SOCIO can build and commercialise for educational institutions and other relevant markets.",
    responsibilities: [
      "Identify institutional operational problems and promising SaaS opportunities.",
      "Research EdTech, campus automation, and institutional technology markets.",
      "Analyse competing products, features, pricing models, and revenue opportunities.",
      "Validate market demand and willingness to pay through stakeholder interviews and surveys.",
      "Evaluate technical feasibility, development complexity, implementation costs, integrations, and dependencies.",
      "Prepare PRDs, feature comparison matrices, product proposals, and market opportunity reports.",
      "Present validated product opportunities to SOCIO leadership.",
    ],
    preferredSkills: ["Market research", "Business analysis", "Product management", "SaaS business models", "Excel and Google Sheets", "Figma", "Notion", "Analytical writing"],
  },
];

export default async function AboutSocioPage({
  params,
}: {
  params: Promise<{ campusId: string }>;
}) {
  const { campusId } = await params;

  return (
    <main className="min-h-screen bg-[#f6f8fc] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a href={`/socio/careers/${campusId}`} aria-label="SOCIO careers home" className="text-lg font-black tracking-tight text-[#154CB3]">SOCIO<span className="text-slate-400">.</span></a>
          <BackToApplicationButton fallbackHref={`/socio/careers/${campusId}`} />
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <section className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#154CB3]">Careers at SOCIO</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Find your role. Build with us.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">SOCIO builds practical tools for institutions. Join a hands-on team, take ownership, and help turn useful ideas into working products.</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5">Student internships</span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5">Hybrid · remote-first</span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5">Real product work</span>
          </div>
        </section>

        <section className="mt-12 border-t border-slate-200 pt-7" aria-labelledby="roles-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="roles-heading" className="text-xl font-bold tracking-tight text-slate-950">Open roles</h2>
              <p className="mt-1 text-sm text-slate-500">Choose a role to see what you’ll work on and the skills that may help.</p>
            </div>
            <span className="text-xs font-medium text-slate-500">{roleDescriptions.length} opportunities</span>
          </div>

          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {roleDescriptions.map((role, index) => (
              <details key={role.title} className="group px-5 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="w-7 shrink-0 text-xs font-semibold tabular-nums text-slate-400">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-900 sm:text-base">{role.title}</span>
                    <span className="mt-1 block line-clamp-2 text-sm leading-5 text-slate-500">{role.description}</span>
                  </span>
                  <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 text-lg font-normal text-slate-500 transition group-open:rotate-45 group-open:border-[#154CB3]/30 group-open:text-[#154CB3]">+</span>
                </summary>
                <div className="pb-6 pl-11 pr-1 sm:pl-11">
                  {role.responsibilities && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">What you’ll do</h3>
                      <ul className="mt-3 grid gap-x-8 gap-y-2 text-sm leading-6 text-slate-600 sm:grid-cols-2">
                        {role.responsibilities.map((responsibility) => <li key={responsibility} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#154CB3]/60" />{responsibility}</li>)}
                      </ul>
                    </div>
                  )}
                  {role.preferredSkills && (
                    <div className="mt-5">
                      <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Helpful skills</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {role.preferredSkills.map((skill) => <span key={skill} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{skill}</span>)}
                      </div>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <p className="text-sm text-slate-500">See a role that fits? We’d like to hear from you.</p>
          <a href={`/socio/careers/${campusId}`} className="inline-flex items-center rounded-lg bg-[#154CB3] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#103e92]">Apply to SOCIO <span aria-hidden="true" className="ml-2">→</span></a>
        </footer>
      </div>
    </main>
  );
}
