/** Um trevo rodoviário visto de cima: cada alça sai de uma via e volta na outra. */
export function Simbolo({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="8 8 48 48" fill="none" aria-hidden="true">
      <path
        d="M32 32V21.5A10.5 10.5 0 1 1 42.5 32H32V42.5A10.5 10.5 0 1 0 42.5 32M32 32H21.5A10.5 10.5 0 1 1 32 21.5M32 42.5A10.5 10.5 0 1 1 21.5 32"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Marca({ tamanho = 32 }: { tamanho?: number }) {
  return (
    <span className="marca" style={{ fontSize: tamanho * 0.78 }}>
      <Simbolo tamanho={tamanho} />
      <span>
        <b>Trevo</b>
        <small>Proteção Veicular</small>
      </span>
    </span>
  );
}
