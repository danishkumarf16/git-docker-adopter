import Redis from "ioredis";

export const createRedis = (cfg) => {
  const client = new Redis({
    host: cfg.get("redis.host"),
    port: cfg.get("redis.port"),
    db: cfg.has("redis.db") ? cfg.get("redis.db") : 0
  });

  return {
    get: (key) => client.get(key),
    set: (key, value, mode, ttl) => client.set(key, value, mode, ttl),
    del: (key) => client.del(key),
    quit: () => client.quit()
  };
};
