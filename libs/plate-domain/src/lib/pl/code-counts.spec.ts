import { codeCountsByRegion1 } from './code-counts';

describe('codeCountsByRegion1', () => {
  it('counts two- and three-character full codes per voivodeship', () => {
    // Counted from registry.ts by an independent script (Annex 13 columns 4×5).
    expect(
      codeCountsByRegion1().map((entry) => [
        entry.region1.name,
        entry.twoCharacter,
        entry.threeCharacter,
        entry.total,
      ]),
    ).toEqual([
      ['dolnośląskie', 10, 54, 64],
      ['kujawsko-pomorskie', 4, 22, 26],
      ['lubelskie', 4, 21, 25],
      ['lubuskie', 2, 12, 14],
      ['łódzkie', 4, 21, 25],
      ['małopolskie', 8, 42, 50],
      ['mazowieckie', 48, 76, 124],
      ['opolskie', 3, 10, 13],
      ['podkarpackie', 8, 46, 54],
      ['podlaskie', 3, 15, 18],
      ['pomorskie', 6, 40, 46],
      ['śląskie', 34, 52, 86],
      ['świętokrzyskie', 1, 16, 17],
      ['warmińsko-mazurskie', 2, 23, 25],
      ['wielkopolskie', 18, 62, 80],
      ['zachodniopomorskie', 3, 19, 22],
    ]);
  });
});
