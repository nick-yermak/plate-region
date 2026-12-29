export type ChartBar = {
  readonly name: string;
  readonly counts: readonly number[];
  readonly label: string;
};

export type ChartRow = {
  readonly name: string;
  readonly codes: number;
  readonly twoCharacter: number;
  readonly twoCharacterShare: string;
};

export type ChartsView = {
  readonly totals: {
    readonly codes: number;
    readonly two: number;
    readonly three: number;
  };
  readonly codeBars: readonly ChartBar[];
  readonly shareBars: readonly ChartBar[];
  readonly rows: readonly ChartRow[];
};
