import React from 'react';
import { Zap } from 'lucide-react';
import {
  SiCss,
  SiDocker,
  SiExpress,
  SiFigma,
  SiFirebase,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMui,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPostman,
  SiPrisma,
  SiReact,
  SiRedux,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVite
} from 'react-icons/si';
import { SplitHeadline, StaggerGrid, StaggerItem } from './MotionPrimitives';
import '../styles/global.css';

const SKILL_ICON_MAP = [
  { match: /react/, Icon: SiReact, color: '#38BDF8', surface: 'rgba(56, 189, 248, 0.14)' },
  { match: /node/, Icon: SiNodedotjs, color: '#68A063', surface: 'rgba(104, 160, 99, 0.16)' },
  { match: /express/, Icon: SiExpress, color: 'var(--text-main)', surface: 'var(--surface-subtle)' },
  { match: /mongo/, Icon: SiMongodb, color: '#47A248', surface: 'rgba(71, 162, 72, 0.15)' },
  { match: /supabase/, Icon: SiSupabase, color: '#10B981', surface: 'rgba(16, 185, 129, 0.15)' },
  { match: /firebase/, Icon: SiFirebase, color: '#F59E0B', surface: 'rgba(245, 158, 11, 0.16)' },
  { match: /javascript|\bjs\b/, Icon: SiJavascript, color: '#EAB308', surface: 'rgba(234, 179, 8, 0.16)' },
  { match: /typescript|\bts\b/, Icon: SiTypescript, color: '#3178C6', surface: 'rgba(49, 120, 198, 0.16)' },
  { match: /tailwind/, Icon: SiTailwindcss, color: '#0EA5E9', surface: 'rgba(14, 165, 233, 0.15)' },
  { match: /redux/, Icon: SiRedux, color: '#764ABC', surface: 'rgba(118, 74, 188, 0.16)' },
  { match: /github/, Icon: SiGithub, color: 'var(--text-main)', surface: 'var(--surface-subtle)' },
  { match: /^git$|git\s/, Icon: SiGit, color: '#F05032', surface: 'rgba(240, 80, 50, 0.15)' },
  { match: /next/, Icon: SiNextdotjs, color: 'var(--text-main)', surface: 'var(--surface-subtle)' },
  { match: /postgres|postgresql|sql/, Icon: SiPostgresql, color: '#336791', surface: 'rgba(51, 103, 145, 0.16)' },
  { match: /prisma/, Icon: SiPrisma, color: '#5A67D8', surface: 'rgba(90, 103, 216, 0.16)' },
  { match: /docker/, Icon: SiDocker, color: '#2496ED', surface: 'rgba(36, 150, 237, 0.15)' },
  { match: /figma/, Icon: SiFigma, color: '#F24E1E', surface: 'rgba(242, 78, 30, 0.15)' },
  { match: /vite/, Icon: SiVite, color: '#A855F7', surface: 'rgba(168, 85, 247, 0.15)' },
  { match: /html/, Icon: SiHtml5, color: '#E34F26', surface: 'rgba(227, 79, 38, 0.15)' },
  { match: /css/, Icon: SiCss, color: '#2563EB', surface: 'rgba(37, 99, 235, 0.15)' },
  { match: /material ui|mui/, Icon: SiMui, color: '#007FFF', surface: 'rgba(0, 127, 255, 0.15)' },
  { match: /postman|api|rest/, Icon: SiPostman, color: '#FF6C37', surface: 'rgba(255, 108, 55, 0.15)' }
];

const getSkillMeta = (skillName) => {
  const normalized = skillName.toLowerCase();
  const match = SKILL_ICON_MAP.find((entry) => entry.match.test(normalized));

  if (match) {
    return match;
  }

  return {
    Icon: Zap,
    color: 'var(--primary)',
    surface: 'var(--tag-bg)'
  };
};

const Skills = ({ skills }) => {
  const displaySkills =
    skills?.length > 0
      ? skills
      : ['MongoDB', 'Express.js', 'React', 'Node.js', 'JavaScript', 'Supabase', 'Tailwind CSS'];

  return (
    <section id="skills" className="skills-section">
      <div className="container">
        <div className="section-header-group">
          <span className="section-eyebrow">02 / Stack</span>
          <SplitHeadline text="Technical Expertise" as="h2" className="section-title" />
        </div>

        <StaggerGrid className="skills-grid" stagger={0.045}>
          {displaySkills.map((skill) => {
            const { Icon: SkillIcon, color, surface } = getSkillMeta(skill);

            return (
              <StaggerItem key={skill} className="skill-card glass-card">
                <div
                  className="skill-icon-wrapper"
                  style={{
                    background: surface,
                    border: `1px solid ${surface}`
                  }}
                >
                  <SkillIcon size={32} color={color} />
                </div>
                <h3 className="skill-name">{skill}</h3>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <style>{`
          .skill-card {
            padding: 1.35rem;
            gap: 0.9rem;
            text-align: center;
          }

          .skill-icon-wrapper {
            width: 72px;
            height: 72px;
            border-radius: 20px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
          }

          .skill-card:hover .skill-icon-wrapper {
            transform: translateY(-4px) scale(1.06);
            box-shadow: 0 12px 24px -8px var(--primary-glow);
          }

          @media (max-width: 480px) {
            .skills-grid {
              grid-template-columns: repeat(2, 1fr);
              gap: 1rem;
            }

            .skill-card {
              padding: 1rem;
            }

            .skill-icon-wrapper {
              width: 60px;
              height: 60px;
              border-radius: 16px;
            }
          }
        `}</style>
      </div>
    </section>
  );
};

export default Skills;
