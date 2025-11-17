import { Injectable } from '@nestjs/common';

@Injectable()
export class FiltersService {
  private filters = [
    {
      name: 'Нерухомість',
      slug: 'real_estate',
      children: [
        {
          name: 'Квартири',
          slug: 'apartments',
          children: ['Новобудови', 'Вторинне житло', 'Подобова оренда'],
        },
        {
          name: 'Будинки',
          slug: 'houses',
          children: ['Котеджі', 'Таунхауси', 'Дачі', 'Частини будинку'],
        },
        {
          name: 'Комерційна',
          slug: 'commercial',
          children: ['Офіси', 'Торгові площі', 'Виробничі', 'Склади', 'Земля під бізнес'],
        },
        {
          name: 'Земельні ділянки',
          slug: 'lands',
          children: ['ІЖБ', 'Сільськогосподарські', 'Комерційного призначення'],
        },
        { name: 'Гаражі та паркомісця', slug: 'garages', children: [] },
      ],
    },
    {
      name: 'Авто та транспорт',
      slug: 'transport',
      children: [
        {
          name: 'Легкові',
          slug: 'cars',
          children: ['Електро', 'Гібриди', 'Бензин/Дизель'],
        },
        {
          name: 'Мото',
          slug: 'moto',
          children: ['Мотоцикли', 'Скутери', 'Квадроцикли'],
        },
        {
          name: 'Вантажівки та спецтехніка',
          slug: 'trucks',
          children: ['Вантажівки', 'Автобуси', 'С/г техніка', 'Будівельна'],
        },
        {
          name: 'Запчастини та аксесуари',
          slug: 'parts',
          children: ['Кузов', 'Двигун', 'Ходова', 'Шини/диски', 'Електроніка'],
        },
        {
          name: 'Водний транспорт',
          slug: 'boats',
          children: ['Човни', 'Гідроцикли', 'Катери'],
        },
      ],
    },
    // далі просто по аналогії добавиш інші розділи
  ];

  getAll() {
    return this.filters;
  }

  getBySlug(slug: string) {
    return this.filters.find((f) => f.slug === slug);
  }
}
