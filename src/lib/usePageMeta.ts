import { useEffect } from 'react';
import { findTool } from '@/lib/tools';

const DEFAULT = {
  title: 'ToolBox — Ferramentas gratuitas para o dia a dia',
  description:
    'Conversor de arquivos, removedor de fundo, gerador de QR Code, criador de currículos e compressor de imagens. Grátis, sem cadastro, direto no navegador.',
};

export function usePageMeta(path: string) {
  useEffect(() => {
    const tool = findTool(path.replace(/^\//, ''));
    const title = tool ? `${tool.name} — ToolBox` : DEFAULT.title;
    const description = tool
      ? `${tool.description} Ferramenta 100% gratuita, sem cadastro.`
      : DEFAULT.description;

    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);

    let og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute('content', title);
  }, [path]);
}
