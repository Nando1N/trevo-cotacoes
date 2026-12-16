import Link from "next/link";
import { Marca } from "@/componentes/marca";

export default function NaoEncontrada() {
  return (
    <main className="aviso-inteiro">
      <div className="placa">
        <Marca tamanho={36} />
      </div>
      <h1>Esta página não existe</h1>
      <p>O endereço pode ter mudado ou vindo incompleto.</p>
      <Link className="botao" href="/">
        Ir para o início
      </Link>
    </main>
  );
}
