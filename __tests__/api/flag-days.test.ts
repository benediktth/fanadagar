import { describe, it, expect, vi } from 'vitest';

// Mock the database
vi.mock('@/lib/db', () => ({
  sql: vi.fn().mockResolvedValue([
    {
      id: 1,
      date: '2026-05-01',
      name_is: '1. maí - Verkalýðsdagurinn',
      sunrise: '04:22:00',
      sunset: '22:14:00',
      day_before_utc: '2026-04-30T19:00:00Z',
      morning_utc: '2026-05-01T04:22:00Z',
      evening_utc: '2026-05-01T22:14:00Z',
    },
  ]),
}));

describe('GET /api/flag-days', () => {
  it('should return flag days', async () => {
    const { GET } = await import('@/app/api/flag-days/route');
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty('name_is');
    expect(data[0]).toHaveProperty('sunrise');
    expect(data[0]).toHaveProperty('sunset');
  });
});
