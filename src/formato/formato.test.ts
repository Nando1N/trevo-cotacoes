import { expect, it } from "vitest";
import { celular, centavosDe, dia } from ".";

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
