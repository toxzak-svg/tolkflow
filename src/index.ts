export { TolkFlowClient } from './client';
export * from './types';

// Convenience exports
import { TolkFlowClient } from './client';
import type { TolkFlowConfig } from './types';

export class TolkFlowSDK extends TolkFlowClient {
  constructor(config: TolkFlowConfig) {
    super(config);
  }
}

export default TolkFlowSDK;
