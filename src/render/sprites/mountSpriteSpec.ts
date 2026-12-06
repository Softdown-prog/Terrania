/** Registro de escala e assento; o carregamento de imagem pertence ao loader central. */
export interface MountSpriteSpec {
  readonly cell: number;
  readonly pxPerUnit: number;
  readonly footX: number;
  readonly footY: number;
  readonly shadowRadius: number;
  readonly riderLift: number;
  readonly riderShiftX: number;
}
