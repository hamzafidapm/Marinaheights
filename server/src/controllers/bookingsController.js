const prisma = require('../lib/prisma');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLOT_RE = /^([01]\d|2[0-3]):[0-5]\d$/; // "HH:MM", 24h

function parseDateOnly(dateStr) {
  if (!DATE_RE.test(dateStr)) return null;
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  return isNaN(d.getTime()) ? null : d;
}

function toDateOnlyString(date) {
  return date.toISOString().slice(0, 10);
}

function serializeBooking(booking) {
  return {
    id: booking.id,
    date: toDateOnlyString(booking.date),
    timeSlot: booking.timeSlot,
    status: booking.status,
    createdAt: booking.createdAt,
    property: booking.property
      ? {
          id: booking.property.id,
          title: booking.property.title,
          location: booking.property.location,
          price: Number(booking.property.price),
          images: booking.property.images,
        }
      : undefined,
    agent: booking.agent
      ? { id: booking.agent.id, name: booking.agent.name, phone: booking.agent.phone }
      : undefined,
    customer: booking.user
      ? { id: booking.user.id, name: booking.user.name, phone: booking.user.phone, email: booking.user.email }
      : undefined,
  };
}

async function create(req, res) {
  try {
    const { propertyId, date, timeSlot } = req.body;

    if (!propertyId || !date || !timeSlot) {
      return res.status(400).json({ error: 'propertyId, date and timeSlot are required' });
    }

    const parsedDate = parseDateOnly(date);
    if (!parsedDate) {
      return res.status(400).json({ error: 'date must be a valid date in YYYY-MM-DD format' });
    }
    if (!SLOT_RE.test(timeSlot)) {
      return res.status(400).json({ error: 'timeSlot must be in HH:MM (24h) format' });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (parsedDate <= today) {
      return res.status(400).json({ error: 'Bookings must be made at least one day in advance' });
    }

    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const duplicatePending = await prisma.booking.findFirst({
      where: { userId: req.user.id, propertyId, status: 'PENDING' },
    });
    if (duplicatePending) {
      return res.status(409).json({ error: 'You already have a pending booking for this property' });
    }

    const slotTaken = await prisma.booking.findFirst({
      where: {
        agentId: property.agentId,
        date: parsedDate,
        timeSlot,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });
    if (slotTaken) {
      return res.status(409).json({ error: 'That time slot has just been booked — please pick another' });
    }

    const booking = await prisma.booking.create({
      data: {
        agentId: property.agentId,
        propertyId,
        userId: req.user.id,
        date: parsedDate,
        timeSlot,
        status: 'PENDING',
      },
      include: { property: true, agent: { select: { id: true, name: true, phone: true } } },
    });

    return res.status(201).json({ booking: serializeBooking(booking) });
  } catch (err) {
    console.error('create booking error:', err);
    return res.status(500).json({ error: 'Something went wrong while creating the booking' });
  }
}

async function listMine(req, res) {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: { property: true, agent: { select: { id: true, name: true, phone: true } } },
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
    });
    return res.json({ data: bookings.map(serializeBooking) });
  } catch (err) {
    console.error('list my bookings error:', err);
    return res.status(500).json({ error: 'Something went wrong while fetching your bookings' });
  }
}

async function listForAgent(req, res) {
  try {
    const bookings = await prisma.booking.findMany({
      where: { agentId: req.user.id },
      include: { property: true, user: { select: { id: true, name: true, phone: true, email: true } } },
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
    });
    return res.json({ data: bookings.map(serializeBooking) });
  } catch (err) {
    console.error('list agent bookings error:', err);
    return res.status(500).json({ error: 'Something went wrong while fetching bookings' });
  }
}

module.exports = { create, listMine, listForAgent };
