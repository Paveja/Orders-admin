export const formatOrderNumber = (sequence: number) => `ORD-${String(sequence).padStart(6, '0')}`;
