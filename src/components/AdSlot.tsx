interface AdSlotProps {
  id?: string;
}

/**
 * Espaço reservado para anúncios. Nenhum código de anúncio é carregado
 * hoje — quando a conta do Google AdSense for aprovada, basta substituir
 * o conteúdo interno deste componente pelas tags <ins> do AdSense.
 */
export default function AdSlot({ id }: AdSlotProps) {
  return (
    <div id={id} className="ad-slot" aria-hidden="true">
      Espaço reservado para publicidade
    </div>
  );
}
