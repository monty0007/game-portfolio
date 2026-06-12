import { Text, Float } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import {
  PROFILE,
  GENAI_PROJECTS,
  POWER_PROJECTS,
  SKILLS,
  THEME,
} from "../config";
import { useGame, type ZoneId } from "../store";

const FONT = "/fonts/baloo.woff";

function ZoneSensor({
  zone,
  position,
  size,
}: {
  zone: ZoneId;
  position: [number, number, number];
  size: [number, number, number];
}) {
  const setZone = useGame((s) => s.setZone);
  return (
    <CuboidCollider
      sensor
      position={position}
      args={size}
      onIntersectionEnter={({ other }) => {
        if (other.rigidBodyObject?.name === "car") setZone(zone);
      }}
    />
  );
}

function Billboard({
  position,
  rotation = [0, 0, 0],
  title,
  color,
  zone,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  color: string;
  zone: ZoneId;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* posts */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh castShadow position={[-2.2, 1.5, 0]}>
          <boxGeometry args={[0.25, 3, 0.25]} />
          <meshStandardMaterial color="#8a6f55" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[2.2, 1.5, 0]}>
          <boxGeometry args={[0.25, 3, 0.25]} />
          <meshStandardMaterial color="#8a6f55" roughness={0.9} />
        </mesh>
      </RigidBody>
      {/* panel */}
      <mesh castShadow position={[0, 3.6, 0]}>
        <boxGeometry args={[5.4, 2.4, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, 3.6, 0.1]}>
        <boxGeometry args={[5.0, 2.0, 0.02]} />
        <meshStandardMaterial color="#fff7e8" roughness={0.6} />
      </mesh>
      <Text
        font={FONT}
        position={[0, 3.6, 0.13]}
        fontSize={0.55}
        color={THEME.text}
        anchorX="center"
        anchorY="middle"
        maxWidth={4.6}
        textAlign="center"
      >
        {title}
      </Text>
      <Text
        font={FONT}
        position={[0, 0.14, 2.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.42}
        color={THEME.text}
        anchorX="center"
      >
        DRIVE HERE ↓
      </Text>
      {/* sensor pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
        <circleGeometry args={[2.6, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.35} />
      </mesh>
      <ZoneSensor zone={zone} position={[0, 2, 0]} size={[3.4, 2, 3.4]} />
    </group>
  );
}

/** ground-painted direction hint */
function Hint({
  text,
  position,
  rotZ,
}: {
  text: string;
  position: [number, number, number];
  rotZ: number;
}) {
  return (
    <Text
      font={FONT}
      position={position}
      rotation={[-Math.PI / 2, 0, rotZ]}
      fontSize={0.9}
      color={THEME.text}
      anchorX="center"
    >
      {text}
    </Text>
  );
}

/** wooden signpost with stacked direction arrows (start plaza) */
function Signpost({
  position,
  signs,
}: {
  position: [number, number, number];
  signs: { text: string; rotY: number; color: string }[];
}) {
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh castShadow position={[0, 1.9, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 3.8, 8]} />
          <meshStandardMaterial color="#8a6f55" roughness={0.9} />
        </mesh>
      </RigidBody>
      {signs.map((s, i) => (
        <group key={i} position={[0, 3.3 - i * 0.62, 0]} rotation={[0, s.rotY, 0]}>
          <mesh castShadow position={[1.05, 0, 0]}>
            <boxGeometry args={[2.1, 0.5, 0.08]} />
            <meshStandardMaterial color={s.color} roughness={0.6} />
          </mesh>
          <Text
            font={FONT}
            position={[1.05, 0, 0.06]}
            fontSize={0.26}
            color="#fff7e8"
            anchorX="center"
            anchorY="middle"
          >
            {s.text} →
          </Text>
        </group>
      ))}
    </group>
  );
}

/** gentle drive-up ramp onto a raised pavement plot (prevents curb-launch flips).
 *  Place at the plot edge; local +z points INTO the plot (high side). */
function CurbRamp({
  position,
  rotY = 0,
  width = 6,
}: {
  position: [number, number, number];
  rotY?: number;
  width?: number;
}) {
  const rise = 0.48; // plot slab height
  const run = 3.2; // slope length → ~8.5°, all four wheels climb smoothly
  const hyp = Math.hypot(run, rise);
  const angle = Math.atan2(rise, run);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <RigidBody type="fixed" colliders="cuboid" friction={1.1}>
        <mesh
          receiveShadow
          position={[0, rise / 2, -run / 2]}
          rotation={[-angle, 0, 0]}
        >
          <boxGeometry args={[width, 0.12, hyp]} />
          <meshStandardMaterial color="#c5cad6" roughness={0.9} />
        </mesh>
      </RigidBody>
    </group>
  );
}

/** painted zone pad with a floating label */
function ZonePad({
  position,
  label,
  color,
  zone,
  radius = 4,
  labelRotY = 0,
}: {
  position: [number, number, number];
  label: string;
  color: string;
  zone: ZoneId;
  radius?: number;
  labelRotY?: number;
}) {
  return (
    <group position={position}>
      <Float floatIntensity={0.5} rotationIntensity={0.06} speed={2}>
        <Text
          font={FONT}
          position={[0, 3.4, 0]}
          rotation={[0, labelRotY, 0]}
          fontSize={1}
          color={color}
          anchorX="center"
          outlineWidth={0.05}
          outlineColor={THEME.text}
        >
          {label}
        </Text>
      </Float>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
        <circleGeometry args={[radius, 36]} />
        <meshStandardMaterial color={color} transparent opacity={0.3} />
      </mesh>
      <ZoneSensor zone={zone} position={[0, 2, 0]} size={[radius + 0.5, 2, radius + 0.5]} />
    </group>
  );
}

export function Zones() {
  return (
    <>
      {/* ── start plaza: big name + signpost ── */}
      <Float floatIntensity={0.3} rotationIntensity={0.05} speed={2}>
        <Text
          font={FONT}
          position={[0, 3.6, 8]}
          rotation={[0, Math.PI, 0]}
          fontSize={1.2}
          lineHeight={1.05}
          textAlign="center"
          color={THEME.accent}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.05}
          outlineColor={THEME.text}
        >
          {PROFILE.name.replace(" ", "\n")}
        </Text>
      </Float>
      <Text
        font={FONT}
        position={[0, 1.9, 8]}
        rotation={[0, Math.PI, 0]}
        fontSize={0.55}
        color={THEME.text}
        anchorX="center"
      >
        {PROFILE.tagline}
      </Text>
      <Text
        font={FONT}
        position={[0, 0.14, 4.5]}
        rotation={[-Math.PI / 2, 0, Math.PI]}
        fontSize={0.5}
        color={THEME.text}
        anchorX="center"
      >
        {PROFILE.subtitle}
      </Text>
      <Signpost
        position={[5.5, 0, 11]}
        signs={[
          { text: "GENAI LAB", rotY: -Math.PI / 2, color: "#FF6B35" },
          { text: "POWER PLATFORM", rotY: Math.PI / 2, color: "#742774" },
          { text: "RACE + TROPHIES", rotY: 0, color: "#0078D4" },
          { text: "BLOG BEACH", rotY: -Math.PI / 2, color: "#F06292" },
          { text: "CONTACT", rotY: Math.PI, color: "#ff7438" },
        ]}
      />

      {/* direction hints painted on the roads */}
      <Hint text="GENAI PROJECTS →" position={[32, 0.24, 16]} rotZ={Math.PI / 2} />
      <Hint text="POWER PLATFORM →" position={[-32, 0.24, 16]} rotZ={-Math.PI / 2} />
      <Hint text="CONTACT + ABOUT →" position={[-24, 0.24, -40]} rotZ={Math.PI} />
      <Hint text="RACE + ACHIEVEMENTS →" position={[-8, 0.24, 58]} rotZ={0} />
      <Hint text="BLOG BEACH →" position={[60, 0.24, 16]} rotZ={Math.PI / 2} />
      <Hint text="PLAYGROUND →" position={[-24, 0.24, -28]} rotZ={Math.PI} />

      {/* ── GenAI projects plaza (east end of the main road) ── */}
      <Text
        font={FONT}
        position={[80, 0.14, 20]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.4}
        color="#FF6B35"
        anchorX="center"
      >
        GENAI LAB
      </Text>
      <Billboard position={[76, 0, 26]} rotation={[0, Math.PI, 0]} title={GENAI_PROJECTS[0].title} color={GENAI_PROJECTS[0].color} zone="genai-oryn" />
      <Billboard position={[90, 0, 16]} rotation={[0, -Math.PI / 2, 0]} title={GENAI_PROJECTS[1].title} color={GENAI_PROJECTS[1].color} zone="genai-reeltrace" />
      <Billboard position={[76, 0, 6]} rotation={[0, 0, 0]} title={GENAI_PROJECTS[2].title} color={GENAI_PROJECTS[2].color} zone="genai-yojana" />
      <Billboard position={[64, 0, 26]} rotation={[0, Math.PI, 0]} title={GENAI_PROJECTS[3].title} color={GENAI_PROJECTS[3].color} zone="genai-azurecalc" />
      <Billboard position={[64, 0, 6]} rotation={[0, 0, 0]} title={GENAI_PROJECTS[4].title} color={GENAI_PROJECTS[4].color} zone="genai-mspulse" />
      <Billboard position={[52, 0, 26]} rotation={[0, Math.PI, 0]} title={GENAI_PROJECTS[5].title} color={GENAI_PROJECTS[5].color} zone="genai-triviarena" />

      {/* ── Power Platform plaza (west end of the main road) ── */}
      <Text
        font={FONT}
        position={[-80, 0.14, 20]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.4}
        color="#742774"
        anchorX="center"
      >
        POWER PLATFORM
      </Text>
      <Billboard position={[-70, 0, 26]} rotation={[0, Math.PI, 0]} title={POWER_PROJECTS[0].title} color={POWER_PROJECTS[0].color} zone="power-powerquote" />
      <Billboard position={[-86, 0, 26]} rotation={[0, Math.PI, 0]} title={POWER_PROJECTS[1].title} color={POWER_PROJECTS[1].color} zone="power-reportix" />
      <Billboard position={[-70, 0, 2]} rotation={[0, 0, 0]} title={POWER_PROJECTS[2].title} color={POWER_PROJECTS[2].color} zone="power-inspectiq" />
      <Billboard position={[-86, 0, 2]} rotation={[0, 0, 0]} title={POWER_PROJECTS[3].title} color={POWER_PROJECTS[3].color} zone="power-bizforge" />
      <Billboard position={[-98, 0, 14]} rotation={[0, Math.PI / 2, 0]} title={POWER_PROJECTS[4].title} color={POWER_PROJECTS[4].color} zone="power-flows" />

      {/* ── skills playground (beside the south road) ── */}
      <Text
        font={FONT}
        position={[-44, 0.14, -38]}
        rotation={[-Math.PI / 2, 0, Math.PI]}
        fontSize={1.2}
        color={THEME.accent}
        anchorX="center"
      >
        PLAYGROUND
      </Text>
      <ZoneSensor zone="skills" position={[-44, 2, -48]} size={[8, 2, 8]} />
      {SKILLS.map((skill, i) => {
        const angle = (i / SKILLS.length) * Math.PI * 2;
        return (
          <Text
            key={skill}
            font={FONT}
            position={[-44 + Math.cos(angle) * 8, 0.14, -48 + Math.sin(angle) * 8]}
            rotation={[-Math.PI / 2, 0, Math.PI]}
            fontSize={0.7}
            color={THEME.text}
            anchorX="center"
          >
            {skill}
          </Text>
        );
      })}

      {/* ── about me (pavement plot beside the main road, near spawn) ── */}
      <ZonePad position={[16, 0.5, 16]} label="ABOUT ME" color="#00A1FF" zone="about" radius={3} labelRotY={Math.PI} />
      {/* drive-up ramps so the curb doesn't launch/flip the car */}
      <CurbRamp position={[16, 0, 12]} rotY={0} />
      <CurbRamp position={[20, 0, 16]} rotY={-Math.PI / 2} />
      <CurbRamp position={[16, 0, 28]} rotY={Math.PI} />

      {/* ── achievements (race-track entrance) ── */}
      <ZonePad position={[-8, 0, 110]} label="🏆 ACHIEVEMENTS" color="#FFD600" zone="achievements" radius={4} labelRotY={Math.PI} />

      {/* ── blog beach (east shore) ── */}
      <ZonePad position={[106, 0, 40]} label="BLOG BEACH" color="#F06292" zone="blogs" radius={4.5} labelRotY={-Math.PI / 2} />

      {/* ── contact plaza (south, around the fountain) ── */}
      <Text
        font={FONT}
        position={[-24, 0.14, -66]}
        rotation={[-Math.PI / 2, 0, Math.PI]}
        fontSize={1.4}
        color={THEME.accent}
        anchorX="center"
      >
        CONTACT
      </Text>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-24, 0.11, -80]}>
        <circleGeometry args={[5, 40]} />
        <meshStandardMaterial color={THEME.accent} transparent opacity={0.25} />
      </mesh>
      <ZoneSensor zone="contact" position={[-24, 2, -80]} size={[6.5, 2, 6.5]} />
    </>
  );
}
