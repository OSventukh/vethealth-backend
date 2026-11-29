// Функція замість рядка: lint-staged дописує до команди-рядка імена staged-файлів,
// а `tsc --project` разом з файлами падає (TS5042). Type-check іде по всьому
// проєкту — типи залежать від файлів, яких немає в коміті.
export default {
  '**/*.ts': ['oxlint -c .oxlintrc.json --fix', 'oxfmt'],
  '**/*.(ts)': () => 'npm run type-check',
};
