import ToolPage from '@/components/ToolPage';

export default function Privacy() {
  return (
    <ToolPage
      title="Política de privacidade"
      description="Como o ToolBox trata (ou melhor, não trata) os seus dados."
    >
      <div className="card-surface space-y-6 p-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:p-8">
        <section>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Nós não recebemos seus arquivos
          </h2>
          <p className="mt-2">
            Todas as ferramentas do ToolBox funcionam diretamente no seu navegador. As imagens que
            você converte, comprime ou das quais remove o fundo, assim como os textos do currículo
            e os links dos QR Codes, são processados no seu próprio dispositivo e nunca são
            enviados para nossos servidores. Quando você fecha ou recarrega a página, os dados somem
            da memória.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Modelo de inteligência artificial
          </h2>
          <p className="mt-2">
            A ferramenta de remoção de fundo usa um modelo de IA de código aberto. Para que ele
            funcione, o arquivo do modelo (e não a sua imagem) é baixado uma única vez de um CDN
            público e fica guardado no cache do navegador. Sua imagem permanece sempre no seu
            dispositivo durante o processamento.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Preferências salvas no seu navegador
          </h2>
          <p className="mt-2">
            Guardamos apenas uma informação localmente: a sua escolha entre tema claro e escuro.
            Essa preferência fica no seu navegador e não sai dele.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Sem cadastro, sem cookies de rastreamento
          </h2>
          <p className="mt-2">
            O ToolBox não exige conta e não usa cookies próprios de rastreamento. Se, no futuro,
            exibirmos anúncios do Google AdSense, o Google poderá usar cookies para personalizar as
            publicidades conforme a própria política do Google, e essa seção será atualizada.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Dados de uso anônimos
          </h2>
          <p className="mt-2">
            Podemos medir, de forma agregada e anônima, quantas vezes cada ferramenta é acessada,
            para saber o que melhorar. Nenhum dado pessoal é coletado para isso.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Contato</h2>
          <p className="mt-2">
            Em caso de dúvida sobre esta política, entre em contato pelo canal de atendimento
            indicado no site.
          </p>
        </section>
      </div>
    </ToolPage>
  );
}
