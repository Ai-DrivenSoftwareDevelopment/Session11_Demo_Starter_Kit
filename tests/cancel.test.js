import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('Tiêu chí 1: hủy lịch chưa bắt đầu trong cùng ngày được chấp nhận (200), lịch thành Đã hủy', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '10:30', '11:30');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 1: hủy lịch chưa bắt đầu ở ngày sau được chấp nhận (200), lịch thành Đã hủy', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 2: hủy lịch đã qua trong cùng ngày bị từ chối (409), lịch vẫn Đã đặt', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '08:00', '09:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 2: hủy lịch đã qua ở ngày trước bị từ chối (409), lịch vẫn Đã đặt', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-14', '11:00', '12:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 3: hủy lịch bắt đầu đúng lúc này bị từ chối (409), lịch vẫn Đã đặt', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const created = await app.book('2030-01-15', '10:00', '11:00');
  assert.equal(created.status, 201);

  const res = await app.cancel(created.body.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});
