import { AttributeDefinition } from './_types';

// 'smartphones' - це slug категорії "Смартфони"
export const smartphonesAttributes: AttributeDefinition[] = [
  { key: 'ram', label: 'Оперативна пам\'ять', type: 'select', options: [
    { value: '4', label: '4 ГБ' },
    { value: '6', label: '6 ГБ' },
    { value: '8', label: '8 ГБ' },
    { value: '12', label: '12 ГБ' },
    { value: '16', label: '16+ ГБ' },
  ]},
  { key: 'storage', label: 'Вбудована пам\'ять', type: 'select', options: [
    { value: '64', label: '64 ГБ' },
    { value: '128', label: '128 ГБ' },
    { value: '256', label: '256 ГБ' },
    { value: '512', label: '512 ГБ' },
    { value: '1024', label: '1 ТБ+' },
  ]},
  { key: 'hasNfc', label: 'NFC', type: 'boolean' },
];