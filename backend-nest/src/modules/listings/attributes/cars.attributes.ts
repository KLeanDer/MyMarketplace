import { AttributeDefinition } from './_types';

// 'cars' - це slug категорії "Легкові"
export const carsAttributes: AttributeDefinition[] = [
  { key: 'mileage', label: 'Пробіг', type: 'number', unit: 'тис. км.' },
  { key: 'fuelType', label: 'Тип палива', type: 'select', options: [
    { value: 'gasoline', label: 'Бензин' },
    { value: 'diesel', label: 'Дизель' },
    { value: 'electric', label: 'Електро' },
    { value: 'gas', label: 'Газ' },
    { value: 'hybrid', label: 'Гібрид' },
  ]},
  { key: 'seats', label: 'Кількість місць', type: 'number' },
  { key: 'paintCondition', label: 'Стан ЛФП', type: 'select', options: [
      { value: 'perfect', label: 'Як нова (Без підкрасів)' },
      { value: 'minor_issues', label: 'Дрібні подряпини' },
      { value: 'repainted', label: 'Перефарбована' },
  ]},
];