const redis = require('redis');
const notFoundError = require('../exceptions/notFoundError.js');

class cacheService{
  constructor(){
    this._client = redis.createClient({
      socket: {
        host: process.env.REDIS_SERVER,
      }
    });
    this._client.on('error', (error) => {
      console.error(error);
    })
    this._client.connect();
  }
  async set(key, value, expired= 1800){
    await this._client.set(key, value, {
      EX: expired,
    });
  }
  async get(key){
    const result = await this._client.get(key);
    if(result === null ) {
      throw new notFoundError('Cache not found');
    }
    return result;
  }

  async delete(key){
    return this._client.del(key);
  }
}

module.exports = cacheService;