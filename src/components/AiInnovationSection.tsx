import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Layers, ShieldCheck } from 'lucide-react';

interface NeuralNode {
  x: number;
  y: number;
  type: 'blue' | 'green';
}

const NODES: NeuralNode[] = [
  { x: 0.14, y: 0.26, type: 'blue' },
  { x: 0.14, y: 0.52, type: 'green' },
  { x: 0.14, y: 0.78, type: 'blue' },
  { x: 0.42, y: 0.2, type: 'green' },
  { x: 0.42, y: 0.44, type: 'blue' },
  { x: 0.42, y: 0.68, type: 'blue' },
  { x: 0.42, y: 0.86, type: 'green' },
  { x: 0.7, y: 0.3, type: 'blue' },
  { x: 0.7, y: 0.56, type: 'green' },
  { x: 0.7, y: 0.78, type: 'blue' },
  { x: 0.9, y: 0.5, type: 'blue' },
];

const CONNECTIONS: Array<[number, number]> = [
  [0, 3], [0, 4],
  [1, 3], [1, 4], [1, 5],
  [2, 5], [2, 6],
  [3, 7], [3, 8],
  [4, 7], [4, 8], [4, 9],
  [5, 8], [5, 9],
  [6, 9],
  [7, 10], [8, 10], [9, 10],
];

const CAPABILITIES = [
  {
    icon: Cpu,
    bg: 'bg-[#E8F0FE] text-[#4285F4]',
    title: 'Workflow Automation',
    detail:
      'Automate repetitive intake triage, enquiry routing, and structured reporting while keeping human sign-off.',
  },
  {
    icon: Layers,
    bg: 'bg-[#E6F4EA] text-[#188038]',
    title: 'Grounded Business AI',
    detail:
      'Connect AI capabilities strictly to verified company knowledge and server-side endpoints—never guessing prices or policies.',
  },
  {
    icon: ShieldCheck,
    bg: 'bg-[#FEF7E0] text-[#B06000]',
    title: 'Secure Data Boundaries',
    detail:
      'API credentials, validation checks, and access rules remain protected on the server side.',
  },
];

export function AiInnovationSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);

      // Clean architectural grid on soft background
      ctx.strokeStyle = 'rgba(218, 220, 224, 0.55)';
      ctx.lineWidth = 1;
      for (let x = 40; x < w; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 40; y < h; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Pipeline connections
      for (let i = 0; i < CONNECTIONS.length; i++) {
        const [aIdx, bIdx] = CONNECTIONS[i];
        const a = NODES[aIdx];
        const b = NODES[bIdx];
        const ax = a.x * w;
        const ay = a.y * h;
        const bx = b.x * w;
        const by = b.y * h;

        ctx.strokeStyle =
          a.type === 'green' || b.type === 'green'
            ? 'rgba(24, 128, 56, 0.25)'
            : 'rgba(66, 133, 244, 0.26)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        if (!mediaQuery.matches) {
          const progress = (t * 0.35 + i * 0.17) % 1;
          const px = ax + (bx - ax) * progress;
          const py = ay + (by - ay) * progress;
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = i % 3 === 0 ? '#188038' : '#4285F4';
          ctx.fill();
        }
      }

      // Nodes
      for (const node of NODES) {
        const nx = node.x * w;
        const ny = node.y * h;
        ctx.beginPath();
        ctx.arc(nx, ny, 12, 0, Math.PI * 2);
        ctx.fillStyle =
          node.type === 'green'
            ? 'rgba(230, 244, 234, 0.95)'
            : 'rgba(232, 240, 254, 0.95)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = node.type === 'green' ? '#188038' : '#4285F4';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };

    const loop = () => {
      if (!mediaQuery.matches) {
        t += 0.014;
      }
      render();
      if (!mediaQuery.matches) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    loop();
    const onMotionChange = () => {
      window.cancelAnimationFrame(rafId);
      loop();
    };
    mediaQuery.addEventListener('change', onMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      mediaQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <section className="border-y border-[#DADCE0] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#188038]">
              AI Innovation
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
              Practical AI &amp; Smart Automation
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5F6368]">
              QuettaSoft helps organizations adopt AI thoughtfully—automating
              repetitive tasks, organizing information, and enhancing customer
              workflows with clear data safeguards.
            </p>

            <div className="mt-7 space-y-4">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="flex items-start gap-4 rounded-xl border border-[#DADCE0] bg-[#F8FAFD] p-4"
                  >
                    <div className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${cap.bg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#202124]">
                        {cap.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5F6368]">
                        {cap.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7">
              <Link
                to="/services/ai-integration-automation"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors"
              >
                <span>Explore AI Integration &amp; Automation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              className="g-card relative h-[320px] sm:h-[380px] overflow-hidden rounded-2xl"
              style={{
                background:
                  'linear-gradient(135deg, #F8FAFD 0%, #E8F0FE 55%, #E6F4EA 100%)',
              }}
            >
              <canvas
                ref={canvasRef}
                aria-label="Clean neural workflow diagram showing blue and green AI automation nodes"
                className="block h-full w-full"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[#DADCE0] bg-white/95 px-5 py-3 text-xs">
                <span className="font-semibold text-[#174EA6]">
                  AI Automation Pipeline
                </span>
                <span className="text-[#5F6368]">
                  Structured Routing · Server-Protected
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
