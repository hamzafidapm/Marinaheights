const prisma = require('../lib/prisma');

const REQUIRED_FIELDS = ['title', 'description', 'price', 'location', 'type', 'sqft'];
const NUMERIC_FIELDS = ['price', 'bedrooms', 'bathrooms', 'sqft'];

// Prisma's Decimal doesn't serialize as a plain number by default; the API contract is numbers.
function serializeProperty(property) {
  return { ...property, price: Number(property.price) };
}

function validatePropertyInput(body, { partial = false } = {}) {
  const errors = [];

  if (!partial) {
    for (const field of REQUIRED_FIELDS) {
      if (body[field] === undefined || body[field] === null || body[field] === '') {
        errors.push(`${field} is required`);
      }
    }
  }

  for (const field of NUMERIC_FIELDS) {
    if (body[field] !== undefined && (isNaN(Number(body[field])) || Number(body[field]) < 0)) {
      errors.push(`${field} must be a non-negative number`);
    }
  }
  if (body.price !== undefined && Number(body.price) <= 0) {
    errors.push('price must be greater than 0');
  }
  if (body.sqft !== undefined && Number(body.sqft) <= 0) {
    errors.push('sqft must be greater than 0');
  }
  if (body.images !== undefined && !Array.isArray(body.images)) {
    errors.push('images must be an array of URLs');
  }

  return errors;
}

async function list(req, res) {
  try {
    const { location, type, minPrice, maxPrice, bedrooms, page = '1', limit = '12' } = req.query;

    const where = {};
    if (location) where.location = { contains: String(location), mode: 'insensitive' };
    if (type) where.type = { equals: String(type), mode: 'insensitive' };
    if (bedrooms !== undefined && !isNaN(Number(bedrooms))) where.bedrooms = Number(bedrooms);
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && !isNaN(Number(minPrice))) where.price.gte = Number(minPrice);
      if (maxPrice !== undefined && !isNaN(Number(maxPrice))) where.price.lte = Number(maxPrice);
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      prisma.property.findMany({ where, skip, take: limitNum, orderBy: { createdAt: 'desc' } }),
      prisma.property.count({ where }),
    ]);

    return res.json({
      data: data.map(serializeProperty),
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error('list properties error:', err);
    return res.status(500).json({ error: 'Something went wrong while fetching properties' });
  }
}

async function getById(req, res) {
  try {
    const property = await prisma.property.findUnique({
      where: { id: req.params.id },
      include: { agent: { select: { id: true, name: true, phone: true } } },
    });
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    return res.json({ property: serializeProperty(property) });
  } catch (err) {
    console.error('get property error:', err);
    return res.status(500).json({ error: 'Something went wrong while fetching the property' });
  }
}

async function create(req, res) {
  try {
    const errors = validatePropertyInput(req.body);
    if (errors.length) {
      return res.status(400).json({ error: errors.join(', ') });
    }

    const { title, description, price, location, type, bedrooms, bathrooms, sqft, images, tourUrl } = req.body;

    const property = await prisma.property.create({
      data: {
        title,
        description,
        price: Number(price),
        location,
        type,
        bedrooms: bedrooms !== undefined ? Number(bedrooms) : 0,
        bathrooms: bathrooms !== undefined ? Number(bathrooms) : 0,
        sqft: Number(sqft),
        images: Array.isArray(images) ? images : [],
        tourUrl: tourUrl || null,
        agentId: req.user.id,
      },
    });

    return res.status(201).json({ property: serializeProperty(property) });
  } catch (err) {
    console.error('create property error:', err);
    return res.status(500).json({ error: 'Something went wrong while creating the property' });
  }
}

async function update(req, res) {
  try {
    const existing = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Property not found' });
    }
    if (existing.agentId !== req.user.id) {
      return res.status(403).json({ error: 'You do not own this listing' });
    }

    const errors = validatePropertyInput(req.body, { partial: true });
    if (errors.length) {
      return res.status(400).json({ error: errors.join(', ') });
    }

    const { title, description, price, location, type, bedrooms, bathrooms, sqft, images, tourUrl } = req.body;
    const data = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = Number(price);
    if (location !== undefined) data.location = location;
    if (type !== undefined) data.type = type;
    if (bedrooms !== undefined) data.bedrooms = Number(bedrooms);
    if (bathrooms !== undefined) data.bathrooms = Number(bathrooms);
    if (sqft !== undefined) data.sqft = Number(sqft);
    if (images !== undefined) data.images = images;
    if (tourUrl !== undefined) data.tourUrl = tourUrl;

    const property = await prisma.property.update({ where: { id: req.params.id }, data });
    return res.json({ property: serializeProperty(property) });
  } catch (err) {
    console.error('update property error:', err);
    return res.status(500).json({ error: 'Something went wrong while updating the property' });
  }
}

async function remove(req, res) {
  try {
    const existing = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Property not found' });
    }
    if (existing.agentId !== req.user.id) {
      return res.status(403).json({ error: 'You do not own this listing' });
    }

    await prisma.property.delete({ where: { id: req.params.id } });
    return res.status(204).send();
  } catch (err) {
    console.error('delete property error:', err);
    return res.status(500).json({ error: 'Something went wrong while deleting the property' });
  }
}

module.exports = { list, getById, create, update, remove };
