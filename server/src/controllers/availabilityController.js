const prisma = require('../lib/prisma');

const SLOT_RE = /^([01]\d|2[0-3]):[0-5]\d$/; // "HH:MM", 24h
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_RANGE_DAYS = 14;
const MAX_RANGE_DAYS = 60;

function parseDateOnly(dateStr) {
  if (!DATE_RE.test(dateStr)) return null;
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  return isNaN(d.getTime()) ? null : d;
}

function toDateOnlyString(date) {
  return date.toISOString().slice(0, 10);
}

function serializeAvailability(row) {
  return {
    id: row.id,
    agentId: row.agentId,
    date: toDateOnlyString(row.date),
    timeSlots: row.timeSlots,
  };
}

async function setAvailability(req, res) {
  try {
    const { date, timeSlots } = req.body;

    if (!date || typeof date !== 'string') {
      return res.status(400).json({ error: 'date is required (format: YYYY-MM-DD)' });
    }
    const parsedDate = parseDateOnly(date);
    if (!parsedDate) {
      return res.status(400).json({ error: 'date must be a valid date in YYYY-MM-DD format' });
    }

    if (!Array.isArray(timeSlots) || timeSlots.length === 0) {
      return res.status(400).json({ error: 'timeSlots must be a non-empty array of "HH:MM" strings' });
    }
    const invalidSlots = timeSlots.filter((s) => typeof s !== 'string' || !SLOT_RE.test(s));
    if (invalidSlots.length) {
      return res.status(400).json({ error: `invalid time slot(s): ${invalidSlots.join(', ')}` });
    }

    const uniqueSortedSlots = [...new Set(timeSlots)].sort();

    const availability = await prisma.availability.upsert({
      where: { agentId_date: { agentId: req.user.id, date: parsedDate } },
      update: { timeSlots: uniqueSortedSlots },
      create: { agentId: req.user.id, date: parsedDate, timeSlots: uniqueSortedSlots },
    });

    return res.status(200).json({ availability: serializeAvailability(availability) });
  } catch (err) {
    console.error('set availability error:', err);
    return res.status(500).json({ error: 'Something went wrong while saving availability' });
  }
}

async function getAgentAvailability(req, res) {
  try {
    const { agentId } = req.params;
    let { from, to } = req.query;

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    let fromDate = from ? parseDateOnly(from) : today;
    if (from && !fromDate) {
      return res.status(400).json({ error: 'from must be a valid date in YYYY-MM-DD format' });
    }

    let toDate;
    if (to) {
      toDate = parseDateOnly(to);
      if (!toDate) {
        return res.status(400).json({ error: 'to must be a valid date in YYYY-MM-DD format' });
      }
    } else {
      toDate = new Date(fromDate);
      toDate.setUTCDate(toDate.getUTCDate() + DEFAULT_RANGE_DAYS);
    }

    if (toDate < fromDate) {
      return res.status(400).json({ error: 'to must be on or after from' });
    }
    const rangeDays = Math.round((toDate - fromDate) / 86400000);
    if (rangeDays > MAX_RANGE_DAYS) {
      return res.status(400).json({ error: `date range cannot exceed ${MAX_RANGE_DAYS} days` });
    }

    const [availabilityRows, confirmedBookings] = await Promise.all([
      prisma.availability.findMany({
        where: { agentId, date: { gte: fromDate, lte: toDate } },
        orderBy: { date: 'asc' },
      }),
      prisma.booking.findMany({
        where: { agentId, status: 'CONFIRMED', date: { gte: fromDate, lte: toDate } },
        select: { date: true, timeSlot: true },
      }),
    ]);

    const bookedKeys = new Set(confirmedBookings.map((b) => `${toDateOnlyString(b.date)}|${b.timeSlot}`));

    const availability = availabilityRows.map((row) => {
      const dateStr = toDateOnlyString(row.date);
      return {
        date: dateStr,
        timeSlots: row.timeSlots.filter((slot) => !bookedKeys.has(`${dateStr}|${slot}`)),
      };
    });

    return res.json({ agentId, from: toDateOnlyString(fromDate), to: toDateOnlyString(toDate), availability });
  } catch (err) {
    console.error('get availability error:', err);
    return res.status(500).json({ error: "Something went wrong while fetching the agent's availability" });
  }
}

async function remove(req, res) {
  try {
    const existing = await prisma.availability.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Availability entry not found' });
    }
    if (existing.agentId !== req.user.id) {
      return res.status(403).json({ error: 'You do not own this availability entry' });
    }

    await prisma.availability.delete({ where: { id: req.params.id } });
    return res.status(204).send();
  } catch (err) {
    console.error('delete availability error:', err);
    return res.status(500).json({ error: 'Something went wrong while removing availability' });
  }
}

module.exports = { setAvailability, getAgentAvailability, remove };
