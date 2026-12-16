import { expect, it } from "vitest";
import { celular, centavosDe, dia, diasEntre, ESTADOS, iniciais, filtrarOpcoes, mascaraAno, mascaraCelular, mascaraDinheiro, mascaraPlaca, trechosQueBatem } from ".";

it.each([
  ["77.829,00", 7_782_900],
  ["R$ 1.234,5", 123_450],
  ["249", 24_900],
  ["0", 0],
  ["0,05", 5],
  ["", null],
  ["abc", null],
  ["1,234", null],
])("%j vira %j centavos", (texto, centavos) => expect(centavosDe(texto)).toBe(centavos));

it("mostra data e celular do jeito brasileiro", () => {
  expect(dia("2026-12-14")).toBe("14/12/2026");
  expect(celular("11987654321")).toBe("(11) 98765-4321");
  expect(celular("1133334444")).toBe("(11) 3333-4444");
});

it.each([
  ["11987654321", "(11) 98765-4321"],
  ["1133334444", "(11) 3333-4444"],
  ["+55 11 98765-4321", "(11) 98765-4321"],
  ["(11) 9876", "(11) 9876"],
  ["1", "(1"],
  ["abc", ""],
  ["119876543210000", "(11) 98765-4321"],
])("celular %j vira %j enquanto se digita", (texto, esperado) => expect(mascaraCelular(texto)).toBe(esperado));

it.each([
  ["abc1d23", "ABC-1D23"],
  ["ABC-1234", "ABC-1234"],
  ["ab", "AB"],
  ["1abc", "ABC"],
  ["abcd1e23", "ABC-1E23"],
  ["abc1d234567", "ABC-1D23"],
])("placa %j vira %j", (texto, esperado) => expect(mascaraPlaca(texto)).toBe(esperado));

it("ano e dinheiro só aceitam o que cabe neles", () => {
  expect(mascaraAno("20a18x9")).toBe("2018");
  expect(mascaraDinheiro("R$ 77.829,00abc")).toBe("77.829,00");
});

it("acha a opção sem olhar acento, maiúscula nem a ordem da lista", () => {
  const estados = Object.entries(ESTADOS).map(([valor, rotulo]) => ({ valor, rotulo }));
  const rotulos = (q: string) => filtrarOpcoes(estados, q).map((o) => o.rotulo);
  expect(rotulos("pa")).toEqual(["Pará", "Paraíba", "Paraná", "São Paulo", "Amapá"]);
  expect(rotulos("sp")[0]).toBe("São Paulo");
  expect(rotulos("SAO")).toEqual(["São Paulo"]);
  expect(rotulos("grosso")).toEqual(["Mato Grosso", "Mato Grosso do Sul"]);
  expect(rotulos("")).toHaveLength(27);
  expect(rotulos("xyz")).toEqual([]);
});

it("cada palavra vale separada, em qualquer ordem", () => {
  const modelos = ["Creta Attitude 1.6 16V Flex Aut.", "Creta Limited 2.0", "HB20 Comfort 1.0", "Tucson GLS 1.6 Turbo"].map((rotulo) => ({ valor: rotulo, rotulo }));
  const achados = (q: string) => filtrarOpcoes(modelos, q).map((o) => o.rotulo);
  expect(achados("creta att 1.6")).toEqual(["Creta Attitude 1.6 16V Flex Aut."]);
  expect(achados("1.6 creta")).toEqual(["Creta Attitude 1.6 16V Flex Aut."]);
  expect(achados("1.6")).toEqual(["Creta Attitude 1.6 16V Flex Aut.", "Tucson GLS 1.6 Turbo"]);
  expect(achados("creta 2.0 xyz")).toEqual([]);
});

it("diz onde cada palavra aparece, para o negrito cair no lugar certo", () => {
  expect(trechosQueBatem("São Paulo", "sao")).toEqual([[0, 3]]);
  expect(trechosQueBatem("Paraná", "rana")).toEqual([[2, 6]]);
  expect(trechosQueBatem("Creta Attitude 1.6 16V", "1.6 creta att")).toEqual([[0, 5], [6, 9], [15, 18]]);
  expect(trechosQueBatem("Bahia", "xyz")).toEqual([]);
  expect(trechosQueBatem("Bahia", "")).toEqual([]);
});

it("conta dias entre datas e tira as iniciais do nome", () => {
  expect(diasEntre("2026-12-16", "2026-12-23")).toBe(7);
  expect(diasEntre("2026-12-31", "2027-01-01")).toBe(1);
  expect(diasEntre("2026-12-23", "2026-12-16")).toBe(-7);
  expect(iniciais("Rafael Nogueira")).toBe("RN");
  expect(iniciais("Ana Maria da Silva")).toBe("AS");
  expect(iniciais("helena")).toBe("H");
});
