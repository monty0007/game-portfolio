import { useGame } from "../store";
import {
  PROFILE,
  ABOUT,
  GENAI_PROJECTS,
  POWER_PROJECTS,
  FLOW_HIGHLIGHTS,
  ACHIEVEMENTS,
  BLOG_POSTS,
  CONTACT,
  SKILLS,
} from "../config";
import { VEHICLES } from "../vehicles";

function PanelClose() {
  const activeZone = useGame((s) => s.activeZone);
  const clearZone = useGame((s) => s.clearZone);
  return (
    <button
      className="panel-close"
      aria-label="Close"
      onClick={() => activeZone && clearZone(activeZone)}
    >
      ✕
    </button>
  );
}

function ProjectPanel({ id }: { id: string }) {
  const project =
    GENAI_PROJECTS.find((p) => p.id === id) ??
    POWER_PROJECTS.find((p) => p.id === id);
  if (!project) return null;
  const isFlows = project.id === "flows";
  return (
    <div className="panel" style={{ borderTopColor: project.color }}>
      <PanelClose />
      <h2>{project.title}</h2>
      <p>{project.description}</p>
      <div className="tags">
        {project.tech.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {isFlows && (
        <ul className="panel-list">
          {FLOW_HIGHLIGHTS.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      {project.url && (
        <a href={project.url} target="_blank" rel="noreferrer" className="btn">
          Visit project ↗
        </a>
      )}
    </div>
  );
}

function AboutPanel() {
  return (
    <div className="panel" style={{ borderTopColor: "#00A1FF" }}>
      <PanelClose />
      <h2>{ABOUT.heading}</h2>
      <p>{ABOUT.body}</p>
      <div className="stats">
        {ABOUT.stats.map((s) => (
          <div key={s.label} className="stat">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AchievementsPanel() {
  return (
    <div className="panel" style={{ borderTopColor: "#FFD600" }}>
      <PanelClose />
      <h2>Achievements</h2>
      {ACHIEVEMENTS.map((a) => (
        <div key={a.id} className="list-item" style={{ borderLeftColor: a.color }}>
          <span className="list-icon">{a.icon}</span>
          <div>
            <strong>{a.title}</strong>
            <small>
              {a.issuer} · {a.date}
            </small>
          </div>
        </div>
      ))}
    </div>
  );
}

function BlogPanel() {
  return (
    <div className="panel" style={{ borderTopColor: "#F06292" }}>
      <PanelClose />
      <h2>Blog</h2>
      {BLOG_POSTS.map((b) => (
        <div key={b.id} className="list-item" style={{ borderLeftColor: b.color }}>
          <div>
            <strong>{b.title}</strong>
            <small>
              {b.category} · {b.date}
            </small>
            <p className="excerpt">{b.excerpt}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ContactPanel() {
  return (
    <div className="panel" style={{ borderTopColor: "#ff7438" }}>
      <PanelClose />
      <h2>Get in touch</h2>
      <p>I'd love to hear from you.</p>
      <div className="links">
        <a href={`mailto:${CONTACT.email}`}>✉ {CONTACT.email}</a>
        <a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
      </div>
    </div>
  );
}

function SkillsPanel() {
  return (
    <div className="panel" style={{ borderTopColor: "#51cf66" }}>
      <PanelClose />
      <h2>Skills</h2>
      <div className="tags">
        {SKILLS.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <p className="hint-text">Smash the blocks and pins — they're physical!</p>
    </div>
  );
}

export function Overlay() {
  const started = useGame((s) => s.started);
  const start = useGame((s) => s.start);
  const activeZone = useGame((s) => s.activeZone);
  const vehicleId = useGame((s) => s.vehicleId);
  const setVehicle = useGame((s) => s.setVehicle);

  return (
    <>
      <div className="vignette" />

      {!started && (
        <div className="intro">
          <h1>{PROFILE.name}</h1>
          <p>{PROFILE.tagline}</p>
          <div className="vehicle-picker">
            <span className="picker-label">CHOOSE YOUR RIDE</span>
            <div className="vehicle-options">
              {VEHICLES.map((v) => (
                <button
                  key={v.id}
                  className={
                    "vehicle-option" + (v.id === vehicleId ? " selected" : "")
                  }
                  onClick={() => setVehicle(v.id)}
                >
                  <span className="swatch" style={{ background: v.color }} />
                  <span>{v.name}</span>
                </button>
              ))}
            </div>
          </div>
          <button className="btn big" onClick={start}>
            START DRIVING
          </button>
          <div className="keys">
            <span className="kbd">W A S D</span> drive ·{" "}
            <span className="kbd">SPACE</span> brake ·{" "}
            <span className="kbd">R</span> reset
          </div>
        </div>
      )}

      {started && (
        <div className="hud">
          <span className="kbd">WASD</span> drive · <span className="kbd">SPACE</span>{" "}
          brake · <span className="kbd">R</span> reset
        </div>
      )}

      {started && activeZone?.startsWith("genai-") && (
        <ProjectPanel id={activeZone.replace("genai-", "")} />
      )}
      {started && activeZone?.startsWith("power-") && (
        <ProjectPanel id={activeZone.replace("power-", "")} />
      )}
      {started && activeZone === "about" && <AboutPanel />}
      {started && activeZone === "achievements" && <AchievementsPanel />}
      {started && activeZone === "blogs" && <BlogPanel />}
      {started && activeZone === "contact" && <ContactPanel />}
      {started && activeZone === "skills" && <SkillsPanel />}
    </>
  );
}
