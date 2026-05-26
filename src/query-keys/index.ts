export { authKeys } from './authKeys';
export { itemKeys } from './itemsKeys';
export { commentKeys } from './commentsKeys';
export { notificationKeys } from './notificationsKeys';

export {
  QueryKeyBuilder,
  queryKey,
  KeySuffix,
  QueryKeyFactory,
  createQueryKeyFactory,
  isQueryKeyMatch,
  getQueryKeyPrefix,
  serializeQueryKey,
  deserializeQueryKey,
} from './queryKeyFactory';

export type {
  QueryKeyPattern,
  ExtractQueryKey,
  QueryKeyArray,
  QueryKeyPart,
} from './queryKeyFactory';

export { QueryInvalidator } from './queryInvalidator';

export {
  OptimisticUpdate,
  createOptimisticUpdate,
  createListOptimisticUpdate,
  createDetailOptimisticUpdate,
} from './optimisticUpdates';

export const queryKeys = {
  auth: authKeys,
  items: itemKeys,
  comments: commentKeys,
  notifications: notificationKeys,
};

export type QueryKeys = typeof queryKeys;

export default queryKeys;
