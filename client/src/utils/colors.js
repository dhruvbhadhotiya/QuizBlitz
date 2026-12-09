export const ANSWER_THEMES = [
  {
    key: 'RED',
    color: '#b23a2b',
    hover: '#972d18',
    border: '#e6b3a4',
    shape: '▲',
    label: 'Triangle'
  },
  {
    key: 'BLUE',
    color: '#2f5d9e',
    hover: '#254a80',
    border: '#b3c6e2',
    shape: '●',
    label: 'Circle'
  },
  {
    key: 'GOLD',
    color: '#8f620e',
    hover: '#855a0c',
    border: '#e3cb96',
    shape: '♦',
    label: 'Diamond'
  },
  {
    key: 'GREEN',
    color: '#3f6b47',
    hover: '#33583a',
    border: '#b3ccb7',
    shape: '■',
    label: 'Square'
  }
];

export const BRAND_COLORS = {
  background: '#f5f0e5',
  surface: '#fbf7ee',
  ink: '#1c1915',
  accent: '#b93a22',
  stage: '#16120e'
};

export function getAnswerTheme(index) {
  return ANSWER_THEMES[index % ANSWER_THEMES.length];
}
