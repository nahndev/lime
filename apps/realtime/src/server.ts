import { defineRoom, defineServer } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { OFFICE_ROOM_NAME } from '@lime/constants';
import { OfficeRoom } from './modules/office/office.room.js';

export const createServer = () =>
  defineServer({
    transport: new WebSocketTransport(),
    rooms: { [OFFICE_ROOM_NAME]: defineRoom(OfficeRoom) },
  });
