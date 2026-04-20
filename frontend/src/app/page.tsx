"use client";

import React from 'react';
import { motion } from 'motion/react';
import { Play, Terminal, CheckCircle2, Zap, Cpu, Server } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden hero-gradient pt-16">
        <div className="absolute inset-0 z-0 opacity-40">
          <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-5xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant/10 mb-8">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="text-[0.6875rem] font-medium uppercase tracking-widest text-on-surface-variant">Kinetic Engine V2.4 Active</span>
          </div>

          <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-on-surface mb-6 leading-[0.9] text-glow">
            Make Every<br />Frame Matter
          </h1>

          <p className="text-on-surface-variant text-lg md:text-xl max-w-2xl mx-auto mb-10 font-light leading-relaxed">
            Transform cinematic sequences with sentient frame interpolation. From 24fps heritage to 120fps liquid reality.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login" className="px-8 py-4 bg-gradient-to-br from-primary to-primary-dim text-on-primary-fixed font-bold rounded-md hover:shadow-[0_0_20px_rgba(184,159,255,0.3)] transition-all active:scale-95 duration-200">
              Get Started
            </Link>
            <button className="px-8 py-4 bg-surface-container-highest text-on-surface font-semibold rounded-md border border-outline-variant/10 hover:bg-surface-bright transition-all active:scale-95 flex items-center gap-2">
              <Terminal size={18} />
              View API Docs
            </button>
          </div>
        </motion.div>

        {/* Hero Visual: Split Screen Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="relative mt-20 w-full max-w-6xl aspect-video rounded-xl overflow-hidden shadow-2xl border border-outline-variant/10 group"
        >
          <img
            className="w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop"
            alt="Cinematic landscape"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 flex">
            <div className="w-1/2 h-full border-r border-primary/50 relative">
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-md text-[0.6875rem] tracking-widest uppercase font-bold text-white">Source: 24 FPS</div>
            </div>
            <div className="w-1/2 h-full relative">
              <div className="absolute top-4 right-4 bg-primary/20 backdrop-blur-md px-3 py-1 rounded-md text-[0.6875rem] tracking-widest uppercase font-bold text-primary">FrameGen: 120 FPS</div>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 glass-panel px-6 py-3 rounded-full flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[0.6rem] uppercase tracking-widest text-on-surface-variant">Processing Speed</span>
              <span className="text-sm font-bold text-primary">0.4ms / Frame</span>
            </div>
            <div className="w-px h-8 bg-outline-variant/20"></div>
            <div className="flex flex-col">
              <span className="text-[0.6rem] uppercase tracking-widest text-on-surface-variant">Quality Mode</span>
              <span className="text-sm font-bold text-secondary">Ultra-Optical</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Bento Grid */}
      <section className="py-32 px-8 max-w-7xl mx-auto">
        <div className="mb-20 text-center md:text-left">
          <h2 className="text-3xl font-bold tracking-tight mb-4 text-white">Advanced Kinetic Pipeline</h2>
          <div className="w-16 h-1 bg-primary rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Zap size={24} />}
            title="Diffusion-Based"
            description="Our proprietary diffusion model predicts intermediate frames with pixel-perfect accuracy, eliminating ghosting artifacts seen in legacy algorithms."
            color="primary"
          />
          <FeatureCard
            icon={<Play size={24} />}
            title="4K Upscaling"
            description="Integrated super-resolution layers upscale source footage to 4K while simultaneously interpolating motion for a transformative visual experience."
            color="secondary"
          />
          <FeatureCard
            icon={<Server size={24} />}
            title="Cloud GPU Clusters"
            description="Distributed processing across H100 GPU clusters ensures your renders are completed in minutes, not hours. Scale up as your production demands."
            color="tertiary"
          />
        </div>
      </section>

      {/* Tech Specs Section */}
      <section className="py-24 bg-surface-container-low relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-8 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-sm font-medium uppercase tracking-[0.2em] text-primary mb-6 block">Infrastructure</span>
            <h2 className="text-4xl font-bold tracking-tight mb-8 text-white">Designed for Scale</h2>

            <div className="space-y-8">
              <TechItem
                icon={<CheckCircle2 className="text-primary" />}
                title="Powered by Stable Video Diffusion"
                description="Utilizing the latest breakthroughs in temporal consistency and motion vector analysis."
              />
              <TechItem
                icon={<Cpu className="text-primary" />}
                title="NVIDIA H100 Architecture"
                description="Industry-leading compute power for real-time inference and high-batch rendering tasks."
              />
              <TechItem
                icon={<Terminal className="text-primary" />}
                title="Native API Support"
                description="Integrate directly into your post-production workflow with our robust Python and JS SDKs."
              />
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square bg-gradient-to-tr from-surface-container-highest to-surface-container rounded-3xl p-1 border border-outline-variant/10 shadow-2xl">
              <div className="w-full h-full bg-surface-container-lowest rounded-[1.25rem] p-6 font-mono text-xs overflow-hidden">
                <div className="flex gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-error"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <pre className="text-primary-dim opacity-80 overflow-x-auto">
                  {`POST /api/v1/interpolate {
  "source": "gs://bucket/raw_24fps.mp4",
  "target_fps": 120,
  "engine": "diffusion-xl-v4",
  "upscale": {
    "enabled": true,
    "factor": 2.0,
    "denoise": 0.15
  },
  "callback": "https://hooks.yourdomain.com/render"
}

// Response from FrameGen Cluster
{
  "job_id": "fg_82x_kinetic_pulse",
  "status": "initializing",
  "nodes_allocated": 8,
  "estimated_time": "142s"
}`}
                </pre>
              </div>
            </div>
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -z-10"></div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-8 text-center">
        <div className="max-w-3xl mx-auto glass-panel p-16 rounded-3xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent"></div>
          <h2 className="text-4xl font-black tracking-tight mb-6 relative z-10">Ready to accelerate your visual story?</h2>
          <p className="text-on-surface-variant mb-10 text-lg relative z-10">Join 1,000+ studios using FrameGen AI to redefine visual fidelity.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
            <Link href="/login" className="px-10 py-4 bg-primary text-on-primary-fixed font-bold rounded-md hover:scale-105 transition-all inline-block">Start Free Trial</Link>
            <button className="px-10 py-4 bg-white/5 backdrop-blur-md text-white border border-white/10 rounded-md hover:bg-white/10 transition-all">Talk to Sales</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { icon: React.ReactNode, title: string, description: string, color: string }) {
  const colorClasses: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    tertiary: "bg-tertiary/10 text-tertiary",
  };

  return (
    <div className="glass-panel p-8 rounded-xl flex flex-col gap-6 hover:translate-y-[-4px] transition-all duration-300">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
        {icon}
      </div>
      <div>
        <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
        <p className="text-on-surface-variant text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function TechItem({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="mt-1">{icon}</div>
      <div>
        <h4 className="text-lg font-semibold text-white">{title}</h4>
        <p className="text-on-surface-variant text-sm">{description}</p>
      </div>
    </div>
  );
}
