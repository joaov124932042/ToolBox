import type { LucideIcon } from 'lucide-react';
import {
  FileImage,
  Scissors,
  QrCode,
  FileText,
  Minimize2,
  KeyRound,
} from 'lucide-react';

export interface ToolMeta {
  slug: string;
  name: string;
  icon: LucideIcon;
  tagline: string;
  description: string;
  accent: string;
}

export const TOOLS: ToolMeta[] = [
  {
    slug: 'conversor',
    name: 'Conversor de arquivos',
    icon: FileImage,
    tagline: 'JPG, PNG, WebP e PDF',
    description:
      'Converta imagens entre JPG, PNG e WebP ou junte várias imagens em um único PDF. Prévia antes de converter.',
    accent: 'from-blue-500 to-cyan-400',
  },
  {
    slug: 'removedor-fundo',
    name: 'Removedor de fundo',
    icon: Scissors,
    tagline: 'Fundo transparente com IA',
    description:
      'Remova o fundo de fotos automaticamente com inteligência artificial que roda no seu próprio navegador.',
    accent: 'from-violet-500 to-fuchsia-400',
  },
  {
    slug: 'gerador-qrcode',
    name: 'Gerador de QR Code',
    icon: QrCode,
    tagline: 'Links e textos personalizados',
    description:
      'Crie QR Codes para links e textos com cores e tamanho personalizados. Prévia em tempo real e download em PNG.',
    accent: 'from-emerald-500 to-teal-400',
  },
  {
    slug: 'criador-curriculo',
    name: 'Criador de currículos',
    icon: FileText,
    tagline: '3 modelos profissionais',
    description:
      'Monte um currículo completo com prévia em tempo real e exporte em PDF. Sem cadastro, sem complicação.',
    accent: 'from-amber-500 to-orange-400',
  },
  {
    slug: 'compressor-imagens',
    name: 'Compressor de imagens',
    icon: Minimize2,
    tagline: 'Menos peso, mesma qualidade',
    description:
      'Reduza o tamanho de JPG, PNG e WebP com controle de qualidade e veja a porcentagem de economia.',
    accent: 'from-rose-500 to-pink-400',
  },
  {
    slug: 'gerador-senhas',
    name: 'Gerador de senhas',
    icon: KeyRound,
    tagline: 'Senhas fortes e aleatórias',
    description:
      'Crie senhas seguras com o tamanho e os tipos de caracteres que você quiser. Geradas no seu navegador e copiadas com um clique.',
    accent: 'from-indigo-500 to-blue-400',
  },
];

export function findTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
