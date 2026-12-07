import request from 'supertest';
import { expect } from 'chai';
import app from '../../src/app.js';
import { DELIVERY_STATUS, DOCUMENT_TYPES, ORDER_STATUS, USER_ROLES } from '../../src/constants/index.js';
import { clearDatabase } from '../helpers/db.js';
import { buildOrder, createUser } from '../helpers/factories.js';
import { clearUploads, samplePdf } from '../helpers/uploads.js';

describe('Flujo completo de un envio', () => {
  beforeEach(async () => {
    await clearDatabase();
    await clearUploads();
  });
  after(async () => {
    await clearDatabase();
    await clearUploads();
  });

  it('pedido -> entrega -> asignacion -> en camino -> entregada con comprobante', async () => {
    const customer = await createUser();
    const driver = await createUser({ role: USER_ROLES.DRIVER });

    const orderRes = await request(app).post('/api/orders').send(buildOrder(customer._id));
    expect(orderRes.status).to.equal(201);
    const order = orderRes.body.payload;
    expect(order.status).to.equal(ORDER_STATUS.CREATED);

    const deliveryRes = await request(app).post('/api/deliveries').send({ order: order._id });
    expect(deliveryRes.status).to.equal(201);
    const delivery = deliveryRes.body.payload;
    expect(delivery.status).to.equal(DELIVERY_STATUS.PENDING);

    const assigned = await request(app).put(`/api/deliveries/${delivery._id}`).send({ driver: driver._id });
    expect(assigned.status).to.equal(200);
    expect(assigned.body.payload.driver).to.equal(driver._id);

    const inTransit = await request(app).put(`/api/deliveries/${delivery._id}`).send({ status: DELIVERY_STATUS.IN_TRANSIT });
    expect(inTransit.body.payload.status).to.equal(DELIVERY_STATUS.IN_TRANSIT);

    const receipt = await request(app)
      .post(`/api/deliveries/${delivery._id}/receipts`)
      .attach('file', samplePdf().buffer, { filename: 'firma.pdf', contentType: 'application/pdf' });
    expect(receipt.status).to.equal(201);
    expect(receipt.body.payload.receipts).to.have.lengthOf(1);
    expect(receipt.body.payload.receipts[0].documentType).to.equal(DOCUMENT_TYPES.PROOF_OF_DELIVERY);

    const delivered = await request(app).put(`/api/deliveries/${delivery._id}`).send({ status: DELIVERY_STATUS.DELIVERED });
    expect(delivered.body.payload.status).to.equal(DELIVERY_STATUS.DELIVERED);
    expect(delivered.body.payload.deliveredAt).to.be.a('string');

    const closed = await request(app).put(`/api/orders/${order._id}`).send({ status: ORDER_STATUS.DELIVERED });
    expect(closed.body.payload.status).to.equal(ORDER_STATUS.DELIVERED);

    const byDriver = await request(app).get(`/api/deliveries?driver=${driver._id}`);
    const byStatus = await request(app).get(`/api/orders?status=${ORDER_STATUS.DELIVERED}`);
    expect(byDriver.body.payload).to.have.lengthOf(1);
    expect(byDriver.body.payload[0].status).to.equal(DELIVERY_STATUS.DELIVERED);
    expect(byStatus.body.payload.map((o) => o._id)).to.deep.equal([order._id]);
  });
});
