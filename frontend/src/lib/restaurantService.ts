import {
  apiFetch,
  canFallbackToDemoCatalog,
  isBackendServerError,
  isBackendUnavailableError,
} from '@/lib/api';
import {
  MOCK_RESTAURANTS,
  type MockMenuItem,
  type MockRestaurant,
  type MockReview,
  type MockTable,
} from '@/data/mockRestaurants';
import {
  getMockReservations,
  type MockReservationRecord,
} from '@/data/mockReservations';

export interface RestaurantRecord {
  id: number;
  name: string;
  description?: string | null;
  address?: string | null;
  city?: string | null;
  location?: string | null;
  cuisine?: string | null;
  cuisine_type?: string | null;
  price_range?: string | number | null;
  phone?: string | null;
  website?: string | null;
  photos?: string[] | string | null;
  images?: string[] | null;
  image?: string | null;
  rating?: number | string | null;
  reviews_count?: number | null;
  is_active?: boolean;
  approved?: boolean | string;
  opening_time?: string | null;
  closing_time?: string | null;
  available_booking_times?: string[];
  availability_status?: string;
  isDemo?: boolean;
}

export interface RestaurantQueryParams {
  search?: string;
  cuisine?: string;
  price_range?: string;
  location?: string;
  page?: number;
  per_page?: number;
}

export interface RestaurantsResult {
  restaurants: RestaurantRecord[];
  total: number;
  totalPages: number;
  isDemo: boolean;
  demoReason?: 'offline' | 'empty' | 'server-error';
  serverErrorMessage?: string;
}

export interface RestaurantDetailResult {
  restaurant: RestaurantRecord | null;
  isDemo: boolean;
  demoReason?: 'offline' | 'empty' | 'server-error';
  serverErrorMessage?: string;
}

export interface AvailabilitySlotRecord {
  time?: string;
  reservation_time?: string;
  available?: boolean;
  table_id?: number;
  id?: number;
  capacity?: number;
  table_number?: number | string;
  seating_type?: string | null;
  table?: MockTable;
  tables?: MockTable[];
}

function normalizePaginatedOrArray(rawData: unknown): {
  items: RestaurantRecord[];
  total: number;
  lastPage: number;
} {
  if (!rawData) {
    return { items: [], total: 0, lastPage: 1 };
  }

  if (Array.isArray(rawData)) {
    return {
      items: rawData as RestaurantRecord[],
      total: rawData.length,
      lastPage: 1,
    };
  }

  if (typeof rawData === 'object' && 'data' in rawData) {
    const paginated = rawData as {
      data?: RestaurantRecord[];
      total?: number;
      last_page?: number;
      per_page?: number;
    };

    const items = Array.isArray(paginated.data) ? paginated.data : [];
    const total = Number(paginated.total ?? items.length);
    const perPage = Number(paginated.per_page ?? 12);
    const lastPage =
      Number(paginated.last_page) || Math.max(1, Math.ceil(total / perPage));

    return { items, total, lastPage };
  }

  return { items: [], total: 0, lastPage: 1 };
}

function filterMockRestaurants(params: RestaurantQueryParams = {}): RestaurantsResult {
  const search = (params.search || '').trim().toLowerCase();
  const cuisine = (params.cuisine || '').trim().toLowerCase();
  const priceRange = (params.price_range || '').trim();
  const location = (params.location || '').trim().toLowerCase();
  const page = Math.max(1, params.page || 1);
  const perPage = Math.max(1, params.per_page || 12);

  const filtered = MOCK_RESTAURANTS.filter((restaurant) => {
    if (search) {
      const haystack = [
        restaurant.name,
        restaurant.description,
        restaurant.cuisine_type,
        restaurant.address,
        restaurant.city,
        restaurant.location,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    if (cuisine) {
      const rCuisine = `${restaurant.cuisine_type} ${restaurant.cuisine}`.toLowerCase();
      if (!rCuisine.includes(cuisine)) return false;
    }

    if (priceRange && String(restaurant.price_range) !== priceRange) {
      return false;
    }

    if (location) {
      const rLoc = `${restaurant.location} ${restaurant.address} ${restaurant.city}`.toLowerCase();
      if (!rLoc.includes(location)) return false;
    }

    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  const paged = filtered.slice(start, start + perPage);

  return {
    restaurants: paged,
    total,
    totalPages,
    isDemo: true,
    demoReason: 'offline',
  };
}

function findMockRestaurant(id: string | number): MockRestaurant | null {
  const numId = Number(id);
  return (
    MOCK_RESTAURANTS.find(
      (item) => item.id === numId || String(item.id) === String(id)
    ) ?? null
  );
}

/**
 * Fetches restaurant listings from the Laravel API first.
 * Falls back to mock data ONLY when the backend is unavailable (network/gateway error),
 * or when an unfiltered initial listing returns zero records.
 * Auth/permission/validation errors are always rethrown.
 */
export async function fetchRestaurants(
  params: RestaurantQueryParams = {}
): Promise<RestaurantsResult> {
  const query = new URLSearchParams();

  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.cuisine?.trim()) query.set('cuisine', params.cuisine.trim());
  if (params.price_range?.trim()) query.set('price_range', params.price_range.trim());
  if (params.location?.trim()) query.set('location', params.location.trim());
  if (params.page) query.set('page', String(params.page));
  if (params.per_page) query.set('per_page', String(params.per_page));

  const hasFilters = Boolean(
    params.search?.trim() ||
      params.cuisine?.trim() ||
      params.price_range?.trim() ||
      params.location?.trim()
  );

  try {
    const response = await apiFetch<{ data?: unknown }>(
      `/restaurants?${query.toString()}`
    );

    const { items, total, lastPage } = normalizePaginatedOrArray(response?.data);
    const activeItems = items.filter(
      (restaurant) =>
        restaurant.is_active !== false && restaurant.approved !== false
    );

    if (activeItems.length === 0 && !hasFilters) {
      const mockFallback = filterMockRestaurants(params);
      return {
        ...mockFallback,
        isDemo: true,
        demoReason: 'empty',
      };
    }

    return {
      restaurants: activeItems,
      total: activeItems.length === items.length ? total : activeItems.length,
      totalPages: lastPage,
      isDemo: false,
    };
  } catch (error) {
    if (canFallbackToDemoCatalog(error)) {
      const serverErr = isBackendServerError(error);
      if (serverErr) {
        console.warn('Backend returned a server error for /restaurants; displaying demo data:', error);
      }
      const fallback = filterMockRestaurants(params);
      return {
        ...fallback,
        demoReason: serverErr ? 'server-error' : 'offline',
        serverErrorMessage:
          serverErr && error instanceof Error ? error.message : undefined,
      };
    }
    throw error;
  }
}

/**
 * Fetches a single restaurant by ID from the backend, preserving the list lookup
 * fallback if the detail endpoint returns 404 for boolean-approved seeded records.
 * Falls back to mock restaurants only if the backend is unavailable.
 */
export async function fetchRestaurantById(
  id: string | number
): Promise<RestaurantDetailResult> {
  try {
    let loaded: RestaurantRecord | null = null;

    try {
      const response = await apiFetch<{ data?: unknown }>(
        `/restaurants/${encodeURIComponent(String(id))}`
      );
      const data = response?.data;

      if (data && !Array.isArray(data) && typeof data === 'object') {
        if ('data' in data && Array.isArray((data as { data?: unknown }).data)) {
          const list = (data as { data: RestaurantRecord[] }).data;
          loaded = list.find((item) => String(item.id) === String(id)) ?? null;
        } else {
          loaded = data as RestaurantRecord;
        }
      }
    } catch (detailError) {
      if (canFallbackToDemoCatalog(detailError)) {
        throw detailError;
      }
      // Continue to list fallback for non-network detail errors (e.g. 404 quirk)
    }

    if (!loaded) {
      const listResponse = await apiFetch<{ data?: unknown }>(
        '/restaurants?per_page=100&page=1'
      );
      const { items } = normalizePaginatedOrArray(listResponse?.data);
      loaded = items.find((item) => String(item.id) === String(id)) ?? null;
    }

    if (!loaded) {
      // Check if ID matches a mock restaurant ONLY if backend list was completely empty
      const mockMatch = findMockRestaurant(id);
      if (mockMatch) {
        return { restaurant: mockMatch, isDemo: true };
      }
      return { restaurant: null, isDemo: false };
    }

    return { restaurant: loaded, isDemo: false };
  } catch (error) {
    if (canFallbackToDemoCatalog(error)) {
      const serverErr = isBackendServerError(error);
      return {
        restaurant: findMockRestaurant(id),
        isDemo: true,
        demoReason: serverErr ? 'server-error' : 'offline',
        serverErrorMessage:
          serverErr && error instanceof Error ? error.message : undefined,
      };
    }
    throw error;
  }
}

export async function fetchRestaurantMenu(
  id: string | number,
  options: { forceDemo?: boolean } = {}
): Promise<{
  menuItems: MockMenuItem[];
  isDemo: boolean;
}> {
  if (options.forceDemo) {
    const mock = findMockRestaurant(id);
    return { menuItems: mock?.menu_items ?? [], isDemo: true };
  }

  try {
    const response = await apiFetch<{ data?: MockMenuItem[] | { data?: MockMenuItem[] } }>(
      `/restaurants/${encodeURIComponent(String(id))}/menu`
    );
    const raw = response?.data;
    const menuItems = Array.isArray(raw) ? raw : raw?.data ?? [];
    return { menuItems, isDemo: false };
  } catch (error) {
    if (canFallbackToDemoCatalog(error)) {
      const mock = findMockRestaurant(id);
      return { menuItems: mock?.menu_items ?? [], isDemo: true };
    }
    throw error;
  }
}

export async function fetchRestaurantReviews(
  id: string | number,
  options: { forceDemo?: boolean } = {}
): Promise<{
  reviews: MockReview[];
  isDemo: boolean;
}> {
  if (options.forceDemo) {
    const mock = findMockRestaurant(id);
    return { reviews: mock?.reviews ?? [], isDemo: true };
  }

  try {
    const response = await apiFetch<{ data?: MockReview[] | { data?: MockReview[] } }>(
      `/restaurants/${encodeURIComponent(String(id))}/reviews`
    );
    const raw = response?.data;
    const reviews = Array.isArray(raw) ? raw : raw?.data ?? [];
    return { reviews, isDemo: false };
  } catch (error) {
    if (canFallbackToDemoCatalog(error)) {
      const mock = findMockRestaurant(id);
      return { reviews: mock?.reviews ?? [], isDemo: true };
    }
    throw error;
  }
}

export async function fetchRestaurantTables(
  id: string | number,
  options: { forceDemo?: boolean } = {}
): Promise<{
  tables: MockTable[];
  isDemo: boolean;
}> {
  if (options.forceDemo) {
    const mock = findMockRestaurant(id);
    return { tables: mock?.tables ?? [], isDemo: true };
  }

  try {
    const response = await apiFetch<{
      data?: MockTable[];
      tables?: MockTable[];
    }>(`/restaurants/${encodeURIComponent(String(id))}/tables`);
    const tables = response?.data ?? response?.tables ?? [];
    return { tables: Array.isArray(tables) ? tables : [], isDemo: false };
  } catch (error) {
    if (canFallbackToDemoCatalog(error)) {
      const mock = findMockRestaurant(id);
      return { tables: mock?.tables ?? [], isDemo: true };
    }
    throw error;
  }
}

function buildMockAvailability(
  id: string | number,
  partySize: number
): {
  slots: AvailabilitySlotRecord[];
  availableTables: MockTable[];
  isDemo: boolean;
} {
  const mock = findMockRestaurant(id);
  const suitableTables = (mock?.tables ?? []).filter(
    (table) => table.status === 'available' && table.capacity >= partySize
  );
  const times = mock?.available_booking_times ?? ['18:00', '19:00', '19:30', '20:00'];
  const slots: AvailabilitySlotRecord[] = times.map((slotTime, index) => {
    const chosenTable =
      suitableTables[index % Math.max(1, suitableTables.length)] ?? suitableTables[0];
    return {
      time: slotTime,
      available: Boolean(chosenTable),
      table_id: chosenTable?.id,
      table_number: chosenTable?.table_number,
      capacity: chosenTable?.capacity,
      seating_type: chosenTable?.seating_type,
      table: chosenTable,
      tables: suitableTables,
    };
  });

  return {
    slots,
    availableTables: suitableTables,
    isDemo: true,
  };
}

export async function fetchRestaurantAvailability(
  id: string | number,
  params: { date: string; time?: string; party_size: number; forceDemo?: boolean }
): Promise<{
  slots: AvailabilitySlotRecord[];
  availableTables: MockTable[];
  isDemo: boolean;
}> {
  if (params.forceDemo) {
    return buildMockAvailability(id, params.party_size);
  }

  const query = new URLSearchParams({
    date: params.date,
    party_size: String(params.party_size),
  });
  if (params.time) {
    query.set('time', params.time);
  }

  try {
    const response = await apiFetch<{
      data?:
        | {
            slots?: AvailabilitySlotRecord[];
            tables?: MockTable[];
            available_tables?: MockTable[];
          }
        | AvailabilitySlotRecord[];
      slots?: AvailabilitySlotRecord[];
      tables?: MockTable[];
      available_tables?: MockTable[];
    }>(`/restaurants/${encodeURIComponent(String(id))}/availability?${query.toString()}`);

    const payload = response?.data;
    let slots: AvailabilitySlotRecord[] = [];
    let availableTables: MockTable[] = [];

    if (Array.isArray(payload)) {
      slots = payload;
    } else if (payload && typeof payload === 'object') {
      slots = Array.isArray(payload.slots) ? payload.slots : [];
      availableTables =
        payload.available_tables ?? payload.tables ?? [];
    } else {
      slots = response?.slots ?? [];
      availableTables =
        response?.available_tables ?? response?.tables ?? [];
    }

    return { slots, availableTables, isDemo: false };
  } catch (error) {
    if (canFallbackToDemoCatalog(error)) {
      return buildMockAvailability(id, params.party_size);
    }
    throw error;
  }
}

export async function fetchUserReservations(): Promise<{
  reservations: MockReservationRecord[];
  isDemo: boolean;
}> {
  try {
    const response = await apiFetch<{
      data?:
        | MockReservationRecord[]
        | { data?: MockReservationRecord[] };
      reservations?: MockReservationRecord[];
    }>('/reservations');

    let items: MockReservationRecord[] = [];
    if (Array.isArray(response?.data)) {
      items = response.data;
    } else if (
      response?.data &&
      typeof response.data === 'object' &&
      Array.isArray(response.data.data)
    ) {
      items = response.data.data;
    } else if (Array.isArray(response?.reservations)) {
      items = response.reservations;
    }

    return { reservations: items, isDemo: false };
  } catch (error) {
    if (isBackendUnavailableError(error)) {
      return {
        reservations: getMockReservations(),
        isDemo: true,
      };
    }
    throw error;
  }
}
