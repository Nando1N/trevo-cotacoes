import {
  siAudi,
  siBmw,
  siChevrolet,
  siCitroen,
  siDaf,
  siDucati,
  siFiat,
  siFord,
  siHonda,
  siHyundai,
  siIveco,
  siJeep,
  siKia,
  siMan,
  siMini,
  siMitsubishi,
  siNissan,
  siPeugeot,
  siPorsche,
  siRam,
  siRenault,
  siScania,
  siSubaru,
  siSuzuki,
  siToyota,
  siVolkswagen,
  siVolvo,
  siYamahamotorcorporation,
  type SimpleIcon,
} from "simple-icons";

/**
 * Logos originais das montadoras, da biblioteca Simple Icons (CC0). Marca que não está na
 * biblioteca mostra as iniciais: nunca um desenho inventado.
 * A chave é o nome da FIPE sem acento, sem caixa e sem o prefixo ("VW - VolksWagen" vira "volkswagen").
 */
const LOGOS: Record<string, { icone: SimpleIcon; nome: string }> = {
  audi: { icone: siAudi, nome: "Audi" },
  bmw: { icone: siBmw, nome: "BMW" },
  chevrolet: { icone: siChevrolet, nome: "Chevrolet" },
  citroen: { icone: siCitroen, nome: "Citroën" },
  daf: { icone: siDaf, nome: "DAF" },
  ducati: { icone: siDucati, nome: "Ducati" },
  fiat: { icone: siFiat, nome: "Fiat" },
  ford: { icone: siFord, nome: "Ford" },
  honda: { icone: siHonda, nome: "Honda" },
  hyundai: { icone: siHyundai, nome: "Hyundai" },
  iveco: { icone: siIveco, nome: "Iveco" },
  jeep: { icone: siJeep, nome: "Jeep" },
  kia: { icone: siKia, nome: "Kia" },
  kiamotors: { icone: siKia, nome: "Kia" },
  man: { icone: siMan, nome: "MAN" },
  mini: { icone: siMini, nome: "Mini" },
  mitsubishi: { icone: siMitsubishi, nome: "Mitsubishi" },
  nissan: { icone: siNissan, nome: "Nissan" },
  peugeot: { icone: siPeugeot, nome: "Peugeot" },
  porsche: { icone: siPorsche, nome: "Porsche" },
  ram: { icone: siRam, nome: "RAM" },
  renault: { icone: siRenault, nome: "Renault" },
  scania: { icone: siScania, nome: "Scania" },
  subaru: { icone: siSubaru, nome: "Subaru" },
  suzuki: { icone: siSuzuki, nome: "Suzuki" },
  toyota: { icone: siToyota, nome: "Toyota" },
  volkswagen: { icone: siVolkswagen, nome: "Volkswagen" },
  vw: { icone: siVolkswagen, nome: "Volkswagen" },
  volvo: { icone: siVolvo, nome: "Volvo" },
  yamaha: { icone: siYamahamotorcorporation, nome: "Yamaha" },
};

/** "VW - VolksWagen" → "volkswagen"; "GM - Chevrolet" → "chevrolet"; "Citroën" → "citroen". */
export const chaveDaMarca = (marca: string) =>
  (marca.includes(" - ") ? marca.split(" - ").slice(1).join(" - ") : marca)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");

/** O nome da marca como as pessoas escrevem. Sem logo conhecido, o texto da FIPE sem o prefixo. */
export function nomeDaMarca(marca: string) {
  const conhecido = LOGOS[chaveDaMarca(marca)];
  if (conhecido) return conhecido.nome;
  const sem = marca.includes(" - ") ? marca.split(" - ").slice(1).join(" - ") : marca;
  // A FIPE às vezes manda tudo em maiúscula ("YAMAHA"): sigla curta fica, o resto vira nome.
  return sem.length > 3 && sem === sem.toUpperCase() ? sem.charAt(0) + sem.slice(1).toLowerCase() : sem;
}

const iniciaisDaMarca = (marca: string) =>
  nomeDaMarca(marca)
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

/** Logo da montadora num círculo. Decorativo: o nome da marca sempre aparece em texto ao lado. */
export function LogoDaMontadora({ marca, tamanho = 40, className = "" }: { marca: string; tamanho?: number; className?: string }) {
  const logo = LOGOS[chaveDaMarca(marca)];
  return (
    <span
      className={`logo-montadora ${logo ? "" : "sem-logo"} ${className}`}
      style={{ "--tamanho": `${tamanho}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      {logo ? (
        <svg viewBox="0 0 24 24" focusable="false">
          <path d={logo.icone.path} fill="currentColor" />
        </svg>
      ) : (
        <span>{iniciaisDaMarca(marca)}</span>
      )}
    </span>
  );
}
