import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { MeiliSearch, Index } from 'meilisearch';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client: MeiliSearch;
  private listingsIndex!: Index<any>;

  constructor(private prisma: PrismaService) {
    this.client = new MeiliSearch({
      host: process.env.MEILI_HOST || 'http://127.0.0.1:7700',
      apiKey:
        process.env.MEILI_MASTER_KEY ||
        process.env.MEILI_API_KEY ||
        'stpsearchkey',
    });
  }

  async onModuleInit() {
    try {
      this.logger.log('🔎 Initializing Meilisearch index...');

      try {
        this.listingsIndex = await this.client.getIndex('listings');
      } catch {
        await this.client.createIndex('listings', { primaryKey: 'id' });
        this.listingsIndex = this.client.index('listings');
      }

      await this.listingsIndex.updateSettings({
        searchableAttributes: ['title', 'description', 'city', 'category.name'],
        filterableAttributes: [
          'categoryId', 'category.name', 'price', 'city', 'condition',
          'isOriginal', 'deliveryAvailable', 'status', 'userId',
        ],
        sortableAttributes: ['price', 'createdAt', 'views'],
        typoTolerance: { enabled: true },
        rankingRules: [
          'words', 'typo', 'sort', 'proximity', 
          'attribute', 'exactness',
        ],
        pagination: {
          maxTotalHits: 5000, 
        }
      });

      this.logger.log('✅ Meilisearch index ready with advanced filters & pagination');
    } catch (err) {
      this.logger.error('❌ Failed to initialize Meilisearch', err);
    }
  }

  async addToIndex(listing: any) {
    try {
      const doc = {
        id: listing.id,
        title: listing.title,
        description: listing.description,
        price: listing.price,
        city: listing.city,
        condition: listing.condition,
        isOriginal: listing.isOriginal,
        deliveryAvailable: listing.deliveryAvailable,
        status: listing.status,
        createdAt: listing.createdAt,
        views: listing.views,
        userId: listing.userId,
        categoryId: listing.categoryId,
        category: listing.category
          ? { name: listing.category.name }
          : { name: null },
      };
      await this.listingsIndex.addDocuments([doc]);
      this.logger.debug(`Indexed listing ${listing.id}`);
    } catch (e) {
      this.logger.error(`Failed to index listing ${listing.id}`, e);
    }
  }

  async removeFromIndex(id: string) {
    try {
      await this.listingsIndex.deleteDocument(id);
    } catch (e) {
      this.logger.error(`Failed to delete ${id} from index`, e);
    }
  }

  async reindexAll() {
    const listings = await this.prisma.listing.findMany({
      select: {
        id: true, title: true, description: true, price: true, city: true,
        condition: true, isOriginal: true, deliveryAvailable: true,
        status: true, createdAt: true, views: true, userId: true,
        categoryId: true, category: { select: { name: true } },
      },
    });
    const docs = listings.map((l) => ({
      id: l.id, title: l.title, description: l.description, price: l.price,
      city: l.city, condition: l.condition, isOriginal: l.isOriginal,
      deliveryAvailable: l.deliveryAvailable, status: l.status,
      createdAt: l.createdAt, views: l.views, userId: l.userId,
      categoryId: l.categoryId,
      category: l.category ? { name: l.category.name } : { name: null },
    }));

    await this.listingsIndex.addDocuments(docs);
    // 💡 === ВИПРАВЛЕНО 'S_S_Sthis' ===
    this.logger.log(`✅ Reindexed ${docs.length} listings`);
    return { success: true, count: docs.length };
  }

  /** Пошук з фільтрами, сортуванням ТА ПАГІНАЦІЄЮ */
  async search(
    q: string, 
    page: number = 1, // Приймаємо 'page'
    filters?: string, 
    sortParam?: string[]
  ) {
    try {
      const params: any = {
        limit: 50,
        page: page, // Передаємо 'page'
        sort: sortParam ?? ['createdAt:desc'],
      };
      if (filters && filters.trim().length > 0) {
        params.filter = filters;
      }

      this.logger.debug(`🔎 MEILI LISTING FILTER: ${filters || 'none'}`);

      const results = await this.listingsIndex.search(q || '', params);
      
      // Повертаємо ОБ'ЄКТ, як очікує фронтенд
      return {
        hits: results.hits,
        page: results.page,
        totalPages: results.totalPages,
        totalHits: results.totalHits,
      };
    } catch (e) {
      this.logger.error('❌ Meilisearch search failed', e);
      return { hits: [], page: 1, totalPages: 0, totalHits: 0 }; 
    }
  }

  /** Розумний пошук категорії за назвою */
  async suggestCategory(title: string) {
    if (!title || title.trim().length < 3) {
      return [];
    }
    
    try {
      const categoriesIndex = this.client.index('categories');
      const searchResult = await categoriesIndex.search(title, {
        limit: 3, 
      });
      
      this.logger.debug(`Suggested ${searchResult.hits.length} categories for "${title}"`);
      return searchResult.hits;
      
    } catch (e) {
      this.logger.error('❌ Meilisearch category suggestion failed', e.message);
      return []; 
    }
  }
}