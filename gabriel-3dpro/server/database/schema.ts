// Schéma Drizzle de la base MySQL/MariaDB d'Infomaniak.
// Il décrit les tables existantes (reprises telles quelles) et les ajouts
// de server/database/init/01-extension.sql. Seules les tables utilisées
// par le nouveau site sont déclarées ici ; on ajoutera les autres au besoin.
import {
  char,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  tinyint,
  varchar
} from 'drizzle-orm/mysql-core'

// ---------- Tables existantes ----------

export const materials = mysqlTable('materials', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  badge: varchar('badge', { length: 50 }),
  cardLabel: varchar('card_label', { length: 100 }),
  subtitle: varchar('subtitle', { length: 255 }),
  description: text('description'),
  tags: varchar('tags', { length: 255 }),
  imagePath: varchar('image_path', { length: 255 }),
  showInOrder: tinyint('show_in_order').default(1),
  sortOrder: int('sort_order').default(0),
  isActive: tinyint('is_active').default(1),
  inStock: tinyint('in_stock').default(1),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow()
})

export const finitions = mysqlTable('finitions', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  description: varchar('description', { length: 255 }),
  inStock: tinyint('in_stock').default(1),
  sortOrder: int('sort_order').default(0),
  imagePath: varchar('image_path', { length: 255 }),
  badge: varchar('badge', { length: 80 }),
  cardLabel: varchar('card_label', { length: 120 }),
  tags: varchar('tags', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow()
})

export const coloris = mysqlTable('coloris', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 80 }).notNull(),
  hex: varchar('hex', { length: 7 }),
  inStock: tinyint('in_stock').default(1),
  sortOrder: int('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow()
})

export const products = mysqlTable('products', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 160 }).unique('uq_products_slug'), // ajout
  material: varchar('material', { length: 150 }),
  finitionId: int('finition_id').references(() => finitions.id, { onDelete: 'set null' }), // ajout
  description: text('description'),
  price: varchar('price', { length: 50 }), // ancien prix en texte, gardé pour l'ancien site
  priceCents: int('price_cents'), // ajout
  oldPriceCents: int('old_price_cents'), // ajout
  priceNote: varchar('price_note', { length: 100 }),
  badge: varchar('badge', { length: 50 }),
  badgeType: varchar('badge_type', { length: 20 }).default(''),
  imgLabel: varchar('img_label', { length: 100 }),
  tags: varchar('tags', { length: 255 }),
  imagePath: varchar('image_path', { length: 255 }),
  sortOrder: int('sort_order').default(0),
  isActive: tinyint('is_active').default(1),
  inStock: tinyint('in_stock').default(1),
  shippingFormatId: int('shipping_format_id'), // ajout
  weightG: int('weight_g'), // ajout
  modelPath: varchar('model_path', { length: 255 }), // ajout
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow()
})

export const productColoris = mysqlTable('product_coloris', {
  productId: int('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  colorisId: int('coloris_id').notNull().references(() => coloris.id, { onDelete: 'cascade' }),
  inStock: tinyint('in_stock').notNull().default(1) // ajout
}, t => [primaryKey({ columns: [t.productId, t.colorisId] })])

export const productImages = mysqlTable('product_images', {
  id: int('id').autoincrement().primaryKey(),
  productId: int('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  imagePath: varchar('image_path', { length: 255 }).notNull(),
  sortOrder: int('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow()
})

// ---------- Nouvelles tables ----------

export const shippingFormats = mysqlTable('shipping_formats', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  maxWeightG: int('max_weight_g'),
  sizeRank: int('size_rank').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow()
})

export const shippingRates = mysqlTable('shipping_rates', {
  id: int('id').autoincrement().primaryKey(),
  shippingFormatId: int('shipping_format_id').notNull().references(() => shippingFormats.id, { onDelete: 'cascade' }),
  zone: mysqlEnum('zone', ['CH', 'EU', 'WORLD']).notNull(),
  service: mysqlEnum('service', ['economy', 'priority']).notNull(),
  priceCents: int('price_cents').notNull()
})

export const translations = mysqlTable('translations', {
  id: int('id').autoincrement().primaryKey(),
  entity: varchar('entity', { length: 40 }).notNull(),
  entityId: int('entity_id').notNull(),
  field: varchar('field', { length: 40 }).notNull(),
  locale: char('locale', { length: 2 }).notNull(),
  value: text('value').notNull(),
  reviewed: tinyint('reviewed').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow()
})

export const settings = mysqlTable('settings', {
  key: varchar('key', { length: 80 }).primaryKey(),
  value: text('value'),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow()
})

export const adminUsers = mysqlTable('admin_users', {
  id: int('id').autoincrement().primaryKey(),
  email: varchar('email', { length: 150 }).notNull().unique('uq_admin_email'),
  name: varchar('name', { length: 100 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: mysqlEnum('role', ['gestion', 'technique']).notNull().default('gestion'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow()
})

// ---------- Demandes sur mesure (05-demandes-sur-mesure.sql) ----------

export const customRequests = mysqlTable('custom_requests', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 150 }).notNull(),
  email: varchar('email', { length: 150 }).notNull(),
  phone: varchar('phone', { length: 30 }),
  description: text('description').notNull(),
  dimensions: varchar('dimensions', { length: 150 }),
  material: varchar('material', { length: 100 }),
  status: mysqlEnum('status', ['nouvelle', 'devis_envoye', 'acceptee', 'en_impression', 'terminee', 'refusee']).notNull().default('nouvelle'),
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow()
})

export const customRequestFiles = mysqlTable('custom_request_files', {
  id: int('id').autoincrement().primaryKey(),
  requestId: int('request_id').notNull().references(() => customRequests.id, { onDelete: 'cascade' }),
  filePath: varchar('file_path', { length: 255 }).notNull(),
  originalName: varchar('original_name', { length: 255 }).notNull(),
  sizeBytes: int('size_bytes').notNull(),
  createdAt: timestamp('created_at').defaultNow()
})

// ---------- Commandes de la boutique (06-commandes.sql) ----------

export const shopOrders = mysqlTable('shop_orders', {
  id: int('id').autoincrement().primaryKey(),
  firstName: varchar('first_name', { length: 80 }).notNull(),
  lastName: varchar('last_name', { length: 80 }).notNull(),
  email: varchar('email', { length: 254 }).notNull(),
  phone: varchar('phone', { length: 30 }),
  street: varchar('street', { length: 150 }),
  zip: varchar('zip', { length: 12 }),
  city: varchar('city', { length: 100 }),
  country: char('country', { length: 2 }).notNull().default('CH'),
  deliveryMode: mysqlEnum('delivery_mode', ['economy', 'priority', 'pickup']).notNull(),
  parcel: varchar('parcel', { length: 100 }),
  subtotalCents: int('subtotal_cents').notNull(),
  shippingCents: int('shipping_cents').notNull(),
  totalCents: int('total_cents').notNull(),
  notes: text('notes'),
  status: mysqlEnum('status', ['en_attente', 'payee', 'en_impression', 'prete', 'terminee', 'annulee']).notNull().default('en_attente'),
  adminNotes: text('admin_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow()
})

export const shopOrderItems = mysqlTable('shop_order_items', {
  id: int('id').autoincrement().primaryKey(),
  orderId: int('order_id').notNull().references(() => shopOrders.id, { onDelete: 'cascade' }),
  productSlug: varchar('product_slug', { length: 160 }).notNull(),
  productName: varchar('product_name', { length: 150 }).notNull(),
  material: varchar('material', { length: 150 }),
  finish: varchar('finish', { length: 120 }),
  color: varchar('color', { length: 80 }),
  quantity: int('quantity').notNull(),
  unitPriceCents: int('unit_price_cents').notNull()
})
