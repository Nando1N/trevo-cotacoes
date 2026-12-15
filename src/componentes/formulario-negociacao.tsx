"use client";

import { useEffect, useRef, useState } from "react";
import type { Tables } from "@/banco/tipos";
import { celular, centavosDe, ESTADOS, TIPOS } from "@/formato";
import { normalizar } from "@/motor/veiculos";
import { type Acao, Campo, Dinheiro, Formulario } from "./formulario";

type Opcao = { code: string; name: string };
type Base = { id: string; nome: string; regionais: number };

async function buscar<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url);
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

const endereco = (rota: string, q: Record<string, string | undefined>) =>
  `/api/${rota}?${new URLSearchParams(Object.entries(q).filter((p): p is [string, string] => !!p[1]))}`;

const achar = (opcoes: Opcao[], texto: string) => opcoes.find((o) => normalizar(o.name) === normalizar(texto));

/** Busca na FIPE e cai para a nossa lista quando ela não responde. */
async function sugerir(q: { tipo: string; marca?: string }, nomeDaMarca?: string) {
  const daFipe = !nomeDaMarca || q.marca ? await buscar<Opcao[]>(endereco("fipe", q)) : null;
  if (daFipe) return { lista: daFipe, aviso: "" };
  const nossos = await buscar<string[]>(endereco("modelos", { tipo: q.tipo, marca: nomeDaMarca }));
  return { lista: (nossos ?? []).map((name) => ({ code: "", name })), aviso: SEM_FIPE };
}
const SEM_FIPE = "A busca FIPE não respondeu agora. Continue à mão: o preço sai do mesmo jeito.";

/** A FIPE chama zero km de ano 32000. */
const ZERO_KM = 32000;
const nomeDoAno = (o: Opcao) => o.name.replace(String(ZERO_KM), "Zero km");

export function FormularioNegociacao({
  acao,
  inicial,
  bases,
  base,
  botao,
}: {
  acao: Acao;
  inicial?: Tables<"negociacoes">;
  bases: Base[];
  base: string;
  botao: string;
}) {
  const [baseAtual, setBaseAtual] = useState(base);
  const [tipo, setTipo] = useState(inicial?.tipo ?? "carro");
  const [marca, setMarca] = useState(inicial?.marca ?? "");
  const [modelo, setModelo] = useState(inicial?.modelo ?? "");
  const [ano, setAno] = useState(inicial?.ano_modelo ? String(inicial.ano_modelo) : "");
  const [anoFipe, setAnoFipe] = useState("");
  const [valor, setValor] = useState<number | null>(inicial?.valor_fipe_centavos ?? null);

  const [marcas, setMarcas] = useState<Opcao[]>([]);
  const [modelos, setModelos] = useState<Opcao[]>([]);
  const [anos, setAnos] = useState<Opcao[]>([]);
  const [aviso, setAviso] = useState("");
  const pedido = useRef(0);

  useEffect(() => {
    let vale = true;
    sugerir({ tipo }).then(async (r) => {
      if (!vale) return;
      setMarcas(r.lista);
      setAviso(r.aviso);
      // Ao corrigir um veículo já salvo, os modelos da marca dele já aparecem.
      const salva = inicial?.tipo === tipo ? achar(r.lista, inicial.marca) : undefined;
      if (!salva) return;
      const vez = pedido.current;
      const deles = await sugerir({ tipo, marca: salva.code || undefined }, salva.name);
      if (vale && vez === pedido.current) setModelos(deles.lista);
    });
    return () => {
      vale = false;
    };
  }, [tipo, inicial]);

  function trocarTipo(novo: string) {
    setTipo(novo);
    setMarca("");
    setModelo("");
    setModelos([]);
    esquecerFipe();
  }

  /** Ano e valor que vieram da FIPE são do veículo anterior. O que foi digitado à mão fica. */
  function esquecerFipe() {
    if (anoFipe) {
      setAno("");
      setValor(null);
    }
    setAnos([]);
    setAnoFipe("");
  }

  async function trocarMarca(texto: string) {
    setMarca(texto);
    esquecerFipe();
    const vez = ++pedido.current;
    const achada = achar(marcas, texto);
    if (!achada) return setModelos([]);
    const r = await sugerir({ tipo, marca: achada.code || undefined }, achada.name);
    if (vez !== pedido.current) return;
    setModelos(r.lista);
    setAviso(r.aviso);
  }

  async function trocarModelo(texto: string) {
    setModelo(texto);
    esquecerFipe();
    const vez = ++pedido.current;
    const [m, o] = [achar(marcas, marca), achar(modelos, texto)];
    if (!m?.code || !o?.code) return;
    const lista = await buscar<Opcao[]>(endereco("fipe", { tipo, marca: m.code, modelo: o.code }));
    if (vez === pedido.current && lista) setAnos(lista);
  }

  async function trocarAnoFipe(codigo: string) {
    setAnoFipe(codigo);
    const vez = ++pedido.current;
    const numero = Number(codigo.split("-")[0]);
    if (numero) setAno(String(numero === ZERO_KM ? new Date().getFullYear() : numero));
    const [m, o] = [achar(marcas, marca), achar(modelos, modelo)];
    if (!codigo || !m || !o) return;
    const r = await buscar<{ price: string }>(endereco("fipe", { tipo, marca: m.code, modelo: o.code, ano: codigo }));
    if (vez !== pedido.current) return;
    const preco = r && centavosDe(r.price);
    if (preco) setValor(preco);
    else setAviso("O valor FIPE não veio. Digite o valor à mão.");
  }

  const umaRegional = bases.find((b) => b.id === baseAtual)?.regionais === 1;

  return (
    <Formulario acao={acao} botao={botao} classe="negociacao">
      <section className="cartao">
        <h2>Cliente</h2>
        <div className="grade-campos">
          <Campo rotulo="Nome" classe="dobro">
            <input name="cliente_nome" required autoComplete="off" defaultValue={inicial?.cliente_nome} />
          </Campo>
          <Campo rotulo="Celular com DDD">
            <input
              name="cliente_celular"
              required
              inputMode="tel"
              autoComplete="off"
              placeholder="(11) 98765-4321"
              defaultValue={inicial && celular(inicial.cliente_celular)}
            />
          </Campo>
          <Campo rotulo="E-mail (opcional)">
            <input name="cliente_email" type="email" autoComplete="off" defaultValue={inicial?.cliente_email ?? ""} />
          </Campo>
          {bases.length > 1 && !inicial && (
            <Campo rotulo="Base" dica="Só o administrador escolhe. O vendedor cota pela base dele.">
              <select name="base_id" value={baseAtual} onChange={(e) => setBaseAtual(e.target.value)}>
                {bases.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nome}
                  </option>
                ))}
              </select>
            </Campo>
          )}
        </div>
      </section>

      <section className="cartao">
        <h2>Veículo</h2>
        <fieldset className="opcoes">
          <legend className="so-leitor">Tipo do veículo</legend>
          {Object.entries(TIPOS).map(([id, nome]) => (
            <label key={id}>
              <input type="radio" name="tipo" value={id} checked={tipo === id} onChange={() => trocarTipo(id)} />
              {nome}
            </label>
          ))}
        </fieldset>
        <div className="grade-campos">
          <Campo rotulo="Marca">
            <input
              name="marca"
              required
              list="marcas"
              autoComplete="off"
              placeholder="Digite e escolha"
              value={marca}
              onChange={(e) => trocarMarca(e.target.value)}
            />
            <datalist id="marcas">
              {marcas.map((m) => (
                <option key={m.name} value={m.name} />
              ))}
            </datalist>
          </Campo>
          <Campo rotulo="Modelo" classe="dobro">
            <input
              name="modelo"
              required
              list="modelos"
              autoComplete="off"
              placeholder={marca ? "Digite e escolha a versão" : "Escolha a marca primeiro"}
              value={modelo}
              onChange={(e) => trocarModelo(e.target.value)}
            />
            <datalist id="modelos">
              {modelos.map((m) => (
                <option key={m.name} value={m.name} />
              ))}
            </datalist>
          </Campo>
          {anos.length > 0 ? (
            <Campo rotulo="Ano do modelo">
              <select value={anoFipe} onChange={(e) => trocarAnoFipe(e.target.value)}>
                <option value="">Escolha</option>
                {anos.map((a) => (
                  <option key={a.code} value={a.code}>
                    {nomeDoAno(a)}
                  </option>
                ))}
              </select>
              <input type="hidden" name="ano_modelo" value={ano} />
            </Campo>
          ) : (
            <Campo rotulo="Ano do modelo">
              <input
                name="ano_modelo"
                inputMode="numeric"
                maxLength={4}
                autoComplete="off"
                value={ano}
                onChange={(e) => setAno(e.target.value)}
              />
            </Campo>
          )}
          <Campo rotulo="Valor FIPE" dica="Vem da busca, e você pode corrigir.">
            <Dinheiro nome="valor_fipe_centavos" required valor={valor} aoMudar={setValor} />
          </Campo>
          <Campo rotulo="Placa (opcional)">
            <input name="placa" maxLength={8} autoComplete="off" className="maiusculas" defaultValue={inicial?.placa ?? ""} />
          </Campo>
          <Campo
            rotulo={umaRegional ? "Estado onde circula (opcional)" : "Estado onde circula"}
            dica="Define a regional e a tabela de preços."
          >
            <select name="uf" required={!umaRegional} defaultValue={inicial?.uf ?? ""}>
              <option value="">{umaRegional ? "Usar a regional da base" : "Escolha"}</option>
              {Object.entries(ESTADOS).map(([uf, nome]) => (
                <option key={uf} value={uf}>
                  {nome}
                </option>
              ))}
            </select>
          </Campo>
        </div>
        {aviso && (
          <p className="recado alerta" role="status">
            {aviso}
          </p>
        )}
      </section>
    </Formulario>
  );
}
