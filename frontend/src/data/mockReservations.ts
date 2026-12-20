export interface MockReservationRecord {
  id: number;
  restaurant_id: number;
  restaurant_name: string;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'declined';
  table_id: number;
  table: {
    id: number;
    table_number: number;
    capacity: number;
    seating_type: string;
  };
  notes?: string | null;
  special_requests?: string | null;
  created_at: string;
  isDemo: true;
}

function formatOffsetDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMockReservations(): MockReservationRecord[] {
  return [
    {
      id: 9001,
      restaurant_id: 101,
      restaurant_name: 'Bella Italia',
      reservation_date: formatOffsetDate(2),
      reservation_time: '19:30',
      party_size: 2,
      status: 'confirmed',
      table_id: 1011,
      table: {
        id: 1011,
        table_number: 1,
        capacity: 2,
        seating_type: 'window',
      },
      notes: 'Anniversary dinner — window table requested',
      special_requests: 'Sample demo reservation (not stored in database)',
      created_at: new Date().toISOString(),
      isDemo: true,
    },
    {
      id: 9002,
      restaurant_id: 103,
      restaurant_name: 'Golden Spoon',
      reservation_date: formatOffsetDate(5),
      reservation_time: '18:30',
      party_size: 4,
      status: 'pending',
      table_id: 1031,
      table: {
        id: 1031,
        table_number: 1,
        capacity: 4,
        seating_type: 'mesob',
      },
      notes: 'Traditional Jebena Buna coffee ceremony requested',
      special_requests: 'Ye’tsom vegan fasting platter for two guests',
      created_at: new Date().toISOString(),
      isDemo: true,
    },
    {
      id: 9003,
      restaurant_id: 102,
      restaurant_name: 'Urban Grill',
      reservation_date: formatOffsetDate(-6),
      reservation_time: '20:00',
      party_size: 4,
      status: 'completed',
      table_id: 1022,
      table: {
        id: 1022,
        table_number: 2,
        capacity: 4,
        seating_type: 'booth',
      },
      notes: 'Business dinner',
      special_requests: null,
      created_at: new Date(Date.now() - 6 * 86400000).toISOString(),
      isDemo: true,
    },
  ];
}
