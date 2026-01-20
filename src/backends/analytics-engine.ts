import type { BotVisit, LoggerBackend } from '../types';

export class AnalyticsEngineBackend implements LoggerBackend {
  private dataset: AnalyticsEngineDataset;

  constructor(dataset: AnalyticsEngineDataset) {
    this.dataset = dataset;
  }

  async log(visit: BotVisit): Promise<void> {
    // Analytics Engine uses a different data structure
    // It's optimized for time-series data
    this.dataset.writeDataPoint({
      blobs: [
        visit.userAgent,
        visit.url,
        visit.method,
        visit.ipAddress || '',
        visit.country || '',
        visit.referer || '',
        visit.cfRay || '',
      ],
      doubles: [1], // Count
      indexes: [visit.country || 'unknown'], // Indexed field for filtering
    });
  }
}
