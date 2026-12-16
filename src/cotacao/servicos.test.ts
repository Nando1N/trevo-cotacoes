import { describe, expect, it } from "vitest";
import { chaveDaMarca, nomeDaMarca } from "@/componentes/montadora";
import { compararServicos } from "./servicos";

describe("compararServicos", () => {
  const essencial = { servicos: ["Colisão", "Guincho — 200km", "Terceiros até R$30.000,00", "Para-brisa: 50%"] };
  const principal = { servicos: ["Colisão", "Guincho — 500km", "Terceiros até R$100.000,00", "Carro reserva — 30 dias"] };

  it("o que os dois planos têm igual fica em comuns, e o resto em diferentes", () => {
    const { comuns, diferentes } = compararServicos([principal, essencial]);
    expect(comuns.map((l) => l.texto)).toEqual(["Colisão"]);
    expect(diferentes.map((l) => l.nome)).toEqual([
      "Guincho",
      "Terceiros até R$100.000,00",
      "Carro reserva",
      "Terceiros até R$30.000,00",
      "Para-brisa: 50%",
    ]);
  });

  it("o mesmo serviço com detalhe diferente vira uma linha só, com o detalhe de cada plano", () => {
    const guincho = compararServicos([principal, essencial]).diferentes.find((l) => l.nome === "Guincho")!;
    expect(guincho.porPlano).toEqual(["500km", "200km"]);
  });

  it("serviço que falta num plano aparece como vazio nele", () => {
    const reserva = compararServicos([principal, essencial]).diferentes.find((l) => l.nome === "Carro reserva")!;
    expect(reserva.porPlano).toEqual(["30 dias", null]);
  });

  it("nenhum serviço some: cada um aparece uma vez", () => {
    const { comuns, diferentes } = compararServicos([principal, essencial]);
    const nomes = new Set([...principal.servicos, ...essencial.servicos].map((s) => s.split(" — ")[0]));
    expect(comuns.length + diferentes.length).toBe(nomes.size);
  });

  it("com um plano só, tudo é comum e o texto volta inteiro", () => {
    const { comuns, diferentes } = compararServicos([principal]);
    expect(diferentes).toEqual([]);
    expect(comuns.map((l) => l.texto)).toEqual(principal.servicos);
  });
});

describe("marca da montadora", () => {
  it("tira o prefixo da FIPE, o acento e a caixa", () => {
    expect(chaveDaMarca("VW - VolksWagen")).toBe("volkswagen");
    expect(chaveDaMarca("GM - Chevrolet")).toBe("chevrolet");
    expect(chaveDaMarca("Citroën")).toBe("citroen");
  });

  it("escreve o nome como as pessoas escrevem, sem inventar", () => {
    expect(nomeDaMarca("VW - VolksWagen")).toBe("Volkswagen");
    expect(nomeDaMarca("YAMAHA")).toBe("Yamaha");
    expect(nomeDaMarca("BYD")).toBe("BYD");
    expect(nomeDaMarca("Mercedes-Benz")).toBe("Mercedes-Benz");
  });
});
