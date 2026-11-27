import { Phone, Mail, Heart } from "lucide-react";
import contactData from "@/features/public/components/contact-me.json";
import { ThemeLogo } from "@/shared/components/common/ThemeLogo";

export default function SharedFooter() {
  const currentYear = new Date().getFullYear();

  const whatsappNumber = contactData["contact-me"].phone.replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;
  const emailUrl = `mailto:${contactData["contact-me"].email}`;

  return (
    <footer
      className="w-full border-t border-border/80 bg-surface/95 px-6 py-12 backdrop-blur-sm"
      role="contentinfo"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="mb-4 flex items-center gap-3 text-lg font-bold text-primary">
            <ThemeLogo
              alt="Logo Estuda Fácil"
              className="h-auto max-w-12"
            />
            <span className="tracking-tight text-text-primary">Estuda Fácil</span>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
            A plataforma definitiva para estudantes que buscam excelência
            acadêmica e organização pessoal.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-semibold text-text-primary">Produto</h4>
          {[
            "Novidades",
            "Metodologia",
          ].map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-text-secondary transition-colors hover:text-primary"
            >
              {link}
            </a>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-semibold text-text-primary">Legal</h4>
          {[
            "Privacidade",
            "Termos de Uso",
          ].map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-text-secondary transition-colors hover:text-primary"
            >
              {link}
            </a>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-sm font-semibold text-text-primary">
            {contactData["contact-me"].label}
          </h4>

          <div className="flex gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center rounded-2xl bg-bg-main p-3 text-text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-500 hover:text-white"
              aria-label="Falar no WhatsApp"
              title="Falar no WhatsApp"
            >
              <Phone size={20} />
            </a>
            <a
              href={emailUrl}
              className="group inline-flex items-center justify-center rounded-2xl bg-bg-main p-3 text-text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-white"
              aria-label="Enviar email"
              title="Enviar email"
            >
              <Mail size={20} />
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-border pt-8 text-center md:flex-row md:text-left">
        <p className="text-xs text-text-secondary">
          © {currentYear} Estuda Fácil - TCC em Técnico em Informática para a
          Internet.
        </p>
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          Feito com <Heart size={18} /> por Estudantes para Estudantes.
        </div>
      </div>
    </footer>
  );
}
