import { useNavigate } from "react-router";
import {
  GraduationCap,
  Target,
  Heart,
  Users,
  BookOpen,
  ClipboardList,
  FileText,
  ShieldCheck,
  Sparkles,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export function AboutPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: BookOpen,
      title: "Conteúdo de Qualidade",
      description:
        "Cursos, módulos e aulas organizados pelos professores da plataforma.",
    },
    {
      icon: Users,
      title: "Comunidade Ativa",
      description:
        "Estudantes e professores usam áreas diferentes, de acordo com seu perfil.",
    },
    {
      icon: ClipboardList,
      title: "Exercícios e tentativas",
      description:
        "Resolva questões, envie respostas e acompanhe suas tentativas.",
    },
    {
      icon: FileText,
      title: "Materiais de aula",
      description:
        "Acesse vídeos, links e arquivos anexados pelo professor.",
    },
  ];

  const values = [
    {
      icon: Target,
      title: "Missão",
      description:
        "Democratizar o acesso à educação de qualidade, tornando o conhecimento acessível a todos através de uma plataforma inovadora e intuitiva.",
    },
    {
      icon: Sparkles,
      title: "Visão",
      description:
        "Ser a plataforma de ensino online mais reconhecida e valorizada, transformando vidas através da educação e tecnologia.",
    },
    {
      icon: Heart,
      title: "Valores",
      description:
        "Excelência educacional, inovação constante, inclusão, transparência e compromisso genuíno com o sucesso de cada estudante.",
    },
  ];

  return (
    <div className="min-h-screen bg-bg-main">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-linear-to-br from-primary/10 via-bg-main to-bg-main">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary shadow-sm">
              <Sparkles size={16} />
              Sobre Nós
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
              Transformando o Futuro
              <br />
              <span className="text-primary">Através da Educação</span>
            </h1>
            <p className="mx-auto mb-8 max-w-3xl text-lg text-text-secondary sm:text-xl">
              Somos uma plataforma de ensino online dedicada a conectar
              estudantes e professores, oferecendo uma experiência de
              aprendizado moderna, acessível e eficaz.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <button
                onClick={() => navigate("/register")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-3 font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl"
              >
                Comece Gratuitamente
                <ArrowRight size={18} />
              </button>
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-8 py-3 font-semibold text-text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-surface-secondary hover:shadow-md"
              >
                <GraduationCap size={18} />
                Explorar Cursos
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface py-12">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <ShieldCheck className="shrink-0 text-primary" size={28} />
          <p className="text-text-secondary">Este é um projeto acadêmico em desenvolvimento. A quantidade de cursos, usuários e materiais depende do conteúdo cadastrado no ambiente.</p>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Nossos Pilares
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-text-secondary">
              Os princípios que guiam nossa jornada e definem quem somos
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={index}
                  className="group rounded-3xl border border-border bg-surface p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
                >
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                    <Icon size={28} />
                  </div>
                  <h3 className="mb-4 text-xl font-bold text-text-primary">
                    {value.title}
                  </h3>
                  <p className="text-text-secondary leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Por Que Escolher Nossa Plataforma?
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-text-secondary">
              Recursos desenvolvidos para proporcionar a melhor experiência de
              aprendizado
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-border bg-bg-main p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon size={24} />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-text-primary">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-text-secondary">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">
                <GraduationCap size={16} />
                Nossa História
              </div>
              <h2 className="mb-6 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
                Educação Acessível e de Qualidade para Todos
              </h2>
              <div className="space-y-4 text-text-secondary">
                <p className="leading-relaxed">
                  Nossa plataforma nasceu da visão de tornar a educação de
                  qualidade acessível a todos, independentemente de sua
                  localização ou situação econômica. Acreditamos que o
                  conhecimento é a chave para transformar vidas e construir um
                  futuro melhor.
                </p>
                <p className="leading-relaxed">
                  Com tecnologia de ponta e uma equipe dedicada de educadores
                  apaixonados, criamos um ambiente de aprendizado que combina o
                  melhor da educação tradicional com a flexibilidade e
                  inovação do ensino online.
                </p>
                <p className="leading-relaxed">
                  Hoje, milhares de estudantes em todo o país confiam em nossa
                  plataforma para alcançar seus objetivos educacionais e
                  profissionais. E estamos apenas começando.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {[
                  "Cursos organizados por módulos e aulas",
                  "Vídeos e materiais anexados às aulas",
                  "Exercícios com diferentes tipos de questão",
                  "Áreas específicas para estudantes e professores",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="shrink-0 w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                      <CheckCircle size={16} />
                    </div>
                    <span className="text-text-secondary">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square overflow-hidden rounded-4xl border border-border/70 bg-linear-to-br from-primary/20 to-primary/5 shadow-2xl shadow-primary/10">
                <div className="absolute inset-0 flex items-center justify-center">
                  <GraduationCap size={200} className="text-primary/20 drop-shadow-sm" />
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 max-w-xs rounded-2xl border border-border bg-surface p-6 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-text-primary">
                      Em evolução
                    </div>
                    <div className="text-sm text-text-secondary">
                      Projeto acadêmico
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-linear-to-br from-primary to-primary/80 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="mb-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Pronto para Começar sua Jornada?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-white/90">
            Crie seu acesso e conheça as funcionalidades disponíveis para o seu perfil.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={() => navigate("/register")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-8 py-3 font-semibold text-primary shadow-lg transition-all hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-xl"
            >
              Criar Conta Gratuita
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate("/login")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/30 bg-white/10 px-8 py-3 font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20"
            >
              Já Tenho Conta
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}