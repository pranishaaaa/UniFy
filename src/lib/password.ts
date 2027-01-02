/**
 * bcrypt work factor. Each step doubles the time: 12 takes a fraction of a second,
 * while 16 would block a small server for several seconds at every login.
 */
export const PASSWORD_HASH_COST = 12;
