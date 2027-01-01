import React, { useEffect, useRef, useState } from 'react';
import { motion} from 'framer-motion';
import {
  Shield,
  Terminal,
  Copy,
  Check,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Award,
  GraduationCap,
  Cpu,
  Network,
  Lock,
  Server,
  ChevronDown,
  Activity,
  LockKeyhole,
  Wifi,
} from 'lucide-react';

// 3D Interactive Network Topology Globe Canvas
function NetworkGlobe() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
    let height = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      height = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    };
    window.addEventListener('resize', handleResize);

    // Fibonacci sphere points
    const numNodes = 65;
    const nodes = [];
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < numNodes; i++) {
      const y = 1 - (i / (numNodes - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phi * i;
      nodes.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        isHub: i % 9 === 0,
      });
    }

    let angleX = 0.25;
    let angleY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
      targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let tick = 0;
    const render = () => {
      tick += 0.015;
      angleY += 0.0045 + targetMouseX * 0.015;
      angleX += (0.25 + targetMouseY - angleX) * 0.04;

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const r = Math.min(width, height) * 0.38;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.z * cosY + n.x * sinY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + n.y * sinX;
        const scale = 2.4 / (2.4 - z2);
        return {
          x: cx + x1 * r * scale,
          y: cy + y2 * r * scale,
          z: z2,
          scale,
          isHub: n.isHub,
        };
      });

      // Draw connections
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = r * 0.62;
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.28 * ((projected[i].z + projected[j].z + 2) / 4);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0.03, alpha)})`;
            ctx.lineWidth = (projected[i].isHub || projected[j].isHub ? 1.4 : 0.7) * window.devicePixelRatio;
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      projected
        .sort((a, b) => a.z - b.z)
        .forEach((p, idx) => {
          const alpha = Math.max(0.2, (p.z + 1.2) / 2.2);
          const nodeRadius = (p.isHub ? 4.2 : 2.1) * p.scale * window.devicePixelRatio;

          if (p.isHub) {
            const pulse = (Math.sin(tick * 2 + idx) + 1) / 2;
            ctx.beginPath();
            ctx.fillStyle = `rgba(16, 185, 129, ${0.18 + pulse * 0.25})`;
            ctx.arc(p.x, p.y, nodeRadius * (2 + pulse * 1.1), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.fillStyle = p.isHub
            ? `rgba(52, 211, 153, ${alpha})`
            : `rgba(56, 189, 248, ${alpha})`;
          ctx.arc(p.x, p.y, nodeRadius, 0, Math.PI * 2);
          ctx.fill();
        });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full pointer-events-none" />;
}

// 3D Perspective Tilt Card Component
function TiltCard({ children, className = '' }) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`,
      transition: 'transform 0.08s ease-out',
    });
    setGlow({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 1,
    });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.45s cubic-bezier(0.23, 1, 0.32, 1)',
    });
    setGlow((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className={`relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: glow.opacity,
          background: `radial-gradient(450px circle at ${glow.x}% ${glow.y}%, rgba(34, 211, 238, 0.14), transparent 55%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const EXPERIENCE = [
  {
    company: 'Orbit Techsol Pvt. Ltd.',
    role: 'Network Security Engineer',
    period: 'June 2026 - Present',
    duration: '7 months',
    location: 'Mumbai, Maharashtra, India',
    highlights: [
      'Fortinet firewall administration (FortiGate) and centralized FortiManager policy orchestration.',
      'Aruba enterprise switching configuration, segmentation, and maintenance.',
      'Proactive network monitoring and rapid troubleshooting of enterprise infrastructure.',
    ],
    tags: ['FortiGate', 'FortiManager', 'Aruba Switching', 'Network Monitoring'],
  },
  {
    company: 'Infrasentinel',
    role: 'Network Engineer',
    period: 'February 2025 - February 2026',
    duration: '1 year 1 month',
    location: 'Mumbai, Maharashtra, India',
    highlights: [
      'Hands-on LAN/WAN troubleshooting, routing, and switching operations.',
      'VLAN configuration and network segmentation for reliable connectivity.',
      'Continuous monitoring and incident resolution to maintain high uptime.',
    ],
    tags: ['LAN/WAN', 'Routing & Switching', 'VLAN', 'Troubleshooting'],
  },
];

const SKILLS = [
  { name: 'Fortinet / FortiGate', level: 92, icon: Shield, desc: 'Firewall policies, NAT, IPS, and threat protection.' },
  { name: 'FortiManager', level: 88, icon: Server, desc: 'Centralized policy deployment and device orchestration.' },
  { name: 'Aruba Switching', level: 86, icon: Network, desc: 'Enterprise L2/L3 switching, trunking, and access control.' },
  { name: 'Virtual Private Network (VPN)', level: 90, icon: Lock, desc: 'IPsec site-to-site and SSL remote access VPN tunnels.' },
  { name: 'VLAN & Segmentation', level: 88, icon: Cpu, desc: 'Zero-trust micro-segmentation and broadcast control.' },
  { name: 'Network Troubleshooting', level: 94, icon: Activity, desc: 'Packet analysis, LAN/WAN diagnostics, and root-cause fixes.' },
];

const CERTIFICATIONS = [
  {
    title: 'Cybersecurity Analyst Job Simulation',
    issuer: 'Tata Group',
    code: 'SEC-TATA-IAM',
  },
  {
    title: 'AWS Academy Graduate - Cloud Foundations',
    issuer: 'AWS Academy',
    code: 'AWS-CF-GRAD',
  },
  {
    title: 'Cyber Job Simulation',
    issuer: 'Deloitte Australia',
    code: 'DEL-CYBER-SIM',
  },
  {
    title: 'Google AI Essentials',
    issuer: 'Google',
    code: 'G-AI-ESSENTIALS',
  },
];

const EDUCATION = [
  {
    school: 'Universal College of Engineering',
    degree: 'Bachelor of Engineering (BE)',
    period: '2021 - 2025',
    detail: 'Information Technology & Network Infrastructure',
  },
  {
    school: 'Universal College of Engineering',
    degree: 'Bachelor of Engineering - BE, Information Technology',
    period: '2021',
    detail: 'Core foundations in computer networks and security systems',
  },
];

export default function App() {
  const [copied, setCopied] = useState(null);

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 cyber-grid">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-[#020617]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#overview" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-950/40 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-transform group-hover:scale-105">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold tracking-tight text-white">
                PANKAJ<span className="text-cyan-400"> JHA</span>
              </div>
              <div className="font-mono text-[10px] tracking-widest text-emerald-400/90">
                NETSEC ENGINEER
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#overview" className="hover:text-cyan-400 transition-colors">Overview</a>
            <a href="#experience" className="hover:text-cyan-400 transition-colors">Experience</a>
            <a href="#skills" className="hover:text-cyan-400 transition-colors">Skills</a>
            <a href="#certifications" className="hover:text-cyan-400 transition-colors">Certifications</a>
            <a href="#education" className="hover:text-cyan-400 transition-colors">Education</a>
            <a href="#contact" className="hover:text-cyan-400 transition-colors">Contact</a>
          </nav>

        <a
  href="https://mail.google.com/mail/?view=cm&fs=1&to=pankajjha7906@gmail.com&su=Portfolio%20Inquiry%20-%20Pankaj%20Jha"
  target="_blank"
  rel="noreferrer"
  className="flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300 transition hover:bg-cyan-500/20"
>
  <Mail className="h-4 w-4" />
  Email Me
</a>
        </div>
      </header>

      {/* Hero Section */}
      <section id="overview" className="relative mx-auto max-w-6xl px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-950/30 px-4 py-1.5 font-mono text-xs tracking-widest text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              ONLINE // NETWORK SECURED
            </div>

            <div className="space-y-3">
              <p className="font-mono text-sm tracking-widest text-cyan-400">
                &gt; HELLO, WORLD. I AM
              </p>
              <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
                Pankaj <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">Jha</span>
              </h1>
              <h2 className="text-2xl font-semibold text-cyan-200/90 sm:text-3xl">
                Network Security Engineer
              </h2>
            </div>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Dedicated Network Security Engineer specializing in Fortinet firewall administration,
              centralized FortiManager policy orchestration, Aruba enterprise switching, and resilient
              LAN/WAN architectures. Focused on zero-trust segmentation, VPN tunnel reliability, and
              proactive threat mitigation.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {['FortiGate', 'FortiManager', 'Aruba Switching', 'VLAN', 'VPN', 'Troubleshooting'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-700/80 bg-slate-900/80 px-3 py-1 font-mono text-xs text-cyan-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <a
                href="#experience"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
              >
                <Terminal className="h-4 w-4" />
                View Experience
              </a>
              <a
                href="https://www.linkedin.com/in/pankaj-jha-8177a6288"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
              >
                LinkedIn Profile
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Column: 3D Globe + Floating Status */}
<div className="relative lg:col-span-5 h-[380px] sm:h-[440px]">
  <div className="absolute inset-0   overflow-hidden">
    <NetworkGlobe />

    <div className="absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] text-cyan-400/80 uppercase tracking-widest">
      <span>TOPOLOGY // MESH-01</span>
      <span className="text-emerald-400">ENCRYPTED</span>
    </div>

    {/* Floating Chips */}
    <motion.div
      animate={{ y: [0, -9, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute top-16 right-5 flex items-center gap-2 rounded-full border border-cyan-500/40 bg-slate-900/90 px-3.5 py-1.5 font-mono text-xs text-cyan-300 shadow-lg backdrop-blur-md"
    >
      <LockKeyhole size={14} className="text-emerald-400" />
      Firewall
    </motion.div>

    <motion.div
      animate={{ y: [0, 9, 0] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-24 left-5 flex items-center gap-2 rounded-full border border-cyan-500/40 bg-slate-900/90 px-3.5 py-1.5 font-mono text-xs text-cyan-300 shadow-lg backdrop-blur-md"
    >
      <Wifi size={14} className="text-cyan-400" />
      Connectivity
    </motion.div>

    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/80 px-4 py-2.5 backdrop-blur-md">
      <div>
        <div className="font-mono text-[10px] text-slate-400 uppercase">Base Location</div>
        <div className="text-xs font-medium text-white flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-cyan-400" />
          Vasai Virar, MH, India
        </div>
      </div>
      <div className="text-right">
        <div className="font-mono text-[10px] text-slate-400 uppercase">Primary Stack</div>
        <div className="text-xs font-medium text-emerald-400">Fortinet & Aruba</div>
      </div>
    </div>
  </div>
</div>
        </div>

        <div className="mt-14 flex justify-center">
          <a
            href="#experience"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/80 text-slate-300 transition hover:border-cyan-400 hover:text-cyan-400 animate-bounce"
            aria-label="Scroll to experience"
          >
            <ChevronDown className="h-5 w-5" />
          </a>
        </div>
      </section>

      {/* Experience Section */}
      <section id="experience" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-center gap-3">
          <Briefcase className="h-6 w-6 text-cyan-400" />
          <h2 className="text-3xl font-bold tracking-tight text-white">Experience</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {EXPERIENCE.map((job) => (
            <TiltCard key={job.company} className="p-7">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-white">{job.role}</h3>
                  <p className="text-cyan-400 font-medium mt-0.5">{job.company}</p>
                </div>
                <span className="rounded-full border border-cyan-500/30 bg-cyan-950/40 px-3 py-1 font-mono text-xs text-cyan-300">
                  {job.duration}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400 font-mono">
                <span>{job.period}</span>
                <span>•</span>
                <span>{job.location}</span>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                {job.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-2">
                {job.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-center gap-3">
          <Cpu className="h-6 w-6 text-cyan-400" />
          <h2 className="text-3xl font-bold tracking-tight text-white">Core Technical Skills</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map(({ name, level, icon: Icon, desc }) => (
            <TiltCard key={name} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-400">{level}%</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">{name}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{desc}</p>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                  style={{ width: `${level}%` }}
                />
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Certifications Section */}
      <section id="certifications" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-center gap-3">
          <Award className="h-6 w-6 text-cyan-400" />
          <h2 className="text-3xl font-bold tracking-tight text-white">Certifications</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {CERTIFICATIONS.map((cert) => (
            <TiltCard key={cert.title} className="p-6 flex items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  {cert.issuer}
                </div>
                <h3 className="mt-1 text-base font-semibold text-white">{cert.title}</h3>
              </div>
              <span className="shrink-0 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 font-mono text-[10px] text-slate-400">
                {cert.code}
              </span>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Education Section */}
      <section id="education" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-center gap-3">
          <GraduationCap className="h-6 w-6 text-cyan-400" />
          <h2 className="text-3xl font-bold tracking-tight text-white">Education</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {EDUCATION.map((edu, idx) => (
            <TiltCard key={idx} className="p-6">
              <div className="font-mono text-xs text-cyan-400">{edu.period}</div>
              <h3 className="mt-2 text-lg font-bold text-white">{edu.school}</h3>
              <p className="mt-1 text-sm font-medium text-slate-200">{edu.degree}</p>
              <p className="mt-2 text-xs text-slate-400">{edu.detail}</p>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="mx-auto max-w-6xl px-6 pt-16 pb-24">
        <TiltCard className="p-8 sm:p-10 text-center">
          <h2 className="text-3xl font-bold text-white">Get In Touch</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-300">
            Open to discussing enterprise network security, firewall architectures, and engineering opportunities.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
  href="https://mail.google.com/mail/?view=cm&fs=1&to=pankajjha7906@gmail.com&su=Portfolio%20Inquiry%20-%20Pankaj%20Jha"
  target="_blank"
  rel="noreferrer"
  onClick={() => copyText('pankajjha7906@gmail.com', 'email')}
  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400"
>
  <Mail className="h-4 w-4 text-cyan-400" />
  pankajjha7906@gmail.com
  {copied === 'email' && <Check className="h-4 w-4 text-emerald-400" />}
</a>

<a
  href="tel:+917050548194"
  onClick={() => copyText('7050548194', 'phone')}
  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400"
>
  <Phone className="h-4 w-4 text-cyan-400" />
  +91 7050548194
  {copied === 'phone' && <Check className="h-4 w-4 text-emerald-400" />}
</a>

            <a
              href="https://www.linkedin.com/in/pankaj-jha-8177a6288"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              LinkedIn
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </TiltCard>
      </section>

      <footer className="border-t border-slate-800/70 py-8 text-center font-mono text-xs text-slate-500">
        © {new Date().getFullYear()} Pankaj Jha • Network Security Engineer • Vasai Virar, Maharashtra, India
      </footer>
    </div>
  );
}
