import { type DataStatus, useData } from './DataProvider';

export interface Connection {
  status: DataStatus;
  error: string | null;
  isLive: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
}

export function useConnection(): Connection {
  const { status, error, connect, disconnect } = useData();
  return {
    status,
    error,
    isLive: status === 'live',
    isConnecting: status === 'connecting',
    connect,
    disconnect,
  };
}
