import { useNavigate } from "react-router";
import { ArrowRight, BookOpen, CheckCircle2, ClipboardList, FileText, GraduationCap, Layers3, PlayCircle, ShieldCheck, Users } from "lucide-react";
import { Button } from "react-aria-components";

const platformAreas = [
  { icon: BookOpen, title: "Aprendizado organizado", description: "Cursos divididos em módulos e aulas para você avançar com clareza." },
  { icon: ClipboardList, title: "Exercícios e tentativas", description: "Resolva questões, acompanhe tentativas e veja seu resultado quando disponível." },
  { icon: FileText, title: "Conteúdo de apoio", description: "Acesse vídeos, links e arquivos anexados às aulas pelo professor." },
  { icon: Users, title: "Espaços por perfil", description: "Estudantes, professores e administradores encontram ferramentas próprias." },
];

export function HomePage() {
  const navigate = useNavigate();
  const dashboardItems = [
    { icon: Layers3, title: "Módulos do curso", detail: "Conteúdo em sequência" },
    { icon: PlayCircle, title: "Aulas e vídeos", detail: "Aprenda no seu ritmo" },
    { icon: ClipboardList, title: "Exercícios", detail: "Pratique e envie respostas" },
  ];

  return (
    <div className="min-h-screen bg-bg-main">
      <section className="relative isolate overflow-hidden border-b border-border bg-surface">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary"><GraduationCap size={15} /> Plataforma acadêmica</span>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-6xl">Estude, pratique e acompanhe sua jornada em um só lugar.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">O Estuda Fácil conecta alunos e professores em uma experiência de ensino organizada por cursos, módulos, aulas e exercícios.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => navigate("/register")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary-hover">Criar minha conta <ArrowRight size={18} /></Button>
              <Button onClick={() => navigate("/features")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-bg-main px-6 py-3.5 font-semibold text-text-primary transition hover:border-primary/40 hover:text-primary">Conhecer a plataforma</Button>
            </div>
            <p className="mt-5 text-sm text-text-secondary">Projeto acadêmico em evolução. As funcionalidades exibidas refletem o estado atual do sistema.</p>
          </div>

          <div className="relative rounded-3xl border border-border bg-bg-main p-5 shadow-xl shadow-primary/5 sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-border pb-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-secondary">Dentro da plataforma</p><h2 className="mt-1 text-xl font-bold text-text-primary">Seu espaço de estudo</h2></div><div className="rounded-xl bg-primary/10 p-3 text-primary"><BookOpen size={24} /></div></div>
            <div className="space-y-3">{dashboardItems.map(({ icon: Icon, title, detail }) => <div key={title} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4"><span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Icon size={20} /></span><div><p className="font-semibold text-text-primary">{title}</p><p className="text-sm text-text-secondary">{detail}</p></div></div>)}</div>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={17} /> Estrutura pronta para acompanhar seu progresso</div>
          </div>
        </div>
      </section>
      <section className="border-b border-border py-16"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mb-9 max-w-2xl"><p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">O que já existe</p><h2 className="mt-2 text-3xl font-bold text-text-primary">Uma base real para ensinar e aprender</h2></div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{platformAreas.map(({ icon: Icon, title, description }) => <article key={title} className="rounded-2xl border border-border bg-surface p-5"><Icon className="mb-4 text-primary" size={24} /><h3 className="font-bold text-text-primary">{title}</h3><p className="mt-2 text-sm leading-relaxed text-text-secondary">{description}</p></article>)}</div></div></section>
      <section className="bg-surface py-16"><div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8"><div><div className="flex items-center gap-2 text-primary"><ShieldCheck size={20} /><span className="text-sm font-bold uppercase tracking-[0.14em]">Transparência</span></div><h2 className="mt-3 text-3xl font-bold text-text-primary">Sem números inventados, sem promessas fora do sistema.</h2><p className="mt-3 max-w-2xl text-text-secondary">Os conteúdos, cursos e resultados dependem do que estiver cadastrado pelos professores e administradores. O que ainda não está pronto aparece como desenvolvimento.</p></div><Button onClick={() => navigate("/about")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-primary px-5 py-3 font-semibold text-primary transition hover:bg-primary/10">Sobre o projeto <ArrowRight size={17} /></Button></div></section>
    </div>
  );
}
