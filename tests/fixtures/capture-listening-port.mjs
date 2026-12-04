import { Server } from 'node:net';

const listen = Server.prototype.listen;
Server.prototype.listen = function (...args) {
  this.once('listening', () => console.log('TEST_PORT=' + this.address().port));
  return listen.apply(this, args);
};
