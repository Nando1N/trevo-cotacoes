import { Marca } from "@/componentes/marca";

export default function PropostaNaoEncontrada() {
  return (
    <main className="aviso-inteiro">
      <span className="placa">
        <Marca tamanho={44} />
      </span>
      <h1>Esta proposta não foi encontrada</h1>
      <p className="suave">Confira se o link chegou inteiro ou peça um novo para quem atende você.</p>
    </main>
  );
}
