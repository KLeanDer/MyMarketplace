export interface AttributeDefinition {
  key: string;       // Ключ для бази даних (напр., 'mileage')
  label: string;     // Назва для користувача (напр., 'Пробіг')
  type: 'number' | 'select' | 'boolean' | 'text'; // Тип поля
  unit?: string;     // Одиниця (напр., 'км' або 'ГБ')
  options?: { value: string; label: string }[]; // Варіанти для 'select'
}